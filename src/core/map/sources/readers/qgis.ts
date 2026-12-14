// QGIS 工程读取器（P8-F F1，改良乙，驾驶员 12-14）：后台线程里跑。
//   整份工程 XML 用成熟的通用读取库（fast-xml-parser，保序、留属性 / 注释 / CDATA）读成一棵树，原样进缓存；原件另在资产库。
//   按 QGIS 的工程格式访问已有内容：图层树（组、名称、编号、顺序、默认显示、互斥）、图层（编号、名称、类型、数据接口、数据源、坐标定义）、
//   依赖（数据源指向的文件，按 QGIS 的相对路径规矩对到导入的原件）、筛选条件（原样交 GDAL 执行，见 qgis-uri.ts）。
//   渲染器、标注、表达式等其余节点不解释、不删、不改，原样留在每层的 raw 里。qgis-js 这次不运行（宿主没有它要的运行条件，驾驶员 12-14）。
import { XMLParser } from 'fast-xml-parser'
import { unzipSync } from 'fflate'
import type { CatalogItem } from '../types'
import { cleanSubset, decodeOgrUri, readPath, subsetIsSql } from './qgis-uri'

type Node = Record<string, unknown>
const ATTR = ':@'

const parser = new XMLParser({
  preserveOrder: true, ignoreAttributes: false, attributeNamePrefix: '', allowBooleanAttributes: true,
  parseTagValue: false, parseAttributeValue: false, trimValues: false, processEntities: true, htmlEntities: true,
  commentPropName: '#comment', cdataPropName: '#cdata',
})

const tagOf = (n: Node): string => Object.keys(n).find((k) => k !== ATTR) ?? ''
const attrsOf = (n: Node): Record<string, string> => (n[ATTR] as Record<string, string> | undefined) ?? {}
const kidsOf = (n: Node): Node[] => (Array.isArray(n[tagOf(n)]) ? n[tagOf(n)] as Node[] : [])
const child = (n: Node, tag: string): Node | undefined => kidsOf(n).find((k) => tagOf(k) === tag)
const textOf = (n: Node | undefined): string => (n ? kidsOf(n).map((k) => (typeof k['#text'] === 'string' ? k['#text'] : '')).join('') : '')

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
  root: { attrs: Record<string, string>; title: string; projectCrs: Node | undefined; layerTree: QgisTreeNode | null; layerOrder: string[] }
  layers: Array<{ id: string; name: string; type: string; provider: string; datasource: string; node: Node }>
}

export function readProject(text: string): QgisProject {
  const tree = parser.parse(text) as Node[]
  const qgis = tree.find((n) => tagOf(n) === 'qgis')
  if (!qgis) throw new Error('不是 QGIS 工程（没有 <qgis> 根节点）')
  const top = child(qgis, 'layer-tree-group')
  const order = child(qgis, 'layerorder')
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
      projectCrs: child(qgis, 'projectCrs'),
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

/** 图层 → 目录项（原样节点放 raw；kind 用 QGIS 自己的「类型:数据接口」说法）。 */
export function layerItem(l: QgisProject['layers'][number], plan: LayerPlan, count: number | null, extra: string[]): CatalogItem {
  return {
    key: l.id,
    name: l.name,
    kind: `${l.type}:${l.provider}`,
    family: l.type === 'raster' ? 'base' : 'data',
    count,
    detail: { type: l.type, provider: l.provider, datasource: l.datasource, file: plan.file, table: plan.table, filter: plan.filter, uri: plan.uri, raw: l.node },
    problems: [...plan.problems, ...extra],
  }
}
