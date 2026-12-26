// 关联的加、改、去掉，和东西被删（断开）、被复制时跟着走（单元 3 §2.1、§2.4）。纯函数：收地图块，交回新的地图块和「怎么还回去」。
//   一条关联两头算同一条：钥匙是两头排好序拼起来，从哪头加、从哪头改都一样。
//   存在三种地方：map.relLinks（新加的都在这）；地点、地图自己的 relatedPlaces / links / images（以前加的，没写说明就留在原处）。
//   只动要动的那几行：别的行，连读不懂的，都是原来那个对象。
import { legacyEdits, legacyRefsOf, presentRef } from './content/legacy-objects'
import { MAP_FLAG } from './data'
import { layerSceneResolver, onTableLayer } from './layer-scene'
import { putRawFeature, rawFeature, setFeatureProps } from './content/write'
import { withSceneFlag } from './scene-flag'
import { readRelLink, type AssetUse, type RelLink, type RelSaid } from './note-links'
import { refKey, spotOf, wholeOf, type ExtRef, type HolderRef, type TargetRef } from './refs'
import { DELETED, editKey, parseEditKey, settingOf, useKeyOf, type SourceDoc } from './sources/records'
import { parseSourceLayerId, sourceLayerId } from './content/views'
import { useShowsEditItem } from './content/source-split'

type Row = Record<string, unknown>
const isObject = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : [])
const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b)

export type RelTo = TargetRef | { kind: 'url'; url: string; title?: string } | { kind: 'asset'; src: string; use?: AssetUse; name?: string; mime?: string }
export interface Rel extends RelSaid {
  /** 存着的样子：谁记的、记的是谁。 */
  a: HolderRef | ExtRef; to: RelTo
  /** 从问的这一头看过去，对方是谁。 */
  other: RelTo
  /** 对方指着这里的哪一层楼、哪一处；整个 = null。 */
  here: string | null
  /** 第几个加的。 */
  at: number
}
export interface RelEnv {
  /** 地点、地图自己的那几格（地点 = 改过以后的 properties，地图 = 插件自己的 flags）；没有 = null。 */
  props: (h: HolderRef) => Row | null
  /** 自己的 relatedPlaces 里写着这个东西的地点、地图。 */
  from: (h: TargetRef) => HolderRef[]
}

/** 对方的键：东西 = refKey，网址 = url:…，图片和文件 = asset:…。 */
export const relToKey = (t: RelTo): string => (t.kind === 'url' ? `url:${t.url}` : t.kind === 'asset' ? `asset:${t.src}` : t.kind === 'ext' ? t.ext : refKey(t))
const pairOf = (a: HolderRef | ExtRef, to: RelTo): string => JSON.stringify([refKey(a), relToKey(to)].sort())

// ───── relatedPlaces 里的写法（图层/要素、scene:地图、ext:…） ─────
const placeRef = (k: string): TargetRef | null => { const i = k.indexOf('/'); return k.startsWith('scene:') ? { kind: 'scene', scene: k.slice(6) } : k.startsWith('ext:') ? { kind: 'ext', ext: k } : i > 0 ? { kind: 'feature', layer: k.slice(0, i), feature: k.slice(i + 1) } : null }
const wordOf = (t: TargetRef): string => (t.kind === 'scene' ? `scene:${t.scene}` : t.kind === 'feature' ? `${t.layer}/${t.feature}` : t.kind === 'ext' ? t.ext : '')
const isNative = (h: TargetRef): boolean => h.kind === 'feature' || h.kind === 'scene'
type Field = 'relatedPlaces' | 'links' | 'images' | 'libRefs'
/** 原生格子里的一件 → 搬到 relLinks 时的那一行（多出来的格子原样带着）。 */
function moved(holder: HolderRef, field: Field, v: unknown): RelLink | null {
  if (field === 'relatedPlaces') { const to = typeof v === 'string' ? placeRef(v) : null; return to ? { holder, type: 'entity', to } : null }
  if (!isObject(v)) return null
  if (field === 'links') { const { url, title, id, ...more } = v; return readRelLink({ holder, type: 'url', url, title, id, ...more }) }
  const { src, title } = v
  return readRelLink({ holder, type: 'asset', src, use: 'reference', name: title })
}
const toOf = (l: RelLink): RelTo => (l.type === 'entity' ? l.to : l.type === 'url' ? { kind: 'url', url: l.url, ...(l.title ? { title: l.title } : {}) } : { kind: 'asset', src: l.src, use: l.use, ...(l.name ? { name: l.name } : {}), ...(l.mime ? { mime: l.mime } : {}) })

