// 工具的画面（规划 §4.9；设计 D03-M3 第 3–5 条）：格线、测距线和名牌、落笔过程、选中的顶点、多选、复制预览、网格校准的标尺和导轨。
//   颜色和线宽在 CSS（类名 mn-*），这里只管几何；画在 sheet.ts 的透明画板上。
import type { Geometry } from 'geojson'
import type { ShallowRef } from 'vue'
import { cellCenter, cellCorners, cellSizeOf, gridOrigin, hexCellsIn, isHex, snapToGrid, type GridSpec, type Pt } from '../../../core/map/grid'
import { HEX_SPAN, isRowsType, rulerDir, rulerEnd, type HexCalib } from '../tool-calibrate-hex'
import { iconPxOf } from '../../../core/map/point-icon'
import { handlePoints } from '../../../core/map/tile-edit'
import { useMapStore } from '../../../stores/map'
import { anchorPt, spanCells, type Calib } from '../tool-calibrate'
import { segmentText } from '../tool-measure'
import { WALL_COLOR } from './wall-paint'
import { midList, pxShape, vertexList } from '../tool-select'
import { useMapTools } from '../tools'
import { areaLook, lineLook, POINT_PX, pointScale } from '../vector'
import { ICON_PAD, type IconImages } from './icon-images'
import { tag } from './party-layer'
import { markFocused, markSelected } from './select-layer'
import type { Sheet } from './sheet'
import { paintLayer, Z, type Stage } from './stage'

const dist = (a: Pt, b: Pt): number => Math.hypot(a.x - b.x, a.y - b.y)
type Lattice = GridSpec

/** 始终画真实的格子（方格、六边形一个规矩）：一格在屏幕上不到 24 像素逐渐变淡，不到 6 像素不画。返回深浅 0～1，0 = 不画。 */
export const gridShade = (cell: number): number => (cell >= 24 ? 1 : cell < 6 ? 0 : 0.15 + (0.85 * (cell - 6)) / 18)

/** 格线：只画看得见的那一片，一次画完。 */
export function gridLayer(stage: Stage): { set(spec: Lattice | null, box: { w: number; h: number }, preview: boolean, color?: string, alpha?: number): void; destroy(): void } {
  let now: { spec: Lattice; w: number; h: number; color: string; alpha: number } | null = null
  const layer = paintLayer('mn-gridlines', Z.grid, (ctx, s) => {
    if (!now) return
    const { spec, w, h } = now, right = s.ox + w * s.k, bottom = s.oy + h * s.k, cell = cellSizeOf(spec) * s.k
    ctx.strokeStyle = now.color; ctx.lineWidth = 1
    const shade = gridShade(cell)
    if (!shade) return
    if (isHex(spec)) { hexLines(ctx, s, now.spec, now.w, now.h, cell, shade); return }
    const step = spec.size
    ctx.globalAlpha = now.alpha * shade
    const o = gridOrigin(spec)
    ctx.beginPath()
    const from = (origin: number, off: number): number => origin + Math.ceil((Math.max(0, -off / s.k) - origin) / step) * step // 从视野里的第一条开始
    for (let x = from(o.x, s.ox); x <= w; x += step) { const px = Math.round(s.ox + x * s.k) + 0.5; if (px > s.w) break; ctx.moveTo(px, Math.max(0, s.oy)); ctx.lineTo(px, Math.min(s.h, bottom)) }
    for (let y = from(o.y, s.oy); y <= h; y += step) { const py = Math.round(s.oy + y * s.k) + 0.5; if (py > s.h) break; ctx.moveTo(Math.max(0, s.ox), py); ctx.lineTo(Math.min(s.w, right), py) }
    ctx.stroke()
  })
  /** 六边形：每格画相邻三条边（三个方向各一条），拼起来每条边正好画一次。 */
  function hexLines(ctx: CanvasRenderingContext2D, s: { k: number; ox: number; oy: number; w: number; h: number }, spec: GridSpec, w: number, h: number, cell: number, shade: number): void {
    const box = { minX: Math.max(0, -s.ox / s.k), minY: Math.max(0, -s.oy / s.k), maxX: Math.min(w, (s.w - s.ox) / s.k), maxY: Math.min(h, (s.h - s.oy) / s.k) }
    if (box.maxX <= box.minX || box.maxY <= box.minY) return
    const cells = hexCellsIn(spec, box, 250000)
    if (!cells) return
    const c0 = { i: 0, j: 0 }, mid = cellCenter(spec, c0), ring = cellCorners(spec, c0).slice(0, 4).map((p) => ({ x: (p.x - mid.x) * s.k, y: (p.y - mid.y) * s.k }))
    ctx.save()
    ctx.beginPath(); ctx.rect(s.ox, s.oy, w * s.k, h * s.k); ctx.clip()
    ctx.globalAlpha = now!.alpha * shade
    ctx.beginPath()
    for (const c of cells) {
      const m = cellCenter(spec, c), x = s.ox + m.x * s.k, y = s.oy + m.y * s.k
      if (x < -cell || y < -cell || x > s.w + cell || y > s.h + cell) continue
      ctx.moveTo(x + ring[0]!.x, y + ring[0]!.y)
      for (let n = 1; n < ring.length; n++) ctx.lineTo(x + ring[n]!.x, y + ring[n]!.y)
    }
    ctx.stroke()
    ctx.restore()
  }
  stage.map.addLayer(layer)
  return {
    set(spec, box, preview, color, alpha) {
      const css = getComputedStyle(stage.host)
      now = spec && box.w && box.h ? { spec, ...box, color: color || css.getPropertyValue(preview ? '--primary' : '--text').trim() || '#3a2c1c', alpha: alpha ?? (preview ? 0.45 : 0.3) } : null
      layer.changed()
    },
    destroy() { stage.map.removeLayer(layer) },
  }
}

