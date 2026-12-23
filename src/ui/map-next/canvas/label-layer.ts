// 画布上的文字标注（设计 D22 第 3 条 / D23 文字）：排队避让在 core/map/labels.ts（纯函数），这里只量文字大小、把结果画出来。
//   画法：常态没有底盒，1.8 像素柔和光晕让字「印」在地图上；区域名用衬线体，点和线名用无衬线；选中 / 悬停升级成圆角名牌胶囊。
import { PRIO, placeLabels, type LabelCand } from '../../../core/map/labels'
import type { DrawItems } from '../../../core/map/layer-draw'
import { iconHitRadius, iconPxOf } from '../../../core/map/point-icon'
import type { LabelMode } from '../label-mode'
import { POINT_PX, pointScale } from '../vector'
import { domLayer, Z, type Screen, type Stage } from './stage'

export interface LabelOpts {
  mode: () => LabelMode
  items: () => DrawItems
  /** 这一刻单独画出来的点（聚合进圆圈的不标注）。 */
  points: () => DrawItems['markers'] | readonly DrawItems['markers'][number][]
  selected: () => string | null
  hover: () => string | null
  /** 先占住的屏幕外框（队伍图钉、聚合圆）。 */
  blocked: (s: Screen) => Array<{ minX: number; minY: number; maxX: number; maxY: number }>
  /** 每次排完交出画了哪些（取证用）。 */
  onDraw: (placed: Array<{ kind: string; text: string; x: number; y: number; px?: number; color?: string }>) => void
}
const SANS = '-apple-system, "PingFang SC", "Microsoft YaHei", system-ui, sans-serif', SERIF = 'Georgia, "Songti SC", "Noto Serif SC", serif'
const FONT = { point: `12px ${SANS}`, region: `600 14px ${SERIF}`, line: `italic 11px ${SANS}` } as const
const MAX_CANDS = 1500

