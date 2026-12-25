// 换成别的文件：原来挂在对象上的东西怎么接过去（P8-rendering 单元 1，规划 §3「对象身份和换文件」）。纯函数，不碰存档、不读文件。
//   先定好谁对应谁（一份对应表），再用这一份表一次搬完：修改、笔记、关联、正文链接、队伍位置。
//   定对应的次序，前一条定了就不看后一条：
//     1 文件一个字节都没变      编号照旧
//     2 格式规范里写明是身份的编号（GeoJSON 外层 id、KML 的 id…），新旧两边都只出现一次
//     3 属性里的 id（或「种类加 id」）两边都只出现一次，并且形状一致，或者名字一致而且这个名字两边都只有一个
//     4 种类相同、形状一模一样，两边都只有一个
//     5 其余都不自动接：次序相同、名字相同只排到候选的最前面
//   第 3 条和第 4 条指向不同的对象时，也不自动接。旧文件的内容读不出来：一个都不自动接。
//   没接上的变成 lost 编号，原样留着（名字、种类、位置记在来源的 lost 表里），以后再换文件时还能指回去。
import { DELETED, editKey, parseEditKey, putSources, readSources, useKeyOf, type Doc, type LostObject, type SourceDoc } from './sources/records'
import { dropUse } from './file-ops'
import { layerPrefix } from './layer-scene'
import { refCollector, rekeyRefs, swapWhole, uniqueIds, type KeyPair } from './feature-keys'
import type { SourceUse } from './sources/types'
import { rerefs, retable } from './note-table'

/** 一个对象能拿来认身份的事实（调用方读文件的目录和对象得到，objectFact 算）。 */
export interface ObjectFact {
  id: string
  name: string
  /** 名字是文件里写的（不是拿编号充数）。 */
  named: boolean
  /** 几何类型 + 作者写的种类。 */
  type: string
  /** 格式规范里写明是身份的编号。 */
  outer?: string
  /** 属性里的 id。 */
  inner?: string
  /** 形状的指纹（坐标原样）；没有形状 = 没有。 */
  shape?: string
  at?: [number, number]
}
export interface ItemFacts { key: string; kind: string; objects: readonly ObjectFact[]; /** 外框，两份范围差很多时提醒用。 */ size: string | null }

const isObject = (v: unknown): v is Doc => !!v && typeof v === 'object' && !Array.isArray(v)
const idText = (v: unknown): string | undefined => (typeof v === 'string' && v ? v : typeof v === 'number' ? String(v) : undefined)
/** 一个缓存对象 → 事实。stable = 这个格式的外层编号是身份（读取器登记）。 */
export function objectFact(o: { id: string; value: unknown }, nameField: string | undefined, stable: boolean): ObjectFact {
  const v = isObject(o.value) ? o.value : {}, p = isObject(v.properties) ? v.properties : v, g = isObject(v.geometry) ? v.geometry : null
  const raw = nameField ? p[nameField] : undefined, name = typeof raw === 'string' && raw.trim() ? raw.trim() : typeof raw === 'number' ? String(raw) : ''
  const outer = stable ? idText(v.id) ?? idText(v._id) ?? (o.id.startsWith('#') ? undefined : o.id) : undefined
  const inner = idText(p.id), kind = ['type', 'kind', 'category', 'group'].map((k) => p[k]).find((x) => typeof x === 'string') as string | undefined
  let box: [number, number, number, number] | null = null
  const walk = (c: unknown): void => { if (!Array.isArray(c)) return; if (typeof c[0] === 'number' && typeof c[1] === 'number') { const [x, y] = c as [number, number]; box = box ? [Math.min(box[0], x), Math.min(box[1], y), Math.max(box[2], x), Math.max(box[3], y)] : [x, y, x, y] } else c.forEach(walk) }
  const all = (x: unknown): void => { if (isObject(x)) { walk(x.coordinates); if (Array.isArray(x.geometries)) x.geometries.forEach(all) } }
  all(g)
  const b = box as [number, number, number, number] | null
  return { id: o.id, name: name || o.id, named: !!name, type: `${g ? String(g.type) : ''}|${kind ?? ''}`, ...(outer ? { outer } : {}), ...(inner ? { inner } : {}), ...(b ? { shape: JSON.stringify([g!.type, g!.coordinates ?? g!.geometries]), at: [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2] as [number, number] } : {}) }
}

