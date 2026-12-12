// 要素画法（P8 UNIT 3，执行文档 §3）：整段搬自驾驶员自己的项目 tavern-map 0.16.21 `src/layer-map.ts` 的
//   drawRegions / regionLabelPoint / drawRegionLabels / markerIconFor（图集那半）/ shouldCluster / tileZoomThreshold / drawMarkerClusters /
//   drawRoads / streetLabelAnchor / drawStreetLabels / drawMarkers / drawCustomPin / drawLabel / labelCellKeys / hitMarker / hitRegion / hitRoad / markersInView，
// 阈值常量原样。改动（P8-0 §9.6 定的适配）：
//   ① 画在 Leaflet 的一个窗格里的画布上；project / unproject 改成经 Leaflet 换算（场景像素 ↔ 画布像素），坐标从 0..1 换成场景像素；
//   ② tavern-map 的「视图缩放」换算：瓦片图 = Leaflet 缩放级（同为瓦片级）；图片图 = 2^(z − 看全图那级) ÷ 0.94（tavern-map 看全图 = 1，留 6% 边）；
//   ③ 数据来自多个图层（每层一个颜色 / 透明度），选中、隐藏的分类来自地图 store；道路默认显示（tavern-map 默认关，开关改由左栏图层勾选）；
//   ④ 河流用道路的画法换蓝色；没有收藏星标、行程、我的位置半径（不在 UNIT 3）；
//   ⑤ 选中的区块 / 道路，名字在没到显示名字的缩放级时也画出来（详情和画布对得上）；
//   ⑥ 提速（12-13）：场景像素 → 画布像素是线性的（图片图 = CRS.Simple；瓦片图 = 网墨卡托世界坐标的平移缩放），
//     每次画 / 点中前用三个点算一次换算系数，不再逐点经 Leaflet 换经纬度；缩放动画时画布跟着 CSS 缩放（Leaflet 自带画布的做法），不再先藏起来。
import L from 'leaflet'
import type { MapProjection } from '../../../core/map/coords'
import type { LayerCategory, LayerRegion, LayerStreet } from '../../../core/map/tavern-map/layer-types'
import { pointInRing } from '../../../core/map/tavern-map/layer-regions'
import { buildRoadIndex, nearestRoad, roadRank, roadsInRect, type RoadIndex } from '../../../core/map/tavern-map/layer-roads'
import { PALETTE } from '../../../core/map/tavern-map/layer-import'

const IMAGE_FIT_MARGIN = 0.94
const LABEL_IMAGE_ZOOM = 1.7
const LABEL_TILE_ZOOM = 11
const MARKER_HIT_RADIUS = 12
const REGION_HIT_MIN_ZOOM = 8
const REGION_LABEL_MIN_ZOOM = 8
const TILE_CLUSTER_BELOW_ZOOM = 10.8
const STREET_LABEL_TILE_ZOOMS = [13, 14, 15]
const TILE_ZOOM_TUNED_MIN = 8
const MARKER_INDEX_CELL = 0.025
const LABEL_CELL_PX = 48
const CUSTOM_PIN_COLOR = '#d0644b'

export type RegionItem = LayerRegion & { key: string; layerId: string; color: string; opacity: number }
export type StreetItem = LayerStreet & { key: string; layerId: string; river: boolean; opacity: number }
export type MarkerItem = { id: string; key: string; layerId: string; name: string; categoryId: string; x: number; y: number; custom?: boolean; opacity: number }
export interface RenderData {
  regions: RegionItem[]
  streets: StreetItem[]
  markers: MarkerItem[]
  /** 分类：键 = 「图层编号|分类编号」。 */
  categories: Map<string, LayerCategory>
  /** 图标图集（MapGenie 原图标）：键 = 图层编号。 */
  atlases: Map<string, { image: HTMLImageElement; frames: Record<string, { x: number; y: number; width: number; height: number }> }>
  /** 要素种类（选中后交给详情）：键 = 「图层编号/要素编号」。 */
  kinds: Map<string, string>
}
export interface RenderView { tiles: boolean; minTileZoom: number | null; sceneW: number; sceneH: number }