export type RulerHit = 'anchor' | 'hx' | 'hy' | 'rx' | 'ry' | 'end' | 'corner'
/** 标尺带宽、导轨宽、刻度长（屏幕像素）。 */
export const BAND = 18, RAIL = 12, TICK = 10
export interface Ruler { A: Pt; H: Pt; V: Pt; n: number; endX: Pt; endY: Pt }
export function rulerOf(c: Calib, img: { w: number; h: number }): Ruler {
  const A = anchorPt(c), n = spanCells(c.size, img), H = { x: A.x + n * c.size, y: A.y }, V = { x: A.x, y: A.y + n * c.size }
  return { A, H, V, n, endX: { x: Math.max(H.x, img.w), y: A.y }, endY: { x: A.x, y: Math.max(V.y, img.h) } }
}
/** 输入那一半手里的临时状态：拖动中的几何、标尺上指着哪、读数气泡。 */
export interface ToolView { drag: ShallowRef<{ key: string; geometry: Geometry } | null>; hot: ShallowRef<RulerHit | null>; bubble: ShallowRef<{ p: Pt; text: string } | null>; box: ShallowRef<[Pt, Pt] | null>; /** 六边形：亮着 ◉ 的那个格角。 */ corner: ShallowRef<Pt | null>; /** 手绘正在画的这一笔。 */ trail: ShallowRef<Pt[] | null> }

