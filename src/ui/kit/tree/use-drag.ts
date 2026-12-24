// 树里拖动的引擎（从 map-next/tree-drag.ts 搬来，去掉只认地图的部分）：4 像素才算拖、影子、0.6 秒展开、上下边缘滚动、各种取消。
//   它不知道拖的是什么、能不能放：落在哪一行的哪一段，问 drop()；拖到树外面，问 outside()。小动作松手就写，要问的由 run() 自己开窗。
//   0 卡死：Esc、右键、指针被系统收走、切走窗口、切页、卸载、在窗口外松手，全部回到原位。触屏不拖（长按出菜单，菜单里有一样的动作）。
import { onBeforeUnmount, shallowRef, triggerRef, type Ref } from 'vue'
import type { Drop, TreeRow, Zone } from './types'

/** 拖着的东西：树里的一行，或外面的几张卡片（data 由调用方认）。 */
export interface DragSrc { key: string; name: string; icon: string; row?: TreeRow; /** 一次拖好几个时写在名字后面。 */ more?: number; data?: unknown }
export interface DragState { src: DragSrc; x: number; y: number; w: number; h: number; dx: number; dy: number; live: boolean; over: { key: string; zone: Zone } | null; plan: Drop | null }
export interface DragCfg {
  root: Ref<HTMLElement | null>
  scroller: () => HTMLElement | null
  rowOf: (key: string) => TreeRow | undefined
  drop: (src: DragSrc, over: TreeRow, zone: Zone) => Drop
  outside?: (e: PointerEvent, src: DragSrc) => Drop | null
  /** 拖着 src 时，中间那一段算不算放进这一行。不给 = 看 row.into。 */
  takes?: (src: DragSrc, row: TreeRow) => boolean
  /** 停在收着的行中间 0.6 秒。 */
  expand: (row: TreeRow) => void
  failed: (e: unknown) => void
  /** 真拖起来了、放下或取消了。 */
  live?: (on: boolean) => void
}
const MOVED = 4, HOLD = 600, EDGE = 24

/** 能装东西的行分三段（四分之一、一半、四分之一），不能装的分两段。 */
export const zoneOf = (off: number, h: number, into: boolean): Zone => (into ? (off < h / 4 ? 'before' : off > (h * 3) / 4 ? 'after' : 'into') : off < h / 2 ? 'before' : 'after')

export function useDrag(cfg: DragCfg) {
  const drag = shallowRef<DragState | null>(null)
  let start: { x: number; y: number; id: number } | null = null, timer: ReturnType<typeof setTimeout> | undefined, held = '', raf = 0, dragged = false
  const on = (add: boolean): void => {
    const f = add ? 'addEventListener' : 'removeEventListener', w = (k: string, h: (e: never) => unknown): void => window[f](k, h as unknown as EventListener, true)
    w('pointermove', onMove); w('pointerup', onUp); w('pointercancel', reset); w('blur', reset); w('keydown', onKey); w('mousedown', onRight); w('contextmenu', onRight); document[f]('visibilitychange', reset)
  }
  function reset(): void { if (drag.value?.live) cfg.live?.(false); clearTimeout(timer); held = ''; cancelAnimationFrame(raf); raf = 0; start = null; drag.value = null; on(false) }
  const swallow = (e: Event): void => { e.preventDefault(); e.stopPropagation() }
  function onKey(e: KeyboardEvent): void { if (e.key === 'Escape' && drag.value?.live) { swallow(e); e.stopImmediatePropagation(); reset() } }
  /** 拖着的时候按右键 = 不拖了；那一下不再弹菜单。 */
  function onRight(e: MouseEvent): void {
    if (e.type === 'mousedown' && e.button !== 2) return
    if (!drag.value?.live) return
    swallow(e); reset()
    const eat = (x: Event): void => { swallow(x); window.removeEventListener('contextmenu', eat, true) }
    if (e.type === 'mousedown') { window.addEventListener('contextmenu', eat, true); setTimeout(() => window.removeEventListener('contextmenu', eat, true), 400) }
  }
  /** 每次按下都先叫一次，不管按的那一行能不能拖：上一次拖完留下的不能算到这一下头上。 */
  const pressed = (): void => { dragged = false }
  function begin(e: PointerEvent, src: DragSrc, box: DOMRect): void {
    if (e.pointerType === 'touch' || e.button !== 0 || drag.value) return
    start = { x: e.clientX, y: e.clientY, id: e.pointerId }
    drag.value = { src, x: e.clientX, y: e.clientY, w: Math.min(box.width, 340), h: Math.min(box.height, 34), dx: Math.min(e.clientX - box.left, 330), dy: e.clientY - box.top, live: false, over: null, plan: null }
    on(true)
  }
  function onMove(e: PointerEvent): void {
    const d = drag.value
    if (!d || !start || e.pointerId !== start.id) return
    if (!(e.buttons & 1)) { reset(); return } // 在窗口外面松的手
    if (!d.live && Math.hypot(e.clientX - start.x, e.clientY - start.y) < MOVED) return
    if (!d.live) { d.live = true; dragged = true; cfg.live?.(true); getSelection()?.removeAllRanges() }
    d.x = e.clientX; d.y = e.clientY
    aim(e); triggerRef(drag)
    if (!raf) raf = requestAnimationFrame(roll)
  }
  function aim(e: PointerEvent): void {
    const d = drag.value!, scope = cfg.root.value?.getRootNode() as Document | ShadowRoot | undefined // 插件在 Shadow DOM 里：要用自己的根节点找
    const el = scope?.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-tv]'), row = el && cfg.root.value?.contains(el) ? cfg.rowOf(el.dataset.tv!) : undefined
    if (!el || !row) { d.over = null; d.plan = cfg.outside?.(e, d.src) ?? null; clearTimeout(timer); held = ''; return }
    const b = el.getBoundingClientRect(), zone = zoneOf(e.clientY - b.top, b.height, cfg.takes ? cfg.takes(d.src, row) : !!row.into)
    d.over = { key: row.key, zone }; d.plan = cfg.drop(d.src, row, zone)
    const at = (zone === 'into' || (d.plan.ok && d.plan.into)) && row.open === false ? row.key : ''
    if (at !== held) { held = at; clearTimeout(timer); if (at) timer = setTimeout(() => { if (drag.value?.live) cfg.expand(row) }, HOLD) }
  }
  /** 停在上下边缘不动也接着滚。 */
  function roll(): void {
    raf = 0
    const d = drag.value, box = cfg.scroller()
    if (!d?.live || !box) return
    const r = box.getBoundingClientRect(), inX = d.x >= r.left && d.x <= r.right
    if (inX && d.y < r.top + EDGE) box.scrollTop -= 8; else if (inX && d.y > r.bottom - EDGE) box.scrollTop += 8
    raf = requestAnimationFrame(roll)
  }
  async function onUp(e: PointerEvent): Promise<void> {
    if (start && e.pointerId !== start.id) return
    const p = drag.value?.live ? drag.value.plan : null
    reset()
    if (p?.ok) try { await p.run() } catch (x) { cfg.failed(x) }
  }
  onBeforeUnmount(reset)
  return {
    drag, pressed, begin, reset,
    /** 刚才那一下是拖，不是点：松手后跟着来的 click 不算。 */
    wasDrag: (): boolean => { const d = dragged; dragged = false; return d },
    zoneOn: (key: string): Zone | null => { const d = drag.value; return d?.live && d.over?.key === key && d.plan?.ok ? (d.plan.into ? 'into' : d.over.zone) : null },
  }
}
