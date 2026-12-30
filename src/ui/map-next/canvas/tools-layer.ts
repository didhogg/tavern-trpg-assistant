// 工具的输入（规划 §4.9；设计 D03）：测距、画点线面、选择和改形状、吸附、框选加选、网格校准的鼠标和手指操作。画面在 tools-draw.ts，图块手柄在 tile-handles.ts，状态和撤销在 tools.ts。
//   按下时先问工具（抢在画布平移之前）；工具不要的才轮到平移和单击。
import { fogGestures } from './fog-edit'
import type { Geometry } from 'geojson'
import { effectScope, shallowRef, watchEffect } from 'vue'
import { boxHits, normRect, segHitsRect, type MultiItem, type Rect } from '../../../core/map/batch'
import { wallGestures } from './wall-edit'
import { lightGestures } from './light-edit'
import { useWallSelect } from '../wall-select'
import { cellSizeOf, gridOf, type GridSpec, type Pt } from '../../../core/map/grid'
import { cornerFarEnough, edgesAt, nearestCorner, rulerEnd, type HexCalib } from '../tool-calibrate-hex'
import { lensOf } from './grid-lens'
import { handlePoints } from '../../../core/map/tile-edit'
import { useMapStore } from '../../../stores/map'
import { useLightTool } from '../light-tool'
import { useStairTool } from '../stair-tool'
import { sceneRectOf } from '../../../core/map/scene-frame'
import { tokenFootprint } from '../../../core/map/space-place'
import { useMapTokensStore } from '../../../stores/map-tokens'
import { hitObjects } from '../../../core/map/scene-view'
import { resizeByHandle, resizeByRail, type Calib } from '../tool-calibrate'
import { hitMarker, midList, nearestMid, nearestVertex, shifted, vertexList, withInserted, withVertex, type Mid, type Ref } from '../tool-select'
import { useMapTools } from '../tools'
import { useTemplateTool } from '../template-tool'
import type { IconImages } from './icon-images'
import type { SceneTilesLayer } from './scene-layer'
import { storeToRefs } from 'pinia'
import { hitsAt } from './hits'
import { pickAt } from './draw-pick'
import { createSheet } from './sheet'
import { Z, type Pointer, type Stage } from './stage'
import { tileHandles } from './tile-handles'
import { BAND, drawTools, gridLayer, RAIL, rulerOf, type RulerHit, type ToolView } from './tools-draw'

const dist = (a: Pt, b: Pt): number => Math.hypot(a.x - b.x, a.y - b.y)
const isTouch = (e: PointerEvent): boolean => e.pointerType === 'touch'
/** 按住拖的一次动作：move 每动一下叫一次；end 时 commit = false 是被打断（指针取消）。 */
interface Grip { id: number; from: Pt; start: Pt; moved: boolean; gate: number; move(p: Pt, e: PointerEvent): void; end(p: Pt, e: PointerEvent | null, commit: boolean): void }

