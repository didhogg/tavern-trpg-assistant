// 模组里指向地图和日志的引用（图钉、正文链接、传送、场景关联日志）改指到战役里现在的那一份。
//   按「模组编号 + A 的记录号」找，不按文档编号、名字猜；编号换过、分两次导、后来补导都一样接得上。
//   只改战役里的工作副本，来源里的原文不动。用户自己改过指向的不动。指的那份不在战役里：保留原文；
//   原来的编号已经被别处占着时换成一个谁也不是的号，免得点过去落到别的模组上。
import { MAP_FLAG } from '../data'

type Row = Record<string, unknown>
const isRow = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
type Kind = 'Scene' | 'JournalEntry'

/** 一处引用：from 这条记录的 field 处写着 raw，指到 to（A 认出来的记录号；没认出来的不写）。 */
export interface PackRef { from: string; field: string; raw: string; type: Kind; to?: string }

/** 记在场景、笔记上的：来自哪个模组的哪条记录，以及改过哪几处指向。 */
interface Mark { id: string; record: string; links?: Record<string, string> }
const markOf = (doc: Row): Mark | undefined => {
  const mine = isRow(doc.flags) ? doc.flags[MAP_FLAG] : undefined, m = isRow(mine) ? mine.pack : undefined
  return isRow(m) && typeof m.id === 'string' && typeof m.record === 'string' ? m as unknown as Mark : undefined
}
export function marked(doc: Row, id: string, record: string): Row {
  const flags = isRow(doc.flags) ? doc.flags : {}
  return { ...doc, flags: { ...flags, [MAP_FLAG]: { ...(isRow(flags[MAP_FLAG]) ? flags[MAP_FLAG] : {}), pack: { id, record } } } }
}

/** 旧写法记下的是整个 @类型[…]；里面那串按新写法的样子看。 */
const oldStyle = (raw: string): { kind: string; body: string } | null => { const m = /^@(\w+)\[(.*)\]$/s.exec(raw); return m ? { kind: m[1]!, body: m[2]! } : null }
/** raw 里写着的文档编号（按写法的结构取，不按长相猜）；相对写法、写名字的 = null。 */
function idIn(raw: string): { id: string; at: number } | null {
  const old = oldStyle(raw), s = old ? (old.kind === 'Compendium' ? `Compendium.${old.body}` : old.body) : raw
  if (s.startsWith('.')) return null
  const p = s.split('#')[0]!.split('.')
  // 整串就是编号；类型.编号…；Compendium.包.合集.[类型.]编号
  const n = p[0] === 'Compendium' ? (p.length > 4 && (p[3] === 'Scene' || p[3] === 'JournalEntry') ? 4 : 3) : p[0] === 'Scene' || p[0] === 'JournalEntry' ? 1 : 0
  const id = p[n] ?? ''
  return /^[A-Za-z0-9]{16}$/.test(id) ? { id, at: p.slice(0, n).reduce((l, x) => l + x.length + 1, 0) } : null
}
/** 同一种写法换上新编号。 */
function retarget(ref: PackRef, id: string): string {
  const old = oldStyle(ref.raw)
  if (old) return old.kind === 'Compendium' ? `@UUID[${ref.type}.${id}]` : `@${old.kind}[${id}]`
  const at = idIn(ref.raw)
  if (!at) return id
  const rest = ref.raw.slice(at.at + at.id.length)
  return ref.raw.startsWith('Compendium.') ? `${ref.type}.${id}${rest}` : `${ref.raw.slice(0, at.at)}${id}${rest}`
}
const nobody = (id: string): string => `gone${id.slice(0, 12)}`
const escaped = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** 照原记录的路径在现在的文档里找到那一格：数组按 _id 认，不靠序号。 */
function holder(source: unknown, doc: unknown, field: string): { at: Row; key: string } | null {
  const path = field.split('.'), key = path.pop()!
  let was: unknown = source, now: unknown = doc
  for (const k of path) {
    was = (was as Row | undefined)?.[k]
    if (Array.isArray(now)) {
      const id = isRow(was) ? was._id : undefined
      now = typeof id === 'string' ? now.find((x) => isRow(x) && x._id === id) : now[Number(k)]
    } else now = isRow(now) ? now[k] : undefined
  }
  return Array.isArray(now) || isRow(now) ? { at: now as Row, key } : null
}

