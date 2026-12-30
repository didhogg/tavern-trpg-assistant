// 画布舞台（P8-5-R 第 4 步，规划 §4.9）：建 OpenLayers 地图，管坐标、镜头、缩放范围和「视野变了」的通知。别的画布文件只经它碰镜头。
//   坐标：场景像素 x 向右、y 向下；OpenLayers 的 y 向上，所以内部一律 [x, -y]，换算只在这里。
//   缩放级：2 的缩放级次方 = 屏幕像素 ÷ 场景像素（镜头记录、聚合都按它）；OpenLayers 用「一个屏幕像素多少场景像素」，正好是倒数。
import { walkTarget } from '../token/keyboard-walk'
import Kinetic from 'ol/Kinetic.js'
import OlMap from 'ol/Map.js'
import Overlay from 'ol/Overlay.js'
import View from 'ol/View.js'
import { noModifierKeys } from 'ol/events/condition.js'
import { defaults, DragPan, KeyboardPan, KeyboardZoom } from 'ol/interaction.js'
import Layer from 'ol/layer/Layer.js'
import type MapBrowserEvent from 'ol/MapBrowserEvent.js'
import Projection from 'ol/proj/Projection.js'
import type { Pt } from '../../../core/map/grid'
import type { Extent } from '../vector'

export const SCENE = new Projection({ code: 'trpg-scene', units: 'pixels' })
export const toMap = (p: Pt): [number, number] => [p.x, -p.y]
export const toScene = (c: readonly number[]): Pt => ({ x: c[0]!, y: -c[1]! })
export const mapExtent = (b: Extent): [number, number, number, number] => [b.minX, -b.maxY, b.maxX, -b.minY]

/** 这一帧的屏幕换算：屏幕 = (ox + x·k, oy + y·k)。 */
export interface Screen { k: number; ox: number; oy: number; w: number; h: number }
const DUR = 250
/** 每张图第一次定镜头前的占位；真正的上下限由 setHome 给。 */
const viewOf = (o: { center?: number[]; resolution?: number; min?: number; max?: number; within?: Extent }): View => new View({
  projection: SCENE, center: o.center ?? [0, 0], resolution: o.resolution ?? 1, enableRotation: false, constrainResolution: false, smoothResolutionConstraint: false,
  minResolution: 2 ** -(o.max ?? 20), maxResolution: 2 ** -(o.min ?? -20),
  ...(o.within ? { extent: mapExtent(o.within), constrainOnlyCenter: true, smoothExtentConstraint: true } : {}),
})

export type Pointer = MapBrowserEvent<PointerEvent>
export type Stage = ReturnType<typeof createStage>