interface Hit { rel: Rel; pair: string; row: RelLink; where: { native: HolderRef; field: Field; value: unknown } | { index: number } }
/** 和这个东西有关的每一处，两头都查；次序 = 自己格子里的、别人格子里的、relLinks 的先后。 */
function hitsOf(map: Row, env: RelEnv, given: HolderRef): Hit[] {
  const h = presentRef(map, given) as HolderRef
  const me = new Set([h, ...legacyRefsOf(map.sources, h)].map(refKey)), out: Hit[] = []
  const canon = (t: RelTo): RelTo => (t.kind === 'feature' ? presentRef(map, t) as RelTo : t)
  const add = (row: RelLink, where: Hit['where']): void => {
    const to = canon(toOf(row)), holder = canon(row.holder as RelTo) as HolderRef, mine = me.has(refKey(row.holder)), back = !mine && row.type === 'entity' && me.has(refKey(wholeOf(row.to)))
    if (!mine && !back) return
    out.push({ row, where, pair: pairOf(mine ? h : holder, to), rel: { a: holder, to, other: mine ? to : holder, here: mine || row.type !== 'entity' ? null : spotOf(row.to), at: out.length, ...(row.say ? { say: row.say } : {}), ...(row.secret ? { secret: true } : {}) } })
  }
  const native = (o: HolderRef, fields: readonly Field[]): void => { const p = env.props(o); if (p) for (const field of fields) for (const value of list(p[field])) { const row = moved(o, field, value); if (row) add(row, { native: o, field, value }) } }
  if (isNative(h)) native(h, ['relatedPlaces', 'links', 'images'])
  for (const old of legacyRefsOf(map.sources, h)) native(old, ['relatedPlaces', 'links', 'images']) // 以前直接记在旧数据层那一件上的
  for (const o of env.from(h)) if (!me.has(refKey(o))) native(o, ['relatedPlaces'])
  list(map.relLinks).forEach((x, index) => { const row = readRelLink(x); if (row) add(row, { index }) })
  return out
}
/** 一个东西的关联。同一条存了两份的合成一条：说明取有字的那条，都有字取先加的；有一份是秘密就是秘密。 */
export function relsIn(map: Row, env: RelEnv, h: HolderRef): Rel[] {
  const out = new Map<string, Rel>()
  for (const { rel, pair } of hitsOf(map, env, h)) {
    const was = out.get(pair)
    if (!was) { out.set(pair, rel); continue }
    if (!was.say && rel.say) was.say = rel.say
    if (rel.secret) was.secret = true
  }
  return [...out.values()]
}