/** 一个挂了东西的旧对象。 */
export interface OldEdit {
  /** editKey(子层, 编号)。 */
  key: string
  item: string
  id: string
  /** 给用户看的名字（修改后的名字 > 原名字 > 编号）。 */
  name: string
  /** 带了几条笔记。 */
  notes: number
  /** 挂着什么：改名 / 改位置 / 笔记 / 关联 / 队伍 / 正文提到。 */
  what: string[]
  deleted: boolean
  /** 上一次换文件就没接上的。 */
  lost?: true
}
export interface ChooseItem extends OldEdit {
  /** 候选：新文件同一子层里还没被接走的对象；最像的排在最前。 */
  candidates: Array<{ id: string; name: string }>
}
export interface ReplacePlan {
  auto: OldEdit[]
  /** 自动接上的：旧对象（editKey）→ 新文件同一子层里的编号。 */
  matched: Record<string, string>
  choose: ChooseItem[]
  missing: OldEdit[]
  /** 新旧范围对不上的子层（给黄色提醒用）。 */
  resized: Array<{ item: string; from: string | null; to: string | null }>
}
/** 一项的处理：to = 接到新文件的哪个对象；keep = 先不接，保留原样；drop = 去掉对它的修改（挂着的笔记、关联仍留着）。 */
export type Decision = { to: { item: string; id: string } } | 'keep' | 'drop'
export type Decisions = Record<string, Decision>

/** 这份文件（这一处用途）里挂了东西的全部对象：改过的、挂了笔记 / 关联的、队伍站着的、正文和别处提到的、上一次没接上的。列出来的和搬走的是同一套遍历，不会漏。 */
export function heldObjects(raw: unknown, s: SourceDoc, use: SourceUse, names: (item: string, id: string) => string | undefined = () => undefined): OldEdit[] {
  // 里面的列表还当着表看的：指着表里的行的一起算
  const prefixes = [use, ...s.uses.filter((u) => u.as === 'table' && u !== use)].map((u) => layerPrefix(s.id, u)), out = new Map<string, OldEdit>()
  const row = (item: string, id: string): OldEdit => {
    const key = editKey(item, id)
    if (!out.has(key)) { const l = s.lost?.[key]; out.set(key, { key, item, id, name: l?.name ?? names(item, id) ?? id, notes: 0, what: [], deleted: false, ...(l ? { lost: true as const } : {}) }) }
    return out.get(key)!
  }
  const say = (r: OldEdit, t: string): void => { if (!r.what.includes(t)) r.what.push(t) }
  for (const [k, e] of Object.entries(s.edits ?? {})) {
    const at = parseEditKey(k)
    if (!at) continue
    const r = row(at.item, at.id), props = isObject(e.properties) ? e.properties : {}, note = props.note
    if (typeof props.name === 'string' && props.name) r.name = props.name
    if (e[DELETED]) { r.deleted = true; say(r, '删除了') }
    if (e.geometry) say(r, '改过位置')
    const keys = Object.keys(props).filter((x) => x !== 'note' && !x.startsWith('-='))
    if (keys.some((x) => /^(name|label|title|_label)$/i.test(x))) say(r, '改过名')
    if (keys.some((x) => !/^(name|label|title|_label)$/i.test(x))) say(r, '改过属性')
    r.notes += Array.isArray(note) ? note.length : typeof note === 'string' && note ? 1 : 0
  }
  for (const k of Object.keys(s.lost ?? {})) { const at = parseEditKey(k); if (at) row(at.item, at.id) }
  // 原件笔记改过、删过的记录也要跟着搬，不然换完文件删掉的又冒出来
  for (const [k, v] of Object.entries(s.notes ?? {})) { const at = parseEditKey(k); if (at) say(row(at.item, at.id), v === DELETED ? '删掉过原件的说明' : '改过原件的说明') }
  const mine = (key: string): OldEdit | null => {
    const prefix = prefixes.find((p) => key.startsWith(p))
    if (!prefix) return null
    const i = key.indexOf('/')
    if (i < 0) return null
    try { return row(decodeURIComponent(key.slice(prefix.length, i)), key.slice(i + 1)) } catch { return null } // 编号写坏了的：认不出是哪个对象
  }
  const seen = refCollector(raw)
  for (const { key, where } of seen) { const r = mine(key); if (!r) continue; if (where === 'note') r.notes++; else say(r, where === 'relation' ? '有关联' : where === 'party' ? '队伍在这里' : '别处提到它') }
  for (const r of out.values()) if (r.notes) say(r, `有 ${r.notes} 条笔记`)
  return [...out.values()]
}

