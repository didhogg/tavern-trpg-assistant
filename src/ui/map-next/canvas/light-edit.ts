// [灯光] 和选中灯在画布上的样子与手势（6C-1 §4）：本层灯标、亮光 / 微光两个圈、锥角和朝向的柄。拖动只预览，松手写一次。
import { effectScope, watch } from 'vue'
import { useMapStore } from '../../../stores/map'
import { withReach, type LightDoc } from '../../../core/map/light-edits'
import { isStair } from '../../../core/map/stair-edits'
import { zoneOf } from '../../../core/map/dark-zones'
import type { Pt } from '../../../core/map/grid'
import { useMapTools } from '../tools'
import { useLightTool } from '../light-tool'
import { midList, nearestMid, nearestVertex, vertexList, withInserted, withVertex } from '../tool-select'
import { paintLayer, Z, type Stage } from './stage'

type Hold = (e: PointerEvent, take: boolean, gate: number, g: { move(q: Pt, ev: PointerEvent): void; end(q: Pt, ev: PointerEvent | null, commit: boolean): void }) => void
/** 限知下藏着的灯不画也点不中。 */
function lampsShown(map: ReturnType<typeof useMapStore>, tool: ReturnType<typeof useLightTool>): LightDoc[] {
  if (map.local?.sight !== 'limited') return tool.lights
  const seen = new Set(map.sceneObjects.items.filter((i) => i.collection === 'lights').map((i) => i.id))
  return tool.lights.filter((l) => seen.has(l._id))
}
/** 本层画着的明暗区和楼梯的轮廓（画布坐标）。 */
function zoneRings(map: ReturnType<typeof useMapStore>, tool: ReturnType<typeof useLightTool>): Array<{ id: string; rings: Array<ReadonlyArray<readonly [number, number]>> }> {
  const dark = new Set(tool.regions.filter((r) => zoneOf(r) || isStair(r)).map((r) => r._id))
  return map.sceneObjects.items.flatMap((i) => (i.collection === 'regions' && dark.has(i.id) && i.shape.type === 'area' ? [{ id: i.id, rings: i.shape.polygons.map((rings) => rings[0] ?? []) }] : []))
}
const num = (v: unknown, d: number): number => (typeof v === 'number' && Number.isFinite(v) ? v : d)
const config = (l: LightDoc): Record<string, unknown> => (l.config ?? {}) as Record<string, unknown>
/** 官方朝向：0 = 朝下，顺时针；换成屏幕弧度。 */
const facing = (l: LightDoc): number => ((num(l.rotation, 0) + 90) * Math.PI) / 180
const on = (l: LightDoc, r: number, angle: number): Pt => ({ x: l.x + r * Math.cos(angle), y: l.y + r * Math.sin(angle) })

const same = (x: number, y: number): [number, number] => [x, y]
const polygonOf = (ring: ReadonlyArray<readonly number[]>): { type: 'Polygon'; coordinates: number[][][] } => ({ type: 'Polygon', coordinates: [ring.map((p) => [p[0]!, p[1]!])] })
/** 整块搬的柄：形状中间。 */
const gripOf = (ring: ReadonlyArray<readonly number[]>): Pt => { const n = ring.length - 1; return { x: ring.slice(0, n).reduce((s, p) => s + p[0]!, 0) / n, y: ring.slice(0, n).reduce((s, p) => s + p[1]!, 0) / n } }

/** 选中灯身上的柄。 */
function handles(l: LightDoc, px: number): Array<{ id: 'bright' | 'dim' | 'angle' | 'turn'; at: Pt }> {
  const bright = num(config(l).bright, 0) * px, dim = num(config(l).dim, 0) * px, angle = num(config(l).angle, 360)
  const out: Array<{ id: 'bright' | 'dim' | 'angle' | 'turn'; at: Pt }> = [{ id: 'dim', at: on(l, dim, 0) }]
  if (bright > 0) out.push({ id: 'bright', at: on(l, bright, Math.PI) })
  if (angle < 360) out.push({ id: 'angle', at: on(l, dim, facing(l) + (angle * Math.PI) / 360) }, { id: 'turn', at: on(l, dim, facing(l)) })
  return out
}

