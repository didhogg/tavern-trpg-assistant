// 通道处的小图标，和停在通道里时旁边的按钮（6C-1 §7）。图标只是画上去的，不挡点击。
import { effectScope, watch } from 'vue'
import { useMapStairsStore } from '../../../stores/map-stairs'
import { useMapStore } from '../../../stores/map'
import { sceneRectOf } from '../../../core/map/scene-frame'
import { middleOf } from '../../../core/map/stairs'
import { paintLayer, pinned, Z, type Stage } from './stage'

/** 一段台阶的折线（24×24）。 */
const STEPS = 'M4 20h4v-5h4v-5h4V5h4'

export function stairLayer(stage: Stage): { destroy(): void } {
  const map = useMapStore(), stairs = useMapStairsStore(), scope = effectScope()
  const icons = paintLayer('mn-stairs', Z.marks + 1, (ctx, s) => {
    if (!map.current) return
    const f = sceneRectOf(map.current as never), path = new Path2D(STEPS)
    for (const p of stairs.passages) {
      const m = middleOf(p.polygons), x = s.ox + (m.x - f.x) * s.k, y = s.oy + (m.y - f.y) * s.k
      if (x < -20 || y < -20 || x > s.w + 20 || y > s.h + 20) continue
      if (stairs.covered(m, 11 / s.k)) continue // 棋子正站在图标上：让棋子露着
      ctx.save(); ctx.translate(x, y)
      ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.fillStyle = 'rgba(40,34,28,.82)'; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = '#f8f1e0'; ctx.stroke()
      ctx.scale(0.62, 0.62); ctx.translate(-12, -12); ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(path)
      ctx.restore()
    }
  })
  const box = document.createElement('div')
  box.className = 'mn-stairbox'
  box.dataset.testid = 'map-stairs'
  const pin = pinned(stage, box, { x: 0, y: 0 }, [18, -14])
  function fill(): void {
    const spot = stairs.spot
    box.hidden = !spot
    box.replaceChildren(...(spot?.options ?? []).map((o) => {
      const b = document.createElement('button')
      b.type = 'button'; b.className = 'trpg-btn trpg-btn--small'; b.textContent = o.label; b.disabled = o.disabled || stairs.busy
      b.addEventListener('click', () => void stairs.go(o))
      return b
    }))
    if (spot) pin.move(spot.at)
  }
  stage.map.addLayer(icons)
  scope.run(() => {
    watch([() => stairs.passages, () => map.current], () => icons.changed(), { flush: 'post' })
    watch([() => stairs.spot, () => stairs.busy], fill, { flush: 'post', immediate: true })
  })
  return { destroy() { scope.stop(); pin.remove(); stage.map.removeLayer(icons) } }
}