export class FeatureRenderer {
  private readonly canvas: HTMLCanvasElement
  private readonly pane: HTMLElement
  private data: RenderData = { regions: [], streets: [], markers: [], categories: new Map(), atlases: new Map(), kinds: new Map() }
  private selected: string | null = null
  private readonly labelCells = new Set<string>()
  private clusterHitAreas: Array<{ x: number; y: number; radius: number; nx: number; ny: number }> = []
  private markerIndex = new Map<string, MarkerItem[]>()
  private indexCell = 1
  private roadIndexCache: RoadIndex | null = null
  private regionLabelCache = new Map<string, { x: number; y: number; area: number }>()
  private streetLabelCache = new Map<string, { x: number; y: number; angle: number }>()
  private readonly markerIconCache = new Map<string, HTMLCanvasElement>()
  private fitZoom = 0
  private zooming = false
  private frame = 0
  /** 场景像素 → 画布像素：[a, b, c, d, e, f]，sx = a·x + c·y + e，sy = b·x + d·y + f（见文件头 ⑥）。 */
  private affine: [number, number, number, number, number, number] = [1, 0, 0, 1, 0, 0]
  /** 上次画的时候地图的中心 / 缩放（缩放动画时按它算画布要怎么缩放）。 */
  private drawnAt: { center: L.LatLng; zoom: number } | null = null

  constructor(private readonly map: L.Map, private readonly proj: MapProjection, private readonly view: RenderView) {
    this.pane = map.getPane('trpgFeatures') ?? map.createPane('trpgFeatures')
    this.pane.style.zIndex = '450'
    this.pane.style.pointerEvents = 'none'
    this.canvas = L.DomUtil.create('canvas', 'map-features leaflet-zoom-animated', this.pane) as HTMLCanvasElement
    this.canvas.style.transformOrigin = '0 0'
    this.canvas.dataset.testid = 'map-features'
    map.on('move zoomend resize viewreset', this.request, this)
    map.on('zoomanim', this.onZoomAnim, this)
    map.on('zoomend', this.onZoomEnd, this)
    this.measureFit()
    map.on('resize', this.measureFit, this)
  }

  dispose(): void {
    cancelAnimationFrame(this.frame)
    this.map.off('move zoomend resize viewreset', this.request, this)
    this.map.off('zoomanim', this.onZoomAnim, this)
    this.map.off('zoomend', this.onZoomEnd, this)
    this.map.off('resize', this.measureFit, this)
    this.canvas.remove()
  }

  setData(data: RenderData): void {
    this.data = data
    this.roadIndexCache = null
    this.regionLabelCache.clear()
    this.streetLabelCache.clear()
    this.markerIconCache.clear()
    this.indexCell = Math.max(this.view.sceneW, this.view.sceneH) * MARKER_INDEX_CELL || 1
    this.markerIndex.clear()
    for (const marker of data.markers) {
      const key = `${Math.floor(marker.x / this.indexCell)}:${Math.floor(marker.y / this.indexCell)}`
      const bucket = this.markerIndex.get(key)
      if (bucket) bucket.push(marker)
      else this.markerIndex.set(key, [marker])
    }
    this.request()
  }
  setSelected(key: string | null): void { this.selected = key; this.request() }

  /** 缩放动画：照 Leaflet 自带画布（Renderer._updateTransform）把上次画好的整张画布缩放、平移到动画终点，动画完了再重画。 */
  private onZoomAnim(e: L.ZoomAnimEvent): void {
    this.zooming = true
    if (!this.drawnAt) return
    const scale = this.map.getZoomScale(e.zoom, this.drawnAt.zoom)
    const internal = this.map as unknown as { _getNewPixelOrigin(center: L.LatLng, zoom: number): L.Point }
    const offset = this.map.getSize().multiplyBy(-0.5 * scale).add(this.map.project(this.drawnAt.center, e.zoom)).subtract(internal._getNewPixelOrigin(e.center, e.zoom))
    L.DomUtil.setTransform(this.canvas, offset, scale)
  }
  private onZoomEnd(): void { this.zooming = false; this.request() }
  private measureFit(): void { this.fitZoom = this.map.getBoundsZoom(L.latLngBounds(this.proj.toLatLng(0, this.view.sceneH), this.proj.toLatLng(this.view.sceneW, 0)), false) }
  request(): void { cancelAnimationFrame(this.frame); this.frame = requestAnimationFrame(() => this.draw()) }

