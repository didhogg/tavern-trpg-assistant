// 限知的遮盖（6C-2 §6）：一层 Canvas2D，按同一份视野结果把看不见的地方盖黑。
//   显卡光影开着时黑是引擎画的，这层收起来；关了 ◐、烘焙图、大白天、没有 WebGL、显卡画布还没建好时靠它。只画屏幕内。
import type { View } from '../../../core/map/sight-visibility'
import { ambientAt } from '../../../core/map/vendor/atlas-lighting/app/vision/lightLevels'
import { paintLayer, Z, type Screen, type Stage } from './stage'

/** 走过的记忆：画布（白色、透明度 = 探过）和改了几版。 */
export interface Memory2D { canvas: HTMLCanvasElement; version: number }
/** memory：undefined = 还没读好（全黑）；null = 这张图没有记忆这回事。 */
export interface SightLayer {
  set(view: View | null, memory?: Memory2D | null): void
  /** 要素、绘图画在黑幕上面：没探过的地方再盖一层黑，不露整间房的轮廓。 */
  lid(view: View | null, memory?: Memory2D | null): void
  /** 全知下拿着 [迷雾] 工具：没探过的地方盖一层半透明，看得见自己在改哪里；null = 不盖。 */
  veil(bounds: { width: number; height: number } | null, memory: Memory2D | null): void
  destroy(): void
}
/** 探过但现在看不见：还露出地形的几成（和引擎画的暗度差不多）。 */
const REMEMBERED = 0.4
/** 环境光到这个数就不用灯也看得见（和 lightLevels 的默认门槛一致）。 */
const LIT = 0.25
/** 蒙版比屏幕每边多画几成。 */
const MARGIN = 0.25
type Ring = ReadonlyArray<{ x: number; y: number }>

