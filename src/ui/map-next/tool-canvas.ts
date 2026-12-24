// 画布上的工具层（设计 D03-M3 第 3–5 条）：网格线、测距线与名牌、落笔过程、网格校准的 L 型标尺与精密导轨；以及这些工具的鼠标 / 触屏输入。
// 颜色、线宽全交给 CSS（类名 mn-*），这里只管几何。坐标：场景像素 x 向右 y 向下；Leaflet 简单坐标系用 [-y, x]。
import L from 'leaflet'
import type { Geometry } from 'geojson'
import { effectScope, shallowRef, watchEffect } from 'vue'
import { gridOrigin, type GridSpec, type Pt } from '../../core/map/grid'
import { useMapStore } from '../../stores/map'
import { toolDef } from './tool-sets'
import { hitFeature, hitMarker, midList, nearestMid, nearestVertex, pxShape, shifted, vertexList, withInserted, withVertex, type Mid, type Ref } from './tool-select'
import { anchorPt, resizeByHandle, resizeByRail, spanCells, type Calib } from './tool-calibrate'
import { segmentText } from './tool-measure'
import { focusLayers, softSelectLayers } from './point-select'
import { iconPxOf } from '../../core/map/point-icon'
import { useAppStore } from '../../stores/app'
import { createIconImages, iconMarker } from './point-icons'
import { POINT_PX, areaLook, colorMap, lineLook, pointLook, pointScale } from './vector'
import { useMapTools } from './tools'
import { attachTileTool } from './tile-tool'
import { boxHits, normRect, type MultiItem, type Rect } from '../../core/map/batch'
import { handlePoints } from '../../core/map/tile-edit'
import type { SceneTilesLayer } from './scene-tiles'

/** 画格线要的那几项。 */
type Lattice = Pick<GridSpec, 'size' | 'shiftX' | 'shiftY' | 'baseX' | 'baseY'>

const ll = (p: Pt): L.LatLngExpression => [-p.y, p.x]
const pt = (l: L.LatLng): Pt => ({ x: l.lng, y: -l.lat })
const dist = (a: { x: number; y: number }, b: { x: number; y: number }): number => Math.hypot(a.x - b.x, a.y - b.y)

/** 方格线图层：按视口只画看得见的线，格子太密（<3px）不画。 */
class GridLines extends L.Layer {
  private canvas: HTMLCanvasElement | null = null
  private spec: Lattice | null = null
  private bounds = { w: 0, h: 0 }
  private preview = false
  constructor(private paneName: string) { super() }
  set(spec: Lattice | null, bounds: { w: number; h: number }, preview: boolean, color?: string, alpha?: number): void {
    this.spec = spec; this.bounds = bounds; this.preview = preview; this.color = color; this.alpha = alpha
    this.draw()
  }
  private color?: string
  private alpha?: number
  onAdd(map: L.Map): this {
    // leaflet-zoom-animated：缩放动画时这张画布也跟着 CSS 缩放（和底图、要素同步，不再等动画完才跳一下）
    const c = L.DomUtil.create('canvas', 'mn-gridlines leaflet-zoom-animated') as HTMLCanvasElement
    c.style.position = 'absolute'; c.style.pointerEvents = 'none'; c.style.transformOrigin = '0 0'
    map.getPane(this.paneName)!.appendChild(c)
    this.canvas = c
    map.on('move zoom resize viewreset zoomend', this.request, this)
    map.on('zoomanim', this.onAnim, this)
    this.draw()
    return this
  }
  onRemove(map: L.Map): this {
    map.off('move zoom resize viewreset zoomend', this.request, this)
    map.off('zoomanim', this.onAnim, this)
    cancelAnimationFrame(this.frame)
    this.canvas?.remove(); this.canvas = null
    return this
  }
  private frame = 0
  private drawnAt: { center: L.LatLng; zoom: number } | null = null
  /** 每帧最多重画一次（平移 / 连续缩放时事件一帧里会来很多个）。 */
  private request = (): void => { if (!this.frame) this.frame = requestAnimationFrame(() => { this.frame = 0; this.draw() }) }
  /** 缩放动画：把上次画好的整张画布缩放到动画终点（照旧版 043a10e0 对要素画布的做法）；动画完再重画一次。 */
  private onAnim = (e: L.ZoomAnimEvent): void => {
    const map = this._map, c = this.canvas
    if (!map || !c || !this.drawnAt) return
    const scale = map.getZoomScale(e.zoom, this.drawnAt.zoom)
    const internal = map as unknown as { _getNewPixelOrigin(center: L.LatLng, zoom: number): L.Point }
    const offset = map.getSize().multiplyBy(-0.5 * scale).add(map.project(this.drawnAt.center, e.zoom)).subtract(internal._getNewPixelOrigin(e.center, e.zoom))
    L.DomUtil.setTransform(c, offset, scale)
  }
  private draw = (): void => {
    const map = this._map, c = this.canvas
    if (!map || !c) return
    const sz = map.getSize(), dpr = window.devicePixelRatio || 1
    // 只在尺寸真的变了才重设画布大小（重设会清空整张画布、还很贵）
    const cw = Math.round(sz.x * dpr), ch = Math.round(sz.y * dpr)
    if (c.width !== cw || c.height !== ch) { c.width = cw; c.height = ch; c.style.width = `${sz.x}px`; c.style.height = `${sz.y}px` }
    L.DomUtil.setPosition(c, map.containerPointToLayerPoint([0, 0]))
    this.drawnAt = { center: map.getCenter(), zoom: map.getZoom() }
    const ctx = c.getContext('2d')
    if (!ctx) return
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, c.width, c.height)
    const s = this.spec, { w, h } = this.bounds
    if (!s || !w || !h) return
    const k = 2 ** map.getZoom()
    if (s.size * k < 3) return
    const css = getComputedStyle(map.getContainer())
    const stroke = this.color || (this.preview ? css.getPropertyValue('--primary').trim() || '#8a3529' : css.getPropertyValue('--text').trim() || '#3a2c1c')
    ctx.scale(dpr, dpr)
    ctx.strokeStyle = stroke
    ctx.globalAlpha = this.alpha ?? (this.preview ? 0.45 : 0.3)
    ctx.lineWidth = 1
    const a = map.latLngToContainerPoint([0, 0]), b = map.latLngToContainerPoint([-h, w])
    ctx.beginPath()
    const { x: ox, y: oy } = gridOrigin(s)
    const first = (o: number): number => o + Math.ceil((0 - o) / s.size) * s.size
    for (let x = first(ox); x <= w; x += s.size) { const px = Math.round(a.x + x * k) + 0.5; ctx.moveTo(px, Math.max(0, a.y)); ctx.lineTo(px, Math.min(sz.y, b.y)) }
    for (let y = first(oy); y <= h; y += s.size) { const py = Math.round(a.y + y * k) + 0.5; ctx.moveTo(Math.max(0, a.x), py); ctx.lineTo(Math.min(sz.x, b.x), py) }
    ctx.stroke()
  }
}