export function labelLayer(stage: Stage, o: LabelOpts): { refresh(): void; destroy(): void } {
  const cv = document.createElement('canvas'), ctx = cv.getContext('2d')!
  cv.className = 'mn-labels'
  cv.style.cssText = 'left:0;top:0;pointer-events:none'
  const layer = domLayer(cv, Z.labels, draw)
  function draw(s: Screen): void {
    const dpr = window.devicePixelRatio || 1, cw = Math.round(s.w * dpr), ch = Math.round(s.h * dpr)
    if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; cv.style.width = `${s.w}px`; cv.style.height = `${s.h}px` }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, s.w, s.h)
    const items = o.items(), sel = o.selected(), hov = o.hover(), mode = o.mode()
    if (mode === 'off') { o.onDraw([]); return }
    const view = { minX: -20, minY: -20, maxX: s.w + 20, maxY: s.h + 20 }
    const scr = (x: number, y: number): [number, number] => [s.ox + x * s.k, s.oy + y * s.k]
    const inView = (x: number, y: number): boolean => x >= view.minX && x <= view.maxX && y >= view.minY && y <= view.maxY
    const fonts = new Map<string, { font: string; px?: number; color?: string }>()
    /** 文档自己写了文字外观的（字号 = 场景像素）：跟着缩放走，夹在 11–30 屏幕像素之间，颜色照文档。 */
    const measure = (key: string, kind: LabelCand['kind'], text: string, own?: { size: number; color: string | null }): { w: number; h: number } => {
      const px = own ? Math.round(Math.min(30, Math.max(11, own.size * s.k))) : undefined
      const f = px ? { font: `${kind === 'region' ? '600 ' : ''}${px}px ${kind === 'region' ? SERIF : SANS}`, px, ...(own!.color ? { color: own!.color } : {}) } : { font: FONT[kind] }
      fonts.set(key, f); ctx.font = f.font
      return { w: Math.ceil(ctx.measureText(text).width) + 4, h: Math.max(16, (px ?? Number(/(\d+)px/.exec(f.font)![1])) + 4) }
    }
    const forced = (key: string): number | null => (key === sel ? PRIO.selected : key === hov ? PRIO.hover : null)
    /** 这一条要不要标：没有自己名字的、「仅悬停」模式下没被指着的，都不标。 */
    const wants = (key: string, named: boolean, drawn = false): { prio: number | null } | null => { if (drawn && key !== sel && key !== hov) return null // 名字底图上已经画着，不再写一遍
      const f = forced(key); return f === null && (!named || mode === 'hover') ? null : { prio: f } }
    const cands: LabelCand[] = []
    for (const m of o.points()) {
      const f = wants(m.key, m.named !== false, m.drawnName), [x, y] = scr(m.x, m.y)
      if (!f || !inView(x, y)) continue
      const r = m.icon ? iconHitRadius(iconPxOf(m.style, m.iconLevel)) : POINT_PX[m.style?.pointSize ?? 'sm'] * pointScale(s.k)
      cands.push({ key: m.key, text: m.name, kind: 'point', prio: f.prio ?? (m.icon || m.custom ? PRIO.icon : PRIO.plain), x, y, r, ...measure(m.key, 'point', m.name, m.text) })
      if (cands.length > MAX_CANDS) break
    }
    for (const l of items.streets) {
      const f = wants(l.key, !!l.name, l.drawnName)
      if (!f) continue
      const text = l.name || '未命名'
      cands.push({ key: l.key, text, kind: 'line', prio: f.prio ?? PRIO.line, line: l.points.map(([x, y]) => scr(x, y)), ...measure(l.key, 'line', text, l.text) })
    }
    for (const r of items.regions) {
      const f = wants(r.key, r.named !== false, r.drawnName)
      if (!f) continue
      const rings = (r.geometry.type === 'Polygon' ? r.geometry.coordinates : r.geometry.coordinates.flat()).map((ring) => (ring as number[][]).map(([x, y]) => scr(x!, y!)))
      const outer = rings[0] ?? []
      if (outer.length < 3) continue
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
      for (const [x, y] of outer) { minX = Math.min(minX, x); minY = Math.min(minY, y); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y) }
      if (maxX < view.minX || minX > view.maxX || maxY < view.minY || minY > view.maxY) continue
      const size = measure(r.key, 'region', r.name, r.text)
      // 区域太小放不下名字：不画（放大后自然出现；选中 / 悬停的照画）
      if (f.prio === null && (maxX - minX < size.w * 0.9 || maxY - minY < size.h * 1.2)) continue
      cands.push({ key: r.key, text: r.name, kind: 'region', prio: f.prio ?? PRIO.region, area: (maxX - minX) * (maxY - minY), ...(r.labelX !== undefined && r.labelY !== undefined ? { at: scr(r.labelX, r.labelY) } : { rings: rings as number[][][] }), ...size })
    }
    const placed = placeLabels(cands, view, o.blocked(s), mode !== 'all')
    o.onDraw(placed.map((p) => { const f = fonts.get(p.key); return { kind: p.kind, text: p.text, x: p.x, y: p.y, ...(f?.px ? { px: f.px } : {}), ...(f?.color ? { color: f.color } : {}) } }))
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'
    for (const p of placed) {
      const f = fonts.get(p.key)!
      ctx.save()
      ctx.translate(p.x, p.y); ctx.rotate(p.angle); ctx.font = f.font
      if (p.key === sel || p.key === hov) {
        const w = p.w + 8, h = p.h + 2
        ctx.fillStyle = 'rgba(48,52,46,0.94)'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fill()
        ctx.fillStyle = '#F8F2E7'
      } else {
        ctx.strokeStyle = 'rgba(255,249,240,0.88)'; ctx.lineWidth = 3.6; ctx.strokeText(p.text, 0, 1)
        ctx.fillStyle = f.color ?? (p.kind === 'region' ? '#5B4B3E' : '#39291A')
      }
      ctx.fillText(p.text, 0, 1)
      ctx.restore()
    }
  }
  stage.map.addLayer(layer)
  return { refresh: () => layer.changed(), destroy: () => { stage.map.removeLayer(layer) } }
}