  /** tavern-map 的「视图缩放」（见文件头 ②）。 */
  private zoom(): number { return this.view.tiles ? this.map.getZoom() : 2 ** (this.map.getZoom() - this.fitZoom) / IMAGE_FIT_MARGIN }
  /** 按现在的地图位置重算换算系数（见文件头 ⑥）：取场景的 (0,0) / (宽,0) / (0,高) 三点经 Leaflet 换一次。 */
  private refreshAffine(): void {
    const w = this.view.sceneW || 1, h = this.view.sceneH || 1
    const at = (x: number, y: number) => this.map.latLngToContainerPoint(this.proj.toLatLng(x, y))
    const o = at(0, 0), px = at(w, 0), py = at(0, h)
    this.affine = [(px.x - o.x) / w, (px.y - o.y) / w, (py.x - o.x) / h, (py.y - o.y) / h, o.x, o.y]
  }
  private project(x: number, y: number): [number, number] { const [a, b, c, d, e, f] = this.affine; return [a * x + c * y + e, b * x + d * y + f] }
  private unproject(sx: number, sy: number): [number, number] {
    const [a, b, c, d, e, f] = this.affine
    const det = a * d - b * c || 1, dx = sx - e, dy = sy - f
    return [(d * dx - c * dy) / det, (a * dy - b * dx) / det]
  }

  draw(): void {
    if (this.zooming) return
    const size = this.map.getSize()
    const width = size.x || 1, height = size.y || 1
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    L.DomUtil.setPosition(this.canvas, this.map.containerPointToLayerPoint([0, 0]))
    this.drawnAt = { center: this.map.getCenter(), zoom: this.map.getZoom() }
    this.refreshAffine()
    if (this.canvas.width !== Math.round(width * dpr) || this.canvas.height !== Math.round(height * dpr)) {
      this.canvas.width = Math.round(width * dpr); this.canvas.height = Math.round(height * dpr)
      this.canvas.style.width = `${width}px`; this.canvas.style.height = `${height}px`
    }
    const context = this.canvas.getContext('2d')
    if (!context) return
    context.setTransform(dpr, 0, 0, dpr, 0, 0)
    context.clearRect(0, 0, width, height)
    this.drawRegions(context)
    this.drawRoads(context, width, height)
    this.labelCells.clear()
    this.drawRegionLabels(context, width, height)
    this.drawStreetLabels(context, width, height)
    this.drawMarkers(context, width, height)
  }

