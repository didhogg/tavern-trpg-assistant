// QGIS 工程 .qgs / .qgz（P8-F 执行文档 §4 B4、§6 第 3 条）：读作者自己的图层组织，不翻译 QGIS 的表达式和规则配色。
//   XML 用 fast-xml-parser（MIT）按原顺序读（preserveOrder：图层树里分组和图层的先后 = 作者排的先后）。
//   读出：图层树（分组路径、互斥组、勾没勾）、每层数据源（文件 + 表 + subset 条件，subset 原样交 SQLite 执行）、
//   配色：单一配色 → 图层颜色；按「一个字段」分类配色 → 分类列 + 各类颜色；其余（规则 / 表达式）不翻译，整段原样存 style.qgis；
//   标注：标注是普通字段 → 名字列；是表达式 → 原样存，名字列交原有自动识别。
//   栅格（gdal：高度图等）、没有几何的说明表不在这里读，列进「跳过」并写原因。
import type { LayerFields, LayerKind, LayerStyle } from './layers'

type XNode = Record<string, unknown>
const ATTR = ':@'
const tagOf = (n: XNode): string => Object.keys(n).find((k) => k !== ATTR) ?? ''
const kids = (n: XNode): XNode[] => (n[tagOf(n)] as XNode[] | undefined) ?? []
const attrs = (n: XNode): Record<string, string> => (n[ATTR] as Record<string, string> | undefined) ?? {}
const child = (n: XNode, tag: string): XNode | undefined => kids(n).find((k) => tagOf(k) === tag)
const children = (n: XNode, tag: string): XNode[] => kids(n).filter((k) => tagOf(k) === tag)
const text = (n: XNode | undefined): string => (n ? kids(n).map((k) => String(k['#text'] ?? '')).join('') : '')

/** 工程里的一层（矢量）。 */
export interface QgisLayer {
  id: string
  name: string
  /** 从上到下的分组名（不含根）。 */
  group: string[]
  checked: boolean
  provider: string
  /** 数据源文件（相对工程的路径原样）。 */
  path: string
  /** gpkg 等多表文件里的表名。 */
  table?: string
  /** QGIS 的 subset 条件（SQL WHERE 原样）。 */
  subset?: string
  geometry?: string
  /** 按工程配好的种类 / 列 / 配色（交导入预览当默认，用户还能改）。 */
  kind?: LayerKind
  fields: LayerFields
  style: LayerStyle & { qgis?: { renderer?: unknown; labeling?: unknown; group?: string[] } }
}
/** 一个互斥组：组里每个直接子项一次只开一个（QGIS mutually-exclusive）。 */
export interface QgisExclusive { name: string; group: string[]; options: Array<{ name: string; layers: string[] }> }
export interface QgisProject { title: string; layers: QgisLayer[]; exclusive: QgisExclusive[]; skipped: Array<{ name: string; reason: string }> }

/** QGIS 数据源写法：「文件|layername=表|subset=条件」。 */
export function parseDatasource(src: string): { path: string; table?: string; subset?: string } {
  const [path = '', ...rest] = src.split('|')
  const out: { path: string; table?: string; subset?: string } = { path }
  for (const part of rest) {
    const i = part.indexOf('=')
    const k = part.slice(0, i), v = part.slice(i + 1)
    if (k === 'layername') out.table = v
    else if (k === 'subset') out.subset = v
  }
  return out
}

/** QGIS 颜色写法「r,g,b,a[,rgb:…]」→ #rrggbb + 透明度。 */
function qgisColor(v: string | undefined): { color: string; opacity: number } | null {
  const m = v ? /^(\d+),(\d+),(\d+),(\d+)/.exec(v) : null
  if (!m) return null
  const hex = (n: string) => Number(n).toString(16).padStart(2, '0')
  return { color: `#${hex(m[1]!)}${hex(m[2]!)}${hex(m[3]!)}`, opacity: Math.round((Number(m[4]) / 255) * 100) / 100 }
}
/** 一个 <symbol> 的第一层颜色（Option name="color" / "line_color"，或老写法 prop k=…）。 */
function symbolColor(sym: XNode | undefined): { color: string; opacity: number } | null {
  if (!sym) return null
  const layer = child(sym, 'layer')
  if (!layer) return null
  const find = (n: XNode): string | undefined => {
    for (const k of kids(n)) {
      const a = attrs(k)
      // 填色 / 点用 color，线用 line_color（QGIS 符号层各自的写法）
      if ((tagOf(k) === 'Option' && (a.name === 'color' || a.name === 'line_color')) || (tagOf(k) === 'prop' && (a.k === 'color' || a.k === 'line_color'))) return a.value ?? a.v
      const deeper = find(k)
      if (deeper) return deeper
    }
    return undefined
  }
  return qgisColor(find(layer))
}
const isPlainField = (s: string): boolean => /^"?[A-Za-z_][A-Za-z0-9_]*"?$/.test(s.trim())
const unquote = (s: string): string => s.trim().replace(/^"|"$/g, '')
const KIND: Record<string, LayerKind> = { Point: 'place', Polygon: 'region', Line: 'custom' }

