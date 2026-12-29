// 行拖动排序（驾驶员 12-08：每行左边一根小竖线，按住上下拖；背包 / 法术 / 特性 / 行动同一套）。
// 只管手势：按住竖线 → 看指针在哪一行 / 哪个容器标题行 → 松手交回落点；怎么写进官方字段由表格决定。
// 第 4 批（背包）：落点用指针坐标算（不用 event.target）；只认容器标题行的中间 50%，不认展开的整块；
// 同一层上下 25% 边缘换顺序（仅手动排序），容器里拖到外面 = 取出，自己 / 子孙 = 禁止，别处 / Esc = 不写。
// 没有引入拖拽库：指针事件 + 指针捕获，鼠标 / 触屏 / 笔通用；Esc 取消；靠近上下边时自动滚页面。
import { ref } from 'vue'

export interface DragState { group: string; from: number; to: number; itemId?: string; drop?: DropMark }
export interface DropBox { left: number; top: number; right: number; bottom: number }
export interface DropRow {
  id: string; name: string; container: boolean; depth: number; parent: string | null
  layer: string; pinned: boolean; box: DropBox
}
export interface DragReorder { scope: string; ids: string[]; from: number }
export interface DragItem {
  id: string
  /** 被拖的东西现在在哪个容器里（null = 随身）。 */
  containerId: string | null
  pinned: boolean
  /** 能换顺序时给：哪一层、这一层可排的行（不含置顶）、被拖的是第几个；不能换顺序 = null。 */
  reorder: DragReorder | null
  /** 目标容器不能放（自己 / 子孙）= true。 */
  forbidden: (targetId: string) => boolean
}
export type DropMark =
  | { kind: 'reorder'; scope: string; from: number; to: number; rowId: string; side: 'before' | 'after' }
  | { kind: 'container'; containerId: string; name: string; forbidden: boolean }
  | { kind: 'takeout' }
  | null

/** 本组里能被拖的行（顶层、没置顶）的元素：竖线所在的 ul 里带 data-drag-row 的 li（其他表格的旧写法）。 */
const rowEls = (list: Element): HTMLElement[] => [...list.querySelectorAll<HTMLElement>(':scope > li[data-drag-row]')]
/** 指针 y 落在第几行之间：返回目标位置（0 = 最前，n-1 = 最后）；把被拖的那一行自己排除在外再数。 */
export function targetIndex(mids: number[], from: number, y: number): number {
  const others = mids.filter((_, i) => i !== from)
  return others.filter((m) => m < y).length
}

const inBox = (b: DropBox, x: number, y: number): boolean => x >= b.left && x <= b.right && y >= b.top && y <= b.bottom
const vertical = (r: { box: DropBox }): number => r.box.bottom - r.box.top

/** 背包落点（纯函数）：给指针坐标、被拖的东西、当前表里可见的行（含每行标题行矩形）和表格可见区。 */
export function resolveInventoryDrop(
  point: { x: number; y: number },
  item: DragItem,
  rows: readonly DropRow[],
  tableBox?: DropBox,
  /** 容器展开后的钱币行、空提示、放入行：不是落点，落在上面什么都不写。 */
  lines: readonly DropBox[] = [],
): DropMark {
  if (lines.some((b) => inBox(b, point.x, point.y))) return null
  const hit = rows.find((r) => inBox(r.box, point.x, point.y))
  if (hit) {
    const h = vertical(hit)
    const top = hit.box.top + h * 0.25
    const bottom = hit.box.bottom - h * 0.25
    // 容器标题行中间 50%：放入 / 禁止（自己、子孙）
    if (hit.container && h > 0 && point.y >= top && point.y <= bottom) {
      return { kind: 'container', containerId: hit.id, name: hit.name, forbidden: hit.id === item.id || item.forbidden(hit.id) }
    }
    // 同一层上下 25% 边缘：仅手动排序、非置顶、落在同层可排行上才换顺序
    if (item.reorder && !item.pinned && hit.id !== item.id && hit.layer === item.reorder.scope) {
      const ids = item.reorder.ids
      const from = item.reorder.from
      const i = ids.indexOf(hit.id)
      if (i >= 0 && i !== from && from >= 0 && from < ids.length) {
        const side = point.y <= top ? 'before' : point.y >= bottom ? 'after' : null
        if (side) {
          const before = i < from ? i : i - 1
          const to = side === 'before' ? before : before + 1
          if (to !== from && to >= 0 && to < ids.length) {
            return { kind: 'reorder', scope: item.reorder.scope, from, to, rowId: hit.id, side }
          }
        }
      }
    }
    // 从容器里拖到顶层行上 = 取出（拖回自己所在容器 / 自己这一行不算）
    if (item.containerId && hit.depth === 0 && hit.id !== item.containerId && hit.id !== item.id) return { kind: 'takeout' }
    return null
  }
  // 没有落在任何行上：容器里的东西拖到表格空白 / 组头 = 从容器取出；顶层的什么都不写
  if (item.containerId && tableBox && inBox(tableBox, point.x, point.y)) return { kind: 'takeout' }
  return null
}

const scrollerOf = (el: Element): HTMLElement | null => {
  let n: Element | null = el.parentElement
  while (n) { const s = getComputedStyle(n); if (/(auto|scroll)/.test(s.overflowY) && n.scrollHeight > n.clientHeight + 1) return n as HTMLElement; n = n.parentElement }
  return null
}

