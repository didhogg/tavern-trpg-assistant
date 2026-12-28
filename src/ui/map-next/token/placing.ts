// 从左栏把东西放上图（P8-6A §5.2）：宽屏按住拖进画布，跟手显示占格落位框，拖回去或按 Esc = 什么都不写；
// 点一下（中窄屏、触屏）= 进「轻点画布放下」一次性状态，放完就退。落位算法只用 map-tokens.placeAt。
import { shallowRef } from 'vue'
import type { Pt } from '../../../core/map/grid'
import { sceneRectOf } from '../../../core/map/scene-frame'
import { useMapStore } from '../../../stores/map'
import { useMapTokensStore } from '../../../stores/map-tokens'
import type { Stage } from '../canvas/stage'
import { pinned } from '../canvas/stage'
import { useMapTools } from '../tools'

export interface PlaceSource { label: string; /** 占几格（画落位框用）。 */ size: number; run: (at: Pt, snap: boolean) => unknown }
/** 正等着点一下画布放下的那个。 */
export const armed = shallowRef<PlaceSource | null>(null)
/** 画布登记自己（换图重建）。 */
export const stageNow = shallowRef<Stage | null>(null)

export function startDrag(down: PointerEvent, source: PlaceSource, onTap: () => void): void {
  if (down.button > 0) return
  const stage = stageNow.value, map = useMapStore(), tokens = useMapTokensStore(), tools = useMapTools()
  const from = { x: down.clientX, y: down.clientY }
  let on = false, ghost: ReturnType<typeof pinned> | null = null, box: HTMLElement | null = null
  const inside = (e: PointerEvent): boolean => {
    if (!stage) return false
    const r = stage.host.getBoundingClientRect()
    return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom
  }
  const drop = (): void => { ghost?.remove(); ghost = null; box = null }
  function draw(e: PointerEvent): void {
    const scene = map.current
    if (!stage || !scene || !inside(e)) { drop(); return }
    const at = stage.fromScreen(stage.rel(e)), top = tokens.placeAt(scene._id, at, { width: source.size, height: source.size }, tools.snapOn && !e.altKey), frame = sceneRectOf(scene as never)
    const p = { x: top.x - frame.x, y: top.y - frame.y }, side = source.size * Number((scene as { grid?: { size?: number } }).grid?.size ?? 100) * 2 ** stage.zoom()
    if (!ghost) {
      box = document.createElement('div'); box.className = 'mn-tok-ghost'; box.dataset.testid = 'map-token-ghost'; box.textContent = [...source.label][0] ?? ''
      ghost = pinned(stage, box, p, [0, 0])
      ;(box.parentElement ?? box).style.pointerEvents = 'none'
    }
    box!.style.width = `${side}px`; box!.style.height = `${side}px`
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
    if (!e || e.type !== 'pointerup') return
    if (!on) { if (Math.hypot(e.clientX - from.x, e.clientY - from.y) < 6) onTap(); return }
    if (stage && inside(e)) void source.run(stage.fromScreen(stage.rel(e)), tools.snapOn && !e.altKey)
  }
  const key = (e: KeyboardEvent): void => { if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); end() } }
  window.addEventListener('pointermove', move); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end); window.addEventListener('keydown', key, true)
}
