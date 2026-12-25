// 画布上的文字标注（P8-5B2，设计 D22 第 3 条 / D23 文字）：一块盖在画布上的 canvas，不接鼠标；每次视野变了、数据变了、选中 / 悬停变了就重新排一遍。
//   排队、避让、线标注、面标注的计算在 core/map/labels.ts（纯函数，rbush + polylabel）；这里只管量文字大小、把结果画出来。
//   画法（D23 文字）：常态没有底盒，1.8px 柔和光晕让字「印」在地图上；区域名用衬线体、点和线名用无衬线；选中 / 悬停升级成圆角名牌胶囊。
import L from 'leaflet'
import type { DrawItems } from '../../core/map/layer-draw'
import { PRIO, placeLabels, type LabelCand } from '../../core/map/labels'
import { POINT_PX, pointScale } from './vector'
import type { LabelMode } from './label-mode'
import { iconHitRadius, iconPxOf } from '../../core/map/point-icon'

export interface LabelOpts {
  pane: string
  items: () => DrawItems
  /** 这一刻单独画出来的点（聚合进圆圈的点不标注）；没给 = 全部。 */
  points?: () => Readonly<DrawItems["markers"]> | null
  selected: () => string | null
  hover: () => string | null
  toLL: (x: number, y: number) => L.LatLngExpression
  /** 标注模式（label-mode.ts）；不给 = 自动避让。 */
  mode?: () => LabelMode
  /** 先占住的屏幕外框（队伍图钉等）；不给 = 没有。 */
  blocked?: () => Array<{ minX: number; minY: number; maxX: number; maxY: number }>
  /** 每次排完：交出这一刻画了哪些标注（取证用）。 */
  onDraw?: (placed: Array<{ key: string; text: string; kind: string; x: number; y: number; px?: number; color?: string }>) => void
}
export interface LabelLayer { refresh(): void; /** 最近一次排出来的标注（测试和取证用）。 */ placed(): Array<{ key: string; text: string; kind: string; x: number; y: number; px?: number; color?: string }>; destroy(): void }

const SANS = '12px -apple-system, "PingFang SC", "Microsoft YaHei", system-ui, sans-serif'
const SERIF = '600 14px Georgia, "Songti SC", "Noto Serif SC", serif'
const LINE_FONT = 'italic 11px -apple-system, "PingFang SC", system-ui, sans-serif'
const MAX_CANDS = 1500

