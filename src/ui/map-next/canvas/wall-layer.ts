// 画图里的墙在画布上的样子（墙门并进画图 §3.8、§3.11）：画战术类型时本层全部墙照画（左栏没勾「墙」也看得见），画法和平时同一份；
//   这里另外只画选中的亮边、圆点、⊕ 和拖着的预览。手势在 wall-edit.ts。
import { effectScope, watch } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useMapMovementStore } from '../../../stores/map-movement'
import type { Pt } from '../../../core/map/wall-edits'
import { useMapTools } from '../tools'
import { useWallSelect } from '../wall-select'
import { paintLayer, Z, type Stage } from './stage'
import { wallPaint } from './wall-paint'
import { plusAt } from './wall-edit'

const ACCENT = '#8A3529'

export function wallLayer(stage: Stage): { destroy(): void } {
  const map = useMapStore(), movement = useMapMovementStore(), tools = useMapTools(), pick = useWallSelect(), scope = effectScope()
  const selecting = (): boolean => tools.active === 'draw' && tools.dMode === 'select'
  let shown: readonly unknown[] = [], paint = wallPaint([])
  const layer = paintLayer('mn-walls', Z.tools, (ctx, s) => {
    const at = (p: Pt): [number, number] => [s.ox + p.x * s.k, s.oy + p.y * s.k]
    const line = (a: Pt, b: Pt, color: string, width: number, dash: number[] = []): void => {
      ctx.setLineDash(dash); ctx.lineCap = 'round'
      ctx.beginPath(); ctx.moveTo(...at(a)); ctx.lineTo(...at(b))
      ctx.lineWidth = width; ctx.strokeStyle = color; ctx.stroke()
      ctx.setLineDash([])
    }
    const dot = (p: Pt, r: number, fill: string): void => { ctx.beginPath(); ctx.arc(...at(p), r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = ACCENT; ctx.stroke() }
    const ends = (c: readonly number[]): [Pt, Pt] => [{ x: c[0]!, y: c[1]! }, { x: c[2]!, y: c[3]! }]
    const walls = selecting() ? pick.walls : []
    // 选中的亮边垫在墙底下
    ctx.globalAlpha = 0.45
    for (const w of walls) line(...ends(w.c), ACCENT, 13)
    ctx.globalAlpha = 1
    if (tools.showWalls) {
      const items = map.sceneObjects.items
      if (items !== shown) { shown = items; paint = wallPaint(items.filter((i) => i.collection === 'walls')) }
      paint(ctx, (x, y) => [s.ox + x * s.k, s.oy + y * s.k], null)
    }
    if (!selecting()) return
    for (const p of pick.preview) line(p.from, p.to, p.why ? '#8d857b' : ACCENT, 5, p.why ? [6, 5] : [])
    const w = pick.one
    if (!w || map.readOnly) return
    for (const p of ends(w.c)) dot(p, 6, pick.dot && p.x === pick.dot.x && p.y === pick.dot.y ? ACCENT : '#fff')
    if (pick.cut && !pick.preview.length) {
      const plus = plusAt(w, pick.cut, s.k)
      line(pick.cut, plus, ACCENT, 1, [3, 3])
      dot(pick.cut, 3, ACCENT)
      dot(plus, 10, '#fff')
      const [x, y] = at(plus)
      ctx.beginPath(); ctx.moveTo(x - 5, y); ctx.lineTo(x + 5, y); ctx.moveTo(x, y - 5); ctx.lineTo(x, y + 5)
      ctx.lineWidth = 2; ctx.strokeStyle = ACCENT; ctx.stroke()
    }
  })
  stage.map.addLayer(layer)
  scope.run(() => watch(() => [tools.active, tools.dMode, tools.showWalls, map.sceneObjects.items, map.current, movement.walls(), pick.walls, pick.dot, pick.cut, pick.preview, map.local?.sight], () => layer.changed(), { flush: 'post' }))
  return { destroy() { scope.stop(); stage.map.removeLayer(layer) } }
}