// ───── 地点、地图自己的格子：从存档原样读 ─────
//   不看画布上打开了哪些图层：没打开过的地图、限知下设成秘密的地点也要算，看不看得见由 linksOf 的 visible 管。
interface NativeRow { holder: HolderRef; scene: string; props: Row }
interface Native { rows: NativeRow[]; byKey: Map<string, NativeRow>; back: Map<string, HolderRef[]> }
const wordsOf = (v: unknown): string[] => list(v).filter((k): k is string => typeof k === 'string' && !!k)
const OWN = ['relatedPlaces', 'links', 'images', 'libRefs'] as const
const filled = (p: unknown): p is Row => isObject(p) && OWN.some((k) => list(p[k]).length > 0)
function readNative(map: Row): Native {
  const rows: NativeRow[] = []
  for (const s of list(map.scenes)) if (isObject(s) && isObject(s.flags) && filled(s.flags[MAP_FLAG])) rows.push({ holder: { kind: 'scene', scene: String(s._id) }, scene: String(s._id), props: s.flags[MAP_FLAG] as Row })
  for (const l of list(map.layers)) if (isObject(l) && isObject(l.data)) for (const f of list(l.data.features)) if (isObject(f) && filled(f.properties)) rows.push({ holder: { kind: 'feature', layer: String(l.id), feature: String(f.id) }, scene: String(l.scene), props: f.properties })
  // 来源里的对象：用户加的都记在这份来源的修改里；同一份来源放在几张图上，每张图上的都算
  for (const s of list(map.sources)) if (isObject(s) && isObject(s.edits)) for (const [k, e] of Object.entries(s.edits)) {
    const at = isObject(e) && !e[DELETED] && filled(e.properties) ? parseEditKey(k) : null
    if (at) for (const u of list(s.uses)) if (isObject(u) && u.as === 'data' && typeof u.scene === 'string' && useShowsEditItem(u as never, at.item)) rows.push({ holder: { kind: 'feature', layer: sourceLayerId(String(s.id), useKeyOf(u as never), at.item), feature: at.id }, scene: u.scene, props: (e as Row).properties as Row })
  }
  const byKey = new Map(rows.map((r) => [refKey(r.holder), r])), back = new Map<string, HolderRef[]>()
  for (const r of rows) for (const w of new Set(wordsOf(r.props.relatedPlaces))) { const l = back.get(w); if (l) l.push(r.holder); else back.set(w, [r.holder]) }
  return { rows, byKey, back }
}
let last: { scenes: unknown; layers: unknown; sources: unknown; made: Native } | null = null
/** scenes、layers、sources 三个都还是上次那个对象就不重翻。 */
function nativeOf(map: Row): Native {
  if (!last || last.scenes !== map.scenes || last.layers !== map.layers || last.sources !== map.sources) last = { scenes: map.scenes, layers: map.layers, sources: map.sources, made: readNative(map) }
  return last.made
}
export function relEnvOf(map: () => unknown): RelEnv {
  const now = (): Native => { const m = map(); return nativeOf(isObject(m) ? m : {}) }
  return { props: (h) => now().byKey.get(refKey(h))?.props ?? null, from: (t) => now().back.get(wordOf(t)) ?? [] }
}

/** 一份底本里，一个东西的关联写成一行一行的：以前存在地点、地图自己格子里的，和后来统一存的，合在一起；同一条存了两份的只列一次。 */
export function relRowsOf(map: Row, h: HolderRef): RelLink[] {
  const out = new Map<string, RelLink>()
  for (const { row, pair } of hitsOf(map, relEnvOf(() => map), h)) {
    const was = out.get(pair), say = was?.say || row.say
    out.set(pair, { ...(was ?? row), ...(say ? { say } : {}), ...(was?.secret || row.secret ? { secret: true } : {}) })
  }
  return [...out.values()]
}

// ───── 改 ─────
interface Slot { before: unknown; after: unknown }
interface Cell { holder: HolderRef; raw: Slot; fields: Record<string, Slot> }
/** 改完的地图块，和还回去要用的：动过的那几格原来什么样、改成了什么样。 */
export interface RelPatch { map: Row; rel: Slot | null; cells: Cell[] }
const sceneOf = (map: Row, id: string): Row | null => (list(map.scenes).find((s) => isObject(s) && s._id === id) as Row | undefined) ?? null
const rawCell = (map: Row, h: HolderRef): unknown => (h.kind === 'feature' ? rawFeature(map, h.layer, h.feature) : h.kind === 'scene' ? sceneOf(map, h.scene)?.flags : null)
const onScene = (map: Row, id: string, fn: (s: Row) => Row): Row => ({ ...map, scenes: list(map.scenes).map((s) => (isObject(s) && s._id === id ? fn(s) : s)) })
const putField = (map: Row, h: HolderRef, field: string, v: unknown): Row => (h.kind === 'feature' ? setFeatureProps(map, h.layer, [h.feature], { [field]: v }) : h.kind === 'scene' ? onScene(map, h.scene, (s) => withSceneFlag(s, field, v)) : map)
const putRaw = (map: Row, h: HolderRef, v: unknown): Row => (h.kind === 'feature' ? putRawFeature(map, h.layer, h.feature, v as Row | null) : h.kind === 'scene' ? onScene(map, h.scene, (s) => ({ ...s, flags: v })) : map)
const putRows = (map: Row, rows: unknown): Row => { if (rows !== undefined) return { ...map, relLinks: rows }; const { relLinks: _none, ...rest } = map; return rest }