const once = <T>(list: readonly T[], keyOf: (x: T) => string | undefined): Map<string, T | null> => { const m = new Map<string, T | null>(); for (const x of list) { const k = keyOf(x); if (k !== undefined) m.set(k, m.has(k) ? null : x) } return m }

/** 对号。old = null：旧文件的内容读不出来，没有东西可比。sameFile：原件一个字节都没变。 */
export function planReplace(held: readonly OldEdit[], old: readonly ItemFacts[] | null, neu: readonly ItemFacts[], sameFile = false): ReplacePlan {
  const plan: ReplacePlan = { auto: [], matched: {}, choose: [], missing: [], resized: [] }
  const newItem = new Map(neu.map((i) => [i.key, i])), oldItem = new Map((old ?? []).map((i) => [i.key, i]))
  for (const o of old ?? []) { const n = newItem.get(o.key); if (n && o.size !== n.size) plan.resized.push({ item: o.key, from: o.size, to: n.size }) }
  const left: OldEdit[] = [], taken = new Set<string>()
  const index = new Map<string, ReturnType<typeof indexOf>>()
  const indexOf = (o: readonly ObjectFact[], n: readonly ObjectFact[]) => {
    const pair = (k: (x: ObjectFact) => string | undefined): [Map<string, ObjectFact | null>, Map<string, ObjectFact | null>] => [once(o, k), once(n, k)]
    return { outer: pair((x) => x.outer), inner: pair((x) => x.inner), kinded: pair((x) => (x.inner ? `${x.type}\n${x.inner}` : undefined)), shape: pair((x) => (x.shape ? `${x.type}\n${x.shape}` : undefined)), name: pair((x) => (x.named ? x.name : undefined)), byId: new Map(o.map((x) => [x.id, x])) }
  }
  const both = ([a, b]: [Map<string, ObjectFact | null>, Map<string, ObjectFact | null>], k: string | undefined): ObjectFact | null => (k !== undefined && a.get(k) ? b.get(k) ?? null : null)
  const find = (e: OldEdit): string | null => {
    const o = oldItem.get(e.item), n = newItem.get(e.item)
    if (e.lost || !n) return null
    if (sameFile) return n.objects.some((x) => x.id === e.id) ? e.id : null
    if (!o || o.kind !== n.kind) return null
    if (!index.has(e.item)) index.set(e.item, indexOf(o.objects, n.objects))
    const ix = index.get(e.item)!, me = ix.byId.get(e.id)
    if (!me) return null
    const byOuter = both(ix.outer, me.outer)
    if (byOuter) return byOuter.id
    const cand = both(ix.inner, me.inner) ?? both(ix.kinded, me.inner ? `${me.type}\n${me.inner}` : undefined)
    const three = cand && ((!!me.shape && cand.shape === me.shape && cand.type === me.type) || (me.named && cand.name === me.name && both(ix.name, me.name) === cand)) ? cand : null
    const four = both(ix.shape, me.shape ? `${me.type}\n${me.shape}` : undefined)
    if (three && four && three !== four) return null
    return (three ?? four)?.id ?? null
  }
  for (const e of held) { const to = find(e), k = `${e.item}\n${to}`; if (to !== null && !taken.has(k)) { taken.add(k); plan.matched[e.key] = to; plan.auto.push(e) } else left.push(e) }
  for (const e of left) {
    const pool = (newItem.get(e.item)?.objects ?? []).filter((x) => !taken.has(`${e.item}\n${x.id}`))
    if (!pool.length) { plan.missing.push(e); continue }
    const was = oldItem.get(e.item)?.objects.find((x) => x.id === e.id), id = e.lost ? e.id.replace(/^lost:/, '') : e.id
    const score = (x: ObjectFact): number => (was?.shape && x.shape === was.shape ? 8 : 0) + (x.named && x.name === (was?.name ?? e.name) ? 4 : 0) + (x.id === id ? 2 : 0) + (was && x.type === was.type ? 1 : 0)
    plan.choose.push({ ...e, candidates: pool.map((x, i) => ({ x, i, s: score(x) })).sort((a, b) => b.s - a.s || a.i - b.i).map(({ x }) => ({ id: x.id, name: x.name })) })
  }
  return plan
}

/** 每一项的默认处理：自动接上的不用管；需要你选的 = 先不接、保留原样；新文件里没有的 = 保留。 */
export function defaultDecisions(plan: ReplacePlan): Decisions {
  const out: Decisions = {}
  for (const e of [...plan.choose, ...plan.missing]) out[e.key] = 'keep'
  return out
}
/** 换文件窗是不是只能写「尺寸提醒」（没有任何东西可对接）。 */
export const hasNothingToCarry = (plan: ReplacePlan): boolean => !plan.auto.length && !plan.choose.length && !plan.missing.length