/** keysFree：键盘现在归不归画布（方向键平移、加减号缩放）；有工具时归工具（方向键微调图块）。 */
export function createStage(host: HTMLElement, keysFree: () => boolean) {
  host.tabIndex = 0
  // 键盘只听画布自己：在影子根里 OpenLayers 默认挂到整个插件的最外层，任何能打字的地方按加号、减号都会被它当成缩放拦走（稿 §9.2 第 38 条）。点过地图以后焦点在画布上，方向键平移、加减号缩放照旧
  const map = new OlMap({ target: host, keyboardEventTarget: host, controls: [], view: viewOf({}), moveTolerance: 3, interactions: defaults({ altShiftDragRotate: false, pinchRotate: false, doubleClickZoom: false, mouseWheelZoom: false, shiftDragZoom: false, dragPan: false, keyboard: false }) })
  const pan = new DragPan({ kinetic: new Kinetic(-0.005, 0.05, 100) })
  map.addInteraction(pan)
  map.addInteraction(new KeyboardPan({ condition: (e) => keysFree() && noModifierKeys(e) && !walkTarget() }))
  map.addInteraction(new KeyboardZoom({ condition: (e) => keysFree() && !(e.originalEvent as KeyboardEvent).ctrlKey && !(e.originalEvent as KeyboardEvent).metaKey }))
  const moved = new Set<() => void>(), rested = new Set<() => void>()
  let min = -20, max = 20, need = -20, bounds: Extent | null = null, ranged = { min: -20, max: 20 }
  const view = (): View => map.getView()
  const size = (): { w: number; h: number } => { const s = map.getSize(); return s ? { w: s[0]!, h: s[1]! } : { w: host.clientWidth, h: host.clientHeight } }
  const zoom = (): number => -Math.log2(view().getResolution() ?? 1)
  const center = (): Pt => toScene(view().getCenter() ?? [0, 0])
  const screen = (): Screen => { const { w, h } = size(), k = 2 ** zoom(), c = center(); return { k, ox: w / 2 - c.x * k, oy: h / 2 - c.y * k, w, h } }
  const clamp = (z: number): number => Math.min(max, Math.max(min, z))
  const toScreen = (p: Pt): Pt => { const s = screen(); return { x: s.ox + p.x * s.k, y: s.oy + p.y * s.k } }
  const fromScreen = (p: Pt): Pt => { const s = screen(); return { x: (p.x - s.ox) / s.k, y: (p.y - s.oy) / s.k } }
  /** 鼠标 / 手指事件 → 画布里的屏幕坐标。 */
  const rel = (e: { clientX: number; clientY: number }): Pt => { const r = host.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top } }

  // 不用 OpenLayers 自己的 moveend：只画了一帧就停住时它不报（切回一张图正好是这样），镜头就没人记
  let last = '', restedAt = ''
  map.on('postrender', () => {
    const c = view().getCenter(), s = map.getSize(); const key = `${c}|${view().getResolution()}|${s}`; if (key !== last) { last = key; for (const f of moved) f() }
    if (key !== restedAt && !view().getAnimating() && !view().getInteracting()) { restedAt = key; for (const f of rested) f() }
  })

  function moveTo(to: { center?: Pt; zoom?: number; anchor?: Pt }, animate = true): void {
    const v = view(), o = { ...(to.center ? { center: toMap(to.center) } : {}), ...(to.zoom !== undefined ? { resolution: 2 ** -clamp(to.zoom) } : {}), ...(to.anchor ? { anchor: toMap(to.anchor) } : {}) }
    v.cancelAnimations()
    if (animate) { v.animate({ ...o, duration: DUR }); return }
    if (o.resolution && to.anchor) v.adjustResolution(o.resolution / v.getResolution()!, toMap(to.anchor)); else if (o.resolution) v.setResolution(o.resolution)
    if (o.center) v.setCenter(o.center)
  }
  /** 这个范围刚好放进画布（四周各留 pad 屏幕像素）时的缩放级。 */
  const zoomFor = (b: Extent, pad: number): number => { const { w, h } = size(); return Math.log2(Math.min(Math.max(1, w - pad * 2) / Math.max(1e-9, b.maxX - b.minX), Math.max(1, h - pad * 2) / Math.max(1e-9, b.maxY - b.minY))) }
  const fit = (b: Extent, pad: number, animate = true): void => moveTo({ center: { x: (b.minX + b.maxX) / 2, y: (b.minY + b.maxY) / 2 }, zoom: zoomFor(b, pad) }, animate)
  /** 定下能缩放、能拖多远：拖出去最多一整张图的距离。镜头位置不变。 */
  function limit(b: Extent, range: { min: number; max: number }): void {
    bounds = b; ranged = range
    min = range.min; max = Math.max(range.max, need)
    const w = b.maxX - b.minX, h = b.maxY - b.minY
    map.setView(viewOf({ center: view().getCenter() ?? [0, 0], resolution: 2 ** -clamp(zoom()), min, max, within: { minX: b.minX - w, minY: b.minY - h, maxX: b.maxX + w, maxY: b.maxY + h } }))
  }

  /** 上限至少要到这一级（最难散开的那个数字圆散开）。 */
  function reach(z: number): void { if (z === need) return; need = z; if (bounds && max !== Math.max(ranged.max, need)) limit(bounds, ranged) }

  // 单击当场就报；450 毫秒内在同一处又点一下 = 双击（第二下照样先报单击，second = true）。鼠标、手写笔、手指同一条规则。
  const clicks = new Set<(e: Pointer, second: boolean) => boolean | void>(), doubles = new Set<(e: Pointer) => void>()
  let prev: { x: number; y: number; t: number } | null = null
  map.on('click', (e0) => {
    const e = e0 as Pointer, [x, y] = e.pixel as [number, number], t = Date.now(), near = e.originalEvent.pointerType === 'touch' ? 20 : 6
    const second = !!prev && t - prev.t < 450 && Math.hypot(prev.x - x, prev.y - y) < near
    prev = second ? null : { x, y, t }
    for (const f of clicks) if (f(e, second) === true) return
    if (second) for (const f of doubles) f(e)
  })

  // 滚轮 / 触控板缩放（照 043a10e0 旧版）：每次按 exp(−deltaY × 0.0015) 连续缩放、同一帧里的合成一次、围着指针缩、不排动画；触控板双指捏合（ctrl + 滚轮）的 deltaY 很小，放大 10 倍。
  let delta = 0, at: Pt | null = null, frame = 0, rolling: ReturnType<typeof setTimeout> | undefined
  const wheelUsed = new Set<() => void>()
  const onWheel = (e: WheelEvent): void => {
    e.preventDefault()
    for (const f of wheelUsed) f()
    delta += e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1) * (e.ctrlKey ? 10 : 1)
    at = rel(e)
    // 滚动途中算「正在操作」：要素先跟着缩放，停手 120 毫秒后再按新比例重画一遍
    if (rolling) clearTimeout(rolling); else view().beginInteraction()
    rolling = setTimeout(() => { rolling = undefined; if (view().getInteracting()) view().endInteraction(0) }, 120)
    if (!frame) frame = requestAnimationFrame(() => { frame = 0; const z = zoom() - (delta * 0.0015) / Math.LN2; delta = 0; if (at) moveTo({ zoom: z, anchor: fromScreen(at) }, false) })
  }
  host.addEventListener('wheel', onWheel, { passive: false })
  const on = <F>(set: Set<F>) => (f: F): (() => void) => { set.add(f); return () => { set.delete(f) } }

  return {
    map, host, size, zoom, center, screen, toScreen, fromScreen, rel, clamp, moveTo, fit, zoomFor, limit, reach,
    minZoom: () => min, maxZoom: () => max,
    /** 视野每变一帧叫一次 / 停下来叫一次 / 用户滚了滚轮。都交回「不听了」。 */
    onMove: on(moved), onRest: on(rested), onWheel: on(wheelUsed),
    /** 单击（先登记的先问，交回 true = 我处理了，后面的不用管）/ 双击。 */
    onClick: on(clicks), onDouble: on(doubles),
    pointOf: (e: Pointer): Pt => toScene(e.coordinate),
    panning: (yes: boolean): void => { pan.setActive(yes) },
    destroy: (): void => { cancelAnimationFrame(frame); clearTimeout(rolling); clicks.clear(); doubles.clear(); host.removeEventListener('wheel', onWheel); moved.clear(); rested.clear(); map.setTarget(undefined); map.dispose() },
  }
}