function apply(map: Row, env: RelEnv, drop: ReadonlyArray<Pick<Hit, 'where'>>, next: unknown[] | null): RelPatch {
  let out = map
  const cells: Cell[] = [], by = new Map<string, Array<{ holder: HolderRef; field: Field; value: unknown }>>()
  for (const { where: w } of drop) if ('native' in w) { const k = refKey(w.native), l = by.get(k) ?? []; l.push({ holder: w.native, field: w.field, value: w.value }); by.set(k, l) }
  for (const l of by.values()) {
    const holder = l[0]!.holder, p = env.props(holder) ?? {}, cell: Cell = { holder, raw: { before: rawCell(out, holder), after: null }, fields: {} }
    for (const field of new Set(l.map((x) => x.field))) {
      const gone = l.filter((x) => x.field === field), rest = list(p[field]).filter((v) => !gone.some((x) => x.value === v || same(x.value, v))), v = rest.length ? rest : undefined
      cell.fields[field] = { before: p[field], after: v }
      out = putField(out, holder, field, v)
    }
    cell.raw.after = rawCell(out, holder); cells.push(cell)
  }
  const rows = next && !(next === map.relLinks) ? { before: map.relLinks, after: next as unknown } : null
  return { map: rows ? putRows(out, next!) : out, rel: rows, cells }
}
/** 这一头对着 to 的那几处。指着整个 h 的、指着 h 某一层的都算；to 写了哪一层就只认那一层。 */
const against = (map: Row, env: RelEnv, h: HolderRef, to: RelTo): Hit[] => { const k = relToKey(to); return hitsOf(map, env, h).filter((x) => relToKey(x.rel.other) === k) }

/** 加几条：一律写 relLinks；哪头已经有就跳过，不能关联自己。 */
export function addRelsTo(map: Row, env: RelEnv, h: HolderRef, targets: readonly RelTo[]): RelPatch {
  const have = new Set(hitsOf(map, env, h).map((x) => x.pair)), add: RelLink[] = []
  for (const t of targets) {
    const pair = pairOf(h, t), whole = t.kind === 'url' || t.kind === 'asset' ? null : wholeOf(t)
    if (have.has(pair) || (whole && refKey(whole) === refKey(h))) continue
    const row = readRelLink(t.kind === 'url' ? { holder: h, type: 'url', url: t.url, title: t.title } : t.kind === 'asset' ? { holder: h, type: 'asset', src: t.src, use: t.use ?? 'attachment', name: t.name, mime: t.mime } : { holder: h, type: 'entity', to: t })
    if (!row) throw new Error(t.kind === 'url' ? '网址要以 http:// 或 https:// 开头' : '这个东西不能关联')
    have.add(pair); add.push(row)
  }
  return apply(map, env, [], add.length ? [...list(map.relLinks), ...add] : null)
}
/** 改说明、设秘密（空字、false = 去掉）。没写到的那一格不动。存了两份的并成一份；原来在地点、地图自己格子里的搬到 relLinks。 */
export function setRelTo(map: Row, env: RelEnv, h: HolderRef, to: RelTo, change: { say?: string; secret?: boolean }): RelPatch {
  const hits = against(map, env, h, to)
  if (!hits.length) throw new Error('这一条关联已经不在了')
  const rows = [...list(map.relLinks)] as unknown[], cut = new Set<number>(), drop: Hit[] = []
  let touched = false
  for (const pair of new Set(hits.map((x) => x.pair))) {
    const mine = hits.filter((x) => x.pair === pair), said = mine.find((x) => x.row.say)?.row.say ?? '', hidden = mine.some((x) => x.row.secret)
    const say = (change.say === undefined ? said : change.say.trim()), secret = change.secret === undefined ? hidden : change.secret
    if (say === said && secret === hidden) continue
    touched = true
    const keep = mine.find((x) => 'index' in x.where), base = (keep ?? mine[0]!)
    const { say: _s, secret: _q, ...bare } = { ...(keep ? rows[(keep.where as { index: number }).index] : base.row) as Row }
    for (const x of mine) for (const [k, v] of Object.entries(x.row)) if (!(k in bare) && k !== 'say' && k !== 'secret') bare[k] = v // 并掉的那一份多出来的格子（抄下来的网页正文）留着
    const row = { ...bare, ...(say ? { say } : {}), ...(secret ? { secret: true } : {}) }
    if (keep) rows[(keep.where as { index: number }).index] = row; else rows.push(row)
    for (const x of mine) if (x !== keep) { if ('index' in x.where) cut.add(x.where.index); else drop.push(x) }
  }
  return apply(map, env, drop, touched ? rows.filter((_, i) => !cut.has(i)) : null)
}
/**
 * 换成别的：在原来那几行上，只把等于 from 的那一头换掉，别的格子（指着哪一层楼、说明、秘密）不动，几行还是几行。
 * 换完和已有的是同一条了才并：有一份是秘密就是秘密，说明不一样的用“；”接起来，一个字不丢。原来在地点、地图自己格子里的搬到 relLinks。一次写入。
 */
