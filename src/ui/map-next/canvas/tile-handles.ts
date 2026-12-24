// 图块的手柄（P8-5D 步骤 3，设计 §9.1 / §9.2 / §4.3）：选中图块的八个缩放手柄 + 旋转点、拖中间移动、拖动中的小标签、准备放置时的 60% 透明预览。
//   拖的过程只预览，松手才写一次（一步撤销）；Esc / 窗口失焦 / 指针取消 = 回到拖之前。几何算法在 core/map/tile-edit.ts。
import { effectScope, watchEffect } from 'vue'
import type { Pt } from '../../../core/map/grid'
import { tileContains, tilesAt } from '../../../core/map/scene-hit'
import { handlePoints, moveGeom, resizeGeom, rotateGeom, SCALE_HANDLES, type HandleId, type TileGeom } from '../../../core/map/tile-edit'
import { useAppStore } from '../../../stores/app'
import { useMapStore } from '../../../stores/map'
import { useTileTools } from '../tile-tools'
import { useMapTools } from '../tools'
import type { SceneTilesLayer } from './scene-layer'
import type { Pointer, Stage } from './stage'

/** 拖动门槛（屏幕像素）：没超过 = 单击。 */
const GATE = 4
/** 旋转点离上边的屏幕距离。 */
const ROT_OFF = 26
const CURSOR: Record<HandleId, string> = { nw: 'nwse-resize', se: 'nwse-resize', ne: 'nesw-resize', sw: 'nesw-resize', n: 'ns-resize', s: 'ns-resize', e: 'ew-resize', w: 'ew-resize' }
type Drag = { kind: 'move' | 'rot' | HandleId; id: string; g0: TileGeom; start: Pt; from: Pt; moved: boolean; pointer: number }

export interface TileHandles {
  /** 按下时先问它：手柄、或选中图块的身体（那里没压着别的要素）= 它接管，交回 true。 */
  onDown(e: PointerEvent, featureAt: (p: Pt) => boolean): boolean
  /** 这个位置最上面一个图块（限知下秘密的不算）。 */
  pick(p: Pt): string | null
  /** 刚拖完 / 刚放完，那一下单击不算。 */
  suppressed(): boolean
  destroy(): void
}