const label = (text: string, cls: string, dx: number, dy: number): L.DivIcon => {
  const el = document.createElement('span')
  el.className = `mn-tl ${cls}`
  el.textContent = text
  el.style.setProperty('--dx', `${dx}px`); el.style.setProperty('--dy', `${dy}px`)
  return L.divIcon({ html: el, className: 'mn-tl-wrap', iconSize: [0, 0] })
}

export interface ToolCanvas { destroy(): void }

/** 画点预览用的图标图片：读到了就让画笔预览重画一次。 */
const iconTick = shallowRef(0)
export function attachToolCanvas(lf: L.Map, host: HTMLElement, getTiles: () => SceneTilesLayer | null = () => null): ToolCanvas {
  const tools = useMapTools()
  const map = useMapStore()
  const scope = effectScope()
  lf.createPane('mn-scene').style.zIndex = '310' // 场景图块（官方 Tile）：在底图之上、网格和要素之下
  const tile = attachTileTool(lf, getTiles) // 图块的手柄、移动、放置预览（设计 §9）
  lf.createPane('mn-base').style.zIndex = '300' // 底图图片（比 Leaflet 默认的 overlayPane 低，网格线才能夹在底图和要素之间）
  const gridPane = lf.createPane('mn-grid'); gridPane.style.zIndex = '350'; gridPane.style.pointerEvents = 'none'
  const toolPane = lf.createPane('mn-tools'); toolPane.style.zIndex = '450'; toolPane.style.pointerEvents = 'none'
  const svg = L.svg({ pane: 'mn-tools', padding: 0.5 })
  const grid = new GridLines('mn-grid').addTo(lf)
  const group = L.layerGroup().addTo(lf)
  const penImages = createIconImages((src) => useAppStore().svc().assets.url(src), () => { iconTick.value++ })

  const sceneBox = (): { w: number; h: number } => ({ w: map.current?.width ?? 0, h: map.current?.height ?? 0 })
  const scr = (p: Pt): L.Point => lf.latLngToContainerPoint(ll(p))
  const inScene = (p: Pt): Pt => { const { w, h } = sceneBox(); return w && h ? { x: Math.min(w, Math.max(0, p.x)), y: Math.min(h, Math.max(0, p.y)) } : p }

  tools.registerBridge({
    under: () => null,
    center: () => pt(lf.getCenter()),
    view: () => { const b = lf.getBounds(); return { x0: b.getWest(), y0: -b.getNorth(), x1: b.getEast(), y1: -b.getSouth() } },
    toScreen: (p) => { const c = scr(p); return { x: c.x, y: c.y } },
    reveal: (b, pad) => {
      const size = lf.getSize(), tl = scr({ x: b.x0, y: b.y0 }), br = scr({ x: b.x1, y: b.y1 })
      // 放不下（放大太多、标尺比安全区还大）：温和缩小到刚好露出完整标尺（maxZoom = 当前缩放，不会放大）
      if (br.x - tl.x > size.x - pad.left - pad.right || br.y - tl.y > size.y - pad.top - pad.bottom) {
        lf.fitBounds(L.latLngBounds(ll({ x: b.x0, y: b.y0 }), ll({ x: b.x1, y: b.y1 })), { paddingTopLeft: [pad.left, pad.top], paddingBottomRight: [pad.right, pad.bottom], maxZoom: lf.getZoom(), animate: true })
        return
      }
      // 否则只做最小平移：哪边出了安全区就往回推多少，已经在里面就不动镜头
      const need = (lo: number, hi: number, min: number, max: number): number => (lo < min ? min - lo : hi > max ? max - hi : 0)
      const dx = need(tl.x, br.x, pad.left, size.x - pad.right), dy = need(tl.y, br.y, pad.top, size.y - pad.bottom)
      if (dx || dy) lf.panBy([-dx, -dy], { animate: true }) // panBy 是「视野」往哪边走；内容要往 +dx 走，视野就往 -dx 走
    },
  })

  // ───────── 视口变化 → 重算屏幕相关标注 ─────────
  let raf = 0
  const bump = (): void => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; tools.viewTick += 1 }) }
  lf.on('move zoom resize', bump)

  // ───────── 输入：点击 / 悬停 / 双击（测距与画图） ─────────
  let last: { x: number; y: number; t: number } | null = null
  let suppressClick = false
  const onClick = (e: L.LeafletMouseEvent): void => {
    // 画布顶部的引导条正在等一个点（对点校准选点 / 读数值点选，设计 B0 规则 10）：这一下点击只交给它，别的工具暂停
    if (map.guide?.pick) { const gp = inScene(pt(e.latlng)); map.guide.pick(map.copyFlow ? tools.snapped(gp, (e.originalEvent as MouseEvent).altKey) : gp); return }
    const t = tools.active
    if (!t || t === 'grid' || tools.spaceDown) return
    const oe = e.originalEvent as MouseEvent & { pointerType?: string }
    if (t === 'draw' && tools.dMode === 'select') { // 点中哪条选哪条（要素在图块之上）；都没点中取消选中（刚拖完的那下 click 不算）
      if (!suppressClick && !tile.suppressed()) {
        const hit = hitFeature(map.featureItems, pt(e.latlng), 2 ** lf.getZoom(), oe.pointerType === 'touch')
        const tid = hit ? null : tile.pick(pt(e.latlng))
        if (tid) tools.selectTile(tid); else tools.selectFeature(hit)
      }
      return
    }
    if (t === 'draw' && tools.dMode === 'tile') return // 图块放置由 tile-tool 接管
    if (suppressClick) return
    const now = Date.now()
    const dbl = !!last && now - last.t < 450 && dist(last, e.containerPoint) < 6
    last = { x: e.containerPoint.x, y: e.containerPoint.y, t: now }
    if (dbl) return // 双击的第二下：不再加点，由 dblclick 收尾
    const p = inScene(pt(e.latlng))
    if (t === 'measure') { tools.measureClick(p); return }
    if (t === 'draw' && tools.dKind === 'point') { // 点中已有的点 = 选中它（不再叠新点）
      const hit = hitMarker(map.featureItems, pt(e.latlng), 2 ** lf.getZoom(), oe.pointerType === 'touch')
      if (hit) { tools.pickExistingPoint(hit.key); return }
    }
    const first = tools.dPts[0]
    const toFirst = first && tools.dKind === 'area' ? dist(scr(first), e.containerPoint) : null
    tools.drawClick(p, { alt: oe.altKey, touch: oe.pointerType === 'touch' || matchMedia('(pointer: coarse)').matches, toFirst })
  }
  const onDbl = (): void => {
    if (tools.spaceDown) return
    if (tools.active === 'measure') tools.finishMeasure()
    else if (tools.active === 'draw' && tools.dMode !== 'select' && tools.dMode !== 'tile') tools.finishStroke()
  }
  let mv: { p: Pt; alt: boolean } | null = null
  let mraf = 0
  const onMove = (e: L.LeafletMouseEvent): void => {
    const cf = map.copyFlow
    if (cf && cf.stage === 'place' && !map.copyRelation?.same) { cf.hover = tools.snapped(inScene(pt(e.latlng)), (e.originalEvent as MouseEvent).altKey); return } // 复制预览：整组跟着光标走
    const t = tools.active
    if (t !== 'measure' && (t !== 'draw' || tools.dMode === 'select' || tools.dMode === 'tile')) return
    mv = { p: inScene(pt(e.latlng)), alt: (e.originalEvent as MouseEvent).altKey }
    if (!mraf) mraf = requestAnimationFrame(() => {
      mraf = 0
      if (!mv) return
      if (t === 'draw') {
        const over = tools.dKind === 'point' ? hitMarker(map.featureItems, mv.p, 2 ** lf.getZoom()) : null
        tools.hoverPointKey = over?.key ?? null
        host.dataset.cursor = over ? 'pointer' : ''
        if (over) { tools.hover = null; tools.snapHit = false } else tools.hover = tools.snapped(mv.p, mv.alt)
      } else tools.measureHover(mv.p)
    })
  }
  const onOut = (): void => { mv = null; tools.hover = null; tools.snapHit = false; tools.hoverPointKey = null; if (tools.active !== 'grid') host.dataset.cursor = '' }
  lf.on('click', onClick).on('dblclick', onDbl).on('mousemove', onMove).on('mouseout', onOut)

  // ───────── T4：L 型标尺 + 延伸精密导轨（设计 D03-M3 第 5 条）：命中、拖动、读数 ─────────
  // 几何都在场景像素里；标尺带 18px、导轨 12px 是屏幕宽度，所以偏移 / 刻度长度按 1/k 换回场景像素（k = 2^缩放）。
  type Hit = { kind: 'anchor' } | { kind: 'hx' } | { kind: 'hy' } | { kind: 'rx' } | { kind: 'ry' }
  const BAND = 18, RAIL = 12, TICK = 10
  interface Ruler { A: Pt; H: Pt; V: Pt; n: number; size: number; endX: Pt; endY: Pt }
  const rulerOf = (c: Calib): Ruler => {
    const A = anchorPt(c), n = spanCells(c.size, tools.img)
    const H = { x: A.x + n * c.size, y: A.y }, V = { x: A.x, y: A.y + n * c.size }
    return { A, H, V, n, size: c.size, endX: { x: Math.max(H.x, tools.img.w), y: A.y }, endY: { x: A.x, y: Math.max(V.y, tools.img.h) } }
  }
  const hitTest = (cp: L.Point, touch: boolean): Hit | null => {
    const c = tools.calib
    if (!c) return null
    const r = rulerOf(c), A = scr(r.A), H = scr(r.H), V = scr(r.V), ex = scr(r.endX), ey = scr(r.endY)
    const rh = touch ? 22 : 14, tol = touch ? 14 : 9
    if (dist(H, cp) <= rh) return { kind: 'hx' }
    if (dist(V, cp) <= rh) return { kind: 'hy' }
    if (dist(A, cp) <= (touch ? 22 : 12)) return { kind: 'anchor' }
    const inX = (a: L.Point, b: L.Point, off: number): boolean => cp.x >= a.x && cp.x <= b.x && Math.abs(cp.y - (a.y - off)) <= tol
    const inY = (a: L.Point, b: L.Point, off: number): boolean => cp.y >= a.y && cp.y <= b.y && Math.abs(cp.x - (a.x - off)) <= tol
    if (inX(H, ex, RAIL / 2)) return { kind: 'rx' }
    if (inY(V, ey, RAIL / 2)) return { kind: 'ry' }
    if (inX(A, H, BAND / 2) || inY(A, V, BAND / 2)) return { kind: 'anchor' } // 粗尺本体 = 平移整张网格
    return null
  }
  /** 拖动中的读数气泡（鼠标旁「70 px」）。 */
  const bubble = shallowRef<{ p: Pt; text: string } | null>(null)
  const hot = shallowRef<Hit['kind'] | null>(null)
  const container = lf.getContainer()
  const rel = (e: PointerEvent): L.Point => { const r = container.getBoundingClientRect(); return L.point(e.clientX - r.left, e.clientY - r.top) }
  let drag: { hit: Hit; c0: Calib; grab: Pt; eff: Pt; last: Pt; n: number; id: number } | null = null
  // T2 [选择]：拖顶点 / 拖整条；拖的过程只预览（dragView），松手才写一次 reshapeFeature（入撤销栈）
  type Frame = NonNullable<ReturnType<typeof tools.selFrame>>
  type SelDrag = { id: number; key: string; frame: Frame; start: Pt; startScreen: L.Point; moved: boolean; vertex: Ref | null; anchor: Pt | null; /** 按在边中点手柄上：拖起来才在这里加一个顶点（只点一下什么都不改）。 */ mid: Mid | null; /** 加点之后的几何（后面的拖动都在它上面改）。 */ base: Geometry | null }
  let sdrag: SelDrag | null = null
  const dragView = shallowRef<{ key: string; geometry: Geometry } | null>(null)
  // T1 测距：按住拖（鼠标 / 笔，超过 8px）松手直接定格成 1 段直线；只在「还没开始 / 已定格」时抢左键拖——打点中、触屏、按住 Space 时左键拖仍是平移
  type MDrag = { id: number; start: Pt; startScreen: L.Point; moved: boolean }
  let mdrag: MDrag | null = null
  const MEASURE_DRAG_PX = 8
  const listen = (): void => { window.addEventListener('pointermove', onDragMove); window.addEventListener('pointerup', onUp); window.addEventListener('pointercancel', onUp) }
  const onSelectDown = (e: PointerEvent): boolean => {
    const p = pt(lf.containerPointToLatLng(rel(e)))
    const scale = 2 ** lf.getZoom(), touch = e.pointerType === 'touch'
    let key = tools.sel, vertex: Ref | null = null, mid: Mid | null = null
    const cur = key ? tools.selFrame(key) : null
    if (cur) {
      const v = nearestVertex(vertexList(cur.geometry, cur.toPx), p, scale, touch); if (v) vertex = v.ref
      else if (cur.fromPx) mid = nearestMid(midList(cur.geometry, cur.toPx), p, scale, touch)
    }
    if (!vertex && !mid) {
      key = hitFeature(map.featureItems, p, scale, touch)
      if (!key) return false
      if (key !== tools.sel) tools.selectFeature(key)
    }
    const frame = key ? tools.selFrame(key) : null
    e.stopPropagation(); e.preventDefault()
    lf.dragging.disable()
    sdrag = { id: e.pointerId, key: key!, frame: frame as Frame, start: p, startScreen: rel(e), moved: false, mid, base: null, vertex, anchor: vertex && frame ? vertexList(frame.geometry, frame.toPx).find((v) => v.ref.join() === vertex!.join())?.pt ?? null : null }
    listen()
    return true
  }
  // ───────── 框选 / 加选（设计 §4.2）：Shift + 拖 = 框选，Shift + 单击 = 加选 / 减选；触屏用工作台的 [框选] [加选] 开关 ─────────
  type BDrag = { id: number; start: Pt; startScreen: L.Point; moved: boolean; box: boolean; add: boolean; layer: L.Rectangle | null }
  let bdrag: BDrag | null = null
  let swallowUntil = 0
  const multiMode = (): boolean => !tools.active || (tools.active === 'draw' && tools.dMode === 'select')
  const itemAt = (p: Pt, touch: boolean): MultiItem | null => {
    const key = hitFeature(map.featureItems, p, 2 ** lf.getZoom(), touch)
    if (key) return { kind: 'feature', id: key }
    const tid = tile.pick(p)
    return tid ? { kind: 'tile', id: tid } : null
  }
  const tileHits = (r: Rect): MultiItem[] => {
    if (map.hiddenKeys.has(`tiles:${map.current?._id ?? ''}`)) return []
    return map.sceneTiles.filter((t) => {
      const c = Object.values(handlePoints(t, 0).scale)
      const x0 = Math.min(...c.map((q) => q[0])), x1 = Math.max(...c.map((q) => q[0])), y0 = Math.min(...c.map((q) => q[1])), y1 = Math.max(...c.map((q) => q[1]))
      return x1 >= r.x0 && x0 <= r.x1 && y1 >= r.y0 && y0 <= r.y1
    }).map((t) => ({ kind: 'tile' as const, id: t.id }))
  }
  const finishBox = (e: PointerEvent | undefined): void => {
    const d = bdrag
    bdrag = null
    if (!d) return
    d.layer?.remove()
    lf.dragging.enable()
    swallowUntil = Date.now() + 120 // 紧跟着的那一下 click 不能再当成「单击选中一个」
    if (d.moved && e) {
      const r = normRect(d.start, pt(lf.containerPointToLatLng(rel(e))))
      map.addMulti([...boxHits(map.featureItems, r).map((id) => ({ kind: 'feature' as const, id })), ...tileHits(r)])
    } else if (!d.moved && d.add) {
      const it = itemAt(d.start, e?.pointerType === 'touch')
      if (it) map.toggleMulti(it)
    }
  }
  // 抢在 Leaflet 之前吃掉 Shift + 单击 / 框选之后的那一下 click（点 / 线 / 面自己的 click 处理会把它当单击选中）
  const swallowClick = (e: MouseEvent): void => { if (Date.now() < swallowUntil) { e.stopPropagation(); e.preventDefault() } }
  const onDown = (e: PointerEvent): void => {
    if (tools.spaceDown || e.button > 0) return
    if (multiMode() && !map.guide && (e.shiftKey || tools.boxMode || tools.addMode)) {
      const box = e.shiftKey || tools.boxMode, add = e.shiftKey || tools.addMode
      e.stopPropagation(); e.preventDefault()
      lf.dragging.disable()
      bdrag = { id: e.pointerId, start: pt(lf.containerPointToLatLng(rel(e))), startScreen: rel(e), moved: false, box, add, layer: null }
      listen()
      return
    }
    if (tools.active === 'draw' && tools.dMode === 'select') {
      if (tile.onDown(e, (p) => !!hitFeature(map.featureItems, p, 2 ** lf.getZoom(), e.pointerType === 'touch'))) return // 图块的手柄 / 已选中图块的身体
      onSelectDown(e); return
    }
    if (tools.active === 'measure' && e.pointerType !== 'touch' && (!tools.mPts.length || tools.mDone)) {
      lf.dragging.disable() // 先不让地图抢走这次按下；没拖起来（只是点一下）就在 onUp 里还给它
      mdrag = { id: e.pointerId, start: pt(lf.containerPointToLatLng(rel(e))), startScreen: rel(e), moved: false }
      listen()
      return
    }
    if (tools.active !== 'grid') return
    const hit = hitTest(rel(e), e.pointerType === 'touch')
    const c = tools.calib
    if (!hit || !c) return
    e.stopPropagation(); e.preventDefault() // 不让地图把它当平移
    lf.dragging.disable()
    const p = pt(lf.containerPointToLatLng(rel(e))), r = rulerOf(c)
    // 手柄拖动从手柄中心起算（不让点歪了的那一点点偏差变成格宽的跳变）；导轨从抓取点起算
    const eff = hit.kind === 'hx' ? r.H : hit.kind === 'hy' ? r.V : p
    drag = { hit, c0: { ...c }, grab: p, eff, last: p, n: r.n, id: e.pointerId }
    hot.value = hit.kind
    listen()
  }
  const onDragMove = (e: PointerEvent): void => {
    if (bdrag) {
      if (e.pointerId !== bdrag.id) return
      const d = bdrag
      if (!d.moved) { if (!d.box || dist(d.startScreen, rel(e)) < 4) return; d.moved = true }
      const r = normRect(d.start, pt(lf.containerPointToLatLng(rel(e))))
      const bounds = L.latLngBounds(ll({ x: r.x0, y: r.y0 }), ll({ x: r.x1, y: r.y1 }))
      if (d.layer) d.layer.setBounds(bounds); else { d.layer = L.rectangle(bounds, { renderer: svg, interactive: false, className: 'mn-box' }); d.layer.addTo(lf) }
      return
    }
    if (mdrag) {
      if (e.pointerId !== mdrag.id) return
      const d = mdrag
      if (!d.moved) { if (dist(d.startScreen, rel(e)) < MEASURE_DRAG_PX) return; d.moved = true; tools.measureBegin(inScene(d.start)) }
      tools.measureHover(inScene(pt(lf.containerPointToLatLng(rel(e)))))
      return
    }
    if (sdrag) {
      if (e.pointerId !== sdrag.id) return
      const d = sdrag
      if (!d.moved && dist(d.startScreen, rel(e)) < 4) return
      d.moved = true
      const f = d.frame
      if (!f || !f.fromPx) return // 这一层坐标换不回去：只能选中，不能拖
      const p = pt(lf.containerPointToLatLng(rel(e)))
      if (d.mid && !d.vertex) { // 第一次拖起来：在这条边上加一个顶点，接着把它当普通顶点拖（加点 + 拖到位 = 松手时一次写入、一步撤销）
        const np0 = tools.snapped(inScene(p), e.altKey)
        const [x0, y0] = f.fromPx(np0.x, np0.y)
        const ins = withInserted(f.geometry, d.mid.ref, [x0, y0])
        d.base = ins.geometry; d.vertex = ins.ref
      }
      if (d.vertex) {
        const np = tools.snapped(inScene(p), e.altKey)
        tools.hover = np
        const [x, y] = f.fromPx(np.x, np.y)
        dragView.value = { key: d.key, geometry: withVertex(d.base ?? f.geometry, d.vertex, [x, y]) }
        return
      }
      let dx = p.x - d.start.x, dy = p.y - d.start.y
      const only = vertexList(f.geometry, f.toPx)
      if (only.length === 1) { const a = only[0]!.pt; const np = tools.snapped({ x: a.x + dx, y: a.y + dy }, e.altKey); tools.hover = np; dx = np.x - a.x; dy = np.y - a.y }
      dragView.value = { key: d.key, geometry: shifted(f.geometry, dx, dy, f.toPx, f.fromPx) }
      return
    }
    if (!drag || e.pointerId !== drag.id) return
    const d = drag, p = pt(lf.containerPointToLatLng(rel(e)))
    const f = e.ctrlKey || e.metaKey ? 0.2 : 1 // Ctrl / Cmd：灵敏度降为 1/5
    const dx = (p.x - d.last.x) * f, dy = (p.y - d.last.y) * f
    d.last = p
    if (d.hit.kind === 'anchor') { tools.dragAnchor(dx, dy); return }
    d.eff = { x: d.eff.x + dx, y: d.eff.y + dy }
    const axis = d.hit.kind === 'hx' || d.hit.kind === 'rx' ? 'x' : 'y'
    const next = d.hit.kind === 'hx' || d.hit.kind === 'hy' ? resizeByHandle(d.c0, axis, d.eff, d.n) : resizeByRail(d.c0, axis, d.grab, d.eff)
    tools.setCalib(next)
    bubble.value = { p, text: `${next.size} px` }
  }
  const onUp = (e?: PointerEvent): void => {
    if (bdrag) { finishBox(e); window.removeEventListener('pointermove', onDragMove); window.removeEventListener('pointerup', onUp); window.removeEventListener('pointercancel', onUp); return }
    if (mdrag?.moved && e) { tools.measureDragEnd(inScene(pt(lf.containerPointToLatLng(rel(e))))); suppressClick = true; setTimeout(() => { suppressClick = false }, 80) }
    mdrag = null
    if (sdrag?.moved && dragView.value) { tools.commitReshape(dragView.value.key, dragView.value.geometry); suppressClick = true; setTimeout(() => { suppressClick = false }, 80) }
    else if (sdrag && !sdrag.moved && sdrag.key === tools.sel) {
      tools.selVertex = sdrag.vertex ? sdrag.vertex.join() : null // 点一下顶点 = 选中它（可按 Delete / [删顶点] 删）；点别处 = 不选顶点
      // 点在手柄上（顶点、边中点）：这一下 click 不能再当成「点中哪条选哪条」——手柄常常压在图形边线上，会被当成点空白而取消选中
      if (sdrag.vertex || sdrag.mid) { suppressClick = true; setTimeout(() => { suppressClick = false }, 80) }
    }
    sdrag = null; dragView.value = null; tools.hover = null
    drag = null; bubble.value = null; hot.value = null; lf.dragging.enable(); tools.snapHit = false
    window.removeEventListener('pointermove', onDragMove); window.removeEventListener('pointerup', onUp); window.removeEventListener('pointercancel', onUp)
  }
  const onHoverBox = (e: PointerEvent): void => {
    if (tools.active !== 'grid' || drag) return
    const h = hitTest(rel(e), false)
    hot.value = h?.kind ?? null
    host.dataset.cursor = !h ? '' : h.kind === 'anchor' ? 'move' : h.kind === 'hx' || h.kind === 'rx' ? 'ew' : 'ns'
  }
  container.addEventListener('pointerdown', onDown, true)
  container.addEventListener('click', swallowClick, true)
  container.addEventListener('pointermove', onHoverBox)

  scope.run(() => {
    watchEffect(() => { // 激活工具时双击不再缩放地图（双击留给「完成本笔」）
      if (tools.active !== 'grid') lf.doubleClickZoom.disable(); else lf.doubleClickZoom.enable() // 平时双击由队伍与对象层处理（进子图 / 缩放居中）；工具里留给「完成本笔」
      host.dataset.tool = tools.active ?? ''
      host.dataset.mode = tools.active === 'draw' ? tools.dMode : ''
      host.dataset.space = tools.spaceDown ? 'true' : ''
      if (tools.active !== 'grid') host.dataset.cursor = ''
    })

    // 网格线：T4 里画预览，平时画存档里的方格（本图「网格显示」开着才画）
    watchEffect(() => {
      const box = sceneBox()
      const g = map.grid
      if (tools.preview) { // 「网格显示」关着：校准时只留标尺不画预览线
        if (tools.gridShown) { const st = tools.previewStyle; grid.set(tools.preview, box, true, st.color, st.alpha) } else grid.set(null, box, false)
        return
      }
      if (g && g.type === 1 && tools.gridShown) grid.set(g, box, false, g.color, g.alpha)
      else grid.set(null, box, false)
    })

    // 测距 + 落笔：每次状态变化整组重画（点很少）
    watchEffect(() => {
      void tools.viewTick
      group.clearLayers()
      const t = tools.active
      if (t === 'measure') drawMeasure()
      else if (t === 'draw') { if (tools.dMode === 'select') drawSelection(); else drawStroke() }
      else if (t === 'grid') drawRuler()
      drawMulti()
      drawCopyPreview()
    })
  })

  // function 声明（会提升）：复制预览在画布刚建好、这两个常量还没初始化时就可能先画一次
  function path(pts: Pt[], cls: string, extra: L.PolylineOptions = {}): L.Polyline { return L.polyline(pts.map(ll), { renderer: svg, interactive: false, className: cls, ...extra }) }
  function dot(p: Pt, r: number, cls: string): L.CircleMarker { return L.circleMarker(ll(p), { renderer: svg, interactive: false, radius: r, className: cls }) }
  const sizeNow = (): L.Point => lf.getSize()
  /** 点现在的屏幕半径（档位 × 低缩放缩小）。 */
  const pointR = (size: keyof typeof POINT_PX): number => POINT_PX[size] * pointScale(2 ** lf.getZoom())

  function drawMeasure(): void {
    const pts = tools.mPts
    if (!pts.length) return
    if (pts.length >= 2) { group.addLayer(path(pts, 'mn-sh')); group.addLayer(path(pts, 'mn-ln')) }
    const h = tools.hover
    if (!tools.mDone && h) { group.addLayer(path([pts[pts.length - 1]!, h], 'mn-rb')) }
    pts.forEach((p, i) => group.addLayer(dot(p, tools.mDone && i === pts.length - 1 ? 5 : 4, tools.mDone && i === pts.length - 1 ? 'mn-vx-end' : 'mn-vx')))
    if (pts.length >= 3) { // ≥2 段：每段中点偏 10px 标短读数（段太短 <42px 隐去）
      for (let i = 1; i < pts.length; i++) {
        const a = scr(pts[i - 1]!), b = scr(pts[i]!)
        const len = dist(a, b)
        if (len < 42) continue
        const nx = -(b.y - a.y) / len, ny = (b.x - a.x) / len
        const mid = { x: (pts[i - 1]!.x + pts[i]!.x) / 2, y: (pts[i - 1]!.y + pts[i]!.y) / 2 }
        group.addLayer(L.marker(ll(mid), { interactive: false, keyboard: false, pane: 'mn-tools', icon: label(segmentText(pts[i - 1]!, pts[i]!, map.gridOn, map.current?.width ?? 0), 'mn-tl--seg', nx * 10, ny * 10) }))
      }
    }
    const live = tools.mLive
    if (live.length >= 2 && tools.mText) { // 总长气泡：终点右上偏 (12,-12)，贴边翻转
      const end = live[live.length - 1]!
      const c = scr(end), s = sizeNow()
      const flipX = c.x > s.x - 150, flipY = c.y < 44
      group.addLayer(L.marker(ll(end), { interactive: false, keyboard: false, pane: 'mn-tools', icon: label(tools.mText, `mn-tl--total${flipX ? ' is-left' : ''}${flipY ? ' is-below' : ''}`, flipX ? -12 : 12, flipY ? 12 : -12) }))
    }
  }

  /** 落笔预览跟着当前选的外观走：线 / 面的颜色、线宽、虚实、填充，所见即所得（类名只管形状层级，具体数值走行内样式）。 */
  function tint(l: L.Path, css: Record<string, string>): L.Path {
    const el = l.getElement() as SVGElement | undefined
    if (el) for (const [k, v] of Object.entries(css)) el.style.setProperty(k, v)
    return l
  }
  function drawStroke(): void {
    const pts = tools.dPts, h = tools.hover
    const area = tools.dKind === 'area'
    const st = tools.dStyle[tools.dKind]
    const color = st.color ?? '#8A3529'
    const line = tools.dKind === 'line' ? lineLook(color, st, 1) : areaLook(color, st)
    const stroke: Record<string, string> = { stroke: color, 'stroke-width': `${tools.dKind === 'line' ? line.weight : 3}px` }
    if (line.dashArray) stroke['stroke-dasharray'] = line.dashArray
    if (area && pts.length >= 3) {
      const poly = L.polygon(pts.map(ll), { renderer: svg, interactive: false, className: 'mn-poly' })
      group.addLayer(poly)
      tint(poly, { fill: color, 'fill-opacity': String(st.fillOpacity ?? 0.3) })
    }
    if (pts.length >= 2) {
      group.addLayer(path(pts, 'mn-sh mn-sh--draw'))
      const ln = path(pts, 'mn-ln'); group.addLayer(ln); tint(ln, stroke)
    }
    if (pts.length && h) { const rb = path([pts[pts.length - 1]!, h], 'mn-rb'); group.addLayer(rb); tint(rb, { stroke: color }) }
    pts.forEach((p, i) => {
      if (i === pts.length - 1) group.addLayer(dot(p, 8, 'mn-halo'))
      group.addLayer(dot(p, i === pts.length - 1 ? 5 : 4, 'mn-vx'))
    })
    if (area && pts.length >= 3 && h && dist(scr(pts[0]!), scr(h)) <= 12) group.addLayer(dot(pts[0]!, 8, 'mn-close'))
    const hk = tools.hoverPointKey
    if (hk && tools.dKind === 'point') { // 画点模式压在已有点上：和别处完全一样的临时聚焦
      const m = map.featureItems.markers.find((x) => x.key === hk)
      if (m) { const color = pointLook(colorMap(map.sceneLayers).get(m.layerId) ?? '#8A3529', m.style, 1).fillColor; for (const l of focusLayers(ll({ x: m.x, y: m.y }), color, m.style?.pointSize, lf.getZoom(), svg, undefined, m.icon ? iconPxOf(m.style, m.iconLevel) : undefined)) group.addLayer(l) }
    }
    if (h) { // 落笔前的预览（点 / 线 / 面一个样）：一个半透明的实心点，不带圈、不带虚线；点 = 落笔后真实点的大小和颜色，线 / 面 = 顶点大小；吸不吸附都一样，吸附只决定位置
      const point = tools.dKind === 'point', r = point ? pointR(st.pointSize ?? 'md') : 4, k = 2 ** lf.getZoom()
      group.addLayer(dot({ x: h.x, y: h.y + 1.5 / k }, r + 0.5, 'mn-ghostpin-shadow'))
      // 外观选了图标：落点预览就是真实图标的样子 × 60% 透明（设计 §3）；图还没读到先用半透明圆点
      const img = point && st.icon ? penImages.get(st.icon) : null
      void iconTick.value
      if (point && st.icon && img) group.addLayer(iconMarker(ll(h), st.icon, img, iconPxOf(st), st.color ?? color, 0.6))
      else { const g = dot(h, r, 'mn-ghostpin'); group.addLayer(g); tint(g, { fill: color }) }
    }
  }

  function drawSelection(): void {
    const i = tools.selInfo
    if (!i) return
    const f = tools.selFrame(i.key)
    if (!f) return
    const g = dragView.value?.key === i.key ? dragView.value.geometry : f.geometry
    const shape = pxShape(g, f.toPx)
    if (shape.kind === 'area') group.addLayer(L.polygon(shape.parts.map((r) => r.map(ll)), { renderer: svg, interactive: false, className: 'mn-sel-area' }))
    else if (shape.kind === 'line') for (const part of shape.parts) { group.addLayer(path(part, 'mn-sh mn-sh--draw')); group.addLayer(path(part, 'mn-sel-ln')) }
    else { // 点：本体 ×1.15 + 一圈柔和主题色光晕（没有硬边、不套同心环、里面不再嵌别的点）
      const m = map.featureItems.markers.find((x) => x.key === i.key)
      const color = pointLook(colorMap(map.sceneLayers).get(m?.layerId ?? '') ?? '#8A3529', m?.style, 1).fillColor
      for (const part of shape.parts) for (const p of part) for (const l of softSelectLayers(ll(p), color, m?.style?.pointSize, lf.getZoom(), svg, undefined, m?.icon ? iconPxOf(m.style, m.iconLevel) : undefined)) group.addLayer(l)
    }
    if (shape.kind !== 'point') {
      for (const m of midList(g, f.toPx)) group.addLayer(dot(m.pt, 3.5, 'mn-selmid'))
      for (const v of vertexList(g, f.toPx)) group.addLayer(dot(v.pt, v.ref.join() === tools.selVertex ? 6.5 : 5, v.ref.join() === tools.selVertex ? 'mn-selvx is-picked' : 'mn-selvx'))
    }
  }

  /** 选了一批（≥2）：每一件各描一圈选中的样子（和单选同一套样式）。 */
  function drawMulti(): void {
    const list = map.multi
    if (list.length < 2) return
    for (const it of list) {
      if (it.kind === 'tile') {
        const t = map.sceneTiles.find((x) => x.id === it.id)
        if (!t) continue
        const c = handlePoints(t, 0).scale
        group.addLayer(L.polygon([c.nw, c.ne, c.se, c.sw].map(([x, y]) => ll({ x, y })), { renderer: svg, interactive: false, className: 'mn-sel-area' }))
        continue
      }
      const f = tools.selFrame(it.id)
      if (!f) continue
      const shape = pxShape(f.geometry, f.toPx)
      if (shape.kind === 'area') group.addLayer(L.polygon(shape.parts.map((r) => r.map(ll)), { renderer: svg, interactive: false, className: 'mn-sel-area' }))
      else if (shape.kind === 'line') for (const part of shape.parts) { group.addLayer(path(part, 'mn-sh mn-sh--draw')); group.addLayer(path(part, 'mn-sel-ln')) }
      else {
        const m = map.featureItems.markers.find((x) => x.key === it.id)
        const color = pointLook(colorMap(map.sceneLayers).get(m?.layerId ?? '') ?? '#8A3529', m?.style, 1).fillColor
        for (const part of shape.parts) for (const p of part) for (const l of softSelectLayers(ll(p), color, m?.style?.pointSize, lf.getZoom(), svg, undefined, m?.icon ? iconPxOf(m.style, m.iconLevel) : undefined)) group.addLayer(l)
      }
    }
  }
  /** 复制到其他地图的预览（60% 透明，跟着计划走：能对上固定在算好的位置，对不上跟着光标）。 */
  function drawCopyPreview(): void {
    const f = map.copyFlow
    const plan = map.copyPreview
    if (!f || f.stage !== 'place' || !plan) return
    for (const p of plan.planned) {
      const shape = pxShape(p.geometry, (x, y) => [x, y])
      if (shape.kind === 'area') group.addLayer(L.polygon(shape.parts.map((r) => r.map(ll)), { renderer: svg, interactive: false, className: 'mn-copyprev mn-copyprev--area' }))
      else if (shape.kind === 'line') for (const part of shape.parts) group.addLayer(path(part, 'mn-copyprev mn-copyprev--line'))
      else for (const part of shape.parts) for (const q of part) group.addLayer(dot(q, 7, 'mn-copyprev mn-copyprev--point'))
    }
  }

  const svgIcon = (cls: string, inner: string, size: number): L.DivIcon => L.divIcon({ className: cls, html: `<svg viewBox="0 0 20 20" width="${size}" height="${size}" aria-hidden="true">${inner}</svg>`, iconSize: [size, size] })
  const ICON_X = '<path d="M4 10h9M10 6.5 13.5 10 10 13.5M16 5v10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>'
  const ICON_Y = '<path d="M10 4v9M6.5 10 10 13.5 13.5 10M5 16h10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>'
  const ICON_A = '<circle cx="10" cy="10" r="6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10 1.5v17M1.5 10h17" stroke="currentColor" stroke-width="1.4"/><circle cx="10" cy="10" r="1.6" fill="currentColor"/>'

  /** L 型粗标尺 + 延伸精密导轨 + 角点 / 末端手柄（设计 D03-M3 第 5 条）。都画在网格线外侧，不挡格内画面。 */
  function drawRuler(): void {
    const c = tools.calib
    if (!c) return
    const k = 2 ** lf.getZoom(), r = rulerOf(c)
    const up = (v: number): number => v / k // 屏幕 px → 场景 px
    const bandY = r.A.y - up(BAND / 2), bandX = r.A.x - up(BAND / 2), railY = r.A.y - up(RAIL / 2), railX = r.A.x - up(RAIL / 2)
    const line = (a: Pt, b: Pt, cls: string, weight: number): L.Polyline => path([a, b], cls, { weight, lineCap: 'butt' })
    // 导轨（淡，悬停 / 拖动时加深）
    if (r.endX.x > r.H.x) group.addLayer(line({ x: r.H.x, y: railY }, { x: r.endX.x, y: railY }, `mn-rail${hot.value === 'rx' ? ' is-hot' : ''}`, RAIL))
    if (r.endY.y > r.V.y) group.addLayer(line({ x: railX, y: r.V.y }, { x: railX, y: r.endY.y }, `mn-rail${hot.value === 'ry' ? ' is-hot' : ''}`, RAIL))
    // 粗标尺带
    group.addLayer(line({ x: r.A.x - up(BAND), y: bandY }, { x: r.H.x, y: bandY }, 'mn-ruler', BAND))
    group.addLayer(line({ x: bandX, y: r.A.y - up(BAND) }, { x: bandX, y: r.V.y }, 'mn-ruler', BAND))
    // 每 1 格一道白刻度（内缘 10px 长）
    for (let i = 0; i <= r.n; i++) {
      const o = i * c.size
      group.addLayer(path([{ x: r.A.x + o, y: r.A.y }, { x: r.A.x + o, y: r.A.y - up(TICK) }], 'mn-rtick', { weight: 1.5 }))
      group.addLayer(path([{ x: r.A.x, y: r.A.y + o }, { x: r.A.x - up(TICK), y: r.A.y + o }], 'mn-rtick', { weight: 1.5 }))
    }
    const mark = (p: Pt, icon: L.DivIcon): void => { group.addLayer(L.marker(ll(p), { interactive: false, keyboard: false, pane: 'mn-tools', icon })) }
    mark(r.H, svgIcon(`mn-rhandle${hot.value === 'hx' ? ' is-hot' : ''}`, ICON_X, 20))
    mark(r.V, svgIcon(`mn-rhandle${hot.value === 'hy' ? ' is-hot' : ''}`, ICON_Y, 20))
    mark(r.A, svgIcon('mn-ranchor', ICON_A, 14))
    const b = bubble.value
    if (b) { // 贴着右边缘时气泡翻到指针左边，不被画布边裁掉
      const left = scr(b.p).x > lf.getSize().x - 90
      group.addLayer(L.marker(ll(b.p), { interactive: false, keyboard: false, pane: 'mn-tools', icon: label(b.text, `mn-tl--bubble${left ? ' is-left' : ''}`, left ? -14 : 14, -22) }))
    }
  }
  void toolDef

  return {
    destroy(): void {
      scope.stop()
      lf.off('move zoom resize', bump).off('click', onClick).off('dblclick', onDbl).off('mousemove', onMove).off('mouseout', onOut)
      container.removeEventListener('pointerdown', onDown, true)
      container.removeEventListener('click', swallowClick, true)
      tile.destroy()
      container.removeEventListener('pointermove', onHoverBox)
      onUp()
      cancelAnimationFrame(raf); cancelAnimationFrame(mraf)
      tools.registerBridge(null)
      group.remove(); grid.remove()
    },
  }
}