export function swapRelTo(map: Row, env: RelEnv, h: HolderRef, from: RelTo, to: RelTo): RelPatch {
  const all = hitsOf(map, env, h), hits = all.filter((x) => relToKey(x.rel.other) === relToKey(from))
  if (!hits.length) throw new Error('这一条关联已经不在了')
  if (relToKey(from) === relToKey(to)) return { map, rel: null, cells: [] }
  if (to.kind === 'url' || to.kind === 'asset' || to.kind === 'ext') throw new Error('不能换成这个')
  if (refKey(wholeOf(to)) === refKey(h)) throw new Error('不能关联自己')
  const rows = [...list(map.relLinks)], cut = new Set<number>(), drop: Hit[] = [], stay = (x: Hit): Row => ('index' in x.where ? rows[x.where.index] : x.row) as Row
  const put = (x: Hit): Row => {
    if (x.row.type !== 'entity') throw new Error('不能换成这个')
    if (refKey(x.row.holder) === refKey(h)) return { ...stay(x), to }
    if (!spotOf(to)) return { ...stay(x), holder: to }
    if (spotOf(x.row.to)) throw new Error('这一条指着这里的某一层楼，对方就只能是整张地图，换一个再试') // 一行只记得下一头的楼层
    return { ...stay(x), holder: h, to }
  }
  const made = hits.map((x) => { const row = put(x); return { x, row, pair: pairOf(row.holder as HolderRef, row.to as TargetRef) } })
  for (const pair of new Set(made.map((m) => m.pair))) {
    const same = [...all.filter((x) => x.pair === pair && !hits.includes(x)).map((x) => ({ x, row: stay(x) })), ...made.filter((m) => m.pair === pair)]
    const keep = same.find((m) => 'index' in m.x.where) ?? same[0]!, say = [...new Set(same.map((m) => m.x.row.say ?? '').filter(Boolean))].join('；')
    const row = { ...keep.row, ...(say ? { say } : {}), ...(same.some((m) => m.x.row.secret) ? { secret: true } : {}) } as Row
    for (const m of same) for (const [k, v] of Object.entries(m.row)) if (!(k in row)) row[k] = v
    if ('index' in keep.x.where) rows[keep.x.where.index] = row; else rows.push(row)
    for (const m of same) if (m !== keep || !('index' in m.x.where)) { if ('index' in m.x.where) cut.add(m.x.where.index); else drop.push(m.x) }
  }
  return apply(map, env, drop, rows.filter((_, k) => !cut.has(k)))
}
/** 去掉：存在哪头、存了几份都一起去掉。tags = 以前绑在 h 上、指着同一条资料的标签，一起删。 */
export function dropRelTo(map: Row, env: RelEnv, h: HolderRef, to: RelTo, tags: readonly string[] = []): RelPatch {
  const hits = against(map, env, h, to), cut = new Set(hits.flatMap((x) => ('index' in x.where ? [x.where.index] : [])))
  const old = isNative(h) ? tags.map((value) => ({ where: { native: h, field: 'libRefs' as const, value } })) : []
  return apply(map, env, [...hits, ...old], cut.size ? list(map.relLinks).filter((_, i) => !cut.has(i)) : null)
}