export function sightLayer(stage: Stage): SightLayer {
  let view: View | null = null, memory: Memory2D | null | undefined = null, version = -1
  const lit = document.createElement('canvas'), seen = document.createElement('canvas')
  const size = (c: HTMLCanvasElement, w: number, h: number): CanvasRenderingContext2D => { if (c.width !== w || c.height !== h) { c.width = w; c.height = h } const g = c.getContext('2d')!; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); return g }
  /** 靠光看的那些视线占多大一块（一盏一盏裁剪很慢，照不到眼前、也照不到屏幕里的灯不用画）。 */
  let boxes: { view: View; list: Array<[number, number, number, number]> } | null = null
  function boxesOf(view: View): Array<[number, number, number, number]> {
    if (boxes?.view !== view) boxes = { view, list: view.areas.filter((a) => a.polygon && !a.dark).map((a) => { let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; for (const p of a.polygon!) { if (p.x < x0) x0 = p.x; if (p.x > x1) x1 = p.x; if (p.y < y0) y0 = p.y; if (p.y > y1) y1 = p.y } return [x0, y0, x1, y1] }) }
    return boxes.list
  }
  const near = (view: View) => (light: View['lights'][number], s: Screen): boolean => {
    const { x, y } = light.origin, r = light.dim
    if ((x + r) * s.k + s.ox < 0 || (y + r) * s.k + s.oy < 0 || (x - r) * s.k + s.ox > s.w || (y - r) * s.k + s.oy > s.h) return false
    return boxesOf(view).some(([x0, y0, x1, y1]) => x + r >= x0 && x - r <= x1 && y + r >= y0 && y - r <= y1)
  }
  /** 正看着的范围画成一张蒙版，比屏幕四周各多画一圈：拖地图时视野没变，挪着用就行，不用每帧重裁几十盏灯。露出圈外、放大缩小停下来才重画。 */
  let made: { view: View; dpr: number; s: Screen } | null = null, sharpen: ReturnType<typeof setTimeout> | undefined
  /** 蒙版对着哪一块画布（画布像素）。 */
  const spot = (s: Screen): [number, number, number, number] => [-s.ox / s.k, -s.oy / s.k, (s.w - s.ox) / s.k, (s.h - s.oy) / s.k]
  function covers(from: Screen, s: Screen, b: { width: number; height: number }): boolean {
    const [x0, y0, x1, y1] = spot(from), [a0, b0, a1, b1] = spot(s), e = 0.5 / s.k
    // 图外面反正不盖，只看图里的
    return Math.max(a0, 0) >= x0 - e && Math.max(b0, 0) >= y0 - e && Math.min(a1, b.width) <= x1 + e && Math.min(b1, b.height) <= y1 + e
  }
  /** 从黑幕里抠出正看着的。 */
  function carve(ctx: CanvasRenderingContext2D, view: View, s: Screen, dpr: number): void {
    const zoom = made ? s.k / made.s.k : 0, moving = zoom !== 1
    if (!made || made.view !== view || made.dpr !== dpr || zoom > 2 || !covers(made.s, s, view.bounds) || (moving && !stage.map.getView().getInteracting() && !stage.map.getView().getAnimating())) {
      const mx = Math.round(s.w * MARGIN), my = Math.round(s.h * MARGIN), wide: Screen = { k: s.k, ox: s.ox + mx, oy: s.oy + my, w: s.w + mx * 2, h: s.h + my * 2 }
      made = { view, dpr, s: wide }
      bake(view, wide, Math.max(1, Math.round(wide.w * dpr)), Math.max(1, Math.round(wide.h * dpr)), dpr)
    } else if (moving) { clearTimeout(sharpen); sharpen = setTimeout(() => { layer.changed(); cover.changed() }, 180) } // 停手后按新比例画清楚
    const m = made.s, r = s.k / m.k
    ctx.drawImage(seen, s.ox - m.ox * r, s.oy - m.oy * r, m.w * r, m.h * r)
  }
  function bake(view: View, s: Screen, w: number, h: number, dpr: number): void {
    const world = (g: CanvasRenderingContext2D): void => g.setTransform(dpr * s.k, 0, 0, dpr * s.k, dpr * s.ox, dpr * s.oy)
    const path = (g: CanvasRenderingContext2D, ring: Ring): void => { g.beginPath(); ring.forEach((p, i) => { if (i) g.lineTo(p.x, p.y); else g.moveTo(p.x, p.y) }); g.closePath() }
    const reaches = near(view)
    // 哪里有光：环境光，局部明暗盖在上面，再加各盏灯；黑暗术吞光
    const l = size(lit, w, h); world(l); l.fillStyle = '#000'
    const { width, height } = view.bounds
    if (view.ambient.ambient >= LIT) l.fillRect(0, 0, width, height)
    for (const zone of view.ambient.zones ?? []) {
      l.globalCompositeOperation = ambientAt(zone.polygon[0]!, view.ambient) >= LIT ? 'source-over' : 'destination-out'
      path(l, zone.polygon); l.fill()
    }
    for (const dark of [false, true]) {
      l.globalCompositeOperation = dark ? 'destination-out' : 'source-over'
      for (const light of view.lights) {
        if (!!light.darkness !== dark || !reaches(light, s)) continue
        l.save(); path(l, light.polygon); l.clip(); l.beginPath(); l.arc(light.origin.x, light.origin.y, light.dim, 0, Math.PI * 2); l.fill(); l.restore()
      }
    }
    // 看得见 = 视线里 ∧（有光 或 这种感官不靠光）
    const v = size(seen, w, h)
    for (const area of view.areas) {
      if (!area.polygon) continue
      v.save(); world(v); path(v, area.polygon); v.clip()
      if (area.dark) { v.fillStyle = '#000'; v.fill() } else { v.setTransform(1, 0, 0, 1, 0, 0); v.drawImage(lit, 0, 0) }
      v.restore()
    }
  }
  let veiled: { bounds: { width: number; height: number }; memory: Memory2D; version: number } | null = null
  function paint(ctx: CanvasRenderingContext2D, s: Screen): void {
    if (!view) {
      if (!veiled) return
      const { bounds: b, memory: m } = veiled
      ctx.fillStyle = 'rgba(0, 0, 0, .5)'; ctx.fillRect(s.ox, s.oy, b.width * s.k, b.height * s.k)
      ctx.globalCompositeOperation = 'destination-out'
      ctx.drawImage(m.canvas, s.ox, s.oy, b.width * s.k, b.height * s.k)
      return
    }
    const { width, height } = view.bounds
    // 三种样子：没探过 = 黑；探过看不见 = 只透出几成地形；正看着 = 照常。记忆没读好之前全黑，不先闪出原图
    ctx.fillStyle = '#000'
    ctx.fillRect(s.ox, s.oy, width * s.k, height * s.k)
    if (memory === undefined) return
    ctx.globalCompositeOperation = 'destination-out'
    if (memory) { ctx.globalAlpha = REMEMBERED; ctx.drawImage(memory.canvas, s.ox, s.oy, width * s.k, height * s.k); ctx.globalAlpha = 1 }
    carve(ctx, view, s, window.devicePixelRatio || 1)
  }
  const layer = paintLayer('mn-sight', Z.head + 5, paint)
  stage.map.addLayer(layer)
  let top: View | null = null, topMemory: Memory2D | null | undefined = null, topVersion = -1
  const cover = paintLayer('mn-lid', Z.features + 50, (ctx, s) => {
    if (!top) return
    const { width, height } = top.bounds
    ctx.fillStyle = '#000'; ctx.fillRect(s.ox, s.oy, width * s.k, height * s.k)
    if (topMemory === undefined) return
    ctx.globalCompositeOperation = 'destination-out'
    if (topMemory) ctx.drawImage(topMemory.canvas, s.ox, s.oy, width * s.k, height * s.k)
    carve(ctx, top, s, window.devicePixelRatio || 1)
  })
  stage.map.addLayer(cover)
  return {
    set(next, mem = null) {
      const v = mem?.version ?? -1
      if (next === view && mem?.canvas === memory?.canvas && v === version && (mem === undefined) === (memory === undefined)) return
      view = next; memory = mem; version = v; layer.changed()
    },
    lid(next, mem = null) {
      const v = mem?.version ?? -1
      if (next === top && mem?.canvas === topMemory?.canvas && v === topVersion && (mem === undefined) === (topMemory === undefined)) return
      top = next; topMemory = mem; topVersion = v; cover.changed()
    },
    veil(bounds, mem) {
      const next = bounds && mem ? { bounds, memory: mem, version: mem.version } : null
      if (next?.version === veiled?.version && next?.memory.canvas === veiled?.memory.canvas) return
      veiled = next; layer.changed()
    },
    destroy() { clearTimeout(sharpen); stage.map.removeLayer(layer); stage.map.removeLayer(cover) },
  }
}
