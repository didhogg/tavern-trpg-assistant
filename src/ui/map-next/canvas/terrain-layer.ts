// 困难地形的轻斜纹（P8-6B）：只画看得见的那些（限知下秘密区域、藏起来的要素不画，步数照样算）。
import { effectScope, watch } from 'vue'
import { useMapMovementStore } from '../../../stores/map-movement'
import { paintLayer, Z, type Stage } from './stage'

export function terrainLayer(stage: Stage): { destroy(): void } {
  const movement = useMapMovementStore(), scope = effectScope()
  const layer = paintLayer('mn-terrain', Z.marks - 1, (ctx, s) => {
    for (const area of movement.terrain) {
      if (!area.shown) continue
      const path = new Path2D()
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
      for (const ring of area.polygons.flat()) {
        ring.forEach((c, i) => {
          const x = s.ox + c[0]! * s.k, y = s.oy + c[1]! * s.k
          path[i ? 'lineTo' : 'moveTo'](x, y)
          x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y)
        })
        path.closePath()
      }
      // 只画露在画面里的那一块
      x0 = Math.max(x0, 0); y0 = Math.max(y0, 0); x1 = Math.min(x1, s.w); y1 = Math.min(y1, s.h)
      if (!(x1 > x0 && y1 > y0)) continue
      ctx.save(); ctx.clip(path, 'evenodd')
      ctx.beginPath()
      const step = 12, high = y1 - y0
      for (let x = Math.floor((x0 - high) / step) * step; x < x1; x += step) { ctx.moveTo(x, y1); ctx.lineTo(x + high, y0) }
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.28)'; ctx.stroke()
      ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(232,226,208,.7)'; ctx.stroke()
      ctx.restore()
    }
  })
  stage.map.addLayer(layer)
  scope.run(() => watch(() => movement.terrain, () => layer.changed(), { flush: 'post' }))
  return { destroy() { scope.stop(); stage.map.removeLayer(layer) } }
}