  // ───── 区块 ─────
  private regionColor(region: RegionItem, index: number): string {
    if (region.color) return region.color
    const seed = `region-${index}`
    return PALETTE[[...seed].reduce((sum, char) => sum + char.charCodeAt(0), 0) % PALETTE.length]!
  }
  private drawRegions(context: CanvasRenderingContext2D): void {
    if (!this.data.regions.length) return
    if (this.view.tiles && this.zoom() < this.tileZoomThreshold(REGION_HIT_MIN_ZOOM)) return
    this.data.regions.forEach((region, index) => {
      const selected = region.key === this.selected
      const color = this.regionColor(region, index)
      context.save()
      context.beginPath()
      for (const ring of region.polygons) {
        ring.forEach(([x, y], pointIndex) => {
          const [px, py] = this.project(x, y)
          if (pointIndex === 0) context.moveTo(px, py)
          else context.lineTo(px, py)
        })
        context.closePath()
      }
      context.fillStyle = color
      context.globalAlpha = (selected ? 0.23 : 0.09) * region.opacity
      context.fill('evenodd')
      context.globalAlpha = (selected ? 0.95 : 0.55) * region.opacity
      context.strokeStyle = selected ? color : 'rgba(255,255,255,0.35)'
      context.lineWidth = selected ? 2.5 : 1
      context.stroke()
      context.restore()
    })
  }
  private regionLabelPoint(region: RegionItem): { x: number; y: number; area: number } | undefined {
    if (region.labelX != null && region.labelY != null) return { x: region.labelX, y: region.labelY, area: 1 }
    const cached = this.regionLabelCache.get(region.key)
    if (cached) return cached
    let best: { x: number; y: number; area: number } | undefined
    for (const ring of region.polygons) {
      if (ring.length < 3) continue
      let twiceArea = 0, cx = 0, cy = 0
      for (let index = 0; index < ring.length; index += 1) {
        const [x0, y0] = ring[index]!
        const [x1, y1] = ring[(index + 1) % ring.length]!
        const cross = x0 * y1 - x1 * y0
        twiceArea += cross
        cx += (x0 + x1) * cross
        cy += (y0 + y1) * cross
      }
      const area = Math.abs(twiceArea / 2)
      if (area < 1e-9) continue
      const point = { x: cx / (3 * twiceArea), y: cy / (3 * twiceArea), area }
      if (!best || point.area > best.area) best = point
    }
    if (best) this.regionLabelCache.set(region.key, best)
    return best
  }
  private drawRegionLabels(context: CanvasRenderingContext2D, width: number, height: number): void {
    if (!this.data.regions.length) return
    const regionLabelZoom = this.view.tiles ? this.tileZoomThreshold(REGION_LABEL_MIN_ZOOM) : REGION_LABEL_MIN_ZOOM
    const zoom = this.zoom()
    if (zoom < regionLabelZoom && !this.selected) return
    const size = this.view.tiles ? Math.max(11, Math.min(17, 10 + (zoom - 7) * 1.15)) : 12
    for (const region of this.data.regions) {
      const selected = region.key === this.selected
      if (zoom < regionLabelZoom && !selected) continue
      const point = this.regionLabelPoint(region)
      if (!point) continue
      const [x, y] = this.project(point.x, point.y)
      if (x < -100 || y < -30 || x > width + 100 || y > height + 30) continue
      context.save()
      context.font = `${selected ? 700 : 600} ${size}px system-ui, sans-serif`
      context.textAlign = 'center'
      context.textBaseline = 'middle'
      const metrics = context.measureText(region.name)
      const boxWidth = metrics.width + 8
      const boxHeight = size + 4
      const cells = this.labelCellKeys(x - boxWidth / 2, y - boxHeight / 2, boxWidth, boxHeight)
      if (!selected && cells.some((cell) => this.labelCells.has(cell))) { context.restore(); continue }
      for (const cell of cells) this.labelCells.add(cell)
      context.lineWidth = Math.max(2, size / 5)
      context.strokeStyle = 'rgba(0, 0, 0, 0.72)'
      context.strokeText(region.name, x, y)
      context.fillStyle = selected ? '#f3c87f' : 'rgba(255, 255, 255, 0.9)'
      context.fillText(region.name, x, y)
      context.restore()
    }
  }

  // ───── 地点图标（图集） ─────
  private iconAtlasFrameKey(frames: Record<string, unknown>, icon: string): string | undefined {
    const direct = [`g.${icon}.a`, `g.${icon}.ffffff`, icon].find((key) => Boolean(frames[key]))
    if (direct) return direct
    return Object.keys(frames).find((key) => key.startsWith(`g.${icon}.`))
  }
  private markerIconFor(layerId: string, category: LayerCategory | undefined): HTMLCanvasElement | undefined {
    if (!category?.icon) return undefined
    const atlas = this.data.atlases.get(layerId)
    if (!atlas) return undefined
    const frameKey = this.iconAtlasFrameKey(atlas.frames, category.icon)
    if (!frameKey) return undefined
    const cacheKey = `atlas:${layerId}|${category.id}`
    const cachedAtlas = this.markerIconCache.get(cacheKey)
    if (cachedAtlas) return cachedAtlas
    const frame = atlas.frames[frameKey]
    if (!frame) return undefined
    const cssSize = 30
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(cssSize * dpr)
    canvas.height = Math.round(cssSize * dpr)
    const atlasContext = canvas.getContext('2d')
    if (!atlasContext) return undefined
    atlasContext.setTransform(dpr, 0, 0, dpr, 0, 0)
    atlasContext.beginPath()
    atlasContext.arc(cssSize / 2, cssSize / 2, 11, 0, Math.PI * 2)
    atlasContext.fillStyle = category.color || '#e6b56a'
    atlasContext.fill()
    atlasContext.lineWidth = 1.2
    atlasContext.strokeStyle = 'rgba(255,255,255,0.82)'
    atlasContext.stroke()
    atlasContext.drawImage(atlas.image, frame.x, frame.y, frame.width, frame.height, cssSize / 2 - 9, cssSize / 2 - 9, 18, 18)
    this.markerIconCache.set(cacheKey, canvas)
    return canvas
  }