export function tileHandles(stage: Stage, layer: () => SceneTilesLayer | null): TileHandles {
  const map = useMapStore(), tools = useMapTools(), tt = useTileTools(), app = useAppStore(), scope = effectScope()
  const make = <K extends 'i' | 'span' | 'div'>(name: K, cls: string, id?: string): HTMLElementTagNameMap[K] => { const el = document.createElement(name); el.className = cls; if (id) el.dataset.testid = id; return el }
  const root = make('div', 'mn-tilehandles', 'map-tilehandles')
  const handles = new Map(SCALE_HANDLES.map((h) => { const el = make('i', 'mn-tilehandle', `map-tilehandle-${h}`); el.dataset.handle = h; el.style.cursor = CURSOR[h]; return [h, el] as const }))
  const rot = make('i', 'mn-tilehandle mn-tilehandle--rot', 'map-tilehandle-rot'), stem = make('i', 'mn-tilehandle__stem'), tag = make('span', 'mn-tilehandles__tag', 'map-tilehandles-tag'), ghost = make('div', 'mn-tileghost')
  rot.dataset.handle = 'rot'
  root.append(...handles.values(), rot, stem, tag, ghost)
  stage.host.append(root)
  let quietUntil = 0, drag: Drag | null = null, live: TileGeom | null = null
  const at = (p: readonly [number, number]): Pt => stage.toScreen({ x: p[0], y: p[1] })
  const put = (el: HTMLElement, p: Pt, more = ''): void => { el.style.transform = `translate(${p.x}px, ${p.y}px)${more}` }

  function refresh(): void {
    const g = live ?? (tt.adjusting ? tt.selTile : null)
    if (tt.live !== live) tt.live = live
    root.classList.toggle('is-on', !!g)
    for (const el of [...handles.values(), rot, stem]) el.hidden = !g
    tag.hidden = !g || !drag?.moved
    if (!g) return
    const hp = handlePoints(g, ROT_OFF / 2 ** stage.zoom()), r = at(hp.rot), top = at(hp.scale.n)
    for (const [h, el] of handles) put(el, at(hp.scale[h]))
    put(rot, r)
    stem.style.width = `${Math.hypot(r.x - top.x, r.y - top.y)}px`
    put(stem, top, ` rotate(${Math.atan2(r.y - top.y, r.x - top.x)}rad)`)
    if (tag.hidden) return
    const c = tt.cell, two = (v: number): number => +v.toFixed(2), p = at([g.px, g.py])
    tag.textContent = `${c ? `${two(g.width / c)} × ${two(g.height / c)} 格` : `${Math.round(g.width)} × ${Math.round(g.height)} 像素`} · ${Math.round(g.rotation * 10) / 10}°`
    put(tag, { x: p.x + 14, y: p.y - 30 })
  }

  // ───────── 准备放置的预览（开着吸附时外框左上角贴格点） ─────────
  let picture: { src: string; url: string | null } | null = null, hover: { c: Pt; alt: boolean } | null = null
  function centerFor(c: Pt, alt: boolean): Pt {
    const s = tt.penSize
    if (!s || !tools.snapOn || alt) return c
    const tl = tools.snapped({ x: c.x - s.width / 2, y: c.y - s.height / 2 }, alt)
    return { x: tl.x + s.width / 2, y: tl.y + s.height / 2 }
  }
  async function loadPicture(src: string): Promise<void> {
    if (picture?.src === src) return
    const mine = picture = { src, url: null as string | null }
    mine.url = await app.svc().assets.url(src).catch(() => null)
    if (picture === mine) drawGhost()
  }
  function drawGhost(): void {
    const s = tt.penSize
    ghost.hidden = !tt.placing || !s || !hover || !!drag
    if (ghost.hidden || !s || !hover) return
    void loadPicture(tt.pen.src)
    const k = 2 ** stage.zoom()
    ghost.style.width = `${s.width * k}px`; ghost.style.height = `${s.height * k}px`
    put(ghost, stage.toScreen(centerFor(hover.c, hover.alt)), ` translate(-50%, -50%) rotate(${tt.pen.rotation}deg)`)
    ghost.style.backgroundImage = picture?.url ? `url("${picture.url}")` : ''
    ghost.classList.toggle('is-blank', !picture?.url)
  }
  const onMove = (e0: unknown): void => { const e = e0 as Pointer; if (!tt.placing && !hover) return; hover = tt.placing ? { c: stage.pointOf(e), alt: e.originalEvent.altKey } : null; drawGhost() }
  const onLeave = (): void => { hover = null; drawGhost() }
  const offClick = stage.onClick((e) => {
    if (!tt.placing || tools.spaceDown || map.guide?.pick || Date.now() < quietUntil || !tt.penReady) return
    const alt = e.originalEvent.altKey
    quietUntil = Date.now() + 80
    void tt.place(centerFor(stage.pointOf(e), alt), alt)
  })
  stage.map.on('pointermove', onMove)
  stage.host.addEventListener('pointerleave', onLeave)
  const offMove = stage.onMove(() => { refresh(); drawGhost() })

  // ───────── 拖动 ─────────
  const onKey = (e: KeyboardEvent): void => { if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); end(false) } }
  const onBlur = (): void => end(false)
  const onUp = (e: PointerEvent): void => { if (e.pointerId === drag?.pointer) end(e.type === 'pointerup') }
  const listen = (yes: boolean): void => {
    const f = yes ? 'addEventListener' : 'removeEventListener'
    window[f]('pointermove', onDrag as EventListener); window[f]('pointerup', onUp as EventListener); window[f]('pointercancel', onUp as EventListener); window[f]('blur', onBlur); window[f]('keydown', onKey as EventListener, true)
  }
  function onDrag(e: PointerEvent): void {
    const d = drag, q = stage.rel(e)
    if (!d || e.pointerId !== d.pointer || (!d.moved && Math.hypot(q.x - d.from.x, q.y - d.from.y) < GATE)) return
    d.moved = true
    const p = stage.fromScreen(q)
    if (d.kind === 'move') { const s = tools.snapped({ x: d.g0.x + p.x - d.start.x, y: d.g0.y + p.y - d.start.y }, e.altKey); live = moveGeom(d.g0, s.x - d.g0.x, s.y - d.g0.y) }
    else if (d.kind === 'rot') live = rotateGeom(d.g0, [p.x, p.y], e.shiftKey ? { step: 15 } : {})
    else live = resizeGeom(d.g0, d.kind, [p.x, p.y], { lock: tt.pen.lock !== e.shiftKey }) // 锁比例是画笔里的开关；按住 Shift 临时反过来
    layer()?.preview(d.id, live)
    refresh()
  }
  function end(commit: boolean): void {
    const d = drag, g = live
    if (!d) return
    drag = null; live = null
    listen(false); stage.panning(true)
    if (d.moved) quietUntil = Date.now() + 80
    const back = (): void => { layer()?.preview(d.id, null); refresh() }
    if (commit && d.moved && g) void tt.commitGeom(d.id, g).finally(back); else back() // 写入失败 = 弹回原样，红字由 commitGeom 提示
  }
  let alphaId: string | null = null
  scope.run(() => {
    watchEffect(() => { const a = tt.alphaPreview; if (alphaId && alphaId !== a?.id) layer()?.preview(alphaId, null); alphaId = a?.id ?? null; if (a) layer()?.preview(a.id, { alpha: a.alpha }) }) // 透明度滑块拖动中：画面实时变，不写入
    watchEffect(() => { void [tt.adjusting, tt.selTile, tt.placing, tt.penSize, tt.pen.rotation, tt.pen.src, tools.snapOn]; refresh(); drawGhost() })
  })
  return {
    onDown(e, featureAt) {
      const t = tt.adjusting ? tt.selTile : null
      if (!t || e.button > 0 || tools.spaceDown || drag) return false
      const target = e.composedPath()[0] as HTMLElement, from = stage.rel(e), start = stage.fromScreen(from)
      const handle = root.contains(target) ? target.dataset.handle as HandleId | 'rot' | undefined : undefined
      if (!handle && (!tileContains(t, start.x, start.y) || featureAt(start))) return false
      e.preventDefault()
      if (handle) e.stopPropagation()
      drag = { kind: handle ?? 'move', id: t.id, g0: { x: t.x, y: t.y, width: t.width, height: t.height, px: t.px, py: t.py, rotation: t.rotation }, start, from, moved: false, pointer: e.pointerId }
      stage.panning(false); listen(true); tt.clearPlaced()
      return true
    },
    pick: (p) => tilesAt(map.sceneTiles, p.x, p.y, { level: map.level?._id, limited: map.local?.sight === 'limited' }).find((t) => !map.tilesOff || t.id === tt.selTile?.id)?.id ?? null,
    suppressed: () => Date.now() < quietUntil,
    destroy() { scope.stop(); end(false); offClick(); offMove(); stage.map.un('pointermove', onMove); stage.host.removeEventListener('pointerleave', onLeave); root.remove() },
  }
}
