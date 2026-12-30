// [迷雾] 在画布上拖（6C-3 §5）：拖着只画预览，松手才写一步。手指能画，双指照旧缩放。
import type { Pt } from '../../../core/map/grid'
import { watch } from 'vue'
import { useFogTool } from '../fog-tool'
import { envPreview } from '../env-preview'
import { useMapSightStore } from '../../../stores/map-sight'
import { paintLayer, Z, type Stage } from './stage'

type Hold = (e: PointerEvent, take: boolean, gate: number, g: { move(q: Pt, ev: PointerEvent): void; end(q: Pt, ev: PointerEvent | null, commit: boolean): void }) => void

export function fogGestures(stage: Stage, hold: Hold): { onDown(e: PointerEvent): void; destroy(): void } {
  const fog = useFogTool(), sight = useMapSightStore()
  const layer = paintLayer('mn-fogpen', Z.marks, (ctx, s) => {
    // 正拖着探索距离：在每个自己人脚下画一圈
    if (envPreview.ring !== null) {
      ctx.strokeStyle = 'rgba(235, 214, 160, .9)'; ctx.lineWidth = 2; ctx.setLineDash([6, 4])
      for (const w of sight.walkers) { ctx.beginPath(); ctx.arc(s.ox + w.x * s.k, s.oy + w.y * s.k, envPreview.ring * s.k, 0, Math.PI * 2); ctx.stroke() }
      ctx.setLineDash([])
    }
    const p = fog.preview
    if (!p) return
    ctx.fillStyle = p.mode === 'reveal' ? 'rgba(235, 214, 160, .35)' : 'rgba(10, 10, 14, .55)'
    ctx.beginPath()
    for (const ring of p.polygons) { ring.forEach((q, i) => { const x = s.ox + q.x * s.k, y = s.oy + q.y * s.k; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y) }); ctx.closePath() }
    ctx.fill('nonzero')
  })
  stage.map.addLayer(layer)
  const stop = watch(() => envPreview.ring, () => layer.changed())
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
    destroy() { stop(); stage.map.removeLayer(layer) },
  }
}
