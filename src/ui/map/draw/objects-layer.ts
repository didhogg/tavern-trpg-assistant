// 物件层画法（UNIT 4，执行文档 P8-U4 §5）：网格、墙 / 门 / 暗门、范围模板，外加画图时的预览（模板草稿、徒手笔迹、测距线）。
// 网格画法搬 tavern-map `layer-map.ts` drawGrid（方格：视野内逐条画线，最多 900 条；校准时用它的金色线和「0,0」十字）；
// 六角按 core/map/grid.ts 的格子角画（太密不画）。平时按官方 grid.color / alpha / thickness 画。
// 只画、不改数据；开关看左栏「物件层」（隐藏键 obj:grid / obj:walls / obj:templates）。
import { effectScope, reactive, watch } from 'vue'
import { useMapStore } from '../../../stores/map'
import { cellCorners, hexCellsIn, isHex, gridOrigin, type GridSpec, type Pt } from '../../../core/map/grid'
import { templateOutline, type TemplateShape, type WallItem, type TemplateItem } from '../../../core/map/objects'
import type { MapCanvasCtx, MapCanvasHandle } from '../shell'
import { SceneCanvas } from '../scene-canvas'
import { draw } from './state'

/** 画图 / 测距时的临时东西（编辑器、测距尺写，这里画）。 */
export const preview = reactive({
  template: null as TemplateShape | null,
  stroke: [] as Pt[],
  ruler: [] as Pt[],
  rulerText: '',
})
export const OBJECT_KEYS = { grid: 'obj:grid', walls: 'obj:walls', templates: 'obj:templates' } as const

interface ObjectData { grid: GridSpec | null; calibrating: boolean; walls: WallItem[]; templates: TemplateItem[]; hidden: ReadonlySet<string>; selected: { type: string; id: string } | null }

const WALL_COLOR = 'rgba(245, 236, 214, 0.95)'
const DOOR_COLOR = 'rgba(232, 160, 72, 0.98)'
const SECRET_COLOR = 'rgba(176, 132, 214, 0.98)'
const SELECT_COLOR = 'rgba(255, 214, 102, 1)'