/** moved = 工具替用户挪了视野（和用户自己挪过一样：画布高矮变了不许再缩回整张图）。 */
export function toolsLayer(stage: Stage, root: HTMLElement, tiles: () => SceneTilesLayer | null, icons: IconImages, iconTick: () => number, moved: () => void): { destroy(): void } {
  const map = useMapStore(), tools = useMapTools(), tokens = useMapTokensStore(), lampTool = useLightTool(), tpl = useTemplateTool(), scope = effectScope()
  const grid = gridLayer(stage), sheet = createSheet(stage, Z.tools), tile = tileHandles(stage, tiles)
  const view: ToolView = { drag: storeToRefs(tools).dragging, hot: shallowRef(null), bubble: shallowRef(null), box: shallowRef(null), corner: shallowRef(null), trail: shallowRef(null) }
  const lens = lensOf(stage, root)
  const scale = (): number => 2 ** stage.zoom()
  const sceneBox = (): { w: number; h: number } => ({ w: map.current?.width ?? 0, h: map.current?.height ?? 0 })
  const inScene = (p: Pt): Pt => { const { w, h } = sceneBox(); return w && h ? { x: Math.min(w, Math.max(0, p.x)), y: Math.min(h, Math.max(0, p.y)) } : p }
  const selecting = (): boolean => tools.active === 'draw' && tools.dMode === 'select'

  tools.registerBridge({
    center: stage.center,
    view: () => { const { w, h } = stage.size(), a = stage.fromScreen({ x: 0, y: 0 }), b = stage.fromScreen({ x: w, y: h }); return { x0: a.x, y0: a.y, x1: b.x, y1: b.y } },
    toScreen: stage.toScreen,
    under(e) {
      const top = (stage.host.getRootNode() as Document | ShadowRoot).elementFromPoint(e.clientX, e.clientY), b = stage.host.getBoundingClientRect()
      if (!top || !stage.host.contains(top)) return null
      const q = stage.fromScreen({ x: e.clientX - b.left, y: e.clientY - b.top }), at = { x: Math.round(q.x), y: Math.round(q.y) }, hit = hitsAt(map, q, scale()).order[0]
      return { at, hit: hit ?? null }
    },
    reveal(b, pad) {
      const { w, h } = stage.size(), W = w - pad.left - pad.right, H = h - pad.top - pad.bottom, tl = stage.toScreen({ x: b.x0, y: b.y0 }), br = stage.toScreen({ x: b.x1, y: b.y1 }), c = stage.center()
      if (br.x - tl.x > W || br.y - tl.y > H) { // 放不下：缩小到刚好露出来，不会放大
        const z = Math.min(stage.zoom(), Math.log2(Math.min(W / (b.x1 - b.x0), H / (b.y1 - b.y0)))), k = 2 ** z
        moved(); stage.moveTo({ zoom: z, center: { x: (b.x0 + b.x1) / 2 + (pad.right - pad.left) / 2 / k, y: (b.y0 + b.y1) / 2 + (pad.bottom - pad.top) / 2 / k } })
        return
      }
      // 否则只做最小平移：哪边出了安全区就往回推多少
      const need = (lo: number, hi: number, min: number, max: number): number => (lo < min ? min - lo : hi > max ? max - hi : 0)
      const dx = need(tl.x, br.x, pad.left, w - pad.right), dy = need(tl.y, br.y, pad.top, h - pad.bottom)
      if (dx || dy) { moved(); stage.moveTo({ center: { x: c.x - dx / scale(), y: c.y - dy / scale() } }) }
    },
    enlarge(cell, under, to, box, pad) {
      if (!(cell > 0) || cell * scale() >= under) return false
      const z = Math.log2(to / cell), k = 2 ** z, { w, h } = stage.size()
      moved(); stage.moveTo({ zoom: z, center: { x: box.x0 + (w / 2 - pad.left) / k, y: box.y0 + (h / 2 - pad.top) / k } })
      return true
    },
  })

  // ───────── 单击、双击、悬停 ─────────
  const wallPick = useWallSelect()
  /** 双击在哪（双击事件不带位置）。 */
  let wallDouble: Pt | null = null
  const lamps = lightGestures(stage, (...args) => hold(...args), scale, inScene, () => quiet())
  const walls = wallGestures(stage, (...args) => hold(...args), scale, inScene, () => quiet())
  const fogs = fogGestures(stage, (...args) => hold(...args))
  let quietUntil = 0
  const quiet = (ms = 80): void => { quietUntil = Date.now() + ms }
  /** 点中谁（draw-pick.ts）：按下、点击、Shift 加选都问它。已经选中的那一个勾了只看，也还点得到，不然改到一半就拖不动了。 */
  const pick = (p: Pt, touch: boolean, alt = false) => pickAt({
    items: [map.pickItems, map.objectItems], behind: tools.sel && map.isBehind(tools.sel) ? map.featureItems : null,
    lamp: (q, t) => lamps.near(q, t)?._id ?? null, wall: walls.wallAt, tile: tile.pick, regions: lamps.areas(),
  }, p, scale(), touch, alt)
  function onClick(e: Pointer, second: boolean): void {
    const at = stage.pointOf(e), p = inScene(at), oe = e.originalEvent, t = tools.active
    if (map.guide?.pick) { map.guide.pick(map.copyFlow ? tools.snapped(p, oe.altKey) : p); return } // 引导条正在等一个点：只交给它
    if (t === 'grid') { if (isTouch(oe) && Date.now() >= quietUntil) tapCorner(at); return }
    if (!t || tools.spaceDown || Date.now() < quietUntil) return
    if (selecting()) { // 点中哪条选哪条（要素在图块之上）；都没点中 = 取消选中
      if (tile.suppressed() || Date.now() < quietUntil) return
      const got = pick(at, isTouch(oe), oe.altKey)
      if (got?.kind === 'tile') { tools.selectTile(got.id); return }
      if (got?.kind === 'feature') { tools.selectFeature(got.id); return }
      tools.selectFeature(null)
      if (got?.kind === 'lamp') lamps.selectLight(got.id)
      else if (got?.kind === 'wall') wallPick.select(got.id)
      else if (got?.kind === 'region') lamps.selectZone(got.id)
      return
    }
    if (second || (t === 'draw' && (tools.dMode === 'tile' || tools.dMode === 'light'))) return // 双击的第二下由双击收尾；放图块归手柄那一层
    if (t === 'measure') { if (!tpl.isShape) tools.measureClick(p); return }
    const over = tools.dKind === 'point' ? hitMarker(map.pickItems, at, scale(), isTouch(oe)) : null
    if (over) { tools.pickExistingPoint(over.key); return } // 点中已有的点 = 选中它，不叠新点
    const first = tools.dPts[0]
    tools.drawClick(p, { zoom: scale(), alt: oe.altKey, touch: isTouch(oe) || matchMedia('(pointer: coarse)').matches, toFirst: first && (tools.dKind === 'area' || tools.wallPreset) ? dist(stage.toScreen(first), { x: e.pixel[0]!, y: e.pixel[1]! }) : null })
  }
  function onDouble(): void {
    if (tools.spaceDown) return
    if (tools.active === 'measure' && !tpl.isShape) tools.finishMeasure()
    else if (selecting()) { const at = wallDouble; if (at) walls.chain(at, false) }
    else if (tools.active === 'draw' && tools.dMode !== 'select' && tools.dMode !== 'tile' && tools.dMode !== 'light') tools.finishStroke()
  }
  function onHover(e0: unknown): void {
    const e = e0 as Pointer, at = stage.pointOf(e), p = inScene(at), alt = e.originalEvent.altKey, t = tools.active
    if (e.dragging || grip) return
    const copy = map.copyFlow
    if (copy?.stage === 'place' && !map.copyRelation?.same) { copy.hover = tools.snapped(p, alt); return } // 复制预览跟着光标走
    if (t === 'measure') { if (!tpl.isShape) tools.measureHover(p); return }
    if (t === 'grid') {
      let h = hitRuler(stage.toScreen(at), false)
      if (tools.grid.isHex && tools.grid.hex && (!h || h === 'corner')) { const v = cornerAt(at, 14); view.corner.value = v; h = v ? 'corner' : null }
      view.hot.value = h
      root.dataset.cursor = !h ? '' : h === 'anchor' || h === 'corner' ? 'move' : h === 'end' ? (tools.grid.kind === 'rows' ? 'ew' : 'ns') : h === 'hx' || h === 'rx' ? 'ew' : 'ns'
      return
    }
    if (selecting()) { wallDouble = at; walls.hover(p, alt); return }
    if (t !== 'draw' || tools.dMode === 'select' || tools.dMode === 'tile' || tools.dMode === 'light') return
    const over = tools.dKind === 'point' ? hitMarker(map.pickItems, p, scale()) : null
    tools.hoverPointKey = over?.key ?? null
    tools.pointer = { p, alt }
    root.dataset.cursor = over ? 'pointer' : ''
    if (over) { tools.hover = null; tools.snapHit = false } else tools.hover = tools.penPoint(p, alt, scale())
  }
  const onLeave = (): void => { if (grip) return; tools.pointer = null; tools.hover = null; tools.snapHit = false; tools.hoverPointKey = null; if (tools.active && tools.active !== 'grid') root.dataset.cursor = '' }

  // ───────── 按住拖：同一时间只有一件事在拖 ─────────
  let grip: Grip | null = null
  function hold(e: PointerEvent, take: boolean, gate: number, g: Pick<Grip, 'move' | 'end'>): void {
    if (take) { e.stopPropagation(); e.preventDefault() }
    const from = stage.rel(e)
    grip = { id: e.pointerId, from, start: stage.fromScreen(from), moved: false, gate, ...g }
    stage.panning(false)
    window.addEventListener('pointermove', onDrag); window.addEventListener('pointerup', onUp); window.addEventListener('pointercancel', onUp)
  }
  function onDrag(e: PointerEvent): void {
    const g = grip, q = stage.rel(e)
    if (!g || e.pointerId !== g.id || (!g.moved && dist(g.from, q) < g.gate)) return
    g.moved = true
    g.move(stage.fromScreen(q), e)
  }
  function onUp(e?: PointerEvent): void {
    const g = grip
    if (!g || (e && e.pointerId !== g.id)) return
    grip = null
    window.removeEventListener('pointermove', onDrag); window.removeEventListener('pointerup', onUp); window.removeEventListener('pointercancel', onUp)
    stage.panning(true)
    g.end(e ? stage.fromScreen(stage.rel(e)) : g.start, e ?? null, e?.type === 'pointerup')
    view.drag.value = null; view.bubble.value = null; view.hot.value = null; view.box.value = null; tools.snapHit = false
    lens.hide()
  }

  /** 选择：拖顶点 / 拖边的中点（拖起来才加一个顶点）/ 拖整条；拖的过程只预览，松手写一次。交回这一下有没有东西可拖。 */
  let tapped: { id: string; t: number } | null = null
  function gripFeature(e: PointerEvent): boolean {
    const p = stage.fromScreen(stage.rel(e)), k = scale(), touch = isTouch(e)
    let key = tools.sel, vertex: Ref | null = null, mid: Mid | null = null
    const cur = key ? tools.selFrame(key) : null
    if (cur) { vertex = nearestVertex(vertexList(cur.geometry, cur.toPx), p, k, touch)?.ref ?? null; if (!vertex && cur.fromPx) mid = nearestMid(midList(cur.geometry, cur.toPx), p, k, touch) }
    const onHandle = !!vertex || !!mid
    if (!onHandle) {
      // 点中的不是要素就不抢：灯接过来拖，别的交给点击
      const got = pick(p, touch)
      if (got?.kind === 'lamp') { lamps.grab(e, got.id); return true }
      if (got?.kind !== 'feature') return false
      key = got.id
      if (key !== tools.sel) tools.selectFeature(key)
    }
    const f = tools.selFrame(key!), id = key!
    let base: Geometry | null = null
    hold(e, true, 4, {
      move(q, ev) {
        if (!f?.fromPx) return // 这一层的坐标换不回去：只能选中，不能拖
        const only = vertexList(f.geometry, f.toPx)
        if (mid && !vertex) { const s = tools.snapped(inScene(q), ev.altKey), ins = withInserted(f.geometry, mid.ref, f.fromPx(s.x, s.y)); base = ins.geometry; vertex = ins.ref }
        if (vertex) { const s = tools.snapped(inScene(q), ev.altKey); tools.hover = s; view.drag.value = { key: id, geometry: withVertex(base ?? f.geometry, vertex, f.fromPx(s.x, s.y)) }; return }
        let dx = q.x - p.x, dy = q.y - p.y
        if (only.length === 1) { const a = only[0]!.pt, s = tools.snapped({ x: a.x + dx, y: a.y + dy }, ev.altKey); tools.hover = s; dx = s.x - a.x; dy = s.y - a.y }
        view.drag.value = { key: id, geometry: shifted(f.geometry, dx, dy, f.toPx, f.fromPx) }
      },
      end(_q, _e, commit) {
        const done = view.drag.value
        tools.hover = null
        if (done) { quiet(); if (commit) tools.commitReshape(done.key, done.geometry) } else if (commit && id === tools.sel) {
          tools.selVertex = vertex ? vertex.join() : null // 点一下顶点 = 选中它，可以删
          // 按下就被拖动接走了，画布收不到双击：没拖起来的连着两下在这里认，光标进右栏的名字格
          const now = Date.now(); if (tapped?.id === id && now - tapped.t < 450) { tools.born = id; tapped = null } else tapped = { id, t: now }
        }
      },
    })
    return true
  }

  /** 框选 / 加选：Shift + 拖 = 框选，Shift + 单击 = 加选减选；触屏用工作台的两个开关。 */
  function gripBox(e: PointerEvent): void {
    const box = e.shiftKey || tools.boxMode, add = e.shiftKey || tools.addMode, touch = isTouch(e), start = stage.fromScreen(stage.rel(e))
    hold(e, true, box ? 4 : Infinity, {
      move: (q) => { view.box.value = [start, q] },
      end(q, _e, commit) {
        if (!commit) return
        // 框里有棋子 = 选棋子；Shift 点在棋子上 = 加减
        if (view.box.value) { const r = normRect(start, q), inBox = tokensIn(r); if (inBox.length) { tokens.setMulti(add ? [...tokens.multi, ...(tokens.selected ? [tokens.selected.id] : []), ...inBox] : inBox); return } }
        else if (add) { const at = hitObjects(tokenItems(), start.x, start.y, 4 / 2 ** stage.zoom())[0]; if (at) { tokens.toggleMulti(at.id); return } }
        if (view.box.value) { const r = normRect(start, q); map.addMulti([...boxHits(map.pickItems, r).map((id) => ({ kind: 'feature' as const, id })), ...tilesIn(r), ...wallsIn(r)]); return }
        const got = add ? pick(start, touch) : null
        if (got && (got.kind === 'wall' || got.kind === 'feature' || got.kind === 'tile')) map.toggleMulti({ kind: got.kind, id: got.id })
      },
    })
  }
  const wallsIn = (r: Rect): MultiItem[] => walls.reachable().flatMap((w) => (segHitsRect(r, [w.c[0]!, w.c[1]!], [w.c[2]!, w.c[3]!]) ? [{ kind: 'wall' as const, id: w._id }] : []))
  const tokenItems = () => map.sceneObjects.paint.filter((i) => i.collection === 'tokens' && i.shape.type === 'rect')
  const tokensIn = (r: Rect): string[] => tokenItems().flatMap((i) => { const s = i.shape as { x: number; y: number; width: number; height: number }; return s.x + s.width >= r.x0 && s.x <= r.x1 && s.y + s.height >= r.y0 && s.y <= r.y1 ? [i.id] : [] })
  function tilesIn(r: Rect): MultiItem[] {
    return map.sceneTiles.filter((t) => { const c = Object.values(handlePoints(t, 0).scale), xs = c.map((q) => q[0]), ys = c.map((q) => q[1]); return Math.max(...xs) >= r.x0 && Math.min(...xs) <= r.x1 && Math.max(...ys) >= r.y0 && Math.min(...ys) <= r.y1 }).map((t) => ({ kind: 'tile' as const, id: t.id }))
  }

  /** 指着标尺的哪一块（屏幕坐标）：手柄 > 角点 > 导轨 > 粗尺本体（= 平移整张网格）。 */
  function hitRuler(q: Pt, touch: boolean): RulerHit | null {
    if (tools.grid.kind !== 'square') return hitHex(q, touch)
    const c = tools.calib
    if (!c) return null
    const r = rulerOf(c, tools.img), [A, H, V, ex, ey] = [r.A, r.H, r.V, r.endX, r.endY].map(stage.toScreen) as [Pt, Pt, Pt, Pt, Pt], reach = touch ? 14 : 9
    if (dist(H, q) <= (touch ? 22 : 14)) return 'hx'
    if (dist(V, q) <= (touch ? 22 : 14)) return 'hy'
    if (dist(A, q) <= (touch ? 22 : 12)) return 'anchor'
    const inX = (a: Pt, b: Pt, off: number): boolean => q.x >= a.x && q.x <= b.x && Math.abs(q.y - (a.y - off)) <= reach
    const inY = (a: Pt, b: Pt, off: number): boolean => q.y >= a.y && q.y <= b.y && Math.abs(q.x - (a.x - off)) <= reach
    if (inX(H, ex, RAIL / 2)) return 'rx'
    if (inY(V, ey, RAIL / 2)) return 'ry'
    return inX(A, H, BAND / 2) || inY(A, V, BAND / 2) ? 'anchor' : null
  }
  /** 六边形能拿的只有看得见的把手（末端、⊕、亮着的 ◉），手指各给 44 像素；鼠标还能拿尺子本身平移。 */
  function hitHex(q: Pt, touch: boolean): RulerHit | null {
    const c = tools.grid.hex
    if (!c) return null
    const A = stage.toScreen({ x: c.ax, y: c.ay }), E = stage.toScreen(rulerEnd(c)), reach = touch ? 22 : 13, v = view.corner.value
    if (v && dist(stage.toScreen(v), q) <= reach) return 'corner'
    if (dist(E, q) <= reach) return 'end'
    if (dist(A, q) <= reach) return 'anchor'
    if (touch) return null
    const len = dist(A, E) || 1, t = ((q.x - A.x) * (E.x - A.x) + (q.y - A.y) * (E.y - A.y)) / (len * len), off = Math.abs((q.x - A.x) * (E.y - A.y) - (q.y - A.y) * (E.x - A.x)) / len
    return t >= 0 && t <= 1 && off <= BAND ? 'anchor' : null
  }
  /** 图上这一点附近能亮 ◉ 的格角：离得够近、一格够大（屏幕上 28 像素起）、离 ⊕ 至少 2 格。 */
  function cornerAt(p: Pt, reach: number): Pt | null {
    const c = tools.grid.hex
    if (!c || c.exact.size * scale() < 28) return null
    const v = nearestCorner(c, p)
    return dist(stage.toScreen(v), stage.toScreen(p)) <= reach && cornerFarEnough(c, v) ? v : null
  }
  /** 手指：轻点格角亮出 ◉，点空白收掉。 */
  function tapCorner(at: Pt): void {
    if (!tools.grid.isHex) return
    view.corner.value = cornerAt(at, 22)
  }
  const CROSS: Pt[] = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }]
  /** 放大镜看的那一点，十字照它真实的几条边画。 */
  function look(p: Pt, e: PointerEvent): void {
    const g = tools.grid.preview
    if (!g || g === 'none') return
    const spec = g as GridSpec, size = cellSizeOf(spec)
    lens.show(p, stage.rel(e), isTouch(e), { w: map.current?.width ?? 0, h: map.current?.height ?? 0 }, scale(), tools.grid.kind === 'square' ? CROSS : edgesAt(spec, p), `${Math.round(size * 10) / 10} px/格`)
  }
  function gripHex(e: PointerEvent): void {
    const hit = hitHex(stage.rel(e), isTouch(e)), c = tools.grid.hex
    if (!hit || !c) return
    const c0: HexCalib = c, corner = view.corner.value, start = stage.fromScreen(stage.rel(e))
    const origin = hit === 'end' ? rulerEnd(c) : hit === 'corner' ? corner! : { x: c.ax, y: c.ay }
    let last = start, eff = origin
    hold(e, true, 0, {
      move(p, ev) {
        const f = ev.ctrlKey || ev.metaKey ? 0.2 : 1
        eff = { x: eff.x + (p.x - last.x) * f, y: eff.y + (p.y - last.y) * f }
        const dx = (p.x - last.x) * f, dy = (p.y - last.y) * f
        last = p
        view.hot.value = hit
        if (hit === 'anchor') tools.grid.dragHexAnchor(dx, dy)
        else if (hit === 'end') tools.grid.dragHexEnd(c0, eff)
        else tools.grid.dragHexCorner(c0, corner!, eff)
        const now = tools.grid.hex!
        const at = hit === 'anchor' ? { x: now.ax, y: now.ay } : hit === 'end' ? rulerEnd(now) : nearestCorner(now, eff)
        if (hit === 'corner') view.corner.value = at
        look(at, ev)
      },
      end: () => { quiet(); tools.grid.record() },
    })
    look(origin, e)
  }
  function gripRuler(e: PointerEvent): void {
    if (tools.grid.kind !== 'square') { if (tools.grid.isHex) gripHex(e); return }
    const hit = hitRuler(stage.rel(e), isTouch(e)), c = tools.calib
    if (!hit || !c) return
    const c0: Calib = { ...c }, r = rulerOf(c, tools.img), grab = stage.fromScreen(stage.rel(e)), axis = hit === 'hx' || hit === 'rx' ? 'x' : 'y'
    // 手柄从手柄中心起算（点歪一点不会变成格宽的跳变）；导轨从抓取点起算
    let last = grab, eff = hit === 'hx' ? r.H : hit === 'hy' ? r.V : grab
    hold(e, true, 0, {
      move(p, ev) {
        const f = ev.ctrlKey || ev.metaKey ? 0.2 : 1, dx = (p.x - last.x) * f, dy = (p.y - last.y) * f // Ctrl / Cmd：灵敏度降为 1/5
        last = p
        view.hot.value = hit
        if (hit === 'anchor') { tools.dragAnchor(dx, dy); if (tools.calib) look(rulerOf(tools.calib, tools.img).A, ev); return }
        eff = { x: eff.x + dx, y: eff.y + dy }
        const next = hit === 'hx' || hit === 'hy' ? resizeByHandle(c0, axis, eff, r.n) : resizeByRail(c0, axis, grab, eff)
        tools.setCalib(next)
        view.bubble.value = { p, text: `${next.size} px` }
        if (hit === 'hx' || hit === 'hy') { const now = rulerOf(next, tools.img); look(hit === 'hx' ? now.H : now.V, ev) }
      },
      end: () => tools.grid.record(),
    })
    if (hit === 'anchor' || hit === 'hx' || hit === 'hy') look(hit === 'anchor' ? r.A : hit === 'hx' ? r.H : r.V, e)
  }

  /** 画楼梯：按住拖一个方框，点一下占一格；吸附照开关，Alt 临时反过来。 */
  function gripStair(e: PointerEvent): void {
    const from = stage.fromScreen(stage.rel(e)), corner = (p: Pt, ev: PointerEvent): Pt => tools.snapped(inScene(p), ev.altKey)
    const box = (a: Pt, b: Pt): Pt[] => [{ x: a.x, y: a.y }, { x: b.x, y: a.y }, { x: b.x, y: b.y }, { x: a.x, y: b.y }]
    const cell = (ev: PointerEvent): Pt[] => {
      const scene = map.current!, f = sceneRectOf(scene as never), one = { width: 1, height: 1 }, foot = tokenFootprint({ x: 0, y: 0, ...one }, gridOf(scene)), top = tokens.placeAt(scene._id, inScene(from), one, tools.snapFor(ev.altKey))
      return box({ x: top.x - f.x, y: top.y - f.y }, { x: top.x - f.x + foot.width, y: top.y - f.y + foot.height })
    }
    let made: Pt[] | null = null
    hold(e, true, 4, {
      move: (q, ev) => { const a = corner(from, ev), b = corner(q, ev); made = a.x === b.x || a.y === b.y ? null : box(a, b); lampTool.shapePreview = made && [...made, made[0]!].map((p) => [p.x, p.y]) },
      end: (_q, ev, commit) => {
        lampTool.shapePreview = null; quiet()
        if (commit) void useStairTool().add(made ?? cell(ev ?? e)).then((id) => { if (id) { tools.setDrawMode('select'); map.clearMulti(); map.openSceneObject('regions', id) } })
      },
    })
  }
  const stairPen = (): boolean => tools.active === 'draw' && tools.dMode === 'area' && tools.setTypes('area').some((t) => t.stair && t.name === tools.dType.area)

  const onDown = (e: PointerEvent): void => {
    if (tools.spaceDown || e.button > 0 || grip) return
    if (!map.guide && (!tools.active || selecting()) && (e.shiftKey || tools.boxMode || tools.addMode)) { gripBox(e); return }
    if (selecting()) {
      wallDouble = stage.fromScreen(stage.rel(e))
      if (!lamps.onDown(e) && !walls.onDown(e) && !tile.onDown(e, (p) => { const got = pick(p, isTouch(e)); return !!got && got.kind !== 'tile' && got.kind !== 'region' })) gripFeature(e)
      return
    }
    if (tools.active === 'grid') { gripRuler(e); return }
    if (tools.active === 'draw' && tools.dMode === 'light') { lamps.onDown(e); return }
    if (tools.active === 'fog') { fogs.onDown(e); return }
    if (stairPen()) { if (!map.readOnly) gripStair(e); return }
    // 手绘：按住画一笔
    if (tools.freeDraw) {
      const trail: Pt[] = [inScene(stage.fromScreen(stage.rel(e)))]
      hold(e, true, 0, { move: (q) => { trail.push(inScene(q)); view.trail.value = [...trail] }, end: (_q, _ev, commit) => { view.trail.value = null; if (commit) { quiet(); tools.drawFreehand(trail, scale()) } } })
      return
    }
    // 门窗：按住拖自定长短；没拖起来就是普通单击
    if (tools.dragDraw) {
      const from = inScene(stage.fromScreen(stage.rel(e)))
      hold(e, false, 8, { move: (q, ev) => { tools.doorDrag = { from, to: inScene(q), alt: ev.altKey } }, end: (q, ev, commit) => { if (tools.doorDrag) { quiet(); if (commit) tools.dragOpening(from, inScene(q), !!ev?.altKey); else tools.doorDrag = null } } })
      return
    }
    // 测距：还没开始 / 已定格时按住拖，松手直接定格成一段；没拖起来就是普通单击
    if (tools.active === 'measure' && !tpl.isShape && !isTouch(e) && (!tools.mPts.length || tools.mDone)) {
      const start = stage.fromScreen(stage.rel(e))
      let on = false
      hold(e, false, 8, { move: (p) => { if (!on) { on = true; tools.measureBegin(inScene(start)) } tools.measureHover(inScene(p)) }, end: (p) => { if (on) { quiet(); tools.measureDragEnd(inScene(p)) } } })
    }
  }

  const offs = [stage.onClick(onClick), stage.onDouble(onDouble), stage.onMove(() => { tools.viewTick += 1 })]
  stage.map.on('pointermove', onHover)
  stage.host.addEventListener('pointerleave', onLeave)
  stage.host.addEventListener('pointerdown', onDown, true)
  scope.run(() => {
    watchEffect(() => {
      root.dataset.tool = tools.active ?? ''
      root.dataset.mode = tools.active === 'draw' ? tools.dMode : ''
      root.dataset.space = tools.spaceDown ? 'true' : ''
      if (tools.active !== 'grid') { root.dataset.cursor = ''; view.corner.value = null }
    })
    watchEffect(() => { // 校准时画预览格线，平时画存档里的方格；「网格显示」关着都不画
      const g = map.grid, st = tools.previewStyle
      if (!tools.gridShown) grid.set(null, sceneBox(), false)
      else if (tools.preview === 'none') grid.set(null, sceneBox(), false)
      else if (tools.preview) grid.set(tools.preview, sceneBox(), true, st.color, st.alpha)
      else grid.set(g && g.type !== 0 ? g : null, sceneBox(), false, g?.color, g?.alpha)
    })
    watchEffect(() => { void [tools.viewTick, iconTick()]; drawTools(stage, sheet, view, icons) })
  })
  return { destroy() {
    scope.stop(); onUp(); offs.forEach((f) => f()); stage.map.un('pointermove', onHover)
    stage.host.removeEventListener('pointerleave', onLeave); stage.host.removeEventListener('pointerdown', onDown, true)
    tools.registerBridge(null); lens.destroy(); tile.destroy(); sheet.destroy(); grid.destroy()
  } }
}
