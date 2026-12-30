// 拖棋子的尺子（P8-6B §3.3 第 2 条）：走得到的路、超速换线型、撞墙停在哪。颜色跟着插件的象牙白、赭金、朱红。
import { effectScope, watch } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useMapMovementStore } from '../../../stores/map-movement'
import { rulers } from '../token/ruler'
import { paintLayer, Z, type Stage } from './stage'

const LINE = { normal: '#f3ead6', dash: '#c99a3a', over: '#b0432f' } as const

export function rulerLayer(stage: Stage): { destroy(): void } {
  const scope = effectScope(), map = useMapStore(), movement = useMapMovementStore()
  const layer = paintLayer('mn-ruler', Z.tools + 1, (ctx, s) => {
    const at = (p: { x: number; y: number }): [number, number] => [s.ox + p.x * s.k, s.oy + p.y * s.k]
    // 走不到、已经停下：停住的地方到影子之间留一条淡淡的红虚线
    ctx.save(); ctx.globalAlpha = 0.55; ctx.lineCap = 'round'; ctx.setLineDash([5, 6]); ctx.lineWidth = 2; ctx.strokeStyle = LINE.over
    for (const g of movement.stuck?.actions.flatMap((a) => (a.ghosts?.length === 1 ? a.ghosts : [])) ?? []) { ctx.beginPath(); ctx.moveTo(...at(g.from)); ctx.lineTo(...at(g.to)); ctx.stroke() }
    ctx.restore()
    for (const r of rulers.value) {
      const band = r.band ?? 'normal', stroke = (): void => { ctx.beginPath(); r.path.forEach((p, i) => (i ? ctx.lineTo(...at(p)) : ctx.moveTo(...at(p)))) }
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'
      ctx.setLineDash([]); stroke(); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(40,28,18,.7)'; ctx.stroke()
      ctx.setLineDash(band === 'dash' ? [10, 8] : band === 'over' ? [2, 8] : []); stroke(); ctx.lineWidth = 3; ctx.strokeStyle = LINE[band]; ctx.stroke()
      ctx.setLineDash([])
      for (const p of r.path.slice(1)) { ctx.beginPath(); ctx.arc(...at(p), 4, 0, Math.PI * 2); ctx.fillStyle = LINE[band]; ctx.fill() }
      const end = r.path.at(-1)!, [ex, ey] = at(end)
      if (r.previewPath && r.doorsToOpen && r.doorsToOpen > 0) {
        // 门后那段画淡一点虚线，让人一眼看出要停在门前、开门再接着走
        ctx.save()
        ctx.globalAlpha = 0.55; ctx.setLineDash([6, 6]); ctx.lineWidth = 2.5; ctx.strokeStyle = LINE[band]
        const tail = [end, ...(r.previewTail ?? r.previewPath.slice(Math.max(1, r.path.length)))]
        ctx.beginPath(); tail.forEach((p, i) => (i ? ctx.lineTo(...at(p)) : ctx.moveTo(...at(p))))
        ctx.stroke()
        ctx.restore()
      } else if (r.blocked) {
        const [wx, wy] = at(r.want)
        ctx.setLineDash([5, 6]); ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(wx, wy); ctx.lineWidth = 2; ctx.strokeStyle = LINE.over; ctx.stroke(); ctx.setLineDash([])
        ctx.beginPath(); ctx.moveTo(wx - 6, wy - 6); ctx.lineTo(wx + 6, wy + 6); ctx.moveTo(wx + 6, wy - 6); ctx.lineTo(wx - 6, wy + 6); ctx.lineWidth = 3; ctx.stroke()
        ctx.font = '600 12px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
        ctx.fillStyle = 'rgba(40,28,18,.86)'; ctx.fillRect(wx - 24, wy + 12, 48, 20); ctx.fillStyle = '#ffb7a6'; ctx.fillText('走不到', wx, wy + 22)
      }
      if (!r.label) continue
      ctx.font = '600 13px system-ui, sans-serif'
      // 抬到棋子上方，不压着它
      const w = ctx.measureText(r.label).width + 14, up = Math.max(20, (map.gridOn?.size ?? 100) * s.k / 2) + 26
      ctx.fillStyle = 'rgba(40,28,18,.86)'; ctx.fillRect(ex - w / 2, ey - up, w, 22)
      ctx.fillStyle = band === 'over' ? '#ffb7a6' : band === 'dash' ? '#f0cf86' : '#f8f1e0'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
      ctx.fillText(r.label, ex, ey - up + 11)
    }
  })
  stage.map.addLayer(layer)
  scope.run(() => watch(() => [rulers.value, movement.stuck], () => layer.changed(), { flush: 'post' }))
  return { destroy() { scope.stop(); rulers.value = []; stage.map.removeLayer(layer) } }
}
