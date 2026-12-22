// QGIS 工程读取器（P8-F F1，改良乙，驾驶员 12-14）：后台线程里跑。
//   整份工程 XML 用成熟的通用读取库（fast-xml-parser，保序、留属性 / 注释 / CDATA）读成一棵树，原样进缓存；原件另在资产库。
//   按 QGIS 的工程格式访问已有内容：图层树（组、名称、编号、顺序、默认显示、互斥）、图层（编号、名称、类型、数据接口、数据源、坐标定义）、
//   依赖（数据源指向的文件，按 QGIS 的相对路径规矩对到导入的原件）、筛选条件（原样交 GDAL 执行，见 qgis-uri.ts）。
//   渲染器、标注、表达式等其余节点不解释、不删、不改，原样留在每层的 raw 里。qgis-js 这次不运行（宿主没有它要的运行条件，驾驶员 12-14）。
import { unzipSync } from 'fflate'
import type { CatalogItem } from '../types'
import { cleanSubset, decodeOgrUri, readPath, subsetIsSql } from './qgis-uri'
import { attrsOf, child, kidsOf, parseXml, tagOf, textOf, type XmlNode as Node } from './xml'

export interface QgisTreeNode { type: 'group' | 'layer'; id?: string; name: string; attrs: Record<string, string>; children?: QgisTreeNode[] }

/** .qgs 文本 / .qgz 字节 → 工程 XML 文本（.qgz 是 zip，里面一个 .qgs；其余文件（.qgd 等）原件里都在）。 */
export function projectText(name: string, bytes: Uint8Array): { text: string; inner?: string } {
  if (!/\.qgz$/i.test(name)) return { text: new TextDecoder().decode(bytes) }
  const files = unzipSync(bytes)
  const inner = Object.keys(files).find((k) => /\.qgs$/i.test(k))
  if (!inner) throw new Error('.qgz 里没有 .qgs 工程文件')
  return { text: new TextDecoder().decode(files[inner]), inner }
}

function readTree(n: Node): QgisTreeNode {
  const tag = tagOf(n)
  const attrs = attrsOf(n)
  if (tag === 'layer-tree-layer') return { type: 'layer', id: attrs.id, name: attrs.name ?? '', attrs }
  return { type: 'group', name: attrs.name ?? '', attrs, children: kidsOf(n).filter((k) => /^layer-tree-(group|layer)$/.test(tagOf(k))).map(readTree) }
}

export interface QgisProject {
  tree: Node[]
  root: { attrs: Record<string, string>; title: string; projectCrs: Node | undefined; /** 工程坐标系的 WKT；没写 = 空串。 */ projectWkt: string; layerTree: QgisTreeNode | null; layerOrder: string[] }
  layers: Array<{ id: string; name: string; type: string; provider: string; datasource: string; node: Node }>
}

export function readProject(text: string): QgisProject {
  const tree = parseXml(text)
  const qgis = tree.find((n) => tagOf(n) === 'qgis')
  if (!qgis) throw new Error('不是 QGIS 工程（没有 <qgis> 根节点）')
  const top = child(qgis, 'layer-tree-group')
  const order = child(qgis, 'layerorder')
  const srs = child(qgis, 'projectCrs')
  const ref = srs ? child(srs, 'spatialrefsys') : undefined
  const layers = kidsOf(child(qgis, 'projectlayers') ?? { projectlayers: [] }).filter((k) => tagOf(k) === 'maplayer').map((m) => ({
    id: textOf(child(m, 'id')),
    name: textOf(child(m, 'layername')),
    type: attrsOf(m).type ?? '',
    provider: textOf(child(m, 'provider')),
    datasource: textOf(child(m, 'datasource')),
    node: m,
  }))
  return {
    tree,
    root: {
      attrs: attrsOf(qgis),
      title: textOf(child(qgis, 'title')),
      projectCrs: srs,
      projectWkt: ref ? textOf(child(ref, 'wkt')) : '',
      layerTree: top ? readTree(top) : null,
      layerOrder: order ? kidsOf(order).filter((k) => tagOf(k) === 'layer').map((k) => attrsOf(k).id ?? '') : [],
    },
    layers,
  }
}

/** 一个图层要从哪个原件读、按什么筛：照 QGIS 的数据接口规矩算出来，交给调用方去 GDAL 执行。 */
export interface LayerPlan {
  file: string | null
  /** GDAL 里的图层名（ogr）；栅格没有。 */
  table?: string
  /** 筛选：where = OGR_L_SetAttributeFilter；sql = ExecuteSQL。原样（只去掉注释）。 */
  filter?: { kind: 'where' | 'sql'; text: string; original: string }
  problems: string[]
  uri?: unknown
}

export function planLayer(projectPath: string, l: QgisProject['layers'][number], has: (path: string) => boolean): LayerPlan {
  const problems: string[] = []
  if (l.provider === 'ogr') {
    const uri = decodeOgrUri(l.datasource)
    const p = readPath(projectPath, uri.path)
    const file = !p.absolute && has(p.path) ? p.path : null
    if (!file) problems.push(`缺依赖文件：${uri.path}`)
    if (uri.vsiPrefix) problems.push(`数据源在压缩包里（${uri.vsiPrefix}），这次还不读`)
    if (uri.geometryType || uri.uniqueGeometryType) problems.push(`几何类型筛选（${uri.geometryType ?? uri.uniqueGeometryType}）没有执行`)
    if (uri.layerName === undefined && uri.layerId !== undefined) problems.push(`按图层序号 ${uri.layerId} 指定的表，这次还不读`)
    const plan: LayerPlan = { file, table: uri.layerName, problems, uri }
    if (uri.subset) {
      const text = cleanSubset(uri.subset)
      plan.filter = { kind: subsetIsSql(text) ? 'sql' : 'where', text, original: uri.subset }
    }
    return plan
  }
  if (l.provider === 'gdal') {
    const p = readPath(projectPath, l.datasource)
    const file = !p.absolute && has(p.path) ? p.path : null
    if (!file) problems.push(`缺依赖文件：${l.datasource}`)
    return { file, problems }
  }
  return { file: null, problems: [`数据接口「${l.provider || '未写明'}」这次不支持，图层原样保留`] }
}