class ObjectRenderer extends SceneCanvas {
  data: ObjectData = { grid: null, calibrating: false, walls: [], templates: [], hidden: new Set(), selected: null }
  constructor(ctx: MapCanvasCtx, w: number, h: number) { super(ctx.map, ctx.proj, w, h, { pane: 'trpgObjects', zIndex: 455, className: 'map-objects', testid: 'map-objects' }) }
  /** 视野（场景像素）。 */
  private span(width: number, height: number): { minX: number; minY: number; maxX: number; maxY: number } {
    // 只画在地图范围里（tavern-map mapSpan：网格不画到底图外面）
    const pts = [this.unproject(0, 0), this.unproject(width, 0), this.unproject(0, height), this.unproject(width, height)]
    return {
      minX: Math.max(0, Math.min(...pts.map((p) => p[0]))), minY: Math.max(0, Math.min(...pts.map((p) => p[1]))),
      maxX: Math.min(this.sceneW, Math.max(...pts.map((p) => p[0]))), maxY: Math.min(this.sceneH, Math.max(...pts.map((p) => p[1]))),
    }
  }
  protected paint(c: CanvasRenderingContext2D, width: number, height: number): void {
    const d = this.data
    if (d.grid && d.grid.type !== 0 && (d.calibrating || (d.grid.visible && !d.hidden.has(OBJECT_KEYS.grid)))) this.drawGrid(c, d.grid, width, height, d.calibrating)
    if (!d.hidden.has(OBJECT_KEYS.templates)) for (const t of d.templates) this.drawTemplate(c, t.shape, d.selected?.type === 'template' && d.selected.id === t.id)
    if (!d.hidden.has(OBJECT_KEYS.walls)) for (const w of d.walls) this.drawWall(c, w, d.selected?.type === 'wall' && d.selected.id === w.id)
    if (preview.template) this.drawTemplate(c, preview.template, true)
    if (preview.stroke.length > 1) this.drawLine(c, preview.stroke, SELECT_COLOR, 2)
    if (preview.ruler.length) this.drawRuler(c)
    // 测距文字也挂在画布上（读屏与测试用）
    if (this.canvas.dataset.ruler !== preview.rulerText) this.canvas.dataset.ruler = preview.rulerText
  }
  // ───── 网格（tavern-map drawGrid 搬来，换成官方字段） ─────
  private drawGrid(c: CanvasRenderingContext2D, g: GridSpec, width: number, height: number, calibrating: boolean): void {
    const span = this.span(width, height)
    if (span.maxX <= span.minX || span.maxY <= span.minY) return
    c.save()
    c.lineWidth = calibrating ? 1 : Math.max(1, g.thickness ?? 1)
    c.strokeStyle = calibrating ? 'rgba(230, 181, 106, 0.62)' : hexToRgba(g.color ?? '#000000', g.alpha ?? 0.2)
    const o = gridOrigin(g)
    if (!isHex(g)) {
      const cell = g.size
      if (cell * this.screenPerScene() >= 3) {
        const startX = o.x - Math.ceil((o.x - span.minX) / cell) * cell - cell
        const startY = o.y - Math.ceil((o.y - span.minY) / cell) * cell - cell
        let n = 0
        c.beginPath()
        for (let x = startX; x <= span.maxX && n < 900; x += cell, n++) { if (x < span.minX) continue; const [sx, sy] = this.project(x, span.minY); const [ex, ey] = this.project(x, span.maxY); c.moveTo(sx, sy); c.lineTo(ex, ey) }
        n = 0
        for (let y = startY; y <= span.maxY && n < 900; y += cell, n++) { if (y < span.minY) continue; const [sx, sy] = this.project(span.minX, y); const [ex, ey] = this.project(span.maxX, y); c.moveTo(sx, sy); c.lineTo(ex, ey) }
        c.stroke()
      }
    } else if (g.size * this.screenPerScene() >= 4) {
      const cells = hexCellsIn(g, span)
      if (cells) {
        c.save()
        const [ax, ay] = this.project(0, 0), [bx, by] = this.project(this.sceneW, this.sceneH)
        c.beginPath(); c.rect(Math.min(ax, bx), Math.min(ay, by), Math.abs(bx - ax), Math.abs(by - ay)); c.clip()
        c.beginPath()
        for (const cell of cells) {
          const pts = cellCorners(g, cell)
          pts.forEach((p, k) => { const [x, y] = this.project(p.x, p.y); if (k) c.lineTo(x, y); else c.moveTo(x, y) })
          c.closePath()
        }
        c.stroke()
        c.restore()
      }
    }
    if (calibrating) {
      const [ox, oy] = this.project(o.x, o.y)
      c.strokeStyle = 'rgba(243, 200, 127, 0.95)'
      c.lineWidth = 1.5
      c.beginPath(); c.moveTo(ox, 0); c.lineTo(ox, height); c.moveTo(0, oy); c.lineTo(width, oy); c.stroke()
      c.fillStyle = 'rgba(243, 200, 127, 0.98)'
      c.font = '600 10px ui-monospace, monospace'
      c.fillText('0,0', ox + 5, oy - 5)
    }
    c.restore()
  }
  private drawLine(c: CanvasRenderingContext2D, pts: readonly Pt[], color: string, width: number, dash: number[] = []): void {
    c.save(); c.strokeStyle = color; c.lineWidth = width; c.setLineDash(dash); c.lineCap = 'round'; c.lineJoin = 'round'
    c.beginPath(); pts.forEach((p, k) => { const [x, y] = this.project(p.x, p.y); if (k) c.lineTo(x, y); else c.moveTo(x, y) }); c.stroke(); c.restore()
  }
  private drawWall(c: CanvasRenderingContext2D, w: WallItem, selected: boolean): void {
    const a = { x: w.c[0], y: w.c[1] }, b = { x: w.c[2], y: w.c[3] }
    const color = w.door === 1 ? DOOR_COLOR : w.door === 2 ? SECRET_COLOR : WALL_COLOR
    if (selected) this.drawLine(c, [a, b], SELECT_COLOR, 7)
    this.drawLine(c, [a, b], 'rgba(20, 16, 12, 0.7)', 5)
    this.drawLine(c, [a, b], color, 3, w.door && w.ds === 1 ? [6, 5] : [])
    if (w.door) {
      // 门：中间一个小方块（开着 = 空心；锁着 = 实心加边）
      const [mx, my] = this.project((a.x + b.x) / 2, (a.y + b.y) / 2)
      c.save(); c.fillStyle = color; c.strokeStyle = 'rgba(20, 16, 12, 0.85)'; c.lineWidth = 1.5
      c.beginPath(); c.rect(mx - 5, my - 5, 10, 10)
      if (w.ds !== 1) c.fill()
      c.stroke()
      if (w.ds === 2) { c.beginPath(); c.moveTo(mx - 3, my); c.lineTo(mx + 3, my); c.stroke() }
      c.restore()
    }
    for (const p of [a, b]) { const [x, y] = this.project(p.x, p.y); c.save(); c.fillStyle = color; c.beginPath(); c.arc(x, y, selected ? 4 : 2.5, 0, Math.PI * 2); c.fill(); c.restore() }
  }
  private drawTemplate(c: CanvasRenderingContext2D, s: TemplateShape, selected: boolean): void {
    const pts = templateOutline(s)
    c.save()
    c.beginPath(); pts.forEach((p, k) => { const [x, y] = this.project(p.x, p.y); if (k) c.lineTo(x, y); else c.moveTo(x, y) }); c.closePath()
    c.fillStyle = selected ? 'rgba(255, 214, 102, 0.28)' : 'rgba(214, 102, 72, 0.22)'
    c.strokeStyle = selected ? SELECT_COLOR : 'rgba(214, 102, 72, 0.9)'
    c.lineWidth = selected ? 2.5 : 1.5
    c.fill(); c.stroke()
    const [ox, oy] = this.project(s.x, s.y)
    c.fillStyle = c.strokeStyle; c.beginPath(); c.arc(ox, oy, 3, 0, Math.PI * 2); c.fill()
    c.restore()
  }
  private drawRuler(c: CanvasRenderingContext2D): void {
    this.drawLine(c, preview.ruler, 'rgba(20, 16, 12, 0.75)', 5)
    this.drawLine(c, preview.ruler, 'rgba(255, 214, 102, 1)', 2.5, [8, 6])
    for (const p of preview.ruler) { const [x, y] = this.project(p.x, p.y); c.save(); c.fillStyle = 'rgba(255, 214, 102, 1)'; c.beginPath(); c.arc(x, y, 3.5, 0, Math.PI * 2); c.fill(); c.restore() }
    const last = preview.ruler[preview.ruler.length - 1]!
    if (!preview.rulerText) return
    const [x, y] = this.project(last.x, last.y)
    c.save()
    c.font = '600 12px system-ui, sans-serif'
    const w = c.measureText(preview.rulerText).width + 12
    c.fillStyle = 'rgba(20, 16, 12, 0.85)'
    c.fillRect(x + 10, y - 24, w, 20)
    c.fillStyle = '#ffe9a8'
    c.fillText(preview.rulerText, x + 16, y - 10)
    c.restore()
  }
}
function hexToRgba(hex: string, alpha: number): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex)
  if (!m) return `rgba(0, 0, 0, ${alpha})`
  const n = parseInt(m[1]!, 16)
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${Math.max(0.08, alpha)})`
}

/** 画布图层：数据变了就重画。 */
export function mountObjects(ctx: MapCanvasCtx): MapCanvasHandle {
  const map = useMapStore()
  const s = map.current
  const r = new ObjectRenderer(ctx, s?.width ?? 1, s?.height ?? 1)
  const scope = effectScope()
  scope.run(() => {
    watch(() => ({
      grid: map.grid, calibrating: map.ui?.workbench === 'grid', walls: map.walls, templates: map.templates, hidden: map.hiddenKeys,
      selected: map.ui?.tool === 'draw' ? draw.object : null,
    }), (d) => { r.data = d; r.request() }, { immediate: true })
    watch(() => [preview.template, preview.stroke.length, preview.ruler, preview.rulerText], () => r.request(), { deep: true })
  })
  return { dispose: () => { scope.stop(); r.dispose() } }
}