const readBoxLines = (root: HTMLElement): DropBox[] => [...root.querySelectorAll<HTMLElement>('li.dt-box-line')].map((li) => { const r = li.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom } })
/** 背包当前表里所有可见行的几何信息（从 DOM 量，供纯函数算落点）。 */
function readDropRows(root: HTMLElement): DropRow[] {
  const out: DropRow[] = []
  for (const li of root.querySelectorAll<HTMLElement>('li[data-testid="ps-row"]')) {
    if (typeof li.getClientRects === 'function' && !li.getClientRects().length) continue
    const main = li.querySelector<HTMLElement>(':scope > .dt-main')
    if (!main) continue
    const r = main.getBoundingClientRect()
    if (!(r.width > 0 && r.height > 0)) continue
    out.push({
      id: li.dataset.id ?? '', name: li.dataset.name ?? '', container: li.dataset.container === '1',
      depth: Number(li.dataset.level ?? 0), parent: li.dataset.parent || null,
      layer: li.dataset.layer ?? '', pinned: li.dataset.pinned === '1',
      box: { left: r.left, right: r.right, top: r.top, bottom: r.bottom },
    })
  }
  return out
}

export function useRowDrag(
  onDrop: (group: string, from: number, to: number) => void,
  onInventoryDrop?: (drop: DropMark, itemId: string) => void,
) {
  const drag = ref<DragState | null>(null)
  /** 指针当前位置（给拖动提示跟着指针走，不遮住落点）。 */
  const at = ref({ x: 0, y: 0 })
  let list: Element | null = null
  let scroller: HTMLElement | null = null
  let lastX = 0, lastY = 0, raf = 0
  let inventory: DragItem | null = null
  let root: HTMLElement | null = null
  const stop = (): void => {
    if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(raf)
    raf = 0; list = null; scroller = null; inventory = null; root = null; drag.value = null
    if (typeof window !== 'undefined') window.removeEventListener('keydown', onKey, true)
  }
  function onKey(e: KeyboardEvent): void {
    if (e.key !== 'Escape') return
    e.preventDefault?.(); e.stopPropagation?.(); stop()
  }
  const updateInventory = (): void => {
    const d = drag.value
    if (!d || !inventory || !root) return
    const frame = root.querySelector<HTMLElement>('.dt-frame') ?? root
    const fr = frame.getBoundingClientRect()
    const tableBox = fr.width > 0 && fr.height > 0 ? { left: fr.left, right: fr.right, top: fr.top, bottom: fr.bottom } : undefined
    const drop = resolveInventoryDrop({ x: lastX, y: lastY }, inventory, readDropRows(root), tableBox, readBoxLines(root))
    drag.value = { ...d, drop, to: drop?.kind === 'reorder' ? drop.to : d.from }
  }
  const update = (): void => {
    if (!drag.value) return
    if (inventory) { updateInventory(); return }
    if (!list) return
    const els = rowEls(list)
    const to = targetIndex(els.map((e) => { const r = e.getBoundingClientRect(); return r.top + r.height / 2 }), drag.value.from, lastY)
    if (to !== drag.value.to) drag.value = { ...drag.value, to }
  }
  /** 靠近可滚动区域上下边：每帧滚一点，滚完重算落点。 */
  const autoScroll = (): void => {
    raf = 0
    if (!drag.value || !scroller) return
    const r = scroller.getBoundingClientRect()
    const dy = lastY < r.top + 36 ? -10 : lastY > r.bottom - 36 ? 10 : 0
    if (!dy) return
    scroller.scrollTop += dy; update()
    raf = requestAnimationFrame(autoScroll)
  }
  function start(e: PointerEvent, group: string, from: number, spec?: DragItem): void {
    if (e.button !== 0 && e.pointerType === 'mouse') return
    const grip = e.currentTarget as HTMLElement
    if (spec) {
      const box = grip.closest('.dt') as HTMLElement | null
      if (!box) return
      root = box; inventory = spec; list = null
      scroller = scrollerOf(box)
      grip.setPointerCapture(e.pointerId)
      lastX = e.clientX; lastY = e.clientY; at.value = { x: lastX, y: lastY }
      drag.value = { group, from, to: from, itemId: spec.id, drop: null }
      if (typeof window !== 'undefined') window.addEventListener('keydown', onKey, true)
      e.preventDefault()
      return
    }
    list = grip.closest('.dt-rows')
    if (!list) return
    scroller = scrollerOf(list)
    grip.setPointerCapture(e.pointerId)
    lastX = e.clientX; lastY = e.clientY; at.value = { x: lastX, y: lastY }
    drag.value = { group, from, to: from }
    e.preventDefault()
  }
  function move(e: PointerEvent): void {
    if (!drag.value) return
    lastX = e.clientX; lastY = e.clientY; at.value = { x: lastX, y: lastY }
    update()
    if (!raf) raf = requestAnimationFrame(autoScroll)
  }
  function end(e: PointerEvent, commit: boolean): void {
    const d = drag.value
    if (!d) return
    const grip = e.currentTarget as HTMLElement
    if (grip.hasPointerCapture?.(e.pointerId)) grip.releasePointerCapture(e.pointerId)
    const inv = inventory, mark = d.drop
    stop()
    if (!commit) return
    if (inv) {
      if (mark && !(mark.kind === 'container' && mark.forbidden)) onInventoryDrop?.(mark, inv.id)
      return
    }
    if (d.to !== d.from) onDrop(d.group, d.from, d.to)
  }
  return { drag, at, start, move, end, cancel: stop }
}
