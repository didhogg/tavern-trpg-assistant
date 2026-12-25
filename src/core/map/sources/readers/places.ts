// 一份 JSON 里的地点表和记录表（P8-rendering 支线 2）：只看文件自己的形状，不认网站、不认软件。
//   地点表：九成以上的行有名字，并且有一对坐标列或者一个两格的位置数组。组名 → 数组这样分组放的合成一张，组名当分类。
//   分类表：地点的某一列，取值全都能在同一份文件的另一张带名字的表里找到。
//   区域：行里带着 GeoJSON 图形的。图幅：写明了两个角的。别的编号列：列名和表名对得上，并且取值全都找得到。
import { isGeoJson, isObj } from '../formats'
import type { CatalogItem, SourceObject } from '../types'
import { CODE_LIKE, flattenFields, NOT_WORDS, SERIAL, SHORT, URL_LIKE } from './name-column'
import { SAID } from '../../origin-notes'
import { XY_NAMES } from './xy-columns'
import { inDegrees } from './degrees'
import { fewKinds } from './category-column'
import type { Geometry } from 'geojson'
import { describeTiles, expandSubdomains } from '../builders/tiles'

type Doc = Record<string, unknown>
type Pair = [number, number]
/** 行里的一个值在哪：层层键名。 */
type Path = readonly string[]
export interface JsonTable { key: string; name: string; rows: Array<{ id: string; value: Doc }>; /** 分组放的：组名记在哪一列。 */ group?: string }
interface PlaceTable extends JsonTable { title: Path; at: { pair: [Path, Path]; degrees: boolean } | { array: Path } }

