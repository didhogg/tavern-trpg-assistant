// 墙门工具在画布上的样子和手势（P8-6B §3.2）：这一层画出本层全部墙（左栏没勾「墙」也看得见）、预览、拐点手柄。
import { effectScope, watch } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useMapMovementStore } from '../../../stores/map-movement'
import { asSeen, wallKind, wallSub } from '../../../core/map/wall-props'
import { openingSpan, type Pt, type Wall } from '../../../core/map/wall-edits'
import { useMapTools } from '../tools'
import { useWallTool } from '../wall-tool'
import { paintLayer, Z, type Pointer, type Stage } from './stage'
import { wallPaint } from './wall-paint'
import { doorAt } from './door-layer'

const COLOR = { wall: '#e8e2d0', ethereal: '#86d3c2', window: '#7fc4e8', door: '#d9a441', secret: '#b783d6' } as const

export function wallLayer(stage: Stage, root: HTMLElement): { destroy(): void } {
  const map = useMapStore(), movement = useMapMovementStore(), tools = useMapTools(), tool = useWallTool(), scope = effectScope()
  const on = (): boolean => tools.active === 'walls'
  const zoom = (): number => stage.screen().k
  const colorOf = (w: Wall): string => { const s = asSeen(w, map.local?.sight === 'limited'), k = wallKind(s); return k === 'wall' ? (wallSub(s) === 'ethereal' ? COLOR.ethereal : COLOR.wall) : COLOR[k] }
  // 画图里画墙时：本层全部墙照画（左栏没勾「墙」也看得见），画法和平时同一份
  let shown: readonly unknown[] = [], paint = wallPaint([])
  const layer = paintLayer('mn-walls', Z.tools, (ctx, s) => {
    if (tools.showWalls) {
      const items = map.sceneObjects.items
      if (items !== shown) { shown = items; paint = wallPaint(items.filter((i) => i.collection === 'walls')) }
      paint(ctx, (x, y) => [s.ox + x * s.k, s.oy + y * s.k], null)
      return
    }
    if (!on()) return
    const at = (p: Pt): [number, number] => [s.ox + p.x * s.k, s.oy + p.y * s.k]
    const line = (a: Pt, b: Pt, color: string, width: number, dash: number[] = []): void => {
      ctx.setLineDash(dash); ctx.lineCap = 'round'
      ctx.beginPath(); ctx.moveTo(...at(a)); ctx.lineTo(...at(b))
      ctx.lineWidth = width + 2; ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.stroke()
      ctx.lineWidth = width; ctx.strokeStyle = color; ctx.stroke()
      ctx.setLineDash([])
    }
    const dot = (p: Pt, r: number, fill: string): void => { ctx.beginPath(); ctx.arc(...at(p), r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(0,0,0,.7)'; ctx.stroke() }
    const walls = movement.walls(), d = tool.drag
    const moved = (p: Pt): Pt => (d && Math.abs(p.x - d.from.x) < 2 && Math.abs(p.y - d.from.y) < 2 ? d.to : p)
    for (const w of walls) {
      const a = moved({ x: w.c[0]!, y: w.c[1]! }), b = moved({ x: w.c[2]!, y: w.c[3]! })
      if (w._id === tool.selected) line(a, b, '#fff', 9)
      line(a, b, colorOf(w), 3)
      if (tool.mode === 'edit' || tool.mode === 'line') { dot(a, tool.mode === 'edit' ? 5 : 3, colorOf(w)); dot(b, tool.mode === 'edit' ? 5 : 3, colorOf(w)) }
    }
    const from = tool.chain.at(-1), hover = tool.hover
    if (tool.mode === 'line') {
      if (from && hover) line(from, hover, '#fff', 2, [6, 5])
      if (from) dot(from, 5, '#fff')
      if (hover) dot(hover, 4, '#d9a441')
    } else if (tool.mode === 'free') {
      tool.stroke.forEach((p, i) => { if (i) line(tool.stroke[i - 1]!, p, '#fff', 2) })
    } else if (tool.mode === 'cut' && hover) {
      const hit = tool.near(hover, s.k), size = (map.current as { grid?: { size?: number } } | null)?.grid?.size || 100
      const span = hit ? openingSpan(hit.wall, hit.at, tool.cells * size) : null
      if (span) { line(span.from, span.to, tool.opening === 'window' ? COLOR.window : tool.opening === 'secret' ? COLOR.secret : COLOR.door, 7); dot(span.from, 4, '#fff'); dot(span.to, 4, '#fff') }
    }
  })
  stage.map.addLayer(layer)
  const redraw = (): void => { layer.changed() }

  const point = (e: MouseEvent): Pt => stage.fromScreen(stage.rel(e as PointerEvent))
  const offClick = stage.onClick((e) => {
    if (!on() || tools.spaceDown) return false
    const p = stage.pointOf(e), alt = (e.originalEvent as PointerEvent).altKey
    if (tool.mode === 'line') void tool.click(tool.snapped(p, zoom(), alt, tools.snapFor(alt)))
    else if (tool.mode === 'cut') { const hit = tool.near(p, zoom()); if (hit) void movement.cut(hit.wall._id, hit.at, tool.opening, tool.cells) }
    else if (tool.mode === 'edit') pick(p, alt, (e as Pointer).originalEvent.pointerType === 'touch')
    return true
  })
  /** 编辑里点门点墙都是选中；门标优先；Alt + 点 = 在叠着的几段里换下一个。 */
  function pick(p: Pt, alt: boolean, touch: boolean): void {
    const gate = doorAt(map.sceneObjects.paint, p.x, p.y, zoom(), touch)
    const under = movement.walls().filter((w) => distance(p, w) <= 12 / zoom())
    const next = alt && under.length ? under[(under.findIndex((w) => w._id === tool.selected) + 1) % under.length]!._id : gate?.id ?? tool.near(p, zoom())?.wall._id ?? null
    tool.selected = next
    if (next) map.openSceneObject('walls', next); else map.clearSelection()
  }
  const distance = (p: Pt, w: Wall): number => {
    const [x0, y0, x1, y1] = w.c as [number, number, number, number], dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy
    const t = len ? Math.max(0, Math.min(1, ((p.x - x0) * dx + (p.y - y0) * dy) / len)) : 0
    return Math.hypot(p.x - (x0 + t * dx), p.y - (y0 + t * dy))
  }
  const offDouble = stage.onDouble(() => { if (on()) tool.finish() })
  const onMove = (e0: unknown): void => {
    if (!on()) return
    const e = e0 as Pointer
    if (e.dragging) return
    const p = stage.pointOf(e), alt = e.originalEvent.altKey
    tool.hover = tool.mode === 'line' ? tool.snapped(p, zoom(), alt, tools.snapFor(alt)) : p
    root.dataset.cursor = tool.mode === 'edit' && tool.jointAt(p, zoom()) ? 'move' : ''
  }
  stage.map.on('pointermove', onMove)

  // 按住拖：手绘一笔、拖拐点。拖的时候画布不跟着走
  const onDown = (e: PointerEvent): void => {
    if (!on() || tools.spaceDown || e.button > 0) return
    const start = point(e), corner = tool.mode === 'edit' ? tool.jointAt(start, zoom()) : null
    if (tool.mode !== 'free' && !corner) return
    e.stopPropagation(); e.preventDefault(); stage.panning(false)
    if (corner) tool.drag = { from: corner, to: corner }; else tool.stroke = [start]
    let dragged = false
    const move = (m: PointerEvent): void => {
      if (m.pointerId !== e.pointerId) return
      dragged ||= Math.hypot(m.clientX - e.clientX, m.clientY - e.clientY) > 4
      if (corner && !dragged) return
      const p = point(m)
      if (corner) { if (tool.drag) tool.drag = { from: corner, to: tools.snapFor(m.altKey) && map.gridOn ? tool.snapped(p, zoom(), m.altKey, true) : p } }
      else if (tool.stroke.length) tool.stroke = [...tool.stroke, p]
    }
    const done = (cancelled: boolean): void => {
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', cancel); window.removeEventListener('keydown', key, true)
      stage.panning(true)
      if (cancelled) { tool.drag = null; tool.stroke = [] }
      else if (!corner) void tool.strokeEnd(zoom())
      else if (dragged) void tool.dragEnd()
      else { tool.drag = null; pick(start, e.altKey, e.pointerType === 'touch') } // 按在圆点上没拖动 = 点选（短墙、短门两头挨得近）
    }
    const up = (m: PointerEvent): void => { if (m.pointerId === e.pointerId) done(false) }
    const cancel = (m: PointerEvent): void => { if (m.pointerId === e.pointerId) done(true) }
    const key = (k: KeyboardEvent): void => { if (k.key === 'Escape') { k.preventDefault(); k.stopPropagation(); done(true) } }
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', cancel); window.addEventListener('keydown', key, true)
  }
  stage.host.addEventListener('pointerdown', onDown, true)

  scope.run(() => watch(() => [tools.active, tools.showWalls, map.sceneObjects.items, map.current, tool.mode, tool.chain, tool.hover, tool.stroke, tool.drag, tool.selected, tool.cells, tool.opening, map.local?.sight], redraw, { flush: 'post' }))
  return { destroy() { scope.stop(); offClick(); offDouble(); stage.map.un('pointermove', onMove); stage.host.removeEventListener('pointerdown', onDown, true); stage.map.removeLayer(layer) } }
}