export function lightGestures(stage: Stage, hold: Hold, scale: () => number, inScene: (p: Pt) => Pt, quiet: () => void) {
  const map = useMapStore(), tools = useMapTools(), tool = useLightTool()
  const near = (p: Pt, touch: boolean): LightDoc | null => lampsShown(map, tool).find((l) => Math.hypot(l.x - p.x, l.y - p.y) <= (touch ? 22 : 14) / scale()) ?? null
  const selectLight = (id: string): void => { map.clearMulti(); map.openSceneObject('lights', id) }
  /** 点得中的场景区域。 */
  const areas = () => zoneRings(map, tool)
  const selectZone = (id: string): void => { map.clearMulti(); map.openSceneObject('regions', id) }
  async function place(made: LightDoc): Promise<void> {
    if (!await tool.write([made])) return
    tools.setDrawMode('select')
    selectLight(made._id)
  }
  /** 选中的明暗区：拖中间的柄整块搬，拖角改形状，拖边的中点加一个角。别处按下不归它。 */
  function gripShape(e: PointerEvent, ring: ReadonlyArray<readonly number[]>, p: Pt, touch: boolean): boolean {
    const shape = polygonOf(ring), k = scale(), grip = gripOf(ring), whole = Math.hypot(grip.x - p.x, grip.y - p.y) <= (touch ? 20 : 12) / k
    const corner = whole ? null : nearestVertex(vertexList(shape, same), p, k, touch), mid = whole || corner ? null : nearestMid(midList(shape, same), p, k, touch)
    if (!whole && !corner && !mid) return false
    let next: ReadonlyArray<readonly number[]> | null = null
    hold(e, true, 4, {
      move(q, ev) {
        if (whole) { const dx = q.x - p.x, dy = q.y - p.y; next = ring.map((v) => [v[0]! + dx, v[1]! + dy]) }
        else {
          const at = tools.snapped(inScene(q), ev.altKey), to = [at.x, at.y]
          const made = corner ? withVertex(shape, corner.ref, to) : withInserted(shape, mid!.ref, to).geometry
          next = (made as { coordinates: number[][][] }).coordinates[0]!
        }
        tool.shapePreview = next
      },
      end(_q, _ev, commit) { tool.shapePreview = null; quiet(); if (commit && next) void tool.reshape(next) },
    })
    return true
  }
  /** 在画图里按下：交回 true = 这一下归灯。 */
  function onDown(e: PointerEvent): boolean {
    const p = stage.fromScreen(stage.rel(e)), touch = e.pointerType === 'touch', reach = (touch ? 20 : 10) / scale()
    if (tools.dMode === 'light') {
      if (map.readOnly) return true
      const hit = near(p, touch)
      if (hit) { hold(e, true, 4, { move: () => undefined, end: (_q, _ev, commit) => { quiet(); if (commit) { tools.setDrawMode('select'); selectLight(hit._id) } } }); return true }
      const at = inScene(p)
      let made = tool.make(at), dragged = false
      hold(e, true, 0, {
        move(q) { const d = Math.hypot(q.x - at.x, q.y - at.y); if (!dragged && d * scale() < 8) return; dragged = true; made = withReach(tool.make(at), d / tool.pxPerUnit); tool.preview = made },
        end: (_q, _ev, commit) => { tool.preview = null; quiet(); if (commit) { if (dragged) tool.noteRange(made); void place(made) } },
      })
      return true
    }
    if (tool.shapeRing && !map.readOnly) return gripShape(e, tool.shapeRing, p, touch)
    const l = tool.selected
    if (!l || map.readOnly) return false
    const handle = handles(l, tool.pxPerUnit).find((h) => Math.hypot(h.at.x - p.x, h.at.y - p.y) <= reach)
    if (!handle && Math.hypot(l.x - p.x, l.y - p.y) > reach) return false
    drag(e, l, handle ?? null)
    return true
  }
  /** 按在没选中的灯上：点一下 = 选中；按住拖 = 选中并搬走。 */
  function grab(e: PointerEvent, id: string): void {
    const l = tool.lights.find((x) => x._id === id)
    if (l) drag(e, l, null)
  }
  function drag(e: PointerEvent, l: LightDoc, handle: ReturnType<typeof handles>[number] | null): void {
    let next: LightDoc | null = null
    hold(e, true, 4, {
      move(q) {
        if (tool.selectedId !== l._id) { tools.selectFeature(null); selectLight(l._id) }
        const d = Math.hypot(q.x - l.x, q.y - l.y), dir = Math.atan2(q.y - l.y, q.x - l.x), unit = Math.round((d / tool.pxPerUnit) * 2) / 2
        const body = !handle
        if (body && !map.readOnly) next = { ...l, x: Math.round(inScene(q).x), y: Math.round(inScene(q).y) }
        else if (body) return
        else if (handle!.id === 'dim') next = { ...l, config: { ...config(l), dim: unit } }
        else if (handle!.id === 'bright') next = { ...l, config: { ...config(l), bright: unit } }
        else if (handle!.id === 'turn') next = { ...l, rotation: Math.round(((dir * 180) / Math.PI - 90 + 360) % 360) }
        else { const half = Math.abs(Math.atan2(Math.sin(dir - facing(l)), Math.cos(dir - facing(l)))); next = { ...l, config: { ...config(l), angle: Math.max(10, Math.min(360, Math.round((half * 360) / Math.PI))) } } }
        tool.preview = next
      },
      end(_q, _ev, commit) {
        tool.preview = null; quiet()
        if (!commit) return
        if (tool.selectedId !== l._id) { tools.selectFeature(null); selectLight(l._id) }
        if (next) { const made = next; void tool.write([made]).then((ok) => { if (ok && (handle?.id === 'bright' || handle?.id === 'dim')) tool.noteRange(made) }) }
      },
    })
  }
  return { near, selectLight, onDown, grab, areas, selectZone }
}