const MOST = 0.9
const at = (v: unknown, path: Path): unknown => path.reduce<unknown>((o, k) => (isObj(o) ? o[k] : undefined), v)
export const numberOf = (v: unknown): number | null => (typeof v === 'number' ? (Number.isFinite(v) ? v : null) : typeof v === 'string' && /^\s*[+-]?\d+(\.\d+)?\s*$/.test(v) ? Number(v) : null)
const pairOf = (v: unknown): Pair | null => { if (!Array.isArray(v) || v.length !== 2) return null; const a = numberOf(v[0]), b = numberOf(v[1]); return a === null || b === null ? null : [a, b] }
const text = (v: unknown): string => (typeof v === 'string' ? v.trim() : '')
const scalar = (v: unknown): v is string | number => (typeof v === 'string' && v !== '') || typeof v === 'number'
const most = <T>(rows: readonly T[], ok: (r: T) => boolean): boolean => rows.length > 0 && rows.filter(ok).length >= MOST * rows.length
const TITLES = ['title', 'name', 'label', '名称', '名字', '姓名', '标题']
/** 编号：有一列叫 id、每行都有、不重；没有就按次序编。 */
function withIds(rows: readonly Doc[]): JsonTable['rows'] {
  for (const k of ['id', '_id', 'i', 'key', 'uuid']) { const v = rows.map((r) => r[k]); if (v.every(scalar) && new Set(v.map(String)).size === v.length) return rows.map((value, n) => ({ id: String(v[n]), value })) }
  return rows.map((value, n) => ({ id: `#${n}`, value }))
}
/** 行里各列的位置（嵌套的摊开，数组不摊）。 */
const pathsOf = (rows: readonly Doc[]): Path[] => { const { fields, nested } = flattenFields(rows.slice(0, 200)); return fields.map((f) => nested.get(f) ?? [f]) }
function titleOf(rows: readonly Doc[]): Path | null {
  const hits = pathsOf(rows).filter((p) => TITLES.includes(p.at(-1)!.toLowerCase()) && most(rows, (r) => !!text(at(r, p))))
  return hits.sort((a, b) => a.length - b.length || TITLES.indexOf(a.at(-1)!.toLowerCase()) - TITLES.indexOf(b.at(-1)!.toLowerCase()))[0] ?? null
}
function positionOf(rows: readonly Doc[]): PlaceTable['at'] | null {
  const paths = pathsOf(rows)
  for (const n of XY_NAMES.filter((x) => x.degrees || x.x === 'x')) for (const p of paths) {
    if (p.at(-1)!.toLowerCase() !== n.x) continue
    const q = paths.find((o) => o.at(-1)!.toLowerCase() === n.y && o.length === p.length && o.slice(0, -1).every((k, i) => k === p[i]))
    if (q && most(rows, (r) => numberOf(at(r, p)) !== null && numberOf(at(r, q)) !== null)) return { pair: [p, q], degrees: !!n.degrees }
  }
  const array = paths.find((p) => /pos|coord|loc|point/i.test(p.at(-1)!) && most(rows, (r) => !!pairOf(at(r, p))))
  return array ? { array } : null
}
// ───── 名字列的叫法认不出：照内容认 ─────
/** 编号样式（F01、encounters-frostermit）：是代号。 */
const SLUG = /^[a-z0-9]+([-_][a-z0-9]+)+$/
const NOT_NAME = /^(\s*[[{]|\d{1,4}[-/.]\d{1,2}[-/.]\d{1,4})/
/** 大小写和数字混着的一长串（随机编号）：不是名字。 */
const RANDOM_ID = /^(?=[^a-z]*[a-z])(?=[^A-Z0-9]*[A-Z0-9])[A-Za-z0-9]{16}$/
const nameLike = (s: string): boolean => s.length <= SHORT && /\p{L}/u.test(s) && !CODE_LIKE.test(s) && !URL_LIKE.test(s) && !NOT_WORDS.test(s) && !NOT_NAME.test(s) && !RANDOM_ID.test(s)
const has = (rows: readonly Doc[], path: Path): boolean => most(rows, (r) => !!text(at(r, path)))
/** 一组组记录：一串对象，或者一组键 → 对象。 */
function recordSets(raw: unknown): Array<{ rows: Doc[]; keys: string[] }> {
  const out: Array<{ rows: Doc[]; keys: string[] }> = []
  const walk = (v: unknown, depth: number): void => {
    if (Array.isArray(v)) { const rows = v.filter(isObj); if (rows.length) out.push({ rows, keys: [] }); return }
    if (!isObj(v) || depth > 3 || isGeoJson(v)) return
    const list = Object.entries(v)
    if (list.length > 1 && list.every(([, x]) => isObj(x))) out.push({ rows: list.map(([, x]) => x as Doc), keys: list.map(([k]) => k) })
    else if (list.length > 1 && list.every(([, x]) => Array.isArray(x))) out.push({ rows: [], keys: list.map(([k]) => k) })
    for (const [, x] of list) walk(x, depth + 1)
  }
  walk(raw, 0)
  return out
}
/** 别的表的编号和名字（值全在里面的那一列是分类、地区，不是名字）。 */
function otherNames(sets: ReturnType<typeof recordSets>): Array<Set<string>> {
  return sets.filter((t) => !positionOf(t.rows)).map((t) => new Set([...t.keys, ...t.rows.flatMap((r) => ['id', '_id', 'key', ...TITLES].flatMap((k) => (scalar(r[k]) ? [String(r[k]).trim()] : [])))]))
}
/** 九成以上的行有字、其中九成以上像名字；几列都像取不重复最多的，编号样式排最后。一列都不像 = 空。 */
function spokenTitle(rows: readonly Doc[], others: ReadonlyArray<Set<string>>, group?: string): Path | null {
  const found = pathsOf(rows).flatMap((path, order) => {
    if (path.join('.') === group || SAID.test(path.at(-1)!)) return []
    const got = rows.map((r) => text(at(r, path))).filter(Boolean)
    if (got.length < MOST * rows.length || got.filter(nameLike).length < MOST * got.length) return []
    const distinct = new Set(got)
    if (fewKinds(got)) return []
    if (others.some((set) => got.every((v) => set.has(v)))) return []
    // 全是 F01 这类代号、没有别的可认：不算名字（只有代号和数字的数据表不是地图）
    if (got.filter((v) => SERIAL.test(v)).length * 2 > got.length) return []
    return [{ path, order, slug: got.filter((v) => SLUG.test(v)).length * 2 > got.length, share: distinct.size / got.length }]
  })
  return found.sort((a, b) => Number(a.slug) - Number(b.slug) || b.share - a.share || a.order - b.order)[0]?.path ?? null
}
/** 这份文件里认名字的办法：固定叫法先用；认不出的，带坐标的几组并起来认一次，哪一组没有那一列才在组里另认。 */
type Namer = (rows: readonly Doc[], group?: string) => Path | null
function namerOf(raw: unknown): Namer {
  let got: { others: Array<Set<string>>; shared: Path | null; enough: boolean } | null = null
  return (rows, group) => {
    const fixed = titleOf(rows)
    if (fixed) return fixed
    if (!positionOf(rows)) return null
    if (!got) {
      const sets = recordSets(raw), others = otherNames(sets), unnamed = sets.filter((t) => !titleOf(t.rows) && positionOf(t.rows)).flatMap((t) => t.rows)
      // 带坐标的几组合起来不到两行：凭内容说不准，不照内容认
      got = { others, shared: unnamed.length > 1 ? spokenTitle(unnamed, others) : null, enough: unnamed.length > 1 }
    }
    if (!got.enough) return null
    return got.shared && has(rows, got.shared) ? got.shared : spokenTitle(rows, got.others, group)
  }
}

/** 文件里的一组组记录：一串对象；组名 → 一串地点；编号 → 一条带名字的记录。行里面的不再往下找。 */
export function jsonTables(raw: unknown): JsonTable[] {
  const out: JsonTable[] = [], named = namerOf(raw), isPlaces = (rows: readonly Doc[]): boolean => rows.length > 0 && !!positionOf(rows) && !!named(rows)
  const walk = (v: unknown, path: string[]): void => {
    const name = path.at(-1) ?? 'rows', key = path.join('.') || 'rows'
    // 占位的 0、null 不算行，也不因为它们把整组当成不是记录
    if (Array.isArray(v)) { const rows = v.filter(isObj); if (rows.length && rows.length >= MOST * v.filter((x) => x !== 0 && x !== null).length) out.push({ key, name, rows: withIds(rows) }); return }
    if (!isObj(v) || path.length > 3 || isGeoJson(v)) return
    const list = Object.entries(v), groups = list.filter(([, x]) => !Array.isArray(x) || x.length)
    if (groups.length && groups.every(([, x]) => Array.isArray(x) && x.every(isObj) && isPlaces(x as Doc[]))) {
      const own = groups.flatMap(([, x]) => x as Doc[]), group = own.some((r) => 'group' in r) ? '_group' : 'group'
      out.push({ key, name, group, rows: withIds(groups.flatMap(([g, x]) => (x as Doc[]).map((r) => ({ ...r, [group]: g })))) })
      return
    }
    if (path.length && list.length > 1 && list.every(([, x]) => isObj(x)) && named(list.map(([, x]) => x as Doc))) { out.push({ key, name, rows: list.map(([id, value]) => ({ id, value: value as Doc })) }); return }
    for (const [k, x] of list) walk(x, [...path, k])
  }
  walk(raw, [])
  return out
}
const placeOf = (t: JsonTable, named: Namer): PlaceTable | null => { const rows = t.rows.map((r) => r.value), title = named(rows, t.group), pos = title && positionOf(rows); return title && pos ? { ...t, title, at: pos } : null }
/** 有没有地点表。 */
export const hasPlaces = (raw: unknown): boolean => { const named = namerOf(raw); return isObj(raw) && jsonTables(raw).some((t) => !!placeOf(t, named)) }
/** 是不是一组带字段的记录：两行以上，每行至少有两个写着字或数的共同字段。 */
export const recordRows = (raw: unknown): JsonTable[] => jsonTables(raw).filter((t) => t.rows.length > 1 && pathsOf(t.rows.map((r) => r.value)).filter((p) => p.length === 1 && most(t.rows, (r) => scalar(r.value[p[0]!]))).length >= 2)

// ───────── 图幅：写明的两个角 ─────────
interface Frame { a: Pair; b: Pair; /** 写明了哪个是左上角、哪个是右下角。 */ named: boolean; order: 'xy' | 'yx' | null }
const plain = (k: string): string => k.replace(/[^a-z]/gi, '').toLowerCase()
const corner = (v: unknown): Pair | null => pairOf(v) ?? (isObj(v) ? pairOf([v.x, v.y]) : null)
function frameOf(raw: Doc): Frame | null {
  const word = (v: Doc): 'xy' | 'yx' | null => { for (const [k, x] of Object.entries(v)) if (/order/i.test(k) && (x === 'xy' || x === 'yx')) return x; return null }
  const seek = (v: unknown, key: string, depth: number, order: Frame['order']): Frame | null => {
    if (Array.isArray(v)) { const a = corner(v[0]), b = corner(v[1]); return v.length === 2 && a && b && /bound|crs|frame|extent/i.test(key) ? { a, b, named: false, order } : null }
    if (!isObj(v) || depth > 2) return null
    const by = new Map(Object.entries(v).map(([k, x]) => [plain(k), x])), a = corner(by.get('topleft')), b = corner(by.get('bottomright')), mine = word(v) ?? order
    if (a && b) return { a, b, named: true, order: mine }
    for (const [k, x] of Object.entries(v)) if (isObj(x) || /bound|crs|frame|extent/i.test(k)) { const f = seek(x, k, depth + 1, mine); if (f) return f }
    return null
  }
  const f = seek(raw, '', 0, null)
  return f && f.a[0] !== f.b[0] && f.a[1] !== f.b[1] ? f : null
}

export type Size = { width: number; height: number }
/** 同一个对象里写着 width、height 两个正数、带坐标的行都落在里面：就是图幅（按形状认，不认写在哪一格）。 */
export function sizeFrame(raw: unknown, points: ReadonlyArray<readonly [number, number]>): Size | null {
  if (!points.length) return null
  const fits = (s: Size): boolean => points.every(([x, y]) => x >= 0 && y >= 0 && x <= s.width && y <= s.height)
  const seek = (v: unknown, depth: number): Size | null => {
    if (!isObj(v) || depth > 2) return null
    const width = numberOf(v.width), height = numberOf(v.height)
    if (width !== null && height !== null && width > 0 && height > 0 && fits({ width, height })) return { width, height }
    for (const x of Object.values(v)) { const found = seek(x, depth + 1); if (found) return found }
    return null
  }
  return seek(raw, 0)
}

// ───────── 别的编号列 ─────────
const singular = (w: string): string => (/ies$/.test(w) ? w.replace(/ies$/, 'y') : /(s|x|z|ch|sh)es$/.test(w) ? w.replace(/es$/, '') : w.replace(/s$/, ''))
const wordsOf = (s: string): string[] => s.replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean)
/** 列名说的是不是这张表：region_id、parentRegionId 说的是 regions。没带编号字样的不算。 */
export function columnNames(col: string, table: string): boolean {
  const c = wordsOf(col), t = wordsOf(table)
  if (!/^ids?$/.test(c.at(-1) ?? '') || !t.length) return false
  const own = c.slice(0, -1), want = [...t.slice(0, -1), singular(t.at(-1)!)]
  return own.length >= want.length && want.every((w, i) => singular(own[own.length - want.length + i]!) === w)
}
const CATEGORY = /^(cat|category|categories|type|group|kind|class)$/
const idsIn = (v: unknown): Array<string | number> => (Array.isArray(v) ? v.filter(scalar) : scalar(v) ? [v] : [])

/** 一行带着的 GeoJSON 图形（一个，或者一串）→ 一个几何。 */
function shapeOf(v: unknown): Geometry | null {
  const all: Geometry[] = []
  const add = (x: unknown): void => { if (Array.isArray(x)) { x.forEach(add); return } if (!isGeoJson(x)) return; const g = x as Doc; if (g.type === 'FeatureCollection') { (Array.isArray(g.features) ? g.features : []).forEach(add) } else if (g.type === 'Feature') add(g.geometry); else all.push(g as unknown as Geometry) }
  add(v)
  return all.length > 1 ? { type: 'GeometryCollection', geometries: all } : all[0] ?? null
}
const holdsShape = (v: unknown): boolean => (Array.isArray(v) ? v.length > 0 && v.every((x) => isGeoJson(x)) : isGeoJson(v))

const IMAGE = /\.(png|jpe?g|webp|gif|svg|avif|bmp)$/i
/** 这份文件写明引用的图片：图标列（可以不写扩展名），files = 写着图片文件名的那几段字；base = 最外层写的那一张底图。 */
export function imageRefs(raw: unknown): { base: string; icons: Set<string>; files: Set<string> } {
  const icons = new Set<string>(), files = new Set<string>(), last = (s: string): string => s.split(/[\\/]/).pop()!.trim()
  const top = isObj(raw) ? [...new Set(Object.values(raw).filter((v): v is string => typeof v === 'string' && v.length < 300 && IMAGE.test(v.trim())))] : []
  const base = top.length === 1 ? last(top[0]!) : ''
  const walk = (v: unknown, key: string): void => {
    if (typeof v === 'string') { if (/icon|image|img|marker|sprite/i.test(key) && v.trim() && v.length < 300) icons.add(last(v)); if (/\.(png|jpe?g|webp|gif|svg|avif|bmp)\b/i.test(v)) files.add(v); return }
    if (Array.isArray(v)) { for (const x of v) walk(x, key); return }
    if (isObj(v)) for (const [k, x] of Object.entries(v)) walk(x, k)
  }
  walk(raw, '')
  return { base, icons, files }
}

// ───────── 在线底图：文件里写着完整的瓦片网址 ─────────
/** 网址里有 {z}、{x}、{y}（或 {-y}）就是瓦片；旁边写的级别、范围、署名照用。没写网站的不替它补。 */
export function tileSets(raw: unknown): { items: CatalogItem[]; partial: string[] } {
  const items: CatalogItem[] = [], partial: string[] = [], seen = new Set<string>()
  const walk = (v: unknown, depth: number): void => {
    if (Array.isArray(v)) { if (depth < 5) v.slice(0, 50).forEach((x) => walk(x, depth + 1)); return }
    if (!isObj(v) || depth > 5) return
    const near = (re: RegExp): unknown => Object.entries(v).find(([k]) => re.test(plain(k)))?.[1]
    for (const x of Object.values(v)) {
      if (typeof x !== 'string' || !/\{z\}/i.test(x) || !/\{x\}/i.test(x) || !/\{-?y\}/i.test(x)) { if (x && typeof x === 'object') walk(x, depth + 1); continue }
      const url = x.trim()
      if (seen.has(url)) continue
      seen.add(url)
      if (!/^https?:\/\/[^/{]/i.test(url)) { partial.push(url); continue }
      const lo = numberOf(near(/^minzoom$/)), hi = numberOf(near(/^maxzoom$/)), bounds = near(/^bounds$/), tms = /\{-y\}/.test(url) || near(/^tms$/) === true || near(/^scheme$/) === 'tms'
      const { service, problems } = describeTiles(tms ? 'tms' : 'xyz', { ...(lo !== null ? { minzoom: lo } : {}), ...(hi !== null ? { maxzoom: hi } : {}), ...(Array.isArray(bounds) ? { bounds } : {}), ...(text(near(/^attribution$/)) ? { attribution: near(/^attribution$/) } : {}) }, expandSubdomains(url, near(/^subdomains$/)))
      // 没写署名不算没读出来，记在整份文件的说明里
      const bad = problems.filter((x) => !!service.attribution || !x.includes('署名'))
      items.push({ key: `tiles-${items.length}`, name: text(near(/^(name|title|label)$/)) || '底图', kind: `${service.scheme.toUpperCase()} 在线瓦片`, what: 'picture', count: null, detail: { service }, ...(bad.length ? { problems: bad } : {}) }) // 好几份是几选一，不是上下叠着：不写 baseOrder
    }
  }
  walk(raw, 0)
  return { items, partial }
}

export interface PlacesRead { items: CatalogItem[]; objects: Map<string, Array<{ id: string; value: unknown }>>; root: Doc; problems: string[] }
const refsText = (t: JsonTable, col: string): string => `${t.name}（${col}）`
/** 普通的一张表 → 目录项。 */
export function tableItem(t: JsonTable, extra: Record<string, unknown> = {}, named: Namer = titleOf): CatalogItem {
  const rows = t.rows.map((r) => r.value), title = named(rows, t.group), field = title?.join('_')
  return { key: t.key, name: t.name, kind: '记录', what: 'thing', count: rows.length, detail: { geometryFields: [], idSource: t.rows[0]?.id.startsWith('#') ? 'index' : 'id', columns: [...new Set(rows.flatMap((r) => Object.keys(r)))].map((k) => ({ key: k, name: k })), propertyKeys: [...new Set(rows.flatMap((r) => Object.keys(r)))], ...(field ? { naming: { field, by: 'reader', ...(title!.length > 1 ? { path: [...title!] } : {}) } } : {}), ...extra } }
}
export const featureRow = (id: string, properties: Doc, geometry: Geometry | null = null): { id: string; value: SourceObject['value'] } => ({ id, value: { type: 'Feature', properties, geometry } })

/** 每一行都指着一张图（不是图标），别的字只有名字：写的是底图怎么摆。 */
const pictureRows = (rows: readonly Doc[]): boolean => rows.length > 0 && rows.every((r) => {
  const words = Object.entries(r).filter((e): e is [string, string] => typeof e[1] === 'string' && e[1] !== '')
  const isPicture = ([k, v]: [string, string]): boolean => IMAGE.test(v.trim()) && !/icon|sprite|marker|thumb/i.test(k)
  return words.some(isPicture) && words.every((e) => isPicture(e) || TITLES.includes(e[0].toLowerCase()))
})

export function readPlaces(raw: Doc): PlacesRead {
  // 写着瓦片网址的那一组是底图，不是记录
  const tables = jsonTables(raw).filter((t) => !tileSets(t.rows.map((r) => r.value)).items.length), named = namerOf(raw), places = tables.flatMap((t) => placeOf(t, named) ?? []), problems: string[] = [], online = tileSets(raw), items: CatalogItem[] = [...online.items], objects: PlacesRead['objects'] = new Map()
  if (online.items.some((i) => !(i.detail.service as { attribution: string | null }).attribution)) problems.push('在线底图没写署名：公开给别人看以前，自己补上图是谁的')
  if (online.partial.length) problems.push(`底图网址不完整（没写是哪个网站）：${online.partial.join('、')}。要用的话自己贴完整的网址`)
  const ids = new Map(tables.map((t) => [t.key, new Set(t.rows.map((r) => r.id))]))
  const own = (t: JsonTable, col: string): string[] | null => { const v = t.rows.flatMap((r) => idsIn(r.value[col]).map(String)); return v.length ? v : null }
  const found = (t: JsonTable, col: string, to: JsonTable): boolean => { const v = own(t, col), set = ids.get(to.key)!; return !!v && v.every((x) => set.has(x)) }
  const cols = (t: JsonTable): string[] => [...new Set(t.rows.slice(0, 200).flatMap((r) => Object.keys(r.value)))]
  const categoryOf = (t: PlaceTable): { col: string; table: JsonTable | null } | null => {
    const fits = cols(t).filter((c) => (c === t.group || wordsOf(c).some((w) => CATEGORY.test(w))) && most(t.rows, (r) => scalar(r.value[c])))
    const named = (o: JsonTable): boolean => !!titleOf(o.rows.map((r) => r.value))
    for (const col of fits.sort((a, b) => Number(b === t.group) - Number(a === t.group))) { const table = tables.filter((o) => o !== t && o.rows.length < t.rows.length && named(o) && found(t, col, o)).sort((a, b) => Number(columnNames(col, b.name)) - Number(columnNames(col, a.name)))[0]; if (table) return { col, table } }
    // 没有那张表：来来回回就那么几种的编号，照原样当分类，不编名字
    const bare = t.group ?? fits.find((c) => { const n = new Set(t.rows.map((r) => String(r.value[c]))).size; return n > 1 && t.rows.length >= n * 2 })
    return bare ? { col: bare, table: null } : null
  }
  const refsOf = (t: JsonTable, skip?: string): Doc => {
    const refs = cols(t).filter((c) => c !== skip).flatMap((col) => { const to = tables.filter((o) => columnNames(col, o.name) && found(t, col, o)); return to.length === 1 ? [{ col, to: to[0]!.key, role: col, back: refsText(t, col) }] : [] })
    return refs.length ? { refs } : {}
  }
  const frame = frameOf(raw), root: Doc = {}, sorting = new Set<string>()
  // 没写两个角的：看有没有一组长宽装得下全部地点
  const size = frame ? null : sizeFrame(raw, places.flatMap((p) => p.rows.flatMap((r) => { const q = 'pair' in p.at ? pairOf(p.at.pair.map((k) => at(r.value, k))) : pairOf(at(r.value, p.at.array)); return q ? [q] : [] })))
  for (const t of tables) {
    const p = places.find((x) => x.key === t.key), region = cols(t).find((c) => t.rows.filter((r) => r.value[c] !== undefined && r.value[c] !== null).length > 0 && t.rows.every((r) => r.value[c] === undefined || r.value[c] === null || holdsShape(r.value[c])))
    if (!p) {
      const item = tableItem(t, refsOf(t)), geo = region ? t.rows.map((r) => shapeOf(r.value[region])) : []
      objects.set(t.key, t.rows.map((r, i) => { const { [region ?? '']: _shape, ...rest } = r.value; return featureRow(r.id, region ? rest : r.value, geo[i] ?? null) }))
      if (geo.some(Boolean)) { delete item.detail.geometryFields; item.kind = '区域'; item.detail.columns = (item.detail.columns as Array<{ key: string }>).filter((c) => c.key !== region); item.detail.placed = true; if (inDegrees(geo.filter(Boolean)) && places.some((x) => 'pair' in x.at && x.at.degrees)) { item.detail.frame = 'EPSG:4326'; item.detail.frameBy = 'default' } }
      // 底图设置不是地点资料：不为它放笔记
      if (pictureRows(t.rows.map((r) => r.value))) item.detail.usedAsCategory = true
      items.push(item)
      continue
    }
    const pos = p.at, xy = p.rows.map((r): Pair | null => ('pair' in pos ? pairOf(pos.pair.map((k) => at(r.value, k))) : pairOf(at(r.value, pos.array))))
    const cat = categoryOf(p), item = tableItem(p, refsOf(p, cat?.col), named)
    if (cat?.table) sorting.add(cat.table.key)
    delete item.detail.geometryFields
    item.kind = '地点'; item.detail.placed = true
    if (cat) {
      const rows = cat.table?.rows ?? [...new Set(p.rows.map((r) => r.value[cat.col]))].filter(scalar).map((v) => ({ id: String(v), value: {} as Doc })), title = cat.table && titleOf(rows.map((r) => r.value)), pick = (v: Doc, re: RegExp): string => { const k = Object.keys(v).find((x) => re.test(x) && text(v[x])); return k ? text(v[k]) : '' }
      const list = rows.map((r, order) => ({ id: r.id, name: (title && text(at(r.value, title))) || r.id, color: /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(pick(r.value, /colou?r/i)) ? pick(r.value, /colou?r/i) : '', order, ...(pick(r.value, /^(icon|image|img|sprite)/i) ? { icon: pick(r.value, /^(icon|image|img|sprite)/i).split(/[\\/]/).pop()! } : {}) }))
      item.detail.category = { field: cat.col, list, ...(list.every((c) => !c.color) ? { spread: true } : {}) }
      if (list.some((c) => 'icon' in c)) item.detail.categoryIconFiles = true
    }
    let place = (q: Pair): Pair => q
    if (frame) {
      // 位置数组、角的写法是先横还是先竖：写明了照写的；没写明看哪一种装得下
      const inside = (yx: boolean): number => { const f = (q: Pair): Pair => (yx ? [q[1], q[0]] : q), [a, b] = [f(frame.a), f(frame.b)]; return xy.filter((q) => { if (!q) return false; const [x, y] = 'pair' in pos ? q : f(q); return x >= Math.min(a[0], b[0]) && x <= Math.max(a[0], b[0]) && y >= Math.min(a[1], b[1]) && y <= Math.max(a[1], b[1]) }).length }
      const yx = frame.order ? frame.order === 'yx' : inside(true) > inside(false), turn = (q: Pair): Pair => (yx ? [q[1], q[0]] : q)
      const a = turn(frame.a), b = turn(frame.b), width = Math.abs(b[0] - a[0]), height = Math.abs(b[1] - a[1])
      // 两个角的先后就是方向。横竖都反着写的只说明上面大下面小：地图没有往左数的，照字面左右翻过来就镜像了（拿真实底图对过）
      const left = b[0] < a[0] && b[1] < a[1] ? b[0] : a[0], right = left === a[0] ? b[0] : a[0]
      place = (q) => { const [x, y] = 'pair' in pos ? q : turn(q); return [(x - left) / (right - left) * width + 0, (y - a[1]) / (b[1] - a[1]) * height + 0] }
      Object.assign(item.detail, { coords: 'pixel', pixelFrame: { width, height }, frameFill: true, ...(frame.named ? {} : { direction: 'unknown' }) })
      root.frame = { width, height }
      if (!frame.named) problems.push(`「${t.name}」写了图幅的两个角，没写哪个在上：先按第一个是左上角放`)
    } else if ('pair' in pos && pos.degrees && inDegrees(xy.filter((q): q is Pair => !!q).map((q) => ({ type: 'Point', coordinates: q })))) Object.assign(item.detail, { frame: 'EPSG:4326', frameBy: 'default' })
    else if (size) { Object.assign(item.detail, { coords: 'pixel', pixelFrame: size, frameFill: true }); root.frame = size }
    else { item.detail.direction = 'unknown'; problems.push(`「${t.name}」没写图幅，也没写上下方向：先按上面大、下面小放`) }
    const none = xy.filter((q) => !q).length
    if (none) problems.push(`「${t.name}」有 ${none} 个地点没写位置，画不到图上，资料照样能看`)
    objects.set(t.key, p.rows.map((r, i) => featureRow(r.id, r.value, xy[i] ? { type: 'Point', coordinates: place(xy[i]!) } : null)))
    items.push(item)
  }
  const head = [raw, ...Object.values(raw).filter(isObj)].map((v) => text(v.title) || text(v.name)).find(Boolean)
  // 只用来给地点分类的小表：导入时默认不为它放笔记
  // 给分类表再分大类的那张（分类表的列指着它、行数更少）也是
  for (const key of sorting) { const t = tables.find((x) => x.key === key)!; for (const r of (refsOf(t).refs as Array<{ to: string }> | undefined) ?? []) if (tables.find((x) => x.key === r.to)!.rows.length < t.rows.length) sorting.add(r.to) }
  for (const it of items) if (sorting.has(it.key)) it.detail.usedAsCategory = true
  return { items, objects, root: { ...root, ...(head ? { title: head } : {}), ...(imageRefs(raw).base ? { wantBase: imageRefs(raw).base } : {}) }, problems }
}