export function attachLabels(lf: L.Map, o: LabelOpts): LabelLayer {
  const cv = L.DomUtil.create('canvas', 'mn-labels', lf.getPane(o.pane)!)
  cv.style.pointerEvents = 'none'
  const ctx = cv.getContext('2d')!
  let last: ReturnType<LabelLayer['placed']> = []
  let raf = 0
  const fontOf = (k: string): string => (k === 'region' ? SERIF : k === 'line' ? LINE_FONT : SANS)
  /** 文档自己写了文字外观的（FVTT 绘图文字）：字号 = 场景像素 × 当前缩放，夹在 11–30 屏幕像素之间（再小看不清、再大盖住图）；颜色照文档。 */
  let looks = new Map<string, { px: number; color: string | null }>()
  function draw(): void {
    raf = 0
    const size = lf.getSize(), dpr = window.devicePixelRatio || 1
    if (cv.width !== Math.round(size.x * dpr) || cv.height !== Math.round(size.y * dpr)) { cv.width = Math.round(size.x * dpr); cv.height = Math.round(size.y * dpr); cv.style.width = `${size.x}px`; cv.style.height = `${size.y}px` }
    L.DomUtil.setPosition(cv, lf.containerPointToLayerPoint([0, 0]))
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, size.x, size.y)
    const items = o.items(), sel = o.selected(), hov = o.hover()
    const mode = o.mode?.() ?? 'auto'
    looks = new Map()
    if (mode === 'off') { last = []; o.onDraw?.(last); return }
    const view = { minX: -20, minY: -20, maxX: size.x + 20, maxY: size.y + 20 }
    const z = lf.getZoom(), sc = 2 ** z
    const measure = (text: string, font: string): { w: number; h: number } => { ctx.font = font; const px = Number(/(\d+)px/.exec(font)?.[1] ?? 12); return { w: Math.ceil(ctx.measureText(text).width) + 4, h: Math.max(16, px + 4) } }
    const scr = (x: number, y: number): [number, number] => { const p = lf.latLngToContainerPoint(o.toLL(x, y)); return [p.x, p.y] }
    const inView = (x: number, y: number): boolean => x >= view.minX && x <= view.maxX && y >= view.minY && y <= view.maxY
    const cands: LabelCand[] = []
    const forced = (key: string): number | null => (key === sel ? PRIO.selected : key === hov ? PRIO.hover : null)
    const lookOf = (key: string, kind: string, tl: { size: number; color: string | null } | undefined): string => {
      if (!tl) return fontOf(kind)
      const px = Math.round(Math.min(30, Math.max(11, tl.size * sc)))
      looks.set(key, { px, color: tl.color })
      return `${kind === 'region' ? '600 ' : ''}${px}px ${kind === 'region' ? 'Georgia, "Songti SC", "Noto Serif SC", serif' : '-apple-system, "PingFang SC", "Microsoft YaHei", system-ui, sans-serif'}`
    }
    const skip = (f: number | null): boolean => mode === 'hover' && f === null
    for (const m of o.points?.() ?? items.markers) {
      const f = forced(m.key)
      if (m.named === false && f === null) continue
      if (skip(f)) continue
      const [x, y] = scr(m.x, m.y)
      if (!inView(x, y)) continue
      const r = m.icon ? iconHitRadius(iconPxOf(m.style, m.iconLevel)) : POINT_PX[m.style?.pointSize ?? 'sm'] * pointScale(sc)
      const mz = measure(m.name, lookOf(m.key, 'point', m.text))
      cands.push({ key: m.key, text: m.name, kind: 'point', prio: f ?? (m.icon || m.custom ? PRIO.icon : PRIO.plain), x, y, r, ...mz })
      if (cands.length > MAX_CANDS) break
    }
    for (const s of items.streets) {
      const f = forced(s.key)
      if (!s.name && f === null) continue
      if (skip(f)) continue
      const text = s.name || '未命名'
      const line = s.points.map(([x, y]) => scr(x, y))
      if (!line.some(([x, y]) => inView(x, y)) && f === null && line.length < 2) continue
      cands.push({ key: s.key, text, kind: 'line', prio: f ?? PRIO.line, line, ...measure(text, lookOf(s.key, 'line', s.text)) })
    }
    for (const r of items.regions) {
      if (r.own) continue
      const f = forced(r.key)
      if (r.named === false && f === null) continue
      if (skip(f)) continue
      const rings = (r.geometry.type === 'Polygon' ? r.geometry.coordinates : r.geometry.coordinates.flat()).map((ring) => (ring as number[][]).map(([x, y]) => scr(x!, y!)))
      const outer = rings[0] ?? []
      if (outer.length < 3) continue
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
      for (const [x, y] of outer) { minX = Math.min(minX, x); minY = Math.min(minY, y); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y) }
      if (maxX < view.minX || minX > view.maxX || maxY < view.minY || minY > view.maxY) continue
      const mz = measure(r.name, lookOf(r.key, 'region', r.text))
      // 区域太小放不下名字：不画（放大后自然出现；选中 / 悬停的照画）
      if (f === null && (maxX - minX < mz.w * 0.9 || maxY - minY < mz.h * 1.2)) continue
      cands.push({ key: r.key, text: r.name, kind: 'region', prio: f ?? PRIO.region, area: (maxX - minX) * (maxY - minY), ...(r.labelX !== undefined && r.labelY !== undefined ? { at: scr(r.labelX, r.labelY) } : { rings: rings as number[][][] }), ...mz })
    }
    const placed = placeLabels(cands, view, o.blocked?.() ?? [], mode !== 'all')
    last = placed.map((p) => { const lk = looks.get(p.key); return { key: p.key, text: p.text, kind: p.kind, x: p.x, y: p.y, ...(lk ? { px: lk.px, ...(lk.color ? { color: lk.color } : {}) } : {}) } })
    o.onDraw?.(last)
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'
    for (const p of placed) {
      const emph = p.key === sel || p.key === hov
      ctx.save()
      ctx.translate(p.x, p.y); ctx.rotate(p.angle)
      const look = looks.get(p.key)
      ctx.font = look ? lookOf(p.key, p.kind, { size: look.px / sc, color: look.color }) : fontOf(p.kind)
      if (emph) {
        // 选中 / 悬停：圆角名牌胶囊（深墨底 + 暖白字）
        const w = p.w + 8, h = p.h + 2
        ctx.fillStyle = 'rgba(48,52,46,0.94)'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fill()
        ctx.fillStyle = '#F8F2E7'; ctx.fillText(p.text, 0, 1)
      } else {
        ctx.strokeStyle = 'rgba(255,249,240,0.88)'; ctx.lineWidth = 3.6; ctx.strokeText(p.text, 0, 1) // 1.8px 光晕（描边两侧各一半）
        ctx.fillStyle = look?.color ?? (p.kind === 'region' ? '#5B4B3E' : '#39291A'); ctx.fillText(p.text, 0, 1)
      }
      ctx.restore()
    }
  }
  const refresh = (): void => { if (!raf) raf = requestAnimationFrame(draw) }
  lf.on('move zoom moveend zoomend resize viewreset', refresh)
  refresh()
  return { refresh, placed: () => last, destroy: () => { cancelAnimationFrame(raf); lf.off('move zoom moveend zoomend resize viewreset', refresh); cv.remove() } }
}
