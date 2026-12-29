// 墙线的画法（线型照搬 Atlas，vendor/atlas-walls）：先把所有黑边画完，再统一填色，接头处不会被后一段的黑边盖出黑线；
//   样子相同、端点相接的连成一串（core/map/wall-chains），虚线和小齿沿整串连续排。
import type { ViewItem } from '../../../core/map/scene-view'
import { wallChains, type Chain } from '../../../core/map/wall-chains'
import { CASING, DOT_RADIUS, HOLLOW, PATTERNS, WIDTH } from '../../../core/map/vendor/atlas-walls/wallKindLook'

export const WALL_COLOR = { wall: '#e8e2d0', ethereal: '#86d3c2', window: '#7fc4e8', door: '#d9a441', secret: '#b783d6' } as const

interface Look { color: string; alpha: number; dash: readonly number[]; dots: readonly number[] | null; hollow: boolean; through: boolean; teeth: boolean }
function lookOf(i: ViewItem): Look {
  const color = i.category === 'door' ? WALL_COLOR.door : i.category === 'secret' ? WALL_COLOR.secret : i.category === 'window' ? WALL_COLOR.window : i.kind === 'ethereal' ? WALL_COLOR.ethereal : WALL_COLOR.wall
  const blocks = i.category === 'window' ? 'movement' : i.category === 'secret' || i.kind === 'oneway' ? 'sight' : undefined
  const through = i.kind === 'ethereal'
  return { color, alpha: i.secret ? 0.55 : 1, dash: through ? [5, 7] : blocks ? PATTERNS[blocks] : [], dots: i.kind === 'terrain' && !through ? (blocks ? PATTERNS[blocks] : [1, 0]) : null, hollow: i.category === 'secret' && !through, through, teeth: !!i.blockedSide }
}
/** 样子一样的才连：只看画出来什么样，不看它在数据里是什么（限知下的暗门和实墙就是一样的）。 */
export const wallStyle = (i: ViewItem): string => JSON.stringify(lookOf(i))

/** 要画线的墙连好串；墙的数据变了才重算（画布每一帧只做坐标换算）。 */
export function wallPaint(items: readonly ViewItem[]): (ctx: CanvasRenderingContext2D, at: (x: number, y: number) => [number, number], picked: string | null) => void {
  const lines = items.filter((i) => i.shape.type === 'segment' && i.line !== false)
  const chains = wallChains(lines.map((i) => ({ c: (i.shape as { c: number[] }).c, style: wallStyle(i) })))
  const looks = chains.map((c) => lookOf(lines[c.links[0]!.i]!))
  return (ctx, at, picked) => {
    const path = (chain: Chain): void => {
      ctx.beginPath()
      ctx.moveTo(...at(chain.links[0]!.ax, chain.links[0]!.ay))
      for (const l of chain.links) ctx.lineTo(...at(l.bx, l.by))
      if (chain.closed) ctx.closePath()
    }
    /** 沿整串每隔多远取一个点。 */
    const along = (chain: Chain, spans: (length: number) => number[], put: (x: number, y: number, ux: number, uy: number, i: number) => void): void => {
      const parts = chain.links.map((l) => { const [ax, ay] = at(l.ax, l.ay), [bx, by] = at(l.bx, l.by), length = Math.hypot(bx - ax, by - ay); return { ax, ay, ux: length ? (bx - ax) / length : 0, uy: length ? (by - ay) / length : 0, length, i: l.i } })
      let k = 0, before = 0
      for (const d of spans(parts.reduce((n, p) => n + p.length, 0))) {
        while (k < parts.length - 1 && d > before + parts[k]!.length) before += parts[k++]!.length
        const p = parts[k]!, t = d - before
        put(p.ax + p.ux * t, p.ay + p.uy * t, p.ux, p.uy, p.i)
      }
    }
    /** 限知墙的点：虚线样式的每一划里均匀排。 */
    const dotsAt = (pattern: readonly number[]) => (length: number): number[] => {
      const period = pattern.reduce((n, p) => n + p, 0), step = Math.max(4.5, length / 600), out: number[] = []
      if (!(period > 1)) { for (let d = step / 2; d < length; d += step) out.push(d); return out }
      for (let start = 0; start < length; start += period) {
        let from = start
        pattern.forEach((part, n) => {
          if (n % 2 === 0 && from < length) { const to = Math.min(from + part, length), count = Math.max(1, Math.round((to - from) / step)); for (let j = 0; j < count; j++) out.push(from + ((j + 0.5) * (to - from)) / count) }
          from += part
        })
      }
      return out
    }
    const stroke = (chain: Chain, look: Look, width: number, color: string): void => {
      path(chain)
      ctx.lineCap = look.through ? 'butt' : 'round'; ctx.lineJoin = 'round'
      ctx.setLineDash([...look.dash]); ctx.lineWidth = width; ctx.strokeStyle = color; ctx.stroke(); ctx.setLineDash([])
    }
    const dots = (chain: Chain, look: Look, r: number, fill: string): void => {
      ctx.beginPath()
      along(chain, dotsAt(look.dots!), (x, y) => { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, Math.PI * 2) })
      ctx.fillStyle = fill; ctx.fill()
    }
    // 一层：全部黑边
    chains.forEach((chain, n) => {
      const look = looks[n]!
      ctx.globalAlpha = look.alpha
      if (look.dots) dots(chain, look, DOT_RADIUS + CASING, 'rgba(0,0,0,.55)')
      else stroke(chain, look, WIDTH + 2 * CASING, look.through ? 'rgba(0,0,0,.45)' : 'rgba(0,0,0,.55)')
    })
    // 选中的那一段单独亮出来
    const chosen = lines.find((i) => i.key === picked)
    if (chosen) {
      const c = (chosen.shape as { c: number[] }).c
      ctx.globalAlpha = 1; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(...at(c[0]!, c[1]!)); ctx.lineTo(...at(c[2]!, c[3]!)); ctx.lineWidth = WIDTH + 8; ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.stroke()
    }
    // 二层：全部颜色
    chains.forEach((chain, n) => {
      const look = looks[n]!
      ctx.globalAlpha = look.alpha
      if (look.dots) dots(chain, look, DOT_RADIUS, look.color)
      else { stroke(chain, look, WIDTH, look.color); if (look.hollow) stroke(chain, look, WIDTH * HOLLOW, 'rgba(0,0,0,.8)') }
      if (!look.teeth) return
      // 单向墙的小齿：长在挡路的那一侧，沿整串均匀排
      ctx.beginPath()
      along(chain, (length) => { const count = Math.max(1, Math.round(length / 26)); return Array.from({ length: count }, (_, j) => ((j + 0.5) * length) / count) }, (x, y, ux, uy, i) => {
        const side = lines[i]!.blockedSide!
        ctx.moveTo(x - ux * 4, y - uy * 4); ctx.lineTo(x + side.x * 8, y + side.y * 8); ctx.lineTo(x + ux * 4, y + uy * 4); ctx.closePath()
      })
      ctx.fillStyle = look.color; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.stroke()
    })
    ctx.globalAlpha = 1
  }
}
