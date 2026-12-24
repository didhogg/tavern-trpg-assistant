// 跨包身份（P8-5E E1，差额卡 6 + 规划裁决）：分次导入的地图包里，指向「另一个包」的关联不能留成裸旧编号，也不能凭名称 / 哈希 / 坐标认领。
//   来源身份   原来属于哪个战役、哪个对象：from = { campaign, saves, id }，对象首次出包时盖章，再导出（经第三库）保留不变。
//   来源上下文 它出自哪条存档线：saves = [导出时所在的存档, 它的祖先…]。同一战役的分支共用 campaign，所以只有「一方的存档是另一方的祖先或自己」才算同一条线上，兼容；
//              两条分支各自改过同一个对象（如 001 一个活着一个死了）= 不兼容，保持失联。
//   传输身份   一次导出的包号只标这一次传输，不当身份用。
//   当前身份   放入后各自新生成的对象编号（from 不变）。
//   包外的目标在导出时改写成 ext:<编码> 字符串（保留来源身份和目标种类，读不出来源 = campaign 为空，永不恢复）；之后某次导入让本战役里出现恰好一个兼容的对象，才换回本地编号。
//   重复导入（同一来源出现两份）、异源同号、跨分支无法证明、来源缺失：一律保持失联，用户用现有选择器明确重指。读取 / 恢复都是纯函数，不写库。
import { MAP_FLAG } from './data'
import { areaKey, areaTarget, mapLinks } from './note-tags'
import { readNoteLinks, readRelLinks, type RelLink } from './note-links'
import { REGION_UUID } from './feature-keys'
import { spotOf, type HolderRef, type TargetRef } from './refs'
import type { NameOf } from './lineage-names'
import type { BaseDocs } from './overlay'

type Doc = Record<string, unknown>
const isObject = (v: unknown): v is Doc => !!v && typeof v === 'object' && !Array.isArray(v)
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : [])
const list = (v: unknown): Doc[] => arr(v).filter(isObject) as Doc[]

export interface Lineage { campaign: string; saves: string[] }
export interface From extends Lineage { id: string }
export type ExtKind = 'scene' | 'feature' | 'note' | 'actor' | 'item'
const EXT_KINDS: readonly string[] = ['scene', 'feature', 'note', 'actor', 'item'] satisfies ExtKind[]
/** name = 离开时叫什么；以前的没有这一格。物品的 key 是“人物编号/物品编号”。 */
export interface Ext extends Lineage { kind: ExtKind; key: string; name?: string }
export const isPeople = (kind: ExtKind): boolean => kind === 'actor' || kind === 'item'

/** 两个来源上下文能不能算同一条线：同一战役，且一方当时所在的存档是另一方的祖先或自己。 */
export function compatible(a: Lineage, b: Lineage): boolean {
  if (!a.campaign || a.campaign !== b.campaign || !a.saves.length || !b.saves.length) return false
  return b.saves.includes(a.saves[0]!) || a.saves.includes(b.saves[0]!)
}

export const isExt = (v: unknown): boolean => typeof v === 'string' && v.startsWith('ext:')
export const extString = (l: Lineage | null, kind: ExtKind, key: string, name?: string | null): string => `ext:${encodeURIComponent(JSON.stringify([l?.campaign ?? '', l?.saves ?? [], kind, key, ...(name ? [name] : [])]))}`
export function parseExt(s: string): Ext | null {
  if (!isExt(s)) return null
  try {
    const v = JSON.parse(decodeURIComponent(s.slice(4))) as unknown
    if (!Array.isArray(v) || (v.length !== 4 && v.length !== 5) || typeof v[0] !== 'string' || !Array.isArray(v[1]) || !v[1].every((x) => typeof x === 'string') || !EXT_KINDS.includes(String(v[2])) || typeof v[3] !== 'string' || !v[3] || (v.length === 5 && typeof v[4] !== 'string')) return null
    return { campaign: v[0], saves: v[1] as string[], kind: v[2] as ExtKind, key: v[3], ...(v[4] ? { name: v[4] as string } : {}) }
  } catch { return null }
}

