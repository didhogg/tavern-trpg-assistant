// 左栏【笔记】里把一行挪到另一行：算什么、写什么字、为什么不行（稿 §5.3.6）。拖动、整理位置、移到… 都从这里取，纯函数，不写。
//   我的文件夹：排先后、放进去、放到最外层。地点、人物这些东西下面：排先后、从这里挪到那里。从文件夹拖到东西上 = 多放一处，文件夹里还在；反过来也一样。
//   图钉带来的那一篇：图钉是另一种标记，拖到别的地方是再放一处，图钉留着。
import type { BoxRef } from './note-order'
import type { NoteNode, Unit } from './note-rows'
import { unitKey } from './note-places'
import { parseKey } from './refs'
import type { SortMode } from './tree'

export type NoteMove =
  | { do: 'file'; unit: Unit; into: BoxRef | null; before: Unit | null }
  | { do: 'box'; box: BoxRef; into: BoxRef | null; before: BoxRef | null }
  /** 同一个东西下面排先后：新的整组先后。 */
  | { do: 'order'; at: string; units: Unit[] }
  /** 放到一个东西上；from = 从哪个东西上挪过来的。 */
  | { do: 'put'; unit: Unit; to: string; from: string | null; before: Unit | null }
export type MovePlan = { ok: true; hint: string; move: NoteMove; /** 线画在哪：整行都算放进去的，不画线。 */ into?: true } | { ok: false; why: string; soft?: true }
export interface MoveCtx { order: SortMode; searching: boolean }
type Zone = 'before' | 'into' | 'after'

/** 能不能在它上面放笔记：有自己的编号就能，不看是哪一种（稿 §3.2.1）。地图集、文件夹没有这种编号。 */
export const isHolder = (n: NoteNode): boolean => { const k = n.at ? parseKey(n.at) : null; return !!k && k.kind !== 'note' && k.kind !== 'page' && k.kind !== 'ext' }
export const isBox = (n: NoteNode): boolean => n.kind === 'folder' || n.kind === 'book'
export const boxOf = (n: NoteNode | undefined): BoxRef | null => (n && isBox(n) ? { kind: n.kind as BoxRef['kind'], id: n.at! } : null)
/** 能装东西的一行指的是谁：文件夹、好几页的日志，或带下级的一篇。 */
export const refOf = (n: NoteNode | undefined): BoxRef | null => (n?.box ? { kind: 'note', id: n.unit!.note } : boxOf(n))
/** 我的文件夹里能接下级的一篇（好几页日志里的页不算）。 */
export const takesKids = (n: NoteNode): boolean => !!n.unit && n.unit.page === null && !n.via && rootOf(n).key === 'g:mine'
export const rootOf = (n: NoteNode): NoteNode => { let x = n; while (x.up) x = x.up; return x }
const isMine = (n: NoteNode): boolean => rootOf(n).key === 'g:mine'
const pinned = (n: NoteNode): boolean => n.via?.kind === 'pin'
/** 这一篇真放在 at 上了没有（只有图钉的不算）。 */
const isOn = (at: NoteNode, u: Unit): boolean => at.kids.some((k) => k.unit && !pinned(k) && unitKey(k.unit) === unitKey(u))
/** 和它排在一起的：单篇和单篇排，文件夹和文件夹（好几页的日志也是）排；图钉带来的不排。 */
export const sibsOf = (n: NoteNode): NoteNode[] => (n.up?.kids ?? []).filter((k) => (n.unit ? !!k.unit && !pinned(k) : isBox(k)))
/** 从它排起，后面那一个；最后一个 = null。 */
const nextOf = (n: NoteNode): NoteNode | null => { const l = sibsOf(n); return l[l.indexOf(n) + 1] ?? null }

const no = (why: string, soft = false): MovePlan => ({ ok: false, why, ...(soft ? { soft: true as const } : {}) })
const HERE = '已经在这里了'
const locked = (c: MoveCtx): string => (c.searching ? '搜索时不能排先后，清空后再拖' : c.order === 'name' ? '按名称排列中，只能放进去' : '')

