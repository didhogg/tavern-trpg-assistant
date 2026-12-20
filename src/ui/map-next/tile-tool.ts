// 画布上的图块工具（P8-5D 步骤 3，设计 §9.1 / §9.2 / §4.3）：选中图块的八个缩放手柄 + 旋转点、拖中间移动、拖动中的小标签、准备放置时的 60% 透明预览。
//   手势只管指针：拖的过程只预览（SceneTilesLayer.preview，不写入），松手才交给 tile-tools 写一次（一步撤销）；Esc / 窗口失焦 / 指针取消 = 回到拖之前，不写入。
//   几何算法全在 core/map/tile-edit.ts（纯函数，有单元测试）；这里只把指针位置换成场景像素。手柄是容器里的 DOM 小方块，随缩放 / 平移重新摆。
import L from 'leaflet'
import { effectScope, watchEffect } from 'vue'
import type { Pt } from '../../core/map/grid'
import { tileContains, tilesAt } from '../../core/map/scene-hit'
import { handlePoints, moveGeom, resizeGeom, rotateGeom, SCALE_HANDLES, type HandleId, type TileGeom } from '../../core/map/tile-edit'
import { useAppStore } from '../../stores/app'
import { useMapStore } from '../../stores/map'
import type { SceneTilesLayer } from './scene-tiles'
import { useTileTools } from './tile-tools'
import { useMapTools } from './tools'

/** 拖动门槛（屏幕像素）：没超过 = 单击（设计 D26 防误拖）。 */
const GATE = 4
/** 旋转点离上边的屏幕距离。 */
const ROT_OFF_PX = 26
const CURSOR: Record<HandleId, string> = { nw: 'nwse-resize', se: 'nwse-resize', ne: 'nesw-resize', sw: 'nesw-resize', n: 'ns-resize', s: 'ns-resize', e: 'ew-resize', w: 'ew-resize' }

type Drag = { kind: 'move' | 'scale' | 'rot'; handle?: HandleId; id: string; g0: TileGeom; start: Pt; startScreen: { x: number; y: number }; moved: boolean; pointer: number; alt: boolean }

export interface TileTool {
  /** 按下时先问它：是手柄、或是选中图块的身体（且那里没有别的要素）= 它接管（返回 true），调用方不要再处理。 */
  onDown(e: PointerEvent, featureAt: (p: Pt) => boolean): boolean
  /** 单击选中用：这个位置命中的最上面一个图块编号（限知时作者隐藏的不算）。 */
  pick(p: Pt): string | null
  /** 刚拖完或刚放完那一下 click 不该再当单击。 */
  suppressed(): boolean
  destroy(): void
}

