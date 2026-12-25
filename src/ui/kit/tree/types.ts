// 全插件同一种树（稿 §5.8，单元 2 指令 §3）：每棵树只交出「有哪些行、哪行能做什么」，画、点、键盘、右键、拖、原地打字都在 TreeView。
import type { MenuItem } from '../MoreMenu.vue'
import type { DragSrc } from './use-drag'

export interface TreeRow {
  key: string; kind: string; depth: number; name: string
  /** 改名格子里的原文，和显示的不一样才给。 */
  text?: string
  /** hint = 说明，放不下就不写；state = 用户自己设的状态（只看），一直写着，名字让位。 */
  icon?: string; hint?: string; state?: string; stateTip?: string; count?: number; countTip?: string
  /** 有下一层才给。 */
  open?: boolean
  /** 选中；搜索时只是上级。 */
  current?: boolean; dim?: boolean
  /** 从最外层起的完整路径，鼠标停住显示。 */
  path: string
  /** 名字里搜到的字。 */
  hits?: Array<[number, number]>
  /** 第二行：搜到的原句。 */
  line?: { text: string; hits: Array<[number, number]> }
  drag?: boolean; into?: boolean; rename?: boolean
  menu?: () => MenuItem[]
  /** 最里面的那种行（笔记、楼层）：永远比上一层多进一格，不受最多 4 层的限制。 */
  leaf?: boolean
  /** 名字能换行：⋯ 只占第一行右边，第二行起写满；要和 measure 一起用。 */
  wrap?: boolean
}
export type Zone = 'before' | 'into' | 'after'
export type Drop = { ok: true; hint: string; run: () => void | Promise<void>; /** 不管落在哪一段，都算放进这一行。 */ into?: true } | { ok: false; why: string; soft?: boolean }

// ───── 尺寸（稿 §5.8.2）：样式里的数从这里来，只写一处 ─────
export const STEP = 12, MAX_DEPTH = 4
export const heightOf = (r: TreeRow, touch: boolean): number => (r.line ? (touch ? 64 : 52) : touch ? 44 : r.depth === 0 ? 34 : 32)
/** 每一行缩进几格：超过 4 层不再加深；笔记、楼层比上一层多一格。 */
export const indentOf = (r: Pick<TreeRow, 'depth' | 'leaf'>): number => (r.leaf && r.depth > 0 ? Math.min(r.depth - 1, MAX_DEPTH) + 1 : Math.min(r.depth, MAX_DEPTH))
export const isDeep = (r: Pick<TreeRow, 'depth' | 'leaf'>): boolean => (r.leaf ? r.depth - 1 : r.depth) > MAX_DEPTH

/** 选中的行，它们的各级上级。 */
export function abovesOf(rows: readonly TreeRow[]): Set<string> {
  const out = new Set<string>()
  rows.forEach((r, i) => { if (!r.current) return; let d = r.depth; for (let j = i - 1; j >= 0 && d > 0; j--) if (rows[j]!.depth < d) { d = rows[j]!.depth; out.add(rows[j]!.key) } })
  return out
}
export const parentIndex = (rows: readonly TreeRow[], i: number): number => { for (let j = i - 1; j >= 0; j--) if (rows[j]!.depth < rows[i]!.depth) return j; return -1 }

// ───── 只画看得见的：前缀和 ─────
/** tops[i] = 第 i 行的顶；最后一个 = 总高。 */
export function topsOf(heights: readonly number[]): number[] { const out = [0]; for (const h of heights) out.push(out.at(-1)! + h); return out }
/** 第一个底边超过 y 的行。 */
export function rowAt(tops: readonly number[], y: number): number {
  let lo = 0, hi = Math.max(0, tops.length - 2)
  while (lo < hi) { const mid = (lo + hi) >> 1; if (tops[mid + 1]! > y) hi = mid; else lo = mid + 1 }
  return lo
}
export function windowOf(tops: readonly number[], top: number, view: number, over = 8): { start: number; end: number } {
  const n = tops.length - 1
  if (n <= 0) return { start: 0, end: 0 }
  return { start: Math.max(0, rowAt(tops, Math.max(0, top)) - over), end: Math.min(n, rowAt(tops, Math.max(0, top + view)) + 1 + over) }
}

/** 键盘走到哪一行；null = 这个键不归树管。 */
export type Move = { to: number } | { toggle: number } | null
export function moveBy(key: string, rows: readonly TreeRow[], at: number): Move {
  const n = rows.length, r = rows[at]
  if (!n) return null
  switch (key) {
    case 'ArrowDown': return { to: Math.min(n - 1, at + 1) }
    case 'ArrowUp': return { to: Math.max(0, at - 1) }
    case 'Home': return { to: 0 }
    case 'End': return { to: n - 1 }
    case 'ArrowRight': return !r || r.open === undefined ? { to: at } : !r.open ? { toggle: at } : { to: rows[at + 1] && rows[at + 1]!.depth > r.depth ? at + 1 : at }
    case 'ArrowLeft': { if (r?.open) return { toggle: at }; const up = r ? parentIndex(rows, at) : -1; return { to: up < 0 ? at : up } }
    default: return null
  }
}
/** 打一个字：从下一行起找第一个以它开头的，绕一圈。没有 = -1。 */
export function typeTo(rows: readonly TreeRow[], at: number, ch: string): number {
  const c = ch.toLowerCase()
  for (let i = 1; i <= rows.length; i++) { const j = (at + i) % rows.length; if (rows[j]!.name.trim().toLowerCase().startsWith(c)) return j }
  return -1
}
/** 名字拆成一段段，搜到的那几个字单独一段。 */
export function pieces(text: string, hits: ReadonlyArray<readonly [number, number]> | undefined): Array<{ t: string; hit: boolean }> {
  if (!hits?.length) return [{ t: text, hit: false }]
  const out: Array<{ t: string; hit: boolean }> = []
  let at = 0
  for (const [a, b] of hits) { if (a > at) out.push({ t: text.slice(at, a), hit: false }); out.push({ t: text.slice(a, b), hit: true }); at = b }
  if (at < text.length) out.push({ t: text.slice(at), hit: false })
  return out
}

/** TreeView 给外面用的几个动作（它带类型参数，用它的地方拿这个当 ref 的类型）。 */
export interface TreeApi {
  /** 露出这一行，闪一下。 */
  reveal: (key: string, flash?: boolean) => void
  rename: (key: string) => void
  openMenu: (x: number, y: number, items: MenuItem[]) => void
  /** first = 走到第一行。 */
  focus: (first?: boolean) => void
  /** 指针还在不在这棵树的左右范围里。 */
  has: (e: { clientX: number }) => boolean
  scroll: { get: () => number; set: (v: number) => void }
  /** 从树外面抓着东西拖进来（素材卡片）；wasDrag = 刚才那一下是拖，跟着来的点击不算。 */
  grab: (e: PointerEvent, src: DragSrc, box: DOMRect) => void
  wasDrag: () => boolean
}