// ───── 还回去：只动这一次动过的那几行，期间别处的改动不受影响 ─────
/** now 里去掉 to 没有的、补上 to 有而 from 没有的（放回原来的前一行后面）。没被别人动过就交回 to 本身。 */
export function putBackRows(now: unknown, from: unknown, to: unknown): unknown {
  if (same(now, from)) return to
  const left = list(to).map((x) => JSON.stringify(x)), extra = list(from).map((x) => JSON.stringify(x)).filter((x) => !left.includes(x))
  const had = new Set(list(from).map((x) => JSON.stringify(x))), out = list(now).filter((x) => !extra.includes(JSON.stringify(x)))
  list(to).forEach((x, i) => {
    const k = left[i]!
    if (had.has(k) || out.some((y) => JSON.stringify(y) === k)) return
    let at = 0
    for (let j = i - 1; j >= 0; j--) { const p = out.findIndex((y) => JSON.stringify(y) === left[j]); if (p >= 0) { at = p + 1; break } }
    out.splice(at, 0, x)
  })
  return out.length ? out : undefined
}
export function undoRel(map: Row, p: Pick<RelPatch, 'rel' | 'cells'>): Row {
  let out = p.rel ? putRows(map, putBackRows(map.relLinks, p.rel.after, p.rel.before)) : map
  for (const c of p.cells) {
    const now = rawCell(out, c.holder)
    if (now === undefined || (c.holder.kind === 'scene' && !sceneOf(out, c.holder.scene))) continue
    if (same(now, c.raw.after)) { out = putRaw(out, c.holder, c.raw.before); continue }
    const own = c.holder.kind === 'scene' ? (now as Row)[MAP_FLAG] : null
    for (const [field, s] of Object.entries(c.fields)) {
      const cur = c.holder.kind === 'scene' ? (isObject(own) ? own[field] : undefined) : featureField(now, field)
      out = putField(out, c.holder, field, putBackRows(cur, s.after, s.before))
    }
  }
  return out
}
/** 一条要素原样（手画的 = 整条；来源的 = 那条修改）里的一格。 */
function featureField(raw: unknown, field: string): unknown {
  if (!isObject(raw)) return undefined
  if (isObject(raw.properties)) return raw.properties[field]
  for (const v of Object.values(raw)) if (isObject(v) && isObject(v.properties)) return v.properties[field]
  return undefined
}

// ───── 东西被删了 ─────
/** 地图块里还有没有它。人物、物品、资料不归地图管，一律当在。 */
export function aliveIn(map: Row): (r: TargetRef) => boolean {
  const scene = layerSceneResolver(map)
  const scenesById = new Map<string, Row>()
  for (const x of list(map.scenes)) if (isObject(x) && typeof x._id === 'string') scenesById.set(x._id, x)
  const layersById = new Map<string, Set<string>>()
  for (const x of list(map.layers)) if (isObject(x) && typeof x.id === 'string') {
    const d = x.data, ids = new Set<string>()
    if (isObject(d)) for (const f of list(d.features)) if (isObject(f)) ids.add(String(f.id))
    layersById.set(x.id, ids)
  }
  const sourcesById = new Map<string, Row>(), tableSources = new Set<string>()
  for (const x of list(map.sources)) if (isObject(x) && typeof x.id === 'string') {
    sourcesById.set(x.id, x)
    if (list(x.uses).some((u) => isObject(u) && u.as === 'table')) tableSources.add(x.id)
  }
  const embeddedIds = new Map<string, Set<string>>()
  const hasEmbedded = (sid: string, field: string, id: string): boolean => {
    const k = `${sid}|${field}`
    let ids = embeddedIds.get(k)
    if (!ids) {
      ids = new Set<string>()
      for (const x of list(scenesById.get(sid)?.[field])) if (isObject(x) && typeof x._id === 'string') ids.add(x._id)
      embeddedIds.set(k, ids)
    }
    return ids.has(id)
  }
  return (asked) => {
    const r = presentRef(map, asked)
    if (r.kind === 'scene') return scenesById.has(r.scene)
    if (r.kind === 'embedded') return hasEmbedded(r.scene, r.field, r.id) && !legacyEdits(map.sources, r.scene)?.(r.field, r.id)?.removed
    if (r.kind !== 'feature') return r.kind !== 'ext'
    const src = parseSourceLayerId(r.layer)
    if (onTableLayer(r.layer) ? !src || !tableSources.has(src.source) : !scene(r.layer)) return false
    if (!src) return layersById.get(r.layer)?.has(r.feature) ?? false
    const s = sourcesById.get(src.source)
    if (s && isObject(s.view) && settingOf(s as unknown as SourceDoc, src.item, src.use).purged) return false // 这一层已经彻底删了
    const e = isObject(s?.edits) ? (s!.edits as Row)[editKey(src.item, r.feature)] : undefined
    return !(isObject(e) && !!e[DELETED])
  }
}
/**
 * 断开几样东西的关联：两头任一头是它的行去掉，别人自己格子里写着它的也去掉；两头都不留（驾驶员 2026-12-25）。
 * 只认 dead 说的这几样：以前留下的「已经不在了」的行、换文件没对上的，都不碰。
 */