export function attachTileTool(lf: L.Map, getLayer: () => SceneTilesLayer | null): TileTool {
  const map = useMapStore()
  const tools = useMapTools()
  const tt = useTileTools()
  const app = useAppStore()
  const scope = effectScope()
  const container = lf.getContainer()
  const root = L.DomUtil.create('div', 'mn-tilehandles', container)
  root.dataset.testid = 'map-tilehandles'
  const handles = new Map<HandleId, HTMLElement>()
  for (const h of SCALE_HANDLES) {
    const el = L.DomUtil.create('i', 'mn-tilehandle', root)
    el.dataset.handle = h; el.dataset.testid = `map-tilehandle-${h}`; el.style.cursor = CURSOR[h]
    handles.set(h, el)
  }
  const rotEl = L.DomUtil.create('i', 'mn-tilehandle mn-tilehandle--rot', root)
  rotEl.dataset.handle = 'rot'; rotEl.dataset.testid = 'map-tilehandle-rot'
  const stem = L.DomUtil.create('i', 'mn-tilehandle__stem', root)
  const tag = L.DomUtil.create('span', 'mn-tilehandles__tag', root)
  const ghost = L.DomUtil.create('div', 'mn-tileghost', root)
  ghost.hidden = true
  let suppressUntil = 0
  let drag: Drag | null = null
  let live: TileGeom | null = null // 拖动中的预览外框

  const ptOf = (e: { clientX: number; clientY: number }): Pt => { const l = lf.mouseEventToLatLng(e as MouseEvent); return { x: l.lng, y: -l.lat } }
  const screen = (x: number, y: number): L.Point => lf.latLngToContainerPoint([-y, x])
  const k = (): number => 2 ** lf.getZoom()

  /** 正在显示手柄的那个图块的外框：拖动中用预览，否则用真实值。 */
  const shownGeom = (): TileGeom | null => (live ?? (tt.adjusting ? tt.selTile : null))

  const sizeText = (g: TileGeom): string => {
    const c = tt.cell
    const dim = c ? `${+(g.width / c).toFixed(2)} × ${+(g.height / c).toFixed(2)} 格` : `${Math.round(g.width)} × ${Math.round(g.height)} 像素`
    return `${dim} · ${Math.round(g.rotation * 10) / 10}°`
  }

  function refresh(): void {
    const g = shownGeom()
    const on = !!g
    root.classList.toggle('is-on', on)
    for (const el of [...handles.values(), rotEl, stem]) el.hidden = !on
    if (!g) { tag.hidden = true; return }
    const hp = handlePoints(g, ROT_OFF_PX / k())
    for (const h of SCALE_HANDLES) { const p = screen(hp.scale[h][0], hp.scale[h][1]); handles.get(h)!.style.transform = `translate(${p.x}px, ${p.y}px)` }
    const rp = screen(hp.rot[0], hp.rot[1]), tp = screen(hp.scale.n[0], hp.scale.n[1])
    rotEl.style.transform = `translate(${rp.x}px, ${rp.y}px)`
    const len = Math.hypot(rp.x - tp.x, rp.y - tp.y), ang = (Math.atan2(rp.y - tp.y, rp.x - tp.x) * 180) / Math.PI
    stem.style.width = `${len}px`; stem.style.transform = `translate(${tp.x}px, ${tp.y}px) rotate(${ang}deg)`
    tag.hidden = !(drag?.moved)
    if (drag?.moved) { tag.textContent = sizeText(g); const p = screen(g.px, g.py); tag.style.transform = `translate(${p.x + 14}px, ${p.y - 30}px)` }
    tag.dataset.testid = 'map-tilehandles-tag'
  }

  // ───────── 准备放置的预览（光标带 60% 透明预览；开着吸附时贴格） ─────────
  let ghostUrl: { src: string; url: string | null } | null = null
  let hoverAt: { c: Pt; alt: boolean } | null = null
  async function loadGhost(src: string): Promise<void> {
    if (ghostUrl?.src === src) return
    ghostUrl = { src, url: null }
    const url = await app.svc().assets.url(src).catch(() => null)
    if (ghostUrl?.src === src) { ghostUrl.url = url; drawGhost() }
  }
  /** 吸附后的落点中心：外框左上角贴格点（设计 §9.1）。 */
  function placeCenter(c: Pt, alt: boolean): Pt {
    const size = tt.penSize
    if (!size || !tools.snapOn || alt) return c
    const tl = tools.snapped({ x: c.x - size.width / 2, y: c.y - size.height / 2 }, alt)
    return { x: tl.x + size.width / 2, y: tl.y + size.height / 2 }
  }
  function drawGhost(): void {
    const size = tt.penSize
    const show = tt.placing && !!size && !!hoverAt && !drag
    ghost.hidden = !show
    if (!show || !size || !hoverAt) return
    void loadGhost(tt.pen.src)
    const c = placeCenter(hoverAt.c, hoverAt.alt), p = screen(c.x, c.y), z = k()
    ghost.style.width = `${size.width * z}px`; ghost.style.height = `${size.height * z}px`
    ghost.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%) rotate(${tt.pen.rotation}deg)`
    ghost.style.backgroundImage = ghostUrl?.url ? `url("${ghostUrl.url}")` : ''
    ghost.classList.toggle('is-blank', !ghostUrl?.url)
  }
  const onMove = (e: L.LeafletMouseEvent): void => {
    if (!tt.placing) { if (hoverAt) { hoverAt = null; drawGhost() } return }
    hoverAt = { c: { x: e.latlng.lng, y: -e.latlng.lat }, alt: (e.originalEvent as MouseEvent).altKey }
    drawGhost()
  }
  const onOut = (): void => { hoverAt = null; drawGhost() }
  const onClick = (e: L.LeafletMouseEvent): void => {
    if (!tt.placing || tools.spaceDown || map.guide?.pick || Date.now() < suppressUntil) return
    if (!tt.penReady) { return }
    const alt = (e.originalEvent as MouseEvent).altKey
    const c = placeCenter({ x: e.latlng.lng, y: -e.latlng.lat }, alt)
    suppressUntil = Date.now() + 80
    void tt.place(c, alt)
  }
  lf.on('mousemove', onMove).on('mouseout', onOut).on('click', onClick)
  const onView = (): void => { refresh(); drawGhost() }
  lf.on('move zoom viewreset zoomend resize', onView)

  // ───────── 拖动 ─────────
  const cancelKey = (e: KeyboardEvent): void => { if (e.key === 'Escape' && drag) { e.preventDefault(); e.stopImmediatePropagation(); end(false) } }
  const onBlur = (): void => { if (drag) end(false) }
  function begin(d: Drag, e: PointerEvent): void {
    drag = d
    lf.dragging.disable()
    try { container.setPointerCapture(e.pointerId) } catch { /* 触屏上拿不到捕获也能拖：窗口级事件兜底 */ }
    container.addEventListener('pointermove', onDragMove); container.addEventListener('pointerup', onDragUp); container.addEventListener('pointercancel', onDragCancel)
    window.addEventListener('keydown', cancelKey, true); window.addEventListener('blur', onBlur)
    tt.clearPlaced()
  }
  function onDragMove(e: PointerEvent): void {
    const d = drag
    if (!d || e.pointerId !== d.pointer) return
    const sx = e.clientX - d.startScreen.x, sy = e.clientY - d.startScreen.y
    if (!d.moved && Math.hypot(sx, sy) < GATE) return
    d.moved = true
    const p = ptOf(e)
    d.alt = e.altKey
    if (d.kind === 'move') {
      let dx = p.x - d.start.x, dy = p.y - d.start.y
      const s = tools.snapped({ x: d.g0.x + dx, y: d.g0.y + dy }, e.altKey)
      dx = s.x - d.g0.x; dy = s.y - d.g0.y
      live = moveGeom(d.g0, dx, dy)
    } else if (d.kind === 'scale') {
      // 锁比例是画笔里的开关；拖动中按住 Shift 临时反过来（设计 §3.3）
      live = resizeGeom(d.g0, d.handle!, [p.x, p.y], { lock: tt.pen.lock !== e.shiftKey })
    } else live = rotateGeom(d.g0, [p.x, p.y], e.shiftKey ? { step: 15 } : {})
    getLayer()?.preview(d.id, live)
    refresh()
  }
  const onDragUp = (e: PointerEvent): void => { if (drag && e.pointerId === drag.pointer) end(true) }
  const onDragCancel = (e: PointerEvent): void => { if (drag && e.pointerId === drag.pointer) end(false) }
  /** 结束一次拖动：commit = 松手；否则（Esc / 失焦 / 指针取消）回到拖之前，不写入。 */
  function end(commit: boolean): void {
    const d = drag, g = live
    drag = null; live = null
    container.removeEventListener('pointermove', onDragMove); container.removeEventListener('pointerup', onDragUp); container.removeEventListener('pointercancel', onDragCancel)
    window.removeEventListener('keydown', cancelKey, true); window.removeEventListener('blur', onBlur)
    try { if (d) container.releasePointerCapture(d.pointer) } catch { /* 已经放掉了 */ }
    lf.dragging.enable()
    if (d?.moved) suppressUntil = Date.now() + 80
    const layer = getLayer()
    if (commit && d?.moved && g) void tt.commitGeom(d.id, g).finally(() => { layer?.preview(d.id, null); refresh() }) // 写入失败 = 弹回原样，红字由 commitGeom 提示
    else { if (d) layer?.preview(d.id, null); refresh() }
  }

  function onDown(e: PointerEvent, featureAt: (p: Pt) => boolean): boolean {
    if (e.button > 0 || tools.spaceDown || drag) return false
    const t = tt.adjusting ? tt.selTile : null
    if (!t) return false
    const target = e.target as HTMLElement | null
    const h = target?.dataset?.handle as HandleId | 'rot' | undefined
    const base: Omit<Drag, 'kind'> = { id: t.id, g0: { x: t.x, y: t.y, width: t.width, height: t.height, px: t.px, py: t.py, rotation: t.rotation }, start: ptOf(e), startScreen: { x: e.clientX, y: e.clientY }, moved: false, pointer: e.pointerId, alt: e.altKey }
    if (h && root.contains(target)) {
      e.preventDefault(); e.stopPropagation()
      begin(h === 'rot' ? { ...base, kind: 'rot' } : { ...base, kind: 'scale', handle: h }, e)
      return true
    }
    const p = ptOf(e)
    if (tileContains(t, p.x, p.y) && !featureAt(p)) { // 按在已选中的图块上 = 移动（设计 §4.3）；下面压着别的要素时不抢
      e.preventDefault()
      begin({ ...base, kind: 'move' }, e)
      return true
    }
    return false
  }

  const pick = (p: Pt): string | null => {
    const limited = map.local?.sight === 'limited'
    const hit = tilesAt(map.sceneTiles, p.x, p.y, { level: map.level?._id, limited })
    return hit[0]?.id ?? null
  }

  let alphaId: string | null = null
  scope.run(() => { watchEffect(() => { // 透明度滑块拖动中：画面实时变，不写入
    const ap = tt.alphaPreview, layer = getLayer()
    if (ap) { layer?.preview(ap.id, { alpha: ap.alpha }); alphaId = ap.id } else if (alphaId) { layer?.preview(alphaId, null); alphaId = null }
  }) })
  scope.run(() => { watchEffect(() => { void [tt.adjusting, tt.selTile, tt.placing, tt.penSize, tt.pen.rotation, tt.pen.src, tools.snapOn, tools.viewTick]; refresh(); drawGhost() }) })

  return {
    onDown, pick, suppressed: () => Date.now() < suppressUntil,
    destroy: () => {
      scope.stop(); if (drag) end(false)
      lf.off('mousemove', onMove).off('mouseout', onOut).off('click', onClick).off('move zoom viewreset zoomend resize', onView)
      root.remove()
    },
  }
}
