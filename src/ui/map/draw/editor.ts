// 画图编辑器（UNIT 4，执行文档 P8-U4 §4 / §5；骨架 §7.5.1）：只在顶栏 [✎ 画图] 开着时工作。
//   打点 / 折线 / 多边形 / 矩形 / 圆、拖顶点、吸附已有点和边 = Leaflet-Geoman 免费版整个用（P8-0 §9.4；optIn：只管我们交给它的图形）。
//   免费版没有的三样（驾驶员 12-13 批）：徒手 = 按住拖记点 → Leaflet 自带 L.LineUtil.simplify；吸附到网格 = core/map/grid.ts snapToGrid
//   （Geoman 同步完提示点后再挪到格点，并标成「已吸附」，它落点就用这个位置）；撤销 / 重做 = stores/map.ts 画图历史。
//   点画布：先看点没点中墙 / 模板（选中它）、要素（交给要素层选中，右栏进详情，这里亮出顶点可拖）；都没点中 = 用当前种类开画。
//   画完：地理要素写进本图「手画」层、右栏进它的详情；墙门直接写进场景，可以接着画。
import L from 'leaflet'
import '@geoman-io/leaflet-geoman-free'
import { effectScope, watch } from 'vue'
import type { Geometry, Position } from 'geojson'
import { useMapStore } from '../../../stores/map'
import { useToastStore } from '../../../stores/toast'
import { snapToGrid, type Pt } from '../../../core/map/grid'
import { templateOutline, templateShape } from '../../../core/map/objects'
import { LAYER_KINDS, carryZ, type MapLayer } from '../../../core/map/layers'
import { fromScenePx, toScenePx } from '../../../core/map/base'
import type { MapCanvasCtx, MapCanvasHandle } from '../shell'
import { reportError } from '../actions'
import { editingFeature, featureHitAt } from '../features/register'
import { draw, drawControls, drawKind, modeOf } from './state'
import { preview } from './objects-layer'

L.PM.setOptIn(true)
const FEATURE_KINDS = new Set<string>(LAYER_KINDS.map((k) => k.kind))
const HIT_PX = 8
type Shape = 'Polygon' | 'Rectangle' | 'Circle' | 'Line'
type GeomanDraw = { _hintMarker?: L.Marker & { _snapped?: boolean }; _layer?: L.Polyline; _finishShape?: () => void; _removeLastVertex?: () => void }

/** 点到线段的距离（像素）。 */
function segDist(p: L.Point, a: L.Point, b: L.Point): number {
  const dx = b.x - a.x, dy = b.y - a.y, len = dx * dx + dy * dy
  const t = len ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len)) : 0
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy))
}
function inPoly(p: L.Point, poly: readonly L.Point[]): boolean {
  let inside = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]!, b = poly[j]!
    if ((a.y > p.y) !== (b.y > p.y) && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) inside = !inside
  }
  return inside
}