export function readFrom(v: unknown): From | null {
  if (!isObject(v) || typeof v.campaign !== 'string' || !v.campaign || typeof v.id !== 'string' || !v.id || !Array.isArray(v.saves) || !v.saves.length || !v.saves.every((x) => typeof x === 'string')) return null
  return { campaign: v.campaign, saves: v.saves as string[], id: v.id }
}
const flagsOf = (o: Doc): Doc => (isObject(o.flags) && isObject(o.flags[MAP_FLAG]) ? o.flags[MAP_FLAG] as Doc : {})
const sceneFrom = (s: Doc): From | null => readFrom(flagsOf(s).from)
const noteFrom = (n: Doc): From | null => readFrom(flagsOf(n).from)
const layerFrom = (l: Doc): From | null => readFrom(l.from)
const withFlagFrom = (o: Doc, from: From): Doc => ({ ...o, flags: { ...(isObject(o.flags) ? o.flags : {}), [MAP_FLAG]: { ...flagsOf(o), from } } })
const idOf = (o: Doc): string => String(o._id ?? o.id ?? '')

/** 给这批东西盖来源章（已经有的保留，经第三库再导出不变）：场景、图层、笔记。 */
export function stampFrom(block: Doc, lin: Lineage): Doc {
  const mk = (id: string): From => ({ campaign: lin.campaign, saves: [...lin.saves], id })
  return {
    ...block,
    scenes: list(block.scenes).map((s) => (sceneFrom(s) ? s : withFlagFrom(s, mk(idOf(s))))),
    layers: list(block.layers).map((l) => (layerFrom(l) ? l : { ...l, from: mk(idOf(l)) })),
    journal: list(block.journal).map((n) => (noteFrom(n) ? n : withFlagFrom(n, mk(idOf(n))))),
  }
}

/** 换身份的回调：kind / key = 这一处写的是什么；ext = 它现在是 ext 串时的原文。返回新键（同一种类的本地键）或新的 ext 串；undefined = 不动。 */
type Key = (kind: ExtKind, key: string, ext?: string) => string | undefined
const SCENE_PREFIX = 'scene:'
/** 要素键 / scene:编号 → 种类和键。 */
const kindOfKey = (k: string): { kind: ExtKind; key: string } => (k.startsWith(SCENE_PREFIX) ? { kind: 'scene', key: k.slice(SCENE_PREFIX.length) } : { kind: 'feature', key: k })
const itemOf = (key: string): { actor: string; item: string } => { const i = key.indexOf('/'); return { actor: key.slice(0, i), item: key.slice(i + 1) } }
const keyOf = (kind: ExtKind, key: string): string => (kind === 'scene' ? `${SCENE_PREFIX}${key}` : key)

/**
 * 在地图块里「写着对象身份的地方」逐处换一遍（只走约定的字段，不碰整份 JSON 文本）：
 *   要素 properties（relatedPlaces[]、note、to[]）、传送区的目标、场景（journal、flags.relatedPlaces、Scene.notes 的 entryId）、来源 edits、笔记正文里的 {@area} 和 trpg: 链接、map.noteLinks、map.relLinks。
 *   fn(种类, 键) 返回新键就换，undefined 不动。导出时 fn 把包外的换成 ext；导入时 fn 把能证明的 ext 换回本地。
 */