/**
 * 一层网页元素（图片、图块、工具的线和手柄）：和要素、瓦片同一帧里摆位置，不会先后错开。
 * 交出去的不能是画布本身：OpenLayers 画下一层矢量前会看上一层交回来的东西，是一块同样大小的画布就接着往上画（Layer.js useContainer），
 * 连我们留在上面的缩放一起用——两倍屏上要素就全画到两倍远的地方。所以画布一律包一层盒子。
 */
export function domLayer(content: HTMLElement, zIndex: number, place: (s: Screen) => void): Layer {
  let el = content
  if (content instanceof HTMLCanvasElement) { el = document.createElement('div'); el.className = 'mn-paint'; el.style.cssText = 'inset:0;pointer-events:none'; content.style.position = 'absolute'; el.append(content) }
  el.style.position = 'absolute'
  return new Layer({ zIndex, render: (f) => {
    const [w, h] = f!.size as [number, number], k = 1 / f!.viewState.resolution, [cx, cy] = f!.viewState.center as [number, number]
    place({ k, ox: w / 2 - cx * k, oy: h / 2 + cy * k, w, h })
    return el
  } })
}
/** 一块自己画的画布：按屏幕倍率放大只在这里做一次，画完一定还原（中途不画了就返回的也是）；paint 里只用屏幕像素。 */
export function paintLayer(className: string, zIndex: number, paint: (ctx: CanvasRenderingContext2D, s: Screen) => void): Layer {
  const cv = document.createElement('canvas'), ctx = cv.getContext('2d')!
  cv.className = className
  cv.style.cssText = 'left:0;top:0;pointer-events:none'
  return domLayer(cv, zIndex, (s) => {
    const dpr = window.devicePixelRatio || 1, cw = Math.round(s.w * dpr), ch = Math.round(s.h * dpr)
    if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch }
    cv.style.width = `${s.w}px`; cv.style.height = `${s.h}px`
    ctx.save()
    try { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, s.w, s.h); paint(ctx, s) } finally { ctx.restore() }
  })
}
/** 画布里各层的上下次序。 */
/** 下到上：底图、图块、受光物件、光（3C2）、头顶、标注、网格……光以上的不受明暗影响。 */
export const Z = { base: 0, tiles: 100, objects: 150, light: 160, head: 170, marks: 180, grid: 200, templates: 260, features: 300, ring: 400, select: 410, pulse: 420, labels: 430, tools: 440, handles: 450 } as const