export function planMove(c: MoveCtx, src: NoteNode, over: NoteNode, zone: Zone): MovePlan {
  if (src === over) return no('就是它自己', true)
  const mine = isMine(over)
  if (mine) for (let x: NoteNode | undefined = over.up; x; x = x.up) if (x === src) return no('不能放进自己里面')
  // ───── 拖到一篇身上：变成它的下级 ─────
  if (zone === 'into' && takesKids(over)) {
    const to: BoxRef = { kind: 'note', id: over.unit!.note }
    if (src.up === over) return no(HERE, true)
    if (src.unit && unitKey(src.unit) === unitKey(over.unit!)) return no('就是它自己', true)
    const move: NoteMove = src.unit ? { do: 'file', unit: src.unit, into: to, before: null } : { do: 'box', box: boxOf(src)!, into: to, before: null }
    return { ok: true, into: true, hint: `变成「${over.name}」的下级`, move }
  }
  if (!src.unit) {
    // ───── 文件夹 ─────
    if (!mine) return no('文件夹不能放到地点上，一次拖一篇')
    const box = boxOf(src)!
    for (let x: NoteNode | undefined = over; x; x = x.up) if (x === src) return no('不能放进自己里面')
    const into = over.kind === 'group' ? null : over.unit ? over.up! : zone === 'into' ? over : undefined
    if (into !== undefined) { // 放进去，排在最后
      const home = into?.kind === 'group' ? null : into
      if ((src.up?.kind === 'group' ? null : src.up) === home) return no(home ? HERE : '已经在最外层了', true)
      return { ok: true, into: true, hint: home ? `放进「${home.name}」里面` : '放到最外层', move: { do: 'box', box, into: refOf(home ?? undefined), before: null } }
    }
    const why = locked(c)
    if (why) return no(why, true)
    const before = zone === 'before' ? over : nextOf(over)
    if (before === src || (src.up === over.up && before === nextOf(src))) return no(HERE, true)
    return { ok: true, hint: `放在「${over.name}」${zone === 'before' ? '之前' : '之后'}`, move: { do: 'box', box, into: refOf(over.up), before: boxOf(before ?? undefined) } }
  }
  const unit = src.unit, from = src.via && !pinned(src) ? src.up! : null, stays = src.via ? `，${pinned(src) ? '图钉' : `「${src.up!.name}」上`}还在` : ''
  if (mine) {
    // ───── 一篇 → 我的文件夹 ─────
    const home = over.unit ? over.up! : over, box = refOf(home), own = !src.via
    if (!over.unit || !own && over.up) { // 放进一个文件夹、最外层
      if (own && src.up === home) return no(box ? HERE : '已经在最外层了', true)
      if (home.kids.some((k) => k.unit && unitKey(k.unit) === unitKey(unit))) return no(HERE, true)
      if (!over.unit) return { ok: true, into: true, hint: `${box ? `放进「${home.name}」里面` : '放到最外层'}${stays}`, move: { do: 'file', unit, into: box, before: null } }
    }
    const why = locked(c)
    if (why) return no(why, true)
    const before = zone === 'before' ? over : nextOf(over)
    if (before === src || (own && src.up === over.up && before === nextOf(src))) return no(HERE, true)
    return { ok: true, hint: `放在「${over.name}」${zone === 'before' ? '之前' : '之后'}${stays}`, move: { do: 'file', unit, into: box, before: before?.unit ?? null } }
  }
  // ───── 一篇 → 地图、地点、人物…… ─────
  const at = over.unit ? over.up! : over
  if (!isHolder(at)) return no('要放到具体的地图或地点上')
  if (from === at) { // 同一个东西下面排先后
    if (!over.unit) return no(HERE)
    if (pinned(over)) return no('图钉带来的总在最后，不排先后', true)
    const why = locked(c)
    if (why) return no(why, true)
    const before = zone === 'before' ? over : nextOf(over)
    if (before === src || before === nextOf(src)) return no(HERE, true)
    const rest = sibsOf(src).filter((x) => x !== src), i = before ? rest.indexOf(before) : rest.length
    return { ok: true, hint: `放在「${over.name}」${zone === 'before' ? '之前' : '之后'}`, move: { do: 'order', at: at.at!, units: [...rest.slice(0, i), src, ...rest.slice(i)].map((x) => x.unit!) } }
  }
  if (isOn(at, unit)) return no(HERE)
  if (pinned(src) && at === src.up && over.unit) return no('图钉带来的总在最后，不排先后', true)
  const before = over.unit && !pinned(over) && !locked(c) ? (zone === 'before' ? over : nextOf(over)) : null
  return { ok: true, ...(over.unit ? {} : { into: true as const }), hint: from ? `从「${from.name}」挪到「${at.name}」` : `放到「${at.name}」${stays}`, move: { do: 'put', unit, to: at.at!, from: from?.at ?? null, before: before?.unit ?? null } }
}