export interface Carried { edits: Record<string, Doc>; lost: Record<string, LostObject>; notes: Record<string, string>; /** 对应表：旧对象 → 新编号（没接上的 = lost 编号）。 */ table: Array<{ item: string; from: string; to: { item: string; id: string } }> }
/**
 * 按对号结果算出新来源上的修改、没接上的表和对应表。
 * newIds = 新文件每个子层的全部真实编号：起 lost 编号要避开它们，和以前留下的 lost 编号。以前留下的撞上新文件的真实编号时，给以前留下的换号。
 */
export function carryOver(old: Pick<SourceDoc, 'edits' | 'lost' | 'notes'>, plan: ReplacePlan, decisions: Decisions, newIds: (item: string) => ReadonlySet<string>, oldFact: (item: string, id: string) => ObjectFact | undefined, fresh: () => string): Carried {
  const out: Carried = { edits: {}, lost: {}, notes: {}, table: [] }
  const keepMark = (from: string, to: string): void => { const v = old.notes?.[from]; if (v) out.notes[to] = v }
  const used = new Map<string, string>(), stay: OldEdit[] = []
  const land = (e: OldEdit, item: string, id: string): void => {
    const k = `${item}\n${id}`, other = used.get(k)
    if (other !== undefined) throw new Error(`「${other}」和「${e.name}」接到了同一个对象，请给其中一个换一个，或者先不接`)
    used.set(k, e.name)
    out.table.push({ item: e.item, from: e.id, to: { item, id } })
    if (old.edits?.[e.key]) out.edits[editKey(item, id)] = { ...old.edits[e.key]! }
    keepMark(e.key, editKey(item, id))
  }
  for (const e of plan.auto) land(e, e.item, plan.matched[e.key]!)
  for (const e of [...plan.choose, ...plan.missing]) {
    const d = decisions[e.key] ?? 'keep'
    if (d === 'keep' || d === 'drop') { stay.push(e); continue }
    if (d.to.item !== e.item || !newIds(d.to.item).has(d.to.id)) throw new Error(`「${e.name}」要接到的对象不在新文件里`)
    land(e, d.to.item, d.to.id)
  }
  for (const item of new Set(stay.map((e) => e.item))) {
    const mine = stay.filter((e) => e.item === item), before = mine.filter((e) => e.lost), now = mine.filter((e) => !e.lost), real = newIds(item)
    // 以前留下的先占住自己的编号（和新文件的真实编号撞了的换号），这次新丢的再避开它们
    const kept = uniqueIds(before.map((e) => e.id), real, fresh)
    const added = uniqueIds(now.map((e) => `lost:${e.id}`), new Set([...real, ...kept, ...before.map((e) => e.id)]), fresh)
    for (const [e, id] of [...before.map((e, i) => [e, kept[i]!] as const), ...now.map((e, i) => [e, added[i]!] as const)]) {
      const dropped = decisions[e.key] === 'drop', attached = e.what.some((w) => !/^(改过|删除了)/.test(w))
      if (dropped && !attached) continue
      const f = oldFact(item, e.id), was = old.lost?.[e.key], kind = f?.type.split('|')[1]
      out.lost[editKey(item, id)] = was ?? { name: e.name, ...(kind ? { type: kind } : {}), ...(f?.at ? { at: f.at } : {}) }
      out.table.push({ item, from: e.id, to: { item, id } })
      keepMark(e.key, editKey(item, id))
      const edit = old.edits?.[e.key]
      if (!edit) continue
      if (!dropped) { out.edits[editKey(item, id)] = { ...edit }; continue }
      // 去掉修改，但笔记挂在修改里的留着
      const note = isObject(edit.properties) ? edit.properties.note : undefined
      if (note !== undefined) out.edits[editKey(item, id)] = { properties: { note } }
    }
  }
  return out
}

/** 新来源记录带上换过来的东西。 */
const withCarried = (s: SourceDoc, c: Carried): SourceDoc => { const { edits: _e, lost: _l, notes: _n, ...rest } = s; return { ...rest, ...(Object.keys(c.edits).length ? { edits: c.edits } : {}), ...(Object.keys(c.lost).length ? { lost: c.lost } : {}), ...(Object.keys(c.notes).length ? { notes: c.notes } : {}) } }