export function retarget(block: Doc, fn: Key): Doc {
  const place = (k: unknown): unknown => {
    if (typeof k !== 'string' || !k) return k
    const e = isExt(k) ? parseExt(k) : null
    if (isExt(k) && !e) return k
    if (e && e.kind !== 'scene' && e.kind !== 'feature') return k // 这一格只放地点、地图
    const kk = e ? { kind: e.kind, key: e.key } : kindOfKey(k)
    const r = fn(kk.kind, kk.key, e ? k : undefined)
    return r === undefined ? k : isExt(r) ? r : keyOf(kk.kind, r)
  }
  const noteId = (k: unknown): unknown => {
    if (typeof k !== 'string' || !k) return k
    const e = isExt(k) ? parseExt(k) : null
    if (isExt(k) && (!e || e.kind !== 'note')) return k
    const r = fn('note', e ? e.key : k, e ? k : undefined)
    return r === undefined ? k : r
  }
  const sceneId = (k: unknown): unknown => {
    if (typeof k !== 'string' || !k) return k
    const e = isExt(k) ? parseExt(k) : null
    if (isExt(k) && (!e || e.kind !== 'scene')) return k
    return fn('scene', e ? e.key : k, e ? k : undefined) ?? k
  }
  /** 传送区的目标：包外的不能把 ext 写进 system（官方类只收区块编号，会被洗掉），从 system 里拿出来、记在这个行为自己的 flags 里；找得回时写回去。 */
  const behavior = (b: unknown): unknown => {
    if (!isObject(b) || !isObject(b.system)) return b
    const sys = b.system, many = Array.isArray(sys.destinations)
    const lost: Doc[] = []
    let changed = false
    const move = (u: unknown): string[] => {
      const m = typeof u === 'string' ? REGION_UUID.exec(u) : null
      if (!m) return typeof u === 'string' ? [u] : []
      const n = String(sceneId(m[2]))
      if (n === m[2]) return [u as string]
      changed = true
      if (isExt(n)) { lost.push({ ext: n, region: m[3]! }); return [] }
      return [`${m[1]}${n}${m[3]}`]
    }
    const kept = (many ? sys.destinations as unknown[] : [sys.destination]).flatMap(move)
    for (const x of arr(flagsOf(b).lostDestinations).filter(isObject) as Doc[]) {
      const n = sceneId(x.ext)
      if (isExt(n)) { lost.push(n === x.ext ? x : { ...x, ext: n }); continue }
      changed = true
      kept.push(`Scene.${String(n)}${String(x.region)}`)
    }
    if (!changed) return b
    const { lostDestinations: _old, ...mine } = flagsOf(b)
    return { ...b, system: { ...sys, ...(many ? { destinations: kept } : { destination: kept[0] ?? null }) }, flags: { ...(isObject(b.flags) ? b.flags : {}), [MAP_FLAG]: { ...mine, ...(lost.length ? { lostDestinations: lost } : {}) } } }
  }
  const props = (p: unknown): unknown => {
    if (!isObject(p)) return p
    let out = p
    const set = (k: string, v: unknown): void => { if (v !== p[k]) out = { ...out, [k]: v } }
    if (Array.isArray(p.relatedPlaces)) set('relatedPlaces', mapSame(p.relatedPlaces, place))
    if (Array.isArray(p.to)) set('to', mapSame(p.to, sceneId))
    if (Array.isArray(p.note)) set('note', mapSame(p.note, noteId))
    else if (typeof p.note === 'string') set('note', noteId(p.note))
    return out
  }
  const mapSame = (a: unknown[], f: (x: unknown) => unknown): unknown[] => { let out: unknown[] | null = null; a.forEach((x, i) => { const n = f(x); if (n !== x) (out ??= [...a])[i] = n }); return out ?? a }
  const areas = (s: string): string => (s.includes('{@area ') ? s.replace(/\{@area ([^|}]*)\|([^|}]+)\}/g, (all, t: string, k: string) => { const n = place(k); return n === k ? all : `{@area ${t}|${String(n)}}` }) : s)
  const areasIn = (v: unknown): unknown => {
    if (typeof v === 'string') return areas(v)
    if (Array.isArray(v)) return mapSame(v, areasIn)
    if (isObject(v)) { let out: Doc | null = null; for (const [k, x] of Object.entries(v)) { const n = areasIn(x); if (n !== x) (out ??= { ...v })[k] = n } return out ?? v }
    return v
  }
  /** 人物、物品：本地编号 ⇄ ext。交回 undefined = 不动。 */
  const people = (kind: 'actor' | 'item', key: string): string | undefined => {
    const e = isExt(key) ? parseExt(key) : null
    if (isExt(key) && e?.kind !== kind) return undefined
    const r = fn(kind, e ? e.key : key, e ? key : undefined)
    return r === key ? undefined : r
  }
  const textOf = (v: unknown): unknown => mapLinks(areasIn(v), (t) => {
    if (t.kind === 'person') { const n = people('actor', t.person); return n === undefined ? undefined : { kind: 'person', person: n } }
    if (t.kind === 'item') { const n = people('item', t.item ? `${t.actor}/${t.item}` : t.actor); return n === undefined ? undefined : isExt(n) ? { kind: 'item', actor: n, item: '' } : { kind: 'item', ...itemOf(n) } }
    if (t.kind === 'note' || t.kind === 'heading') { const n = noteId(t.note); return n === t.note ? undefined : { ...t, note: String(n) } }
    if (t.kind === 'embedded') { const n = sceneId(t.scene); return n === t.scene ? undefined : { ...t, scene: String(n) } }
    const key = areaKey(t), n = key === null ? null : place(key)
    return n === key || n === null ? undefined : areaTarget(String(n))
  })
  const layers = list(block.layers).map((l) => {
    if (!isObject(l.data) || !Array.isArray(l.data.features)) return l
    const feats = mapSame(l.data.features, (f) => (isObject(f) && isObject(f.properties) ? (() => { const p = props(f.properties); return p === f.properties ? f : { ...f, properties: p } })() : f))
    return feats === l.data.features ? l : { ...l, data: { ...l.data, features: feats } }
  })
  const scenes = list(block.scenes).map((s) => {
    let out: Doc = s
    if (typeof s.journal === 'string' && s.journal) { const n = noteId(s.journal); if (n !== s.journal) out = { ...out, journal: n } }
    const f = flagsOf(s)
    if (Array.isArray(f.relatedPlaces)) { const n = mapSame(f.relatedPlaces, place); if (n !== f.relatedPlaces) out = { ...out, flags: { ...(isObject(out.flags) ? out.flags : {}), [MAP_FLAG]: { ...f, relatedPlaces: n } } } }
    if (Array.isArray(s.notes)) { const n = mapSame(s.notes, (p) => (isObject(p) && typeof p.entryId === 'string' && p.entryId ? (() => { const e = noteId(p.entryId); return e === p.entryId ? p : { ...p, entryId: e } })() : p)); if (n !== s.notes) out = { ...out, notes: n } }
    if (Array.isArray(s.regions)) { const n = mapSame(s.regions, (r) => { if (!isObject(r) || !Array.isArray(r.behaviors)) return r; const b = mapSame(r.behaviors, behavior); return b === r.behaviors ? r : { ...r, behaviors: b } }); if (n !== s.regions) out = { ...out, regions: n } }
    return out
  })
  const sources = list(block.sources).map((s) => {
    if (!isObject(s.edits)) return s
    let changed = false
    const edits = Object.fromEntries(Object.entries(s.edits).map(([k, e]) => { if (!isObject(e) || !isObject(e.properties)) return [k, e]; const p = props(e.properties); if (p === e.properties) return [k, e]; changed = true; return [k, { ...e, properties: p }] }))
    return changed ? { ...s, edits } : s
  })
  const journal = list(block.journal).map((n) => {
    let changed = false
    const pages = arr(n.pages).map((p) => {
      if (!isObject(p) || !isObject(p.flags) || !isObject(p.flags[MAP_FLAG]) || p.flags[MAP_FLAG].entries === undefined) return p
      const e = textOf(p.flags[MAP_FLAG].entries)
      if (e === p.flags[MAP_FLAG].entries) return p
      changed = true
      return { ...p, flags: { ...p.flags, [MAP_FLAG]: { ...p.flags[MAP_FLAG], entries: e } } }
    })
    return changed ? { ...n, pages } : n
  })
  const refTo = (r: TargetRef): TargetRef => {
    const e = r.kind === 'ext' ? parseExt(r.ext) : null
    const at = e ? { kind: e.kind, key: e.key } : r.kind === 'scene' ? { kind: 'scene' as const, key: r.scene } : r.kind === 'feature' ? { kind: 'feature' as const, key: `${r.layer}/${r.feature}` } : r.kind === 'actor' ? { kind: 'actor' as const, key: r.actor } : r.kind === 'item' ? { kind: 'item' as const, key: `${r.actor}/${r.item}` } : null
    const n = at ? fn(at.kind, at.key, r.kind === 'ext' ? r.ext : undefined) : undefined
    if (!at || n === undefined) return r
    if (isExt(n)) return r.kind === 'ext' && r.ext === n ? r : { kind: 'ext', ext: n }
    if (at.kind === 'scene') return { ...(r.kind === 'scene' ? r : {}), kind: 'scene', scene: n } // 指着哪一层楼的那一格留着
    if (at.kind === 'actor') return { kind: 'actor', actor: n }
    if (at.kind === 'item') return { kind: 'item', ...itemOf(n) }
    const k = n.indexOf('/')
    return at.kind === 'feature' && k > 0 ? { kind: 'feature', layer: n.slice(0, k), feature: n.slice(k + 1) } : r
  }
  /** 两头都换。持有者出了这个战役的翻过来记；指着某一层楼的不翻，翻了就不知道是哪一层。 */
  const relOf = (l: RelLink): RelLink => {
    if (l.type !== 'entity') return l
    const holder = refTo(l.holder), to = refTo(l.to)
    if (holder === l.holder && to === l.to) return l
    return holder.kind === 'ext' && to.kind !== 'ext' && !spotOf(to) ? { ...l, holder: to as HolderRef, to: holder } : { ...l, holder: holder as HolderRef, to }
  }
  const out: Doc = { ...block, layers, scenes, sources, journal }
  if (Array.isArray(block.noteLinks)) out.noteLinks = readNoteLinks(block.noteLinks).map((l) => ({ ...l, note: String(noteId(l.note)) }))
  if (Array.isArray(block.relLinks)) out.relLinks = readRelLinks(block.relLinks).map(relOf)
  return out
}