export function cutRels(map: Row, dead: (r: TargetRef) => boolean): RelPatch {
  const env = relEnvOf(() => map), gone = (r: TargetRef): boolean => dead(wholeOf(r)), drop: Array<Pick<Hit, 'where'>> = []
  for (const { holder, props } of nativeOf(map).rows) for (const value of new Set(wordsOf(props.relatedPlaces))) { const to = placeRef(value); if (to && gone(to)) drop.push({ where: { native: holder, field: 'relatedPlaces', value } }) }
  const rows = list(map.relLinks), left = rows.filter((x) => { const l = readRelLink(x); return !l || !(gone(l.holder) || (l.type === 'entity' && gone(l.to))) })
  return apply(map, env, drop, left.length < rows.length ? left : null)
}
/** 会断开几条（同一条存了两份的算一条）。只数连着东西的，网址和文件是它自己的，不算。 */
export function countRels(map: Row, dead: (r: TargetRef) => boolean): number {
  const gone = (r: TargetRef): boolean => dead(wholeOf(r)), out = new Set<string>()
  const see = (l: RelLink | null): void => { if (l?.type === 'entity' && (gone(l.holder) || gone(l.to))) out.add(pairOf(l.holder, l.to)) }
  for (const { holder, props } of nativeOf(map).rows) for (const v of wordsOf(props.relatedPlaces)) see(moved(holder, 'relatedPlaces', v))
  for (const x of list(map.relLinks)) see(readRelLink(x))
  return out.size
}

/** relLinks 换成 rows（没有这一格 = undefined）。 */
export const withRows = (map: Row, rows: unknown): Row => (rows === map.relLinks ? map : putRows(map, rows))
/** 这一次写完，这几个地点里哪些没了（来源的 = 记了删除标记）。 */
export function lostFeatures(before: unknown, next: unknown, layer: string, ids: readonly string[]): TargetRef[] {
  if (!isObject(before) || !isObject(next)) return []
  const maybe = ids.filter((id) => { const a = rawFeature(next, layer, id); return !a || JSON.stringify(a).includes(DELETED) })
  if (!maybe.length) return []
  const was = aliveIn(before), now = aliveIn(next)
  return maybe.map((id): TargetRef => ({ kind: 'feature', layer, feature: id })).filter((r) => was(r) && !now(r))
}
// ───── 复制了几样东西 ─────
/** 副本也要有的那几行：两头任一头是它的都给副本加一行，说明和秘密一起；指着这次一起复制的，换成副本。pairs = 旧键 → 新键（图层/要素）。 */
export function rowsForCopies(map: Row, env: RelEnv, pairs: ReadonlyMap<string, string>): RelLink[] {
  const swap = <T extends TargetRef>(r: T): T | null => { if (r.kind !== 'feature') return null; const n = pairs.get(`${r.layer}/${r.feature}`), to = n ? placeRef(n) : null; return to as T | null }
  const out: RelLink[] = [], have = new Set<string>()
  const add = (l: RelLink): void => { const k = pairOf(l.holder, toOf(l)); if (!have.has(k)) { have.add(k); out.push(l) } }
  for (const x of list(map.relLinks)) {
    const l = readRelLink(x)
    if (!l) continue
    const a = swap(l.holder), b = l.type === 'entity' ? swap(l.to) : null
    if (a || b) add({ ...l, holder: a ?? l.holder, ...(l.type === 'entity' ? { to: b ?? l.to } : {}) } as RelLink)
  }
  // 别人自己的格子里写着它：副本那边另加一行（那个人的格子不动）
  for (const [old, now] of pairs) { const me = placeRef(old), copy = placeRef(now); if (me && copy) for (const o of env.from(me)) if (!swap(o)) add({ holder: copy as HolderRef, type: 'entity', to: o }) }
  return out
}