export interface Replaced { map: Doc; /** 对象键 旧 → 新，和图层编号 旧 → 新：本机记的显隐、撤销记录跟着换。 */ keys: KeyPair[]; layers: KeyPair[] }
/**
 * 换成别的文件（数据文件，只换这一处）：新文件的来源记录接管这一处用途（这一处的显示设置按子层带过去），挂在对象上的东西按同一份对应表一次搬完。
 * 旧文件在别处还用着就原样留在别处，是最后一处就整条去掉。newItems = 新文件的子层键（带过去设置、换图层编号用）。
 */
export function replaceData(raw: unknown, ref: { source: string; use: string }, newDocs: readonly SourceDoc[], carried: Carried, newItems: readonly string[]): Replaced {
  const old = readSources(raw).sources.find((s) => s.id === ref.source)
  const here = old?.uses.find((u) => useKeyOf(u) === ref.use)
  if (!old || !here || (here.as !== 'data' && here.as !== 'table')) throw new Error('这份文件在这里已经没有了')
  const top = newDocs.filter((d) => !d.parent)
  if (top.length !== 1) throw new Error('一次只能换成一份文件')
  const keep = new Set(newItems)
  const view = Object.fromEntries(Object.entries(here.view ?? {}).filter(([k]) => keep.has(k)))
  const use: SourceUse = here.as === 'table' ? { as: 'table', ...(here.scene ? { scene: here.scene } : {}) } : { as: 'data', ...(here.scene ? { scene: here.scene } : {}), ...(here.level ? { level: here.level } : {}), ...(here.part ? { part: here.part } : {}), ...(Object.keys(view).length ? { view } : {}) }
  const { view: _v, ...bare } = use
  // 画在图上的那份文件里还有当表看的列表：表也跟着换过去
  const table = here.as === 'data' ? old.uses.find((u) => u.as === 'table') : undefined
  const refs = Object.fromEntries(Object.entries(old.view).flatMap(([k, v]) => (keep.has(k) && v.refs?.length ? [[k, { refs: v.refs }]] : [])))
  const placed = newDocs.map((d) => (d.parent ? { ...d, uses: [bare] as SourceUse[] } : withCarried({ ...d, uses: [use, ...(table ? [table] : [])], view: { ...d.view, ...refs } }, carried)))
  const enc = encodeURIComponent, oldPrefix = layerPrefix(old.id, here), newPrefix = layerPrefix(top[0]!.id, use)
  const prefixes: Array<[string, string]> = [[oldPrefix, newPrefix], ...(table ? [[layerPrefix(old.id, table), layerPrefix(top[0]!.id, table)] as [string, string]] : [])]
  const keys = prefixes.flatMap(([a, b]) => carried.table.map((t): KeyPair => [`${a}${enc(t.item)}/${t.from}`, `${b}${enc(t.to.item)}/${t.to.id}`]))
  const items = new Set([...newItems, ...carried.table.map((t) => t.item)])
  const layers = prefixes.flatMap(([a, b]) => [...items].map((k): KeyPair => [`${a}${enc(k)}`, `${b}${enc(k)}`]))
  // 一次换完：对象键和图层编号都是整串相等才换，不会连环替换
  let map = dropUse(putSources(raw, placed), ref)
  if (table) map = dropUse(map, { source: old.id, use: useKeyOf(table) })
  // 笔记里放着的表、别的表指着它的列、挂着它那几行的地点，都改认新文件
  if (here.as === 'table' || table) map = followTable(map, old, top[0]!)
  return { map: swapWhole(rekeyRefs(map, keys), layers), keys, layers }
}

/** 一张表换了文件：写着旧编号的地方换成新的；附带着旧文件的地点文件改带新文件（同一个位置，内容换掉），它们的缓存要重建。 */
function followTable(map: Doc, old: SourceDoc, now: SourceDoc): Doc {
  const to = (id: string): string | undefined => (id === old.id ? now.id : undefined), was = old.files.find((f) => f.path === old.entry), next = now.files.find((f) => f.path === now.entry)
  const sources = (Array.isArray(map.sources) ? map.sources as SourceDoc[] : []).map((s): SourceDoc => {
    const r = rerefs(s, to)
    if (!was || !next || s.id === now.id || !s.deps?.some((d) => s.files.some((f) => f.path === d && f.hash === was.hash))) return r
    return { ...r, files: r.files.map((f) => (r.deps.includes(f.path) && f.hash === was.hash ? { ...next, path: f.path } : f)) }
  })
  return { ...map, sources, ...(Array.isArray(map.journal) ? { journal: retable(map.journal, to) } : {}) }
}
