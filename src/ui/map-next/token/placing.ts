// 从左栏把东西放上图（P8-6A §5.2）：宽屏按住拖进画布，跟手显示占格落位框，拖回去或按 Esc = 什么都不写；
// 点一下（中窄屏、触屏）= 进「轻点画布放下」一次性状态，放完就退。落位算法只用 map-tokens.placeAt。
import { shallowRef } from 'vue'
import type { Pt } from '../../../core/map/grid'
import { gridOf } from '../../../core/map/grid'
import { sceneRectOf } from '../../../core/map/scene-frame'
import { tokenFootprint } from '../../../core/map/space-place'
import { useMapStore } from '../../../stores/map'
import { useMapTokensStore } from '../../../stores/map-tokens'
import type { Stage } from '../canvas/stage'
import { pinned } from '../canvas/stage'
import { useMapTools } from '../tools'

export interface PlaceSource { label: string; /** 占几格（画落位框用）。 */ size: number; run: (at: Pt, snap: boolean) => unknown; /** 点着放时跟着指针的影子（画布坐标）。 */ ghost?: (at: Pt, snap: boolean) => { x: number; y: number; width: number; height: number } }
/** 正等着点一下画布放下的那个。 */
export const armed = shallowRef<PlaceSource | null>(null)
/** 画布登记自己（换图重建）。 */
export const stageNow = shallowRef<Stage | null>(null)

export function startDrag(down: PointerEvent, source: PlaceSource, onTap: () => void): void {
  if (down.button > 0) return
  const stage = stageNow.value, map = useMapStore(), tokens = useMapTokensStore(), tools = useMapTools()
  const from = { x: down.clientX, y: down.clientY }
  let on = false, ghost: ReturnType<typeof pinned> | null = null, el: HTMLElement | null = null
  const inside = (e: PointerEvent): boolean => {
    if (!stage) return false
    const r = stage.host.getBoundingClientRect()
    return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom
  }
  const drop = (): void => { ghost?.remove(); ghost = null; el = null }
  function draw(e: PointerEvent): void {
    const scene = map.current
    if (!stage || !scene || !inside(e)) { drop(); return }
    const at = stage.fromScreen(stage.rel(e)), box = { width: source.size, height: source.size }, foot = tokenFootprint({ x: 0, y: 0, ...box }, gridOf(scene)), top = tokens.placeAt(scene._id, at, box, tools.snapFor(e.altKey)), frame = sceneRectOf(scene as never)
    const p = { x: top.x - frame.x, y: top.y - frame.y }, k = 2 ** stage.zoom()
    if (!ghost) {
      el = document.createElement('div'); el.className = 'mn-tok-ghost'; el.dataset.testid = 'map-token-ghost'; el.textContent = [...source.label][0] ?? ''
      ghost = pinned(stage, el, p, [0, 0])
      ;(el.parentElement ?? el).style.pointerEvents = 'none'
    }
    el!.style.width = `${foot.width * k}px`; el!.style.height = `${foot.height * k}px`
    ghost.move(p)
  }
  const move = (e: PointerEvent): void => {
    if (e.pointerId !== down.pointerId) return
    // 触屏上下划是滚列表，不当拖
    if (!on && (down.pointerType === 'touch' || Math.hypot(e.clientX - from.x, e.clientY - from.y) < 6)) return
    on = true; e.preventDefault(); draw(e)
  }
  const end = (e?: PointerEvent): void => {
    if (e && e.pointerId !== down.pointerId) return
    window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end); window.removeEventListener('keydown', key, true)
    drop()
    // 拖过了就不再当一次点击（名字、药丸上的点击是「打开资料」）
    if (on) { const eat = (c: Event): void => { c.stopPropagation(); c.preventDefault() }; window.addEventListener('click', eat, { capture: true, once: true }); setTimeout(() => window.removeEventListener('click', eat, true), 0) }
    if (!e || e.type !== 'pointerup') return
    if (!on) { if (Math.hypot(e.clientX - from.x, e.clientY - from.y) < 6) onTap(); return }
    if (stage && inside(e)) void source.run(stage.fromScreen(stage.rel(e)), tools.snapFor(e.altKey))
  }
  const key = (e: KeyboardEvent): void => { if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); end() } }
  window.addEventListener('pointermove', move); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end); window.addEventListener('keydown', key, true)
}