/** 读一个 maplayer：配色、标注。 */
function styleOf(ml: XNode): Pick<QgisLayer, 'fields' | 'style'> {
  const fields: LayerFields = {}
  const style: QgisLayer['style'] = {}
  const r = child(ml, 'renderer-v2')
  if (r) {
    const ra = attrs(r)
    const symbols = new Map(children(child(r, 'symbols') ?? {}, 'symbol').map((s) => [attrs(s).name ?? '', s]))
    if (ra.type === 'singleSymbol') {
      const c = symbolColor([...symbols.values()][0])
      if (c) { style.color = c.color; style.opacity = c.opacity }
    } else if (ra.type === 'categorizedSymbol' && ra.attr && isPlainField(ra.attr)) {
      fields.category = unquote(ra.attr)
      // 每类的颜色取那类符号的填色；符号读不出颜色的类不列（分类本身照数据里的值显示）
      style.categories = children(child(r, 'categories') ?? {}, 'category').flatMap((c) => {
        const a = attrs(c)
        const col = symbolColor(symbols.get(a.symbol ?? ''))
        return col ? [{ id: a.value ?? '', name: a.label || a.value || '', color: col.color }] : []
      })
    }
    style.qgis = { renderer: r }
  }
  const lab = child(ml, 'labeling')
  if (lab) {
    const findField = (n: XNode): string | undefined => { for (const k of kids(n)) { const f = attrs(k).fieldName; if (f !== undefined) return f; const d = findField(k); if (d) return d } return undefined }
    const f = findField(lab)
    if (f && isPlainField(f) && attrs(ml).labelsEnabled !== '0') fields.name = unquote(f)
    style.qgis = { ...style.qgis, labeling: lab }
  }
  return { fields, style }
}

/** 读 .qgs 文字。 */
export async function readQgisProject(xml: string): Promise<QgisProject> {
  const { XMLParser } = await import('fast-xml-parser')
  const doc = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '', preserveOrder: true, parseAttributeValue: false, parseTagValue: false, htmlEntities: true }).parse(xml) as XNode[]
  const root = doc.find((n) => tagOf(n) === 'qgis')
  if (!root) throw new Error('不是 QGIS 工程（没有 <qgis> 根节点）')
  const mapLayers = new Map(children(child(root, 'projectlayers') ?? {}, 'maplayer').map((m) => [text(child(m, 'id')), m]))
  const layers: QgisLayer[] = []
  const exclusive: QgisExclusive[] = []
  const skipped: QgisProject['skipped'] = []
  const walk = (g: XNode, path: string[], on: boolean): string[] => {
    const own: string[] = []
    const opts: Array<{ name: string; layers: string[] }> = []
    for (const k of kids(g)) {
      const a = attrs(k)
      const checked = on && a.checked === 'Qt::Checked'
      if (tagOf(k) === 'layer-tree-group') {
        const ids = walk(k, [...path, a.name ?? ''], checked)
        own.push(...ids)
        opts.push({ name: a.name ?? '', layers: ids })
      } else if (tagOf(k) === 'layer-tree-layer') {
        const id = a.id ?? ''
        const ml = mapLayers.get(id)
        const name = a.name ?? id
        opts.push({ name, layers: [id] })
        own.push(id)
        if (!ml) { skipped.push({ name, reason: '工程里找不到这层的设置' }); continue }
        const ma = attrs(ml)
        if (ma.type !== 'vector') { skipped.push({ name, reason: `${a.providerKey === 'gdal' ? '栅格图层（高度图等）' : '非矢量图层'}，下一阶段（高度 / 3D）导入` }); continue }
        const ds = parseDatasource(text(child(ml, 'datasource')) || (a.source ?? ''))
        const geometry = ma.geometry
        if (!geometry || geometry === 'No geometry') { skipped.push({ name, reason: '没有几何的说明表' }); continue }
        const { fields, style } = styleOf(ml)
        layers.push({ id, name, group: path, checked, provider: a.providerKey ?? '', ...ds, geometry, ...(KIND[geometry] ? { kind: KIND[geometry] } : {}), fields, style: { ...style, qgis: { ...style.qgis, group: path } } })
      }
    }
    if (attrs(g)['mutually-exclusive'] === '1' && opts.length > 1) exclusive.push({ name: attrs(g).name ?? '', group: path, options: opts })
    return own
  }
  const tree = child(root, 'layer-tree-group')
  if (tree) walk(tree, [], true)
  return { title: text(child(root, 'title')) || attrs(root).projectname || '', layers, exclusive, skipped }
}

/** .qgz = zip 里一份 .qgs。 */
export async function qgsTextOf(file: File): Promise<string> {
  if (!/\.qgz$/i.test(file.name)) return file.text()
  const { unzipSync, strFromU8 } = await import('fflate')
  const files = unzipSync(new Uint8Array(await file.arrayBuffer()), { filter: (f) => /\.qgs$/i.test(f.name) })
  const first = Object.values(files)[0]
  if (!first) throw new Error(`${file.name} 里没有 .qgs`)
  return strFromU8(first)
}