// ───── 整理位置 ▸ ─────
export type Step = 'up' | 'down' | 'first' | 'last'
/** 挪到同级里的第 to 个（从 0 数，照挪走以后的次序）；不用动 = null。 */
export function moveTo(n: NoteNode, to: number): NoteMove | null {
  const l = sibsOf(n), i = l.indexOf(n), rest = l.filter((x) => x !== n)
  if (i < 0 || to < 0 || to > rest.length || to === i) return null
  const before = rest[to] ?? null
  if (!n.unit) return { do: 'box', box: boxOf(n)!, into: refOf(n.up), before: boxOf(before ?? undefined) }
  if (n.via) return { do: 'order', at: n.up!.at!, units: [...rest.slice(0, to), n, ...rest.slice(to)].map((x) => x.unit!) }
  return { do: 'file', unit: n.unit, into: refOf(n.up), before: before?.unit ?? null }
}
export function stepOf(n: NoteNode, s: Step): number { const l = sibsOf(n), i = l.indexOf(n); return s === 'up' ? i - 1 : s === 'down' ? i + 1 : s === 'first' ? 0 : l.length - 1 }
/** 「移到指定位置…」列的几项：放在最前、放在「X」之后；value = 第几个。 */
export function positions(n: NoteNode): Array<{ to: number; label: string; here: boolean }> {
  const l = sibsOf(n), i = l.indexOf(n), rest = l.filter((x) => x !== n)
  return [{ to: 0, label: '放在最前', here: i === 0 }, ...rest.map((x, k) => ({ to: k + 1, label: `放在「${x.name}」之后`, here: i === k + 1 }))]
}
/** 「移到…」列的去处：最外层，和我的文件夹里每一个（好几页的日志也是）。box = 正要挪的是哪个文件夹：自己和自己下面的不能选。 */
export function places(mine: NoteNode, now: BoxRef | null | undefined, box: BoxRef | null): Array<{ key: string; label: string; depth: number; box: BoxRef | null; here?: true; why?: string }> {
  const is = (a: BoxRef | null | undefined, b: BoxRef | null): boolean => a !== undefined && (a?.kind ?? '') === (b?.kind ?? '') && (a?.id ?? '') === (b?.id ?? '')
  const out: ReturnType<typeof places> = [{ key: '', label: '最外层', depth: 0, box: null, ...(is(now, null) ? { here: true as const } : {}) }]
  const walk = (n: NoteNode, depth: number, off: boolean): void => {
    for (const k of n.kids) if (isBox(k) || k.box) { const b = refOf(k)!, self = off || is(box, b); out.push({ key: `${b.kind}:${b.id}`, label: k.name, depth, box: b, ...(self ? { why: '不能放进自己里面' } : is(now, b) ? { here: true as const } : {}) }); walk(k, depth + 1, self) }
  }
  walk(mine, 0, false)
  return out
}