/** 导出：把包外的目标改写成 ext。lin = 导出时所在的存档线（读不出 = null：改写成永不恢复的 ext）；targetFrom = 包外目标自己的来源身份（导出的战役里查得到才有，经第三库再导出时保持原始来源）。 */
export function externalize(block: Doc, lin: Lineage | null, targetFrom?: (kind: ExtKind, key: string) => From | null, nameOf?: NameOf): Doc {
  const scenes = new Set(list(block.scenes).map(idOf)), notes = new Set(list(block.journal).map(idOf)), layers = new Set(list(block.layers).map(idOf))
  const sources = list(block.sources).map((s) => `src.${String(s.id ?? '')}.`)
  return retarget(block, (kind, key, ext) => {
    if (ext) return undefined // 已经是 ext 的（上一次出包时就在包外）保持原样，来源身份不被覆盖
    const layer = key.slice(0, Math.max(0, key.indexOf('/')))
    // 人物、物品从来不跟着地图走
    const inside = !isPeople(kind) && (kind === 'scene' ? scenes.has(key) : kind === 'note' ? notes.has(key) : layers.has(layer) || sources.some((p) => key.startsWith(p)))
    if (inside) return undefined
    const f = targetFrom?.(kind, key), name = nameOf?.(kind, key)
    if (f) return extString(f, kind, f.id, name)
    return extString(lin, kind, key, name)
  })
}