  private shouldCluster(visibleCount: number): boolean {
    if (visibleCount < 500) return false
    return !this.view.tiles ? this.zoom() < 1.55 : this.zoom() < this.tileZoomThreshold(TILE_CLUSTER_BELOW_ZOOM)
  }
  private tileZoomThreshold(tunedLevel: number): number {
    const minZoom = this.view.minTileZoom
    if (minZoom == null || !Number.isFinite(minZoom)) return tunedLevel
    return Math.min(tunedLevel, tunedLevel - TILE_ZOOM_TUNED_MIN + minZoom)
  }
  private drawMarkerClusters(context: CanvasRenderingContext2D, markers: MarkerItem[]): Set<string> {
    const cell = 36
    const groups = new Map<string, MarkerItem[]>()
    for (const marker of markers) {
      if (marker.key === this.selected) continue
      const [x, y] = this.project(marker.x, marker.y)
      const key = `${Math.floor(x / cell)}:${Math.floor(y / cell)}`
      const bucket = groups.get(key)
      if (bucket) bucket.push(marker)
      else groups.set(key, [marker])
    }
    const clustered = new Set<string>()
    for (const group of groups.values()) {
      if (group.length < 2) continue
      let sumX = 0, sumY = 0, nx = 0, ny = 0
      for (const marker of group) {
        const [x, y] = this.project(marker.x, marker.y)
        sumX += x; sumY += y; nx += marker.x; ny += marker.y
        clustered.add(marker.key)
      }
      const x = sumX / group.length
      const y = sumY / group.length
      const radius = Math.min(18, 8 + Math.log2(group.length) * 2.2)
      context.save()
      context.beginPath()
      context.arc(x, y, radius, 0, Math.PI * 2)
      context.fillStyle = 'rgba(230, 181, 106, 0.9)'
      context.fill()
      context.lineWidth = 1.5
      context.strokeStyle = 'rgba(255, 247, 226, 0.95)'
      context.stroke()
      context.font = '700 10px system-ui, sans-serif'
      context.fillStyle = '#21180a'
      context.textAlign = 'center'
      context.textBaseline = 'middle'
      context.fillText(String(group.length), x, y + 0.5)
      context.restore()
      this.clusterHitAreas.push({ x, y, radius, nx: nx / group.length, ny: ny / group.length })
    }
    return clustered
  }
  private zoomIntoCluster(nx: number, ny: number): void {
    this.map.setView(this.proj.toLatLng(nx, ny), Math.min(this.map.getMaxZoom(), this.map.getZoom() + (this.view.tiles ? 1.4 : Math.log2(1.8))))
  }