/** 把手里的图标：线条箭头、⊕。 */
const stroke1 = (d: string): string => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`
const CROSSHAIR = '<circle cx="10" cy="10" r="6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10 1.5v17M1.5 10h17" stroke="currentColor" stroke-width="1.4"/><circle cx="10" cy="10" r="1.6" fill="currentColor"/>'

export function drawTools(stage: Stage, g: Sheet, view: ToolView, icons: IconImages): void {
  const map = useMapStore(), tools = useMapTools()
  const k = 2 ** stage.zoom(), scr = stage.toScreen
  const markerOf = (key: string) => map.featureItems.markers.find((x) => x.key === key)
  g.clear()
  if (tools.active === 'measure') measure()
  else if (tools.active === 'draw') { if (tools.dMode === 'select') selection(); else stroke() }
  else if (tools.active === 'grid') { if (tools.grid.kind === 'square') ruler(); else if (tools.grid.isHex && tools.grid.hex) hexRuler(tools.grid.hex) }
  multi(); copies()
  if (view.box.value) { const [a, b] = view.box.value; g.area([[a, { x: b.x, y: a.y }, b, { x: a.x, y: b.y }]], 'mn-box') }

  function measure(): void {
    const pts = tools.mPts, h = tools.hover, end = pts.length - 1
    if (!pts.length) return
    if (pts.length >= 2) { g.line(pts, 'mn-sh'); g.line(pts, 'mn-ln') }
    if (!tools.mDone && h) g.line([pts[end]!, h], 'mn-rb')
    pts.forEach((p, i) => { const last = tools.mDone && i === end; g.dot(p, last ? 5 : 4, last ? 'mn-vx-end' : 'mn-vx') })
    if (pts.length >= 3) pts.slice(1).forEach((q, i) => { // 两段以上：每段中点偏 10 像素标短读数，段太短隐去
      const p = pts[i]!, a = scr(p), b = scr(q), len = dist(a, b)
      if (len >= 42) g.mark({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }, tag(segmentText(p, q, map.gridOn, map.current?.width ?? 0), 'mn-tl--seg', (-(b.y - a.y) / len) * 10, ((b.x - a.x) / len) * 10))
    })
    const live = tools.mLive, tip = live[live.length - 1]
    if (live.length < 2 || !tools.mText || !tip) return
    const c = scr(tip), left = c.x > stage.size().w - 150, below = c.y < 44 // 总长气泡在终点右上，贴边翻过来
    g.mark(tip, tag(tools.mText, `mn-tl--total${left ? ' is-left' : ''}${below ? ' is-below' : ''}`, left ? -12 : 12, below ? 12 : -12))
  }

  /** 落笔预览跟着当前选的外观走，所见即所得。 */
  function stroke(): void {
    const wall = tools.wallPreset, pts = tools.dPts, h = tools.hover, kind = tools.dKind, st = wall ? {} : tools.dStyle[kind], color = wall ? (wall === 'door' ? WALL_COLOR.door : wall === 'secret' ? WALL_COLOR.secret : wall === 'window' ? WALL_COLOR.window : wall === 'ethereal' ? WALL_COLOR.ethereal : '#3b332a') : st.color ?? '#8A3529'
    const look = kind === 'line' || wall ? lineLook(color, st, 1) : areaLook(color, st), last = pts.length - 1
    if (tools.flash && tools.flash.length >= 2) g.line(tools.flash, 'mn-sel-ln')
    const trail = view.trail.value
    if (trail && trail.length >= 2) g.line(trail, 'mn-rb', { stroke: color })
    const ghost = tools.openingGhost
    if (ghost) { // 门窗的影子：放不了的变灰、旁边写原因
      const tint = ghost.why ? '#8d857b' : color
      if (ghost.taken.length > 1) g.line(ghost.taken, 'mn-ln', { stroke: tint, 'stroke-width': '10px', 'stroke-opacity': '0.3' })
      g.line([ghost.from, ghost.to], 'mn-sh mn-sh--draw')
      g.line([ghost.from, ghost.to], 'mn-ln', { stroke: tint, 'stroke-width': '6px', ...(ghost.why ? { 'stroke-dasharray': '4 4' } : {}) })
      if (ghost.why) g.mark({ x: (ghost.from.x + ghost.to.x) / 2, y: (ghost.from.y + ghost.to.y) / 2 }, tag(ghost.why, 'mn-tl--seg', 0, -18))
    }
    if (!wall && kind === 'area' && pts.length >= 3) g.area([pts], 'mn-poly', { fill: color, 'fill-opacity': String(st.fillOpacity ?? 0.3) })
    if (pts.length >= 2) { g.line(pts, 'mn-sh mn-sh--draw'); g.line(pts, 'mn-ln', { stroke: color, 'stroke-width': `${kind === 'line' || wall ? look.weight : 3}px`, ...(look.dashArray ? { 'stroke-dasharray': look.dashArray } : {}) }) }
    if (pts.length && h && !ghost && !tools.freeDraw) g.line([pts[last]!, h], 'mn-rb', { stroke: color })
    pts.forEach((p, i) => { if (i === last) g.dot(p, 8, 'mn-halo'); g.dot(p, i === last ? 5 : 4, 'mn-vx') })
    if ((kind === 'area' || wall) && pts.length >= 3 && h && dist(scr(pts[0]!), scr(h)) <= 12) g.dot(pts[0]!, 8, 'mn-close')
    const over = kind === 'point' && tools.hoverPointKey ? markerOf(tools.hoverPointKey) : undefined
    if (over) markFocused(g, over, over, k)
    if (!h || (tools.dragDraw && !tools.freeDraw)) return
    // 落点预览：半透明的真实样子；外观选了图标就画图标，还没读到先画圆点
    const px = iconPxOf(st), img = kind === 'point' && st.icon ? icons.canvas(st.icon, px, color) : null
    if (img) { const el = document.createElement('canvas'); el.width = img.width; el.height = img.height; el.getContext('2d')!.drawImage(img, 0, 0); el.style.cssText = `width:${px + ICON_PAD * 2}px;height:${px + ICON_PAD * 2}px;opacity:0.6`; g.mark(h, el, true); return }
    const r = kind === 'point' ? POINT_PX[st.pointSize ?? 'md'] * pointScale(k) : 4
    g.dot({ x: h.x, y: h.y + 1.5 / k }, r + 0.5, 'mn-ghostpin-shadow'); g.dot(h, r, 'mn-ghostpin', { fill: color })
  }

  function picked(key: string, geometry: Geometry, toPx: (x: number, y: number) => [number, number]): boolean {
    const s = pxShape(geometry, toPx)
    if (s.kind === 'area') g.area(s.parts, 'mn-sel-area')
    else if (s.kind === 'line') for (const p of s.parts) { g.line(p, 'mn-sh mn-sh--draw'); g.line(p, 'mn-sel-ln') }
    else for (const p of s.parts.flat()) markSelected(g, p, markerOf(key), k)
    return s.kind !== 'point'
  }
  function selection(): void {
    const key = tools.selInfo?.key, f = key ? tools.selFrame(key) : null
    if (!key || !f) return
    const now = view.drag.value?.key === key ? view.drag.value.geometry : f.geometry
    if (!picked(key, now, f.toPx)) return
    for (const m of midList(now, f.toPx)) g.dot(m.pt, 3.5, 'mn-selmid')
    for (const v of vertexList(now, f.toPx)) { const on = v.ref.join() === tools.selVertex; g.dot(v.pt, on ? 6.5 : 5, `mn-selvx${on ? ' is-picked' : ''}`) }
  }
  /** 选了一批（≥ 2）：每一件各描一圈，和单选同一套样式。 */
  function multi(): void {
    if (map.multi.length < 2) return
    for (const it of map.multi) {
      const t = it.kind === 'tile' ? map.sceneTiles.find((x) => x.id === it.id) : undefined, f = it.kind === 'tile' ? null : tools.selFrame(it.id)
      if (t) { const c = handlePoints(t, 0).scale; g.area([[c.nw, c.ne, c.se, c.sw].map(([x, y]) => ({ x, y }))], 'mn-sel-area') } else if (f) picked(it.id, f.geometry, f.toPx)
    }
  }
  /** 复制到其他地图的预览（60% 透明）。 */
  function copies(): void {
    if (map.copyFlow?.stage !== 'place') return
    for (const p of map.copyPreview?.planned ?? []) {
      const s = pxShape(p.geometry, (x, y) => [x, y])
      if (s.kind === 'area') g.area(s.parts, 'mn-copyprev mn-copyprev--area'); else if (s.kind === 'line') for (const l of s.parts) g.line(l, 'mn-copyprev mn-copyprev--line'); else for (const q of s.parts.flat()) g.dot(q, 7, 'mn-copyprev mn-copyprev--point')
    }
  }

  /** 把手和刻度：屏幕上的小圆 + 图标。 */
  function handle(p: Pt, cls: string, inner: string, size: number): void { const el = document.createElement('div'); el.className = cls; el.style.width = el.style.height = `${size}px`; el.innerHTML = `<svg viewBox="0 0 20 20" width="${size}" height="${size}" aria-hidden="true">${inner}</svg>`; g.mark(p, el, true) }

  /** 六边形的标尺：尖朝上横排 4 格、平朝上竖排 4 格，一根直的尺子 + ⊕ + 末端把手；点出来的格角 ◉。 */
  function hexRuler(c: HexCalib): void {
    const A = { x: c.ax, y: c.ay }, E = rulerEnd(c), d = rulerDir(c.exact), rows = isRowsType(c.exact.type), up = (px: number): number => px / k, hot = view.hot.value
    const out = rows ? { x: d.y, y: -d.x } : { x: -d.y, y: d.x } // 尺子画在格线外侧：横排在上边、竖排在左边
    const off = (p: Pt, px: number): Pt => ({ x: p.x + out.x * up(px), y: p.y + out.y * up(px) })
    g.line([off(A, BAND / 2), off(E, BAND / 2)], 'mn-ruler', { 'stroke-width': `${BAND}px`, 'stroke-linecap': 'butt' })
    for (let i = 0; i <= HEX_SPAN; i++) { const p = { x: A.x + ((E.x - A.x) * i) / HEX_SPAN, y: A.y + ((E.y - A.y) * i) / HEX_SPAN }; g.line([p, off(p, TICK)], 'mn-rtick', { 'stroke-width': '1.5px' }) }
    handle(E, `mn-rhandle${hot === 'end' ? ' is-hot' : ''}`, stroke1(rows ? 'M4 10h9M10 6.5 13.5 10 10 13.5M16 5v10' : 'M10 4v9M6.5 10 10 13.5 13.5 10M5 16h10'), 20)
    handle(A, 'mn-ranchor', CROSSHAIR, 14)
    const v = view.corner.value
    if (v && dist(snapToGrid(tools.grid.preview as GridSpec, v, 'vertex'), v) < 0.5) handle(v, `mn-rcorner${hot === 'corner' ? ' is-hot' : ''}`, '<circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="10" cy="10" r="3" fill="currentColor"/>', 18)
    const b = view.bubble.value
    if (b) { const left = scr(b.p).x > stage.size().w - 90; g.mark(b.p, tag(b.text, `mn-tl--bubble${left ? ' is-left' : ''}`, left ? -14 : 14, -22)) }
  }

  /** 网格校准：L 型粗标尺 + 延伸导轨 + 角点和末端手柄，都画在格线外侧。 */
  function ruler(): void {
    const c = tools.calib
    if (!c) return
    const { A, H, V, n, endX, endY } = rulerOf(c, tools.img), up = (px: number): number => px / k, hot = view.hot.value
    const band = (a: Pt, b: Pt, cls: string, w: number): void => g.line([a, b], cls, { 'stroke-width': `${w}px`, 'stroke-linecap': 'butt' })
    const ry = A.y - up(RAIL / 2), rx = A.x - up(RAIL / 2), by = A.y - up(BAND / 2), bx = A.x - up(BAND / 2)
    if (endX.x > H.x) band({ x: H.x, y: ry }, { x: endX.x, y: ry }, `mn-rail${hot === 'rx' ? ' is-hot' : ''}`, RAIL)
    if (endY.y > V.y) band({ x: rx, y: V.y }, { x: rx, y: endY.y }, `mn-rail${hot === 'ry' ? ' is-hot' : ''}`, RAIL)
    band({ x: A.x - up(BAND), y: by }, { x: H.x, y: by }, 'mn-ruler', BAND)
    band({ x: bx, y: A.y - up(BAND) }, { x: bx, y: V.y }, 'mn-ruler', BAND)
    for (let i = 0; i <= n; i++) { const o = i * c.size; band({ x: A.x + o, y: A.y }, { x: A.x + o, y: A.y - up(TICK) }, 'mn-rtick', 1.5); band({ x: A.x, y: A.y + o }, { x: A.x - up(TICK), y: A.y + o }, 'mn-rtick', 1.5) }
    const mark = (p: Pt, cls: string, inner: string, size: number): void => { const el = document.createElement('div'); el.className = cls; el.style.width = el.style.height = `${size}px`; el.innerHTML = `<svg viewBox="0 0 20 20" width="${size}" height="${size}" aria-hidden="true">${inner}</svg>`; g.mark(p, el, true) }
    const arrow = (d: string): string => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`
    mark(H, `mn-rhandle${hot === 'hx' ? ' is-hot' : ''}`, arrow('M4 10h9M10 6.5 13.5 10 10 13.5M16 5v10'), 20)
    mark(V, `mn-rhandle${hot === 'hy' ? ' is-hot' : ''}`, arrow('M10 4v9M6.5 10 10 13.5 13.5 10M5 16h10'), 20)
    mark(A, 'mn-ranchor', '<circle cx="10" cy="10" r="6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10 1.5v17M1.5 10h17" stroke="currentColor" stroke-width="1.4"/><circle cx="10" cy="10" r="1.6" fill="currentColor"/>', 14)
    const b = view.bubble.value
    if (b) { const left = scr(b.p).x > stage.size().w - 90; g.mark(b.p, tag(b.text, `mn-tl--bubble${left ? ' is-left' : ''}`, left ? -14 : 14, -22)) } // 贴着右边缘时翻到指针左边
  }
}
