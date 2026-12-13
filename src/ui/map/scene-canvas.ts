// 画在 Leaflet 一个窗格里的整屏画布（UNIT 3 要素画法 renderer.ts 抽出来的共用底子；UNIT 4 网格 / 墙门 / 模板 / 测距也画在这种画布上）：
//   场景像素 → 画布像素是线性的（图片图 = CRS.Simple；瓦片图 = 网墨卡托世界坐标的平移缩放），每次画 / 点中前用三个点算一次换算系数；
//   缩放动画时画布跟着 CSS 缩放（照 Leaflet 自带画布 Renderer._updateTransform），动画完了再重画（12-13 提速）。
import L from 'leaflet'
import type { MapProjection } from '../../core/map/coords'

export abstract class SceneCanvas {
  protected readonly canvas: HTMLCanvasElement
  protected readonly pane: HTMLElement
  protected zooming = false
  private frame = 0
  /** 场景像素 → 画布像素：[a, b, c, d, e, f]，sx = a·x + c·y + e，sy = b·x + d·y + f。 */
  protected affine: [number, number, number, number, number, number] = [1, 0, 0, 1, 0, 0]
  /** 上次画的时候地图的中心 / 缩放（缩放动画时按它算画布要怎么缩放）。 */
  private drawnAt: { center: L.LatLng; zoom: number } | null = null

  constructor(protected readonly map: L.Map, protected readonly proj: MapProjection, protected readonly sceneW: number, protected readonly sceneH: number,
    opts: { pane: string; zIndex: number; className: string; testid: string }) {
    this.pane = map.getPane(opts.pane) ?? map.createPane(opts.pane)
    this.pane.style.zIndex = String(opts.zIndex)
    this.pane.style.pointerEvents = 'none'
    this.canvas = L.DomUtil.create('canvas', `${opts.className} leaflet-zoom-animated`, this.pane) as HTMLCanvasElement
    this.canvas.style.transformOrigin = '0 0'
    this.canvas.dataset.testid = opts.testid
    map.on('move zoomend resize viewreset', this.request, this)
    map.on('zoomanim', this.onZoomAnim, this)
    map.on('zoomend', this.onZoomEnd, this)
  }

  dispose(): void {
    cancelAnimationFrame(this.frame)
    this.map.off('move zoomend resize viewreset', this.request, this)
    this.map.off('zoomanim', this.onZoomAnim, this)
    this.map.off('zoomend', this.onZoomEnd, this)
    this.canvas.remove()
  }

  request(): void { cancelAnimationFrame(this.frame); this.frame = requestAnimationFrame(() => this.draw()) }

  private onZoomAnim(e: L.ZoomAnimEvent): void {
    this.zooming = true
    if (!this.drawnAt) return
    const scale = this.map.getZoomScale(e.zoom, this.drawnAt.zoom)
    const internal = this.map as unknown as { _getNewPixelOrigin(center: L.LatLng, zoom: number): L.Point }
    const offset = this.map.getSize().multiplyBy(-0.5 * scale).add(this.map.project(this.drawnAt.center, e.zoom)).subtract(internal._getNewPixelOrigin(e.center, e.zoom))
    L.DomUtil.setTransform(this.canvas, offset, scale)
  }
  private onZoomEnd(): void { this.zooming = false; this.request() }

  /** 按现在的地图位置重算换算系数：取场景的 (0,0) / (宽,0) / (0,高) 三点经 Leaflet 换一次。 */
  protected refreshAffine(): void {
    const w = this.sceneW || 1, h = this.sceneH || 1
    const at = (x: number, y: number) => this.map.latLngToContainerPoint(this.proj.toLatLng(x, y))
    const o = at(0, 0), px = at(w, 0), py = at(0, h)
    this.affine = [(px.x - o.x) / w, (px.y - o.y) / w, (py.x - o.x) / h, (py.y - o.y) / h, o.x, o.y]
  }
  /** 场景像素 → 画布像素。 */
  protected project(x: number, y: number): [number, number] { const [a, b, c, d, e, f] = this.affine; return [a * x + c * y + e, b * x + d * y + f] }
  /** 画布像素 → 场景像素。 */
  protected unproject(sx: number, sy: number): [number, number] {
    const [a, b, c, d, e, f] = this.affine
    const det = a * d - b * c || 1, dx = sx - e, dy = sy - f
    return [(d * dx - c * dy) / det, (a * dy - b * dx) / det]
  }
  /** 一个场景像素在屏幕上多少像素（x 方向）。 */
  protected screenPerScene(): number { return Math.hypot(this.affine[0], this.affine[1]) }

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
    this.paint(context, width, height)
  }
  /** 子类在这里画（画布已清空、换算系数已更新）。 */
  protected abstract paint(context: CanvasRenderingContext2D, width: number, height: number): void
}