  // ───── 道路 / 河流 ─────
  private roadIndex(): RoadIndex | undefined {
    if (!this.data.streets.length) return undefined
    if (!this.roadIndexCache) this.roadIndexCache = buildRoadIndex(this.data.streets, 1)
    return this.roadIndexCache
  }
  private drawRoads(context: CanvasRenderingContext2D, width: number, height: number): void {
    const index = this.roadIndex()
    if (!index) return
    const [west, north] = this.unproject(-16, -16)
    const [east, south] = this.unproject(width + 16, height + 16)
    if (![west, north, east, south].every(Number.isFinite)) return
    const visible = roadsInRect(index, { minX: Math.min(west, east), maxX: Math.max(west, east), minY: Math.min(north, south) * index.yScale, maxY: Math.max(north, south) * index.yScale })
    const styles = [
      { width: 3.2, color: 'rgba(255, 196, 92, 0.85)', dash: [] as number[] },
      { width: 2.4, color: 'rgba(255, 222, 150, 0.8)', dash: [] as number[] },
      { width: 1.6, color: 'rgba(250, 240, 214, 0.75)', dash: [5, 4] },
    ]
    const river = { width: 2.6, color: 'rgba(96, 164, 214, 0.9)', dash: [] as number[] }
    context.save()
    context.lineJoin = 'round'
    context.lineCap = 'round'
    const trace = (street: LayerStreet): void => {
      context.beginPath()
      street.points.forEach(([x, y], pointIndex) => {
        const [sx, sy] = this.project(x, y)
        if (pointIndex === 0) context.moveTo(sx, sy)
        else context.lineTo(sx, sy)
      })
    }
    let selected: StreetItem | undefined
    for (const rank of [2, 1, 0]) {
      for (const streetIndex of visible) {
        const street = index.streets[streetIndex] as StreetItem
        if (roadRank(street.type) !== rank) continue
        if (street.key === this.selected) { selected = street; continue }
        const style = street.river ? river : styles[rank]!
        context.globalAlpha = street.opacity
        trace(street)
        context.setLineDash(style.dash)
        context.lineWidth = style.width + 2
        context.strokeStyle = 'rgba(24, 16, 10, 0.55)'
        context.stroke()
        context.lineWidth = style.width
        context.strokeStyle = style.color
        context.stroke()
      }
    }
    if (selected) {
      context.globalAlpha = 1
      trace(selected)
      context.setLineDash([])
      context.lineWidth = 7
      context.strokeStyle = 'rgba(16, 24, 32, 0.6)'
      context.stroke()
      context.lineWidth = 4.5
      context.strokeStyle = 'rgba(92, 214, 255, 0.95)'
      context.stroke()
    }
    context.restore()
  }
  private streetLabelAnchor(street: StreetItem): { x: number; y: number; angle: number } | undefined {
    const cached = this.streetLabelCache.get(street.key)
    if (cached) return cached
    const points = street.points
    if (points.length < 2) return undefined
    let total = 0
    for (let index = 1; index < points.length; index += 1) total += Math.hypot(points[index]![0] - points[index - 1]![0], points[index]![1] - points[index - 1]![1])
    if (!Number.isFinite(total) || total < 1e-9) return undefined
    let target = total / 2
    for (let index = 1; index < points.length; index += 1) {
      const [x1, y1] = points[index - 1]!
      const [x2, y2] = points[index]!
      const length = Math.hypot(x2 - x1, y2 - y1)
      if (target <= length || index === points.length - 1) {
        const ratio = length > 0 ? Math.min(1, Math.max(0, target / length)) : 0.5
        let angle = Math.atan2(y2 - y1, x2 - x1)
        if (angle > Math.PI / 2) angle -= Math.PI
        if (angle < -Math.PI / 2) angle += Math.PI
        const anchor = { x: x1 + (x2 - x1) * ratio, y: y1 + (y2 - y1) * ratio, angle }
        this.streetLabelCache.set(street.key, anchor)
        return anchor
      }
      target -= length
    }
    return undefined
  }
  private drawStreetLabels(context: CanvasRenderingContext2D, width: number, height: number): void {
    if (!this.data.streets.length) return
    const zoom = this.zoom()
    const seen = new Set<string>()
    const ordered = [...this.data.streets].sort((a, b) => roadRank(a.type) - roadRank(b.type) || a.name.localeCompare(b.name))
    let drawn = 0
    for (const street of ordered) {
      if (!street.name) continue
      const rank = roadRank(street.type)
      const tuned = STREET_LABEL_TILE_ZOOMS[rank] ?? STREET_LABEL_TILE_ZOOMS[2]!
      const minZoom = this.view.tiles ? this.tileZoomThreshold(tuned) : tuned
      if (zoom < minZoom && street.key !== this.selected) continue
      const nameKey = street.name.toLocaleLowerCase()
      if (seen.has(nameKey)) continue
      const anchor = this.streetLabelAnchor(street)
      if (!anchor) continue
      const [x, y] = this.project(anchor.x, anchor.y)
      if (!Number.isFinite(x) || !Number.isFinite(y)) continue
      if (x < -60 || y < -30 || x > width + 60 || y > height + 30) continue
      const size = rank === 0 ? 13 : rank === 1 ? 12 : 11
      context.save()
      context.font = `${rank === 2 ? '' : '600 '}${size}px Georgia, "Times New Roman", serif`
      context.textAlign = 'center'
      context.textBaseline = 'middle'
      const metrics = context.measureText(street.name)
      const halfWidth = Math.min(150, Math.max(18, metrics.width / 2 + 3))
      const halfHeight = size / 2 + 3
      const cells = this.labelCellKeys(x - halfWidth, y - halfHeight, halfWidth * 2, halfHeight * 2)
      if (cells.some((cell) => this.labelCells.has(cell))) { context.restore(); continue }
      for (const cell of cells) this.labelCells.add(cell)
      seen.add(nameKey)
      context.translate(x, y)
      context.rotate(anchor.angle)
      context.lineJoin = 'round'
      context.lineWidth = 3
      context.strokeStyle = 'rgba(31,20,29,0.9)'
      context.strokeText(street.name, 0, 0)
      context.fillStyle = rank === 0 ? '#eadfc6' : '#d8cfb8'
      context.fillText(street.name, 0, 0)
      context.restore()
      drawn += 1
      if (drawn >= 120) break
    }
  }