/** 钉在画布上的网页元素（图钉）：at = 元素左上角离这一点的屏幕偏移。按住它不会拖动画布、也不算点了画布。 */
export function pinned(stage: Stage, el: HTMLElement, p: Pt, at: [number, number]): { move(p: Pt): void; remove(): void } {
  const o = new Overlay({ element: el, position: toMap(p), offset: at, stopEvent: true })
  stage.map.addOverlay(o)
  return { move: (q) => o.setPosition(toMap(q)), remove: () => { stage.map.removeOverlay(o) } }
}
/** 拖一个钉在画布上的元素：超过 3 像素才算拖，否则是点了一下。at = 被拖的那一点现在在哪（按住时的偏差已扣掉）。 */
export function draggable(stage: Stage, el: HTMLElement, o: { where: () => Pt; enabled: () => boolean; tap: () => void; start?: () => void; move: (at: Pt, e: PointerEvent) => void; end: (at: Pt, e: PointerEvent, cancelled: boolean) => void }): void {
  el.style.touchAction = 'none'
  el.addEventListener('pointerdown', (d) => {
    if (d.button > 0) return
    const from = stage.rel(d), grab = stage.toScreen(o.where()), can = o.enabled()
    let on = false
    const at = (e: PointerEvent): Pt => { const q = stage.rel(e); return stage.fromScreen({ x: grab.x + q.x - from.x, y: grab.y + q.y - from.y }) }
    const move = (e: PointerEvent): void => { if (e.pointerId !== d.pointerId) return; const q = stage.rel(e); if (!on) { if (!can || Math.hypot(q.x - from.x, q.y - from.y) < 3) return; on = true; o.start?.() } o.move(at(e), e) }
    const up = (e: PointerEvent): void => { if (e.pointerId !== d.pointerId) return; for (const [k, f] of [['pointermove', move], ['pointerup', up], ['pointercancel', up]] as const) window.removeEventListener(k, f); if (on) o.end(at(e), e, e.type === 'pointercancel'); else if (e.type === 'pointerup') o.tap() }
    for (const [k, f] of [['pointermove', move], ['pointerup', up], ['pointercancel', up]] as const) window.addEventListener(k, f)
  })
}