/** 本战役里的对象按「来源身份」建的索引：自己盖过章的用 from，没盖过的（本战役自己建的）用当前存档线和自己的编号。交回：唯一的本地键 / null（没有）/ 'many'（不止一个）。
 *  人物、物品另要名字也一样：人物编号是存档里最大的号加一，读回旧存档再建人，同一个号会发给另一个人，那时存档线也算对得上。没有名字的不接，宁可不接不接错。 */
export function localIndex(block: Doc, here: Lineage | null, nameOf?: NameOf): (e: Ext) => string | null | 'many' {
  const own = (f: From | null, id: string): From | null => f ?? (here ? { campaign: here.campaign, saves: here.saves, id } : null)
  const scenes = list(block.scenes).map((s) => ({ from: own(sceneFrom(s), idOf(s)), id: idOf(s) }))
  const notes = list(block.journal).map((n) => ({ from: own(noteFrom(n), idOf(n)), id: idOf(n) }))
  const layers = list(block.layers).map((l) => ({ from: own(layerFrom(l), idOf(l)), id: idOf(l), features: new Set(arr(isObject(l.data) ? l.data.features : []).filter(isObject).map((f) => String((f as Doc).id ?? ''))) }))
  const pick = (ids: string[]): string | null | 'many' => (ids.length === 1 ? ids[0]! : ids.length ? 'many' : null)
  return (e) => {
    if (!e.campaign) return null
    if (isPeople(e.kind)) return here && e.name && compatible(e, here) && nameOf?.(e.kind, e.key) === e.name ? e.key : null
    const ok = (f: From | null, want: string): boolean => !!f && f.id === want && compatible(e, f)
    if (e.kind === 'scene') return pick(scenes.filter((s) => ok(s.from, e.key)).map((s) => s.id))
    if (e.kind === 'note') return pick(notes.filter((n) => ok(n.from, e.key)).map((n) => n.id))
    const at = e.key.indexOf('/')
    if (at < 0) return null
    const feature = e.key.slice(at + 1)
    return pick(layers.filter((l) => ok(l.from, e.key.slice(0, at)) && l.features.has(feature)).map((l) => `${l.id}/${feature}`))
  }
}

/** 导入之后：块里每个还没恢复的 ext，本战役里恰好有一个兼容的目标才换回本地编号；0 个或多于 1 个原样不动（失联，等明确重指）。 */
export function restoreExt(block: Doc, here: Lineage | null, nameOf?: NameOf): Doc {
  const find = localIndex(block, here, nameOf)
  return retarget(block, (_kind, _key, ext) => {
    const e = ext ? parseExt(ext) : null
    if (!e) return undefined
    const r = find(e)
    return r && r !== 'many' ? r : undefined
  })
}
/** ext 的失联原因（界面「失联」行的说明，不猜）：来源不明 / 目标所在的包还没导入或不兼容 / 不止一个候选。 */
export function extReason(e: Ext | null, find: (e: Ext) => string | null | 'many'): 'unknown-source' | 'missing' | 'ambiguous' | 'ok' {
  if (!e || !e.campaign) return 'unknown-source'
  const r = find(e)
  return r === 'many' ? 'ambiguous' : r === null ? 'missing' : 'ok'
}