/** block = 地图段。values = 记录号 → 原记录。fresh = 这一次新放进来的场景、日志编号。没有要改的交回原对象。 */
export function relinkPack(block: Row, pack: { id: string; refs: readonly PackRef[]; values: ReadonlyMap<string, Row> }, fresh: ReadonlySet<string>): Row {
  const lists: Record<Kind, Row[]> = { Scene: Array.isArray(block.scenes) ? block.scenes as Row[] : [], JournalEntry: Array.isArray(block.journal) ? block.journal as Row[] : [] }
  const now: Record<Kind, Map<string, string>> = { Scene: new Map(), JournalEntry: new Map() }
  const taken: Record<Kind, Set<string>> = { Scene: new Set(), JournalEntry: new Set() }
  /** 本模组现在在战役里的每一份来自哪条记录。 */
  const recordOf: Record<Kind, Map<string, string>> = { Scene: new Map(), JournalEntry: new Map() }
  const from = new Map<string, PackRef[]>()
  for (const r of pack.refs) { const l = from.get(r.from); if (l) l.push(r); else from.set(r.from, [r]) }
  for (const kind of ['Scene', 'JournalEntry'] as const) for (const doc of lists[kind]) {
    const m = markOf(doc)
    // 同一条记录有几份时：先指这次放进来的那份，没有就指原来（最早）那份，不指用户后来复制的
    if (m?.id === pack.id) { if (!now[kind].has(m.record) || fresh.has(String(doc._id))) now[kind].set(m.record, String(doc._id)); recordOf[kind].set(String(doc._id), m.record) }
    else taken[kind].add(String(doc._id))
  }
  let changed = false
  const fix = (doc: Row): Row => {
    const m = markOf(doc), mine = m?.id === pack.id ? from.get(m.record) : undefined
    if (!m || !mine) return doc
    const out = structuredClone(doc), links: Record<string, string> = { ...(m.links ?? {}) }
    let touched = false
    for (const ref of mine) {
      const spot = holder(pack.values.get(ref.from), out, ref.field), cur = spot?.at[spot.key]
      if (!spot || typeof cur !== 'string') continue
      const own = idIn(ref.raw), target = ref.to ? now[ref.type].get(ref.to) : undefined
      const id = target ?? (own && taken[ref.type].has(own.id) ? nobody(own.id) : own?.id)
      if (!id || ref.raw.startsWith('.')) continue
      const key = `${ref.field}|${ref.raw}`
      // 整格就是一个编号（图钉、场景关联日志）
      const whole = !!own && (ref.raw === own.id || /(^|\.)(entryId|journal)$/.test(ref.field))
      const same = own?.id === id
      const was = links[key] ?? (whole ? own!.id : ref.raw), next = whole ? id : same ? ref.raw : retarget(ref, id)
      // 早就在的那些：现在指着的那份还在、又来自同一条记录就不动。新放进来的写的是原始编号，要改到自己这一套
      if (was === next || (!fresh.has(String(doc._id)) && ref.to && recordOf[ref.type].get(whole ? was : idIn(was)?.id ?? '') === ref.to)) continue
      const got = whole ? (cur === was ? next : cur) : cur.replace(new RegExp(`${escaped(was)}(?![A-Za-z0-9.])`, 'g'), () => next)
      if (got === cur) continue
      spot.at[spot.key] = got; links[key] = next; touched = true
    }
    if (!touched) return doc
    changed = true
    const flags = out.flags as Row, space = flags[MAP_FLAG] as Row
    return { ...out, flags: { ...flags, [MAP_FLAG]: { ...space, pack: { ...(space.pack as Row), links } } } }
  }
  const scenes = lists.Scene.map(fix), journal = lists.JournalEntry.map(fix)
  return changed ? { ...block, scenes, journal } : block
}