/**
 * 作者设的显示名字段（QGIS QgsVectorLayer::readXml：<previewExpression>，旧工程 <displayfield>）。
 * 只认「就是一个字段」的写法（QgsExpression::quotedColumnRef 的 "字段"，或不带引号的单个字段名）；真表达式不跑，交回 null。
 */
export function authorNameField(node: Node): string | null {
  const expr = textOf(child(node, 'previewExpression')).trim()
  const quoted = /^"((?:[^"]|"")+)"$/.exec(expr)
  if (quoted) return quoted[1]!.replace(/""/g, '"')
  if (/^[\p{L}_][\p{L}\p{N}_]*$/u.test(expr)) return expr
  if (!expr) { const legacy = textOf(child(node, 'displayfield')).trim(); if (legacy) return legacy }
  return null
}

/**
 * 图层在工程图层树里的位置（QGIS QgsLayerTreeGroup 原样）：分组路径（从外到里的组名）、树里的先后（从上到下，0 起）、
 * 所在的互斥组（mutually-exclusive="1" 的组，按 QgsLayerTreeGroup::readXml；组里同时只显示一项）。树里没有 = null。
 */
export function treePlace(tree: QgisTreeNode | null, id: string): { group: string[]; order: number; exclusive: string | null } | null {
  let n = 0
  const walk = (node: QgisTreeNode, path: string[], ex: string | null): { group: string[]; order: number; exclusive: string | null } | null => {
    if (node.type === 'layer') { const o = n++; return node.id === id ? { group: path, order: o, exclusive: ex } : null }
    const here = node === tree ? path : [...path, node.name]
    const exHere = node.attrs['mutually-exclusive'] === '1' ? here.join(' / ') : ex
    for (const c of node.children ?? []) { const r = walk(c, here, exHere); if (r) return r }
    return null
  }
  return tree ? walk(tree, [], null) : null
}

/** 有楼层的工程里，不属于任何一层楼的图层和没有几何的表：自成一部分，挂在整张图上，每层都有，不在各层里重复。 */
export const SHARED_PART = '每层共用'
/**
 * 图层属于哪一层楼：互斥组（mutually-exclusive="1"）的成员是「组」时，每个成员组 = 一层楼（取最外层的那个）。
 *   成员是单个图层的互斥组只是开关，不是楼层；不在任何楼层里 = null（每层都显示）。
 */
export function floorOf(tree: QgisTreeNode | null, id: string): string | null {
  const walk = (n: QgisTreeNode, path: string[], floor: string | null): { floor: string | null } | null => {
    if (n.type === 'layer') return n.id === id ? { floor } : null
    for (const c of n.children ?? []) {
      const here = c.type === 'group' ? [...path, c.name] : path
      const own = floor ?? (c.type === 'group' && n.attrs['mutually-exclusive'] === '1' ? here.join(' / ') : null)
      const hit = walk(c, here, own)
      if (hit) return hit
    }
    return null
  }
  return tree ? walk(tree, [], null)?.floor ?? null : null
}

/** 图层树里这一层默认显不显示（QGIS QgsLayerTreeNode：自己和每一级上级的 checked 都是 Qt::Checked 才显示）。树里没有 = null。
 * 一层楼那个组自己的勾不算：互斥组同时只能勾一个，勾的意思是「现在看哪一层」，不是把别的楼层藏起来。 */
export function treeVisible(tree: QgisTreeNode | null, id: string): boolean | null {
  const walk = (n: QgisTreeNode, up: boolean, floor = false): boolean | null => {
    const on = up && (floor || n.attrs.checked !== 'Qt::Unchecked')
    if (n.type === 'layer') return n.id === id ? on : null
    for (const c of n.children ?? []) { const r = walk(c, on, c.type === 'group' && n.attrs['mutually-exclusive'] === '1'); if (r !== null) return r }
    return null
  }
  return tree ? walk(tree, true) : null
}

/** 图层 → 目录项（原样节点放 raw；kind 用 QGIS 自己的「类型:数据接口」说法）；作者的显示名字段、默认显示照工程原样读出。 */
export function layerItem(l: QgisProject['layers'][number], plan: LayerPlan, count: number | null, extra: string[], tree: QgisTreeNode | null = null): CatalogItem {
  const field = authorNameField(l.node)
  const visible = treeVisible(tree, l.id)
  const place = treePlace(tree, l.id)
  // 工程自己写明的几何类型：没有几何的 = 表
  const geometry = attrsOf(l.node).geometry
  return {
    key: l.id,
    name: l.name,
    kind: `${l.type}:${l.provider}`,
    what: l.type === 'raster' ? 'picture' : 'thing',
    count,
    detail: { type: l.type, provider: l.provider, datasource: l.datasource, file: plan.file, table: plan.table, filter: plan.filter, uri: plan.uri, raw: l.node, ...(geometry === 'No geometry' ? { geometryFields: [] } : geometry && geometry !== 'Unknown geometry' ? { placed: true } : {}), ...(field ? { naming: { field, by: 'author' } } : {}), ...(visible !== null ? { visible } : {}), ...(place ? { group: place.group, treeOrder: place.order, ...(place.exclusive !== null ? { exclusive: place.exclusive } : {}) } : {}) },
    problems: [...plan.problems, ...extra],
  }
}
