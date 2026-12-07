// 行拖动排序（驾驶员 12-08：每行左边一根小竖线，按住上下拖；背包 / 法术 / 特性 / 行动同一套）。
// 只管手势：按住竖线 → 看指针在本组哪两行之间 → 松手交回「从第几行挪到第几行」；怎么写进官方 sort 由表格调 reorderEdits。
// 没有引入拖拽库：指针事件 + 指针捕获，鼠标 / 触屏 / 笔通用；Esc 取消；靠近上下边时自动滚页面。
import { ref } from 'vue'

export interface DragState { group: string; from: number; to: number }

/** 本组里能被拖的行（顶层、没置顶）的元素：竖线所在的 ul 里带 data-drag-row 的 li。 */
const rowEls = (list: Element): HTMLElement[] => [...list.querySelectorAll<HTMLElement>(':scope > li[data-drag-row]')]
/** 指针 y 落在第几行之间：返回目标位置（0 = 最前，n-1 = 最后）；把被拖的那一行自己排除在外再数。 */
export function targetIndex(mids: number[], from: number, y: number): number {
  const others = mids.filter((_, i) => i !== from)
  return others.filter((m) => m < y).length
}
const scrollerOf = (el: Element): HTMLElement | null => {
  let n: Element | null = el.parentElement
  while (n) { const s = getComputedStyle(n); if (/(auto|scroll)/.test(s.overflowY) && n.scrollHeight > n.clientHeight + 1) return n as HTMLElement; n = n.parentElement }
  return null
}

export function useRowDrag(onDrop: (group: string, from: number, to: number) => void) {
  const drag = ref<DragState | null>(null)
  let list: Element | null = null
  let scroller: HTMLElement | null = null
  let lastY = 0
  let raf = 0
  const stop = (): void => { cancelAnimationFrame(raf); raf = 0; list = null; scroller = null; drag.value = null }
  const update = (): void => {
    if (!list || !drag.value) return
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
  function start(e: PointerEvent, group: string, from: number): void {
    if (e.button !== 0 && e.pointerType === 'mouse') return
    const grip = e.currentTarget as HTMLElement
    list = grip.closest('.dt-rows')
    if (!list) return
    scroller = scrollerOf(list)
    grip.setPointerCapture(e.pointerId)
    lastY = e.clientY
    drag.value = { group, from, to: from }
    e.preventDefault()
  }
  function move(e: PointerEvent): void {
    if (!drag.value) return
    lastY = e.clientY; update()
    if (!raf) raf = requestAnimationFrame(autoScroll)
  }
  function end(e: PointerEvent, commit: boolean): void {
    const d = drag.value
    if (!d) return
    const grip = e.currentTarget as HTMLElement
    if (grip.hasPointerCapture(e.pointerId)) grip.releasePointerCapture(e.pointerId)
    stop()
    if (commit && d.to !== d.from) onDrop(d.group, d.from, d.to)
  }
  return { drag, start, move, end, cancel: stop }
}