export function mountEditor(ctx: MapCanvasCtx): MapCanvasHandle {
  const { map: lmap, proj } = ctx
  // optIn 下地图本身也要明说才装 Geoman（地图是外壳建的，这里补上，不改外壳）
  if (!lmap.pm) (lmap as unknown as { pm: unknown }).pm = new (L.PM as unknown as { Map: new (m: L.Map) => unknown }).Map(lmap)
  // 画图时跟着鼠标的提示用 Geoman 自带的简体中文（界面一律中文；照作者做法用它的翻译表，不自己换字）
  lmap.pm.setLang('zh')
  const store = useMapStore()
  const toast = useToastStore()
  const scope = effectScope()
  const toLL = (p: Pt) => proj.toLatLng(p.x, p.y)
  const toPt = (ll: L.LatLng): Pt => proj.toPixel(ll)
  const cp = (p: Pt) => lmap.latLngToContainerPoint(toLL(p))
  const on = () => store.ui?.tool === 'draw'
  const grid = () => (draw.snap.grid ? store.gridOn : null)
  const snapPt = (p: Pt): Pt => { const g = grid(); return g ? snapToGrid(g, p, 'vertex') : p }
  const fail = (e: unknown) => reportError(e, '画图没成功')

  // ───── 吸附目标：屏幕里的要素和墙交给 Geoman 当看不见的图形（驾驶员 12-13 第 2 条） ─────
  const snapGroup = L.layerGroup()
  const ghost = { opacity: 0, fillOpacity: 0, weight: 1, interactive: false, pmIgnore: false } as L.PathOptions & { pmIgnore: boolean }
  function rebuildSnaps(): void {
    snapGroup.clearLayers()
    if (!on() || (!draw.snap.vertex && !draw.snap.edge)) return
    const b = lmap.getBounds().pad(0.2)
    const inView = (pts: readonly Pt[]) => pts.some((p) => b.contains(toLL(p)))
    let n = 0
    const items = store.featureItems
    for (const r of items.regions) {
      if (n > 800) break
      for (const ring of r.polygons) { const pts = ring.map(([x, y]) => ({ x, y })); if (r.key !== editingFeature.key && inView(pts)) { L.polygon(pts.map(toLL), ghost).addTo(snapGroup); n++ } }
    }
    for (const s of items.streets) { if (n > 800) break; const pts = s.points.map(([x, y]) => ({ x, y })); if (s.key !== editingFeature.key && inView(pts)) { L.polyline(pts.map(toLL), ghost).addTo(snapGroup); n++ } }
    for (const m of items.markers) { if (n > 800) break; if (m.key !== editingFeature.key && b.contains(toLL(m))) { L.circleMarker(toLL(m), { ...ghost, radius: 1 }).addTo(snapGroup); n++ } }
    for (const w of store.walls) { const pts = [{ x: w.c[0], y: w.c[1] }, { x: w.c[2], y: w.c[3] }]; if (inView(pts)) { L.polyline(pts.map(toLL), ghost).addTo(snapGroup); n++ } }
  }
  function applySnapOptions(): void {
    lmap.pm.setGlobalOptions({ snappable: draw.snap.vertex || draw.snap.edge, snapDistance: 16, snapVertex: draw.snap.vertex, snapSegment: draw.snap.edge, allowSelfIntersection: true } as L.PM.GlobalOptions)
  }

  // ───── 正在画（Geoman 画图模式） ─────
  let shape: Shape | null = null
  const geomanDraw = (): GeomanDraw | null => (shape ? (lmap.pm.Draw as unknown as Record<string, GeomanDraw>)[shape] ?? null : null)
  /** Geoman 同步完提示点后：没吸到要素 = 吸到格点。 */
  function onMove(): void {
    const g = grid(), hint = geomanDraw()?._hintMarker
    if (!g || !hint || hint._snapped) return
    hint.setLatLng(toLL(snapToGrid(g, toPt(hint.getLatLng()), 'vertex')))
    hint._snapped = true
  }
  /** 正在画的那条线 / 面（Geoman 的工作图层）：数点数给药丸和半成品确认用。 */
  let working: L.Polyline | null = null
  function countPoints(): void {
    const n = working ? (working.getLatLngs() as L.LatLng[]).length : 0
    draw.points = n
    draw.canFinish = shape === 'Line' ? n >= 2 : shape === 'Polygon' ? n >= 3 : false
  }
  function stopDrawing(): void {
    if (shape) lmap.pm.disableDraw()
    shape = null
    working = null
    draw.busy = false
    draw.points = 0
    draw.canFinish = false
    lmap.off('mousemove', onMove)
  }
  function startShape(next: Shape, first: Pt, e: L.LeafletMouseEvent): void {
    const k = drawKind(draw.kind)
    applySnapOptions()
    shape = next
    const single = k.group === 'tactic' && modeOf(k) === 'single'
    const color = k.group === 'tactic' ? '#f3c87f' : '#ffd666'
    lmap.pm.enableDraw(next, { finishOn: (next === 'Line' || next === 'Polygon') && !single ? 'dblclick' : null, continueDrawing: false, templineStyle: { color }, hintlineStyle: { color, dashArray: '5,5' }, pathOptions: { color } } as L.PM.DrawModeOptions)
    lmap.on('mousemove', onMove)
    draw.busy = true
    const ll = toLL(first)
    setTimeout(() => { if (shape === next) lmap.fire('click', { latlng: ll, layerPoint: lmap.latLngToLayerPoint(ll), containerPoint: lmap.latLngToContainerPoint(ll), originalEvent: e.originalEvent }) }, 0)
  }
  const ring = (lls: L.LatLng[]): Position[] => { const pts = lls.map((ll) => { const p = toPt(ll); return [p.x, p.y] }); if (pts.length) pts.push([...pts[0]!]); return pts }
  /** Geoman 画好一个图形 → 存。 */
  async function onCreate(e: { layer: L.Layer; shape: string }): Promise<void> {
    const layer = e.layer
    layer.remove()
    const k = drawKind(draw.kind)
    const wasShape = shape
    stopDrawing()
    try {
      if (k.group === 'tactic') {
        const pts = (layer as L.Polyline).getLatLngs() as L.LatLng[]
        for (let i = 1; i < pts.length; i++) { const a = toPt(pts[i - 1]!), b = toPt(pts[i]!); if (a.x !== b.x || a.y !== b.y) await store.addWall([a.x, a.y, b.x, b.y], k.door ?? 0, k.door ? draw.ds : 0) }
        return
      }
      let geometry: Geometry
      if (wasShape === 'Circle') {
        const c = layer as L.Circle, center = toPt(c.getLatLng()), edge = toPt(c.getBounds().getNorthEast())
        const r = Math.max(Math.abs(edge.x - center.x), Math.abs(edge.y - center.y))
        const pts: Position[] = Array.from({ length: 48 }, (_, i) => [center.x + r * Math.cos((i / 48) * Math.PI * 2), center.y + r * Math.sin((i / 48) * Math.PI * 2)])
        pts.push([...pts[0]!])
        geometry = { type: 'Polygon', coordinates: [pts] }
      } else if (wasShape === 'Line') geometry = { type: 'LineString', coordinates: ((layer as L.Polyline).getLatLngs() as L.LatLng[]).map((ll) => { const p = toPt(ll); return [p.x, p.y] }) }
      else geometry = { type: 'Polygon', coordinates: [ring(((layer as L.Polygon).getLatLngs() as L.LatLng[][])[0]!)] }
      finishFeature(geometry)
    } catch (err) { fail(err) }
  }
  function finishFeature(geometry: Geometry): void {
    const k = drawKind(draw.kind)
    const props: Record<string, unknown> = {}
    if ((k.id === 'road' || k.id === 'river') && draw.roadType) props.type = draw.roadType
    const key = store.drawFeature(k.layer!, geometry, props)
    store.select(k.layer!, key)
  }
  /** 画图钉：分类从本图别的地点层借（分类表照样抄进手画层），没选 = tavern-map 自定图钉（红色水滴）。 */
  function placePin(p: Pt): void {
    const [layerId, cat] = draw.category ? draw.category.split('|') : []
    const def = layerId ? store.sceneLayers.find((l) => l.id === layerId)?.style.categories?.find((c) => c.id === cat) : undefined
    const key = store.drawFeature('place', { type: 'Point', coordinates: [p.x, p.y] }, def ? { category: def.id } : { custom: true })
    if (def) {
      const target = store.sceneLayers.find((l) => l.id === key.split('/')[0])
      if (target && !target.style.categories?.some((c) => c.id === def.id)) store.editLayer(target.id, { style: { ...target.style, categories: [...(target.style.categories ?? []), def] } })
    }
    store.select('place', key)
  }

  // ───── 范围模板：第一下定起点，第二下定方向（圆形一下就好） ─────
  let templateFrom: Pt | null = null
  const templatePx = () => { const g = store.gridOn; return g ? { size: (draw.template.size / g.distance) * g.size, width: g.size } : null }
  function templateClick(p: Pt): void {
    const px = templatePx()
    if (!px) { toast.push('info', '先校准网格（范围模板按网格的尺寸算）'); return }
    if (draw.template.type === 'circle' || templateFrom) {
      const from = templateFrom ?? p
      const s = templateShape(draw.template.type, from, templateFrom ? p : { x: from.x + 1, y: from.y }, px.size, px.width)
      templateFrom = null; preview.template = null; draw.busy = false; draw.points = 0
      void store.addTemplate(s, `${draw.template.size} 尺${({ circle: '圆形', cone: '锥形', rectangle: '方形', line: '射线' })[s.type]}`).then((id) => { draw.object = { type: 'template', id } }).catch(fail)
      return
    }
    templateFrom = p; draw.busy = true; draw.points = 1
  }
  function templateMove(e: L.LeafletMouseEvent): void {
    if (!on() || draw.kind !== 'template' || !templateFrom) return
    const px = templatePx()
    if (px) preview.template = templateShape(draw.template.type, templateFrom, snapPt(toPt(e.latlng)), px.size, px.width)
  }

  // ───── 徒手：按住拖记点，松手用 Leaflet 自带的简化（驾驶员 12-13 第 1 条） ─────
  let stroke: L.Point[] | null = null
  let swallowClick = false
  /** 拖完东西松手后浏览器（WebKit）还会补一下点击：吞掉这一下，免得选中下面的区块。 */
  const swallowNextClick = () => { swallowClick = true; setTimeout(() => { swallowClick = false }, 80) }
  let space = false
  const container = lmap.getContainer()
  function freeMode(): boolean { const k = drawKind(draw.kind); return on() && k.group === 'geo' && modeOf(k) === 'free' }
  function onDown(e: PointerEvent): void {
    if (!freeMode() || space || e.button !== 0 || shape) return
    const r = container.getBoundingClientRect(), c = L.point(e.clientX - r.left, e.clientY - r.top)
    if (featureHitAt(c)) return
    stroke = [c]
    lmap.dragging.disable()
    container.setPointerCapture?.(e.pointerId)
    preview.stroke = [toPt(lmap.containerPointToLatLng(c))]
  }
  function onPointerMove(e: PointerEvent): void {
    if (!stroke) return
    const r = container.getBoundingClientRect(), c = L.point(e.clientX - r.left, e.clientY - r.top)
    const last = stroke[stroke.length - 1]!
    if (Math.hypot(c.x - last.x, c.y - last.y) < 2) return
    stroke.push(c)
    preview.stroke = [...preview.stroke, toPt(lmap.containerPointToLatLng(c))]
  }
  function onUp(): void {
    if (!stroke) return
    const pts = L.LineUtil.simplify(stroke, 1.5)
    stroke = null
    preview.stroke = []
    lmap.dragging.enable()
    swallowNextClick()
    const k = drawKind(draw.kind)
    const scene = pts.map((c) => toPt(lmap.containerPointToLatLng(c)))
    try {
      if (k.layer === 'road' || k.layer === 'river') { if (scene.length >= 2) finishFeature({ type: 'LineString', coordinates: scene.map((p) => [p.x, p.y]) }) }
      else if (scene.length >= 3) finishFeature({ type: 'Polygon', coordinates: [[...scene.map((p) => [p.x, p.y]), [scene[0]!.x, scene[0]!.y]]] })
    } catch (err) { fail(err) }
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.key === ' ') space = e.type === 'keydown'
    if (e.type === 'keydown' && e.key === 'Backspace' && shape && on()) {
      const t = e.composedPath()[0]
      if (t instanceof HTMLElement && t.closest('input,textarea,[contenteditable]')) return
      e.preventDefault()
      geomanDraw()?._removeLastVertex?.()
      countPoints()
    }
    // 回车 = 完成本笔（设计 v5 T2：双击或 Enter 闭合）
    if (e.type === 'keydown' && e.key === 'Enter' && shape && on() && draw.canFinish) {
      const t = e.composedPath()[0]
      if (t instanceof HTMLElement && t.closest('input,textarea,[contenteditable],button')) return
      e.preventDefault()
      drawControls.finish()
    }
  }
  drawControls.cancel = () => { stopDrawing(); templateFrom = null; preview.template = null; preview.stroke = []; draw.points = 0 }
  drawControls.finish = () => { if (shape && draw.canFinish) geomanDraw()?._finishShape?.() }

  // ───── 选中要素 → 亮出顶点（Geoman 编辑），改完写回 ─────
  let editLayer: L.Layer | null = null
  let editKey: string | null = null
  let written = ''
  // 图层自己的坐标 ↔ 场景像素：统一走 core/map/base.ts（像素原样；经纬度按底图的瓦片或地理配准换，P8-F）
  function geometryLatLngs(g: Geometry, layer: MapLayer): unknown {
    const conv = toScenePx(store.base, layer)
    if (!conv) return null
    const ll = (c: Position) => { const [x, y] = conv(c[0]!, c[1]!); return toLL({ x, y }) }
    const open = (r: Position[]) => { const pts = r.map(ll); if (pts.length > 1 && pts[0]!.equals(pts[pts.length - 1]!)) pts.pop(); return pts }
    if (g.type === 'Point') return ll(g.coordinates)
    if (g.type === 'LineString') return g.coordinates.map(ll)
    if (g.type === 'MultiLineString') return g.coordinates.map((l) => l.map(ll))
    if (g.type === 'Polygon') return g.coordinates.map(open)
    if (g.type === 'MultiPolygon') return g.coordinates.map((p) => p.map(open))
    return null
  }
  function backToGeometry(type: Geometry['type'], layer: L.Layer, data: MapLayer): Geometry | null {
    const conv = fromScenePx(store.base, data)
    if (!conv) return null
    const pos = (ll: L.LatLng): Position => { const p = toPt(ll); return conv(p.x, p.y) }
    const closed = (r: L.LatLng[]): Position[] => { const pts = r.map(pos); if (pts.length) pts.push([...pts[0]!]); return pts }
    if (type === 'Point') return { type, coordinates: pos((layer as L.Marker).getLatLng()) }
    const lls = (layer as L.Polyline).getLatLngs()
    if (type === 'LineString') return { type, coordinates: (lls as L.LatLng[]).map(pos) }
    if (type === 'MultiLineString') return { type, coordinates: (lls as L.LatLng[][]).map((l) => l.map(pos)) }
    if (type === 'Polygon') return { type, coordinates: (lls as L.LatLng[][]).map(closed) }
    if (type === 'MultiPolygon') return { type, coordinates: (lls as L.LatLng[][][]).map((p) => p.map(closed)) }
    return null
  }
  function clearEdit(): void {
    if (editLayer) { (editLayer as L.Layer & { pm?: { disable(): void } }).pm?.disable(); editLayer.remove() }
    editLayer = null; editKey = null
    editingFeature.set(null)
  }
  function editFeature(key: string): void {
    const hit = store.featureAt(key)
    if (!hit?.feature.geometry || !store.drawable.some((d) => d.layer.id === hit.layer.id)) { clearEdit(); return }
    const g = hit.feature.geometry, data = hit.layer
    const lls = geometryLatLngs(g, data)
    if (!lls) { clearEdit(); return }
    const sig = JSON.stringify(g)
    if (editKey === key && sig === written) return
    clearEdit()
    applySnapOptions()
    editKey = key; written = sig
    editingFeature.set(key)
    const save = () => {
      if (!editLayer) return
      const next = backToGeometry(g.type, editLayer, data)
      if (!next) return
      written = JSON.stringify(carryZ(g, next)) // 存下去的形状带着原来的高度（core setFeatureGeometry 同样补）
      try { store.reshapeFeature(key, next) } catch (err) { fail(err) }
    }
    if (g.type === 'Point') {
      const m = L.marker(lls as L.LatLng, { draggable: true, pmIgnore: false, icon: L.divIcon({ className: 'map-edit-pin', iconSize: [16, 16], iconAnchor: [8, 8] }) } as L.MarkerOptions)
      m.on('dragend', () => { swallowNextClick(); const p = snapPt(toPt(m.getLatLng())); m.setLatLng(toLL(p)); save() })
      editLayer = m.addTo(lmap)
      return
    }
    const style = { color: '#ffd666', weight: 2.5, fillOpacity: 0.12, pmIgnore: false }
    const layer = (g.type === 'Polygon' || g.type === 'MultiPolygon' ? L.polygon(lls as L.LatLng[][], style) : L.polyline(lls as L.LatLng[], style)).addTo(lmap)
    layer.pm.enable({ snappable: draw.snap.vertex || draw.snap.edge, allowSelfIntersection: true, removeVertexOn: 'contextmenu' } as L.PM.EditModeOptions)
    layer.on('pm:markerdragend', () => {
      swallowNextClick()
      const g2 = grid()
      if (g2) { /* 拖完的顶点吸到格点 */ const snap = (ll: L.LatLng) => toLL(snapToGrid(g2, toPt(ll), 'vertex')); const fix = (x: unknown): unknown => (x instanceof L.LatLng ? snap(x) : Array.isArray(x) ? x.map(fix) : x); layer.setLatLngs(fix(layer.getLatLngs()) as L.LatLng[]) ; layer.pm.disable(); layer.pm.enable({ snappable: draw.snap.vertex || draw.snap.edge, allowSelfIntersection: true, removeVertexOn: 'contextmenu' } as L.PM.EditModeOptions) }
      save()
    })
    layer.on('pm:vertexremoved pm:vertexadded', save)
    editLayer = layer
  }
  // 墙：选中后亮出两头（拖动改位置）
  let wallLayer: L.Polyline | null = null
  function clearWall(): void { if (wallLayer) { wallLayer.pm.disable(); wallLayer.remove() } wallLayer = null }
  function editWall(id: string): void {
    clearWall()
    const w = store.walls.find((x) => x.id === id)
    if (!w) return
    const line = L.polyline([toLL({ x: w.c[0], y: w.c[1] }), toLL({ x: w.c[2], y: w.c[3] })], { color: '#ffd666', weight: 2, pmIgnore: false } as L.PolylineOptions).addTo(lmap)
    line.pm.enable({ snappable: draw.snap.vertex || draw.snap.edge, hideMiddleMarkers: true, removeVertexOn: 'none' } as unknown as L.PM.EditModeOptions)
    line.on('pm:markerdragend', () => {
      swallowNextClick()
      const [a, b] = (line.getLatLngs() as L.LatLng[]).map((ll) => snapPt(toPt(ll)))
      if (a && b) void store.editWall(id, { c: [a.x, a.y, b.x, b.y] }).catch(fail)
    })
    wallLayer = line
  }

  /** 点中墙 / 模板（画布像素）。 */
  function objectAt(c: L.Point): { type: 'wall' | 'template'; id: string } | null {
    for (const w of store.walls) if (segDist(c, cp({ x: w.c[0], y: w.c[1] }), cp({ x: w.c[2], y: w.c[3] })) <= HIT_PX) return { type: 'wall', id: w.id }
    for (const t of store.templates) if (inPoly(c, templateOutline(t.shape).map(cp))) return { type: 'template', id: t.id }
    return null
  }

  function syncActive(active: boolean): void {
    if (active) {
      snapGroup.addTo(lmap); rebuildSnaps(); lmap.doubleClickZoom.disable()
    } else {
      stopDrawing(); clearEdit(); clearWall(); snapGroup.remove()
      templateFrom = null; preview.template = null; preview.stroke = []; draw.object = null
      lmap.doubleClickZoom.enable()
      store.clearDrawHistory()
    }
  }
  scope.run(() => {
    watch(on, syncActive, { immediate: true })
    watch(() => [draw.snap.vertex, draw.snap.edge, store.featureItems, store.walls], () => { if (on()) { rebuildSnaps(); applySnapOptions() } })
    // 换种类 / 画法：放下画到一半的
    watch(() => [draw.kind, modeOf(drawKind(draw.kind)), draw.template.type], () => { stopDrawing(); templateFrom = null; preview.template = null })
    watch(() => {
      const sel = store.selected
      const key = on() && sel && FEATURE_KINDS.has(sel.kind) ? sel.id : null
      const g = key ? store.featureAt(key)?.feature.geometry : null
      return [key, g ? JSON.stringify(g) : ''] as const
    }, ([key]) => { if (key) editFeature(key); else clearEdit() }, { immediate: true })
    watch(() => (on() && draw.object?.type === 'wall' ? draw.object.id + JSON.stringify(store.walls.find((w) => w.id === draw.object!.id)?.c ?? null) : null), () => {
      const o = draw.object
      if (on() && o?.type === 'wall' && store.walls.some((w) => w.id === o.id)) editWall(o.id); else clearWall()
    })
    // 选中的墙 / 模板被撤销删掉了 = 放下
    watch(() => [store.walls, store.templates], () => {
      const o = draw.object
      if (o && !(o.type === 'wall' ? store.walls : store.templates).some((x) => x.id === o.id)) draw.object = null
    })
  })
  const onCreateEvt = (e: unknown) => { void onCreate(e as { layer: L.Layer; shape: string }) }
  lmap.on('pm:create', onCreateEvt)
  // 单段墙：打到第二个点就收
  const onDrawStart = (e: unknown) => {
    const wl = (e as { workingLayer?: L.Polyline }).workingLayer
    working = wl ?? null
    wl?.on('pm:vertexadded', countPoints)
    wl?.on('pm:vertexremoved', countPoints)
    wl?.on('pm:vertexadded', () => { const k = drawKind(draw.kind); if (k.group === 'tactic' && modeOf(k) === 'single' && (wl.getLatLngs() as L.LatLng[]).length >= 2) geomanDraw()?._finishShape?.() })
  }
  lmap.on('pm:drawstart', onDrawStart)
  lmap.on('moveend', () => { if (on()) rebuildSnaps() })
  lmap.on('mousemove', templateMove)
  container.addEventListener('pointerdown', onDown, true)
  container.addEventListener('pointermove', onPointerMove)
  window.addEventListener('pointerup', onUp)
  window.addEventListener('keydown', onKey)
  window.addEventListener('keyup', onKey)

  return {
    hit: (p, c) => {
      if (!on()) return null
      if (shape || swallowClick) return 'consumed'
      if (store.readOnly) return null
      const cpt = L.point(c.x, c.y)
      // 模板画到一半：第二下
      if (templateFrom) { templateClick(snapPt(p)); return 'consumed' }
      const obj = objectAt(cpt)
      if (obj) { store.clearSelection(); draw.object = obj; return 'consumed' }
      if (featureHitAt(cpt)) { draw.object = null; return null }
      // 空白处：开画
      draw.object = null
      store.clearSelection()
      const k = drawKind(draw.kind), mode = modeOf(k)
      const at = snapPt(p)
      if (k.id === 'place') { try { placePin(at) } catch (err) { fail(err) } return 'consumed' }
      if (k.id === 'template') { templateClick(at); return 'consumed' }
      if (mode === 'free') return 'consumed'
      const next: Shape = k.group === 'tactic' ? 'Line' : mode === 'rect' ? 'Rectangle' : mode === 'circle' ? 'Circle' : mode === 'polygon' ? 'Polygon' : 'Line'
      const ev = { originalEvent: new MouseEvent('click') } as L.LeafletMouseEvent
      startShape(next, at, ev)
      return 'consumed'
    },
    dispose: () => {
      syncActive(false)
      drawControls.cancel = () => {}
      drawControls.finish = () => {}
      scope.stop()
      lmap.off('pm:create', onCreateEvt)
      lmap.off('pm:drawstart', onDrawStart)
      lmap.off('mousemove', templateMove)
      container.removeEventListener('pointerdown', onDown, true)
      container.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('keyup', onKey)
    },
  }
}