  // ───── 地点 ─────
  private markersInView(width: number, height: number): MarkerItem[] {
    const [west, north] = this.unproject(-24, -24)
    const [east, south] = this.unproject(width + 24, height + 24)
    const minX = Math.min(west, east), maxX = Math.max(west, east), minY = Math.min(north, south), maxY = Math.max(north, south)
    if (![minX, maxX, minY, maxY].every(Number.isFinite)) return []
    const x0 = Math.floor(minX / this.indexCell), x1 = Math.floor(maxX / this.indexCell)
    const y0 = Math.floor(minY / this.indexCell), y1 = Math.floor(maxY / this.indexCell)
    if (![x0, x1, y0, y1].every(Number.isFinite)) return []
    if ((x1 - x0 + 1) * (y1 - y0 + 1) > 8192) return this.data.markers.filter((m) => m.x >= minX && m.x <= maxX && m.y >= minY && m.y <= maxY)
    const result: MarkerItem[] = []
    for (let cx = x0; cx <= x1; cx += 1) {
      for (let cy = y0; cy <= y1; cy += 1) {
        const bucket = this.markerIndex.get(`${cx}:${cy}`)
        if (!bucket) continue
        for (const marker of bucket) if (marker.x >= minX && marker.x <= maxX && marker.y >= minY && marker.y <= maxY) result.push(marker)
      }
    }
    return result
  }
  private drawMarkers(context: CanvasRenderingContext2D, width: number, height: number): void {
    if (!this.data.markers.length) return
    const labelThreshold = !this.view.tiles ? LABEL_IMAGE_ZOOM : this.tileZoomThreshold(LABEL_TILE_ZOOM)
    const showLabels = this.zoom() >= labelThreshold
    const visible = this.markersInView(width, height)
    this.clusterHitAreas = []
    const clustered = this.shouldCluster(visible.length) ? this.drawMarkerClusters(context, visible) : new Set<string>()
    for (const marker of visible) {
      const selected = marker.key === this.selected
      if (clustered.has(marker.key) && !selected) continue
      const [x, y] = this.project(marker.x, marker.y)
      const category = this.data.categories.get(`${marker.layerId}|${marker.categoryId}`)
      const icon = this.markerIconFor(marker.layerId, category)
      context.save()
      context.globalAlpha = marker.opacity
      if (marker.custom) {
        this.drawCustomPin(context, x, y, selected, category?.color)
      } else if (icon) {
        const size = selected ? 36 : 28
        context.globalAlpha = (selected ? 1 : 0.95) * marker.opacity
        context.drawImage(icon, x - size / 2, y - size / 2, size, size)
        context.globalAlpha = 1
        if (selected) {
          context.beginPath()
          context.arc(x, y, 17, 0, Math.PI * 2)
          context.strokeStyle = '#f3c87f'
          context.lineWidth = 2
          context.stroke()
        }
      } else {
        context.beginPath()
        context.arc(x, y, selected ? 7.5 : 4.5, 0, Math.PI * 2)
        context.fillStyle = category?.color ?? '#e6b56a'
        context.globalAlpha = (selected ? 1 : 0.9) * marker.opacity
        context.fill()
        context.globalAlpha = marker.opacity
        context.lineWidth = selected ? 2.5 : 1.2
        context.strokeStyle = selected ? '#f3c87f' : 'rgba(255,255,255,0.8)'
        context.stroke()
      }
      context.restore()
      if ((selected || showLabels) && y > 14 && y < height - 6) this.drawLabel(context, marker, x, y, selected)
    }
  }
  private drawCustomPin(context: CanvasRenderingContext2D, x: number, y: number, selected: boolean, colorValue: string | undefined): void {
    const color = colorValue ?? CUSTOM_PIN_COLOR
    const radius = selected ? 8 : 6.5
    context.save()
    context.beginPath()
    context.moveTo(x, y + 9)
    context.lineTo(x - 5.5, y + 1)
    context.lineTo(x + 5.5, y + 1)
    context.closePath()
    context.fillStyle = color
    context.fill()
    context.beginPath()
    context.arc(x, y - 2, radius, 0, Math.PI * 2)
    context.fillStyle = color
    context.fill()
    context.lineWidth = selected ? 2.5 : 1.2
    context.strokeStyle = selected ? '#f3c87f' : 'rgba(255,255,255,0.85)'
    context.stroke()
    context.beginPath()
    context.arc(x, y - 2, selected ? 2.6 : 2.2, 0, Math.PI * 2)
    context.fillStyle = '#fff7e6'
    context.fill()
    context.restore()
  }
  private drawLabel(context: CanvasRenderingContext2D, marker: MarkerItem, x: number, y: number, strong: boolean): void {
    const label = marker.name
    context.save()
    context.font = strong ? '600 11px system-ui, sans-serif' : '11px system-ui, sans-serif'
    context.textAlign = 'left'
    context.textBaseline = 'middle'
    const metrics = context.measureText(label)
    const padding = 4
    const boxWidth = metrics.width + padding * 2
    const boxHeight = 17
    const boxX = x + 9
    const boxY = y - boxHeight / 2
    const cells = this.labelCellKeys(boxX, boxY, boxWidth, boxHeight)
    if (!strong && cells.some((cell) => this.labelCells.has(cell))) { context.restore(); return }
    for (const cell of cells) this.labelCells.add(cell)
    context.fillStyle = strong ? 'rgba(12,17,22,0.92)' : 'rgba(12,17,22,0.78)'
    context.fillRect(boxX, boxY, boxWidth, boxHeight)
    context.fillStyle = strong ? '#f3c87f' : '#e9eef3'
    context.fillText(label, boxX + padding, y)
    context.restore()
  }
  private labelCellKeys(x: number, y: number, width: number, height: number): string[] {
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) return []
    const x0 = Math.floor(x / LABEL_CELL_PX), x1 = Math.floor((x + width) / LABEL_CELL_PX)
    const y0 = Math.floor(y / LABEL_CELL_PX), y1 = Math.floor((y + height) / LABEL_CELL_PX)
    if (![x0, x1, y0, y1].every(Number.isFinite)) return []
    if ((x1 - x0 + 1) * (y1 - y0 + 1) > 512) return []
    const keys: string[] = []
    for (let cx = x0; cx <= x1; cx += 1) for (let cy = y0; cy <= y1; cy += 1) keys.push(`${cx}:${cy}`)
    return keys
  }

  // ───── 点中（tavern-map pickAt 的顺序：聚合圈 → 地点 → 道路 → 区块） ─────
  /** 点中了哪个要素（键 = 图层编号/要素编号）；点到聚合圈 = 放大过去（'consumed'）。 */
  hit(sx: number, sy: number): string | 'consumed' | null {
    this.refreshAffine()
    const cluster = this.clusterHitAreas.find((area) => Math.hypot(area.x - sx, area.y - sy) <= area.radius)
    if (cluster) { this.zoomIntoCluster(cluster.nx, cluster.ny); return 'consumed' }
    const size = this.map.getSize()
    let best: MarkerItem | undefined
    let bestDistance = MARKER_HIT_RADIUS
    for (const marker of this.markersInView(size.x, size.y)) {
      const [x, y] = this.project(marker.x, marker.y)
      const distance = Math.hypot(x - sx, y - sy)
      if (distance <= bestDistance) { best = marker; bestDistance = distance }
    }
    if (best) return best.key
    const index = this.roadIndex()
    if (index) {
      const [x, y] = this.unproject(sx, sy)
      const [x2] = this.unproject(sx + 7, sy)
      const tolerance = Math.abs(x2 - x)
      if (Number.isFinite(x) && Number.isFinite(y) && tolerance > 0) {
        const road = nearestRoad(index, x, y, tolerance)?.street as StreetItem | undefined
        if (road) return road.key
      }
    }
    if (!this.data.regions.length || (this.view.tiles && this.zoom() < this.tileZoomThreshold(REGION_HIT_MIN_ZOOM))) return null
    const [x, y] = this.unproject(sx, sy)
    let region: RegionItem | undefined
    let bestArea = Infinity
    for (const r of this.data.regions) {
      for (const ring of r.polygons) {
        if (!pointInRing(x, y, ring)) continue
        let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity
        for (const [px, py] of ring) { minX = Math.min(minX, px); maxX = Math.max(maxX, px); minY = Math.min(minY, py); maxY = Math.max(maxY, py) }
        const area = Math.max(0, maxX - minX) * Math.max(0, maxY - minY)
        if (area < bestArea) { region = r; bestArea = area }
      }
    }
    return region?.key ?? null
  }
}