/** 为什么连不上（稿 §5.9.14“对方不在这个战役”那张表）：关联、正文、提示条都写这一句。 */
export function extWhy(ext: string, find: (e: Ext) => string | null | 'many', here: Lineage | null): string {
  const e = parseExt(ext)
  if (!e || !e.campaign) return '不知道来自哪个战役'
  if (isPeople(e.kind)) {
    const what = e.kind === 'actor' ? '人物' : '物品'
    if (e.campaign !== here?.campaign) return `别的战役的${what}`
    return compatible(e, here) ? '没接上：改过名，或者已经删了' : `另一条存档里的${what}`
  }
  if (find(e) === 'many') return '有好几份，不知道是哪一份'
  return e.kind === 'note' ? '那篇笔记还没导入' : '那张地图还没导入'
}
/** 它叫什么；没记名字的写是什么。 */
const EXT_LABEL: Record<ExtKind, string> = { scene: '地图', feature: '地点', note: '笔记', actor: '人物', item: '物品' }
export const extName = (e: Ext | null): string => e?.name || (e ? EXT_LABEL[e.kind] : '别的包里的东西')

/** 一批图当成一整块换一遍，再各归各的。 */
function overDocs(all: readonly BaseDocs[], fn: Key): BaseDocs[] {
  return all.map((d) => {
    const block = retarget({ scenes: [d.scene], layers: d.layers, journal: d.notes, sources: d.sources, ...(d.links ? { noteLinks: d.links.notes, relLinks: d.links.rels } : {}) }, fn)
    const links = d.links ? { notes: arr(block.noteLinks) as Doc[], rels: arr(block.relLinks) as Doc[] } : undefined
    return { ...d, scene: list(block.scenes)[0]!, layers: list(block.layers), notes: list(block.journal), sources: list(block.sources), ...(links ? { links } : {}) }
  })
}
/** 只把人物、物品换成断链（存到地图库、从别的战役复制）：地点、地图留着原来的编号，一起放进战役时要靠它接上。 */
export const peopleOut = (docs: BaseDocs, lin: Lineage | null, nameOf?: NameOf): BaseDocs => overDocs([docs], (kind, key, ext) => (ext || !isPeople(kind) ? undefined : extString(lin, kind, key, nameOf?.(kind, key))))[0]!
/** 连着人物、物品的有几处：关联一条算一处，正文里一个引用算一处。away = 只数已经断开的。 */
export function countPeople(all: readonly BaseDocs[], away = false): number {
  let n = 0
  overDocs(all, (kind, _key, ext) => { if (isPeople(kind) && (!away || ext)) n++; return undefined })
  return n
}

/**
 * 放入之后：落地的这些图里，凡是指向「这一批以外」的裸旧编号（旧版本的包没有 ext、也不知道来源）一律改成「来源不明」的 ext，保留原键和失联原因，
 * 永不凭旧编号碰巧对上本战役的某个对象。这一批以内的引用已经由整批改号换成了新编号，不动。只处理传入的这些图，不碰战役里原有的内容。
 */
export function externalizeLanded(landed: readonly BaseDocs[]): BaseDocs[] {
  const scenes = new Set<string>(), layers = new Set<string>(), notes = new Set<string>(), srcPrefixes: string[] = []
  for (const d of landed) {
    scenes.add(idOf(d.scene)); for (const l of d.layers) layers.add(idOf(l)); for (const n of d.notes) notes.add(idOf(n))
    for (const s of d.sources) srcPrefixes.push(`src.${String(s.id ?? '')}.`)
  }
  const fn: Key = (kind, key, ext) => {
    if (ext) return undefined
    const layer = key.slice(0, Math.max(0, key.indexOf('/')))
    const inside = !isPeople(kind) && (kind === 'scene' ? scenes.has(key) : kind === 'note' ? notes.has(key) : layers.has(layer) || srcPrefixes.some((p) => key.startsWith(p)))
    return inside ? undefined : extString(null, kind, key)
  }
  return overDocs(landed, fn)
}