export function lightEditLayer(stage: Stage): { destroy(): void } {
  const map = useMapStore(), tools = useMapTools(), tool = useLightTool(), scope = effectScope()
  const active = (): boolean => tools.active === 'draw' && (tools.dMode === 'light' || tools.dMode === 'select' || !!tool.shapePreview)
  const layer = paintLayer('mn-light-edit', Z.tools, (ctx, s) => {
    if (!active()) return
    const at = (p: Pt): [number, number] => [s.ox + p.x * s.k, s.oy + p.y * s.k]
    const circle = (p: Pt, r: number, stroke: string, fill: string, width = 1.5, dash: number[] = []): void => {
      ctx.setLineDash(dash); ctx.beginPath(); ctx.arc(...at(p), r, 0, Math.PI * 2)
      if (fill) { ctx.fillStyle = fill; ctx.fill() }
      ctx.lineWidth = width; ctx.strokeStyle = stroke; ctx.stroke(); ctx.setLineDash([])
    }
    // 楼梯没有底色，画图·选择里描个边，看得见才点得中
    if (tools.dMode === 'select') {
      const stairs = new Set(tool.regions.filter((r) => isStair(r)).map((r) => r._id))
      for (const ring of zoneRings(map, tool).filter((z) => stairs.has(z.id)).flatMap((z) => z.rings)) {
        ctx.beginPath(); ring.forEach((q, i) => { const [x, y] = at({ x: q[0]!, y: q[1]! }); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y) }); ctx.closePath()
        ctx.lineWidth = 2; ctx.strokeStyle = '#8a6a3a'; ctx.fillStyle = 'rgba(138,106,58,.18)'; ctx.fill(); ctx.stroke()
      }
    }
    const picked = tools.dMode === 'select' && tool.shapeDoc ? zoneRings(map, tool).find((z) => z.id === tool.shapeDoc!._id) : undefined
    for (const ring of tool.shapePreview ? [tool.shapePreview] : picked?.rings ?? []) {
      ctx.beginPath(); ring.forEach((q, i) => { const [x, y] = at({ x: q[0]!, y: q[1]! }); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y) }); ctx.closePath()
      ctx.lineWidth = 3; ctx.strokeStyle = '#8A3529'; ctx.setLineDash([8, 5]); ctx.stroke(); ctx.setLineDash([])
    }
    const shaping = picked && !map.readOnly ? tool.shapePreview ?? tool.shapeRing : null
    if (shaping) {
      const shape = polygonOf(shaping), grip = gripOf(shaping), [gx, gy] = at(grip)
      for (const m of midList(shape, same)) circle(m.pt, 3.5, '#8A3529', '#fff', 1.5)
      for (const v of vertexList(shape, same)) circle(v.pt, 6, '#8A3529', '#fff', 2)
      circle(grip, 9, '#fff', '#8A3529', 2)
      ctx.beginPath(); ctx.moveTo(gx - 4, gy); ctx.lineTo(gx + 4, gy); ctx.moveTo(gx, gy - 4); ctx.lineTo(gx, gy + 4); ctx.lineWidth = 1.5; ctx.strokeStyle = '#fff'; ctx.stroke()
    }
    const shown = lampsShown(map, tool)
    for (const l of shown) circle(l, 7, '#3b332a', l.hidden === true ? '#9a9288' : String(config(l).color ?? '#ffd27a'))
    const l = tool.preview ?? (tools.dMode === 'select' ? tool.selected : null)
    if (!l) return
    const px = tool.pxPerUnit, angle = num(config(l).angle, 360), color = String(config(l).color ?? '') || '#d9a441'
    for (const [r, dash] of [[num(config(l).bright, 0) * px, []], [num(config(l).dim, 0) * px, [6, 5]]] as const) {
      if (!(r > 0)) continue
      ctx.setLineDash([...dash]); ctx.beginPath()
      if (angle < 360) { const half = (angle * Math.PI) / 360; ctx.moveTo(...at(l)); ctx.arc(...at(l), r * s.k, facing(l) - half, facing(l) + half); ctx.closePath() } else ctx.arc(...at(l), r * s.k, 0, Math.PI * 2)
      ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.stroke()
      ctx.lineWidth = 2; ctx.strokeStyle = color; ctx.stroke(); ctx.setLineDash([])
    }
    circle(l, 7, '#8A3529', color, 2.5)
    if (!map.readOnly) for (const h of handles(l, px)) circle(h.at, 6, '#8A3529', '#fff', 2)
  })
  stage.map.addLayer(layer)
  scope.run(() => watch([() => tools.active, () => tools.dMode, () => tool.lights, () => tool.selectedId, () => tool.preview, () => tool.pxPerUnit, () => tool.shapeDoc, () => tool.regions, () => tool.shapePreview], () => layer.changed(), { flush: 'post' }))
  return { destroy() { scope.stop(); stage.map.removeLayer(layer) } }
}
