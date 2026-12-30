// [迷雾] 在画布上拖（6C-3 §5）：拖着只画预览，松手才写一步。手指能画，双指照旧缩放。
import type { Pt } from '../../../core/map/grid'
import { useFogTool } from '../fog-tool'
import { paintLayer, Z, type Stage } from './stage'

type Hold = (e: PointerEvent, take: boolean, gate: number, g: { move(q: Pt, ev: PointerEvent): void; end(q: Pt, ev: PointerEvent | null, commit: boolean): void }) => void

export function fogGestures(stage: Stage, hold: Hold): { onDown(e: PointerEvent): void; destroy(): void } {
  const fog = useFogTool()
  const layer = paintLayer('mn-fogpen', Z.marks, (ctx, s) => {
    const p = fog.preview
    if (!p) return
    ctx.fillStyle = p.mode === 'reveal' ? 'rgba(235, 214, 160, .35)' : 'rgba(10, 10, 14, .55)'
    ctx.beginPath()
    for (const ring of p.polygons) { ring.forEach((q, i) => { const x = s.ox + q.x * s.k, y = s.oy + q.y * s.k; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y) }); ctx.closePath() }
    ctx.fill('nonzero')
  })
  stage.map.addLayer(layer)
  return {
    onDown(e) {
      if (e.button > 0) return
      const points: Pt[] = [stage.fromScreen(stage.rel(e))]
      let alt = e.altKey
      const show = (): void => { fog.draw(points, alt); layer.changed() }
      show()
      hold(e, true, 0, {
        move(q, ev) { points.push(q); alt = ev.altKey; show() },
        end(q, ev, ok) {
          if (ok) { points.push(q); void fog.commit(points, ev?.altKey ?? alt).then(() => layer.changed()) }
          else fog.preview = null
          layer.changed()
        },
      })
    },
    destroy() { stage.map.removeLayer(layer) },
  }
}
