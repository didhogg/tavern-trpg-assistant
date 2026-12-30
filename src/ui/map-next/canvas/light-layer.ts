// 光影层（单元 3C §5）：一块透明的显卡画布正片叠底盖在受光的东西上面。引擎画明暗，这里只管画布、跟镜头和释放。
//   整个文件按需加载（带着 pixi.js）。画不出来时这层是透明或全白的，画面和没有光影时一样。
import { autoDetectRenderer, Container, Graphics, Matrix, RendererType, Texture, Ticker, type Renderer, type WebGLRenderer } from 'pixi.js'
import { hasTint, toEngineScene } from '../../../core/map/scene-lighting'
import type { Sight } from '../../../core/map/vendor/atlas-lighting/app/vision/sight'
import { sameLighting, type SceneLightingFacts } from '../../../core/map/scene-view'
import { LIGHTING_QUALITY } from '../../../core/map/vendor/atlas-lighting/app/lighting/lightingQuality'
import { LightingEngine } from '../../../core/map/vendor/atlas-lighting/app/pixi/lighting/engine/LightingEngine'
import type { LightQuality } from '../local-prefs'
import { lightTint } from './light-tint'
import { domLayer, Z, type Screen, type Stage } from './stage'

export interface LightShow { facts: SceneLightingFacts; /** 限知下算好的视野；null = 全知（或大比例图不看光）。 */ sight: Sight | null; flicker: boolean; /** 底图，只拿来算反光。 */ picture: HTMLImageElement | HTMLVideoElement | null; /** 走过的记忆（限知）；null = 没有。 */ memory?: { canvas: HTMLCanvasElement; version: number } | null }
/** 只有火光在跳时多久看一次该不该画（毫秒）。火光最快每 33 毫秒跳一次。 */
const FLICKER_CHECK = 16

export interface LightLayer { show(next: LightShow): void; /** 看不见的时候停下（收起窗口、切到别的页），看得见再接着。 */ run(on: boolean): void; destroy(): void }

const ALBEDO_SIDE = 1024

/** 缩小的底图；跨网站拿不到像素的图不用（引擎按中灰算反光）。 */
function albedoOf(picture: HTMLImageElement | HTMLVideoElement | null): Texture | null {
  if (!picture) return null
  const video = picture instanceof HTMLVideoElement
  const w = video ? picture.videoWidth : picture.naturalWidth, h = video ? picture.videoHeight : picture.naturalHeight
  if (!w || !h) return null
  const k = Math.min(1, ALBEDO_SIDE / Math.max(w, h)), canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(w * k)); canvas.height = Math.max(1, Math.round(h * k))
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  try { ctx.drawImage(picture, 0, 0, canvas.width, canvas.height); ctx.getImageData(0, 0, 1, 1) } catch (e) { console.info('[trpg-assistant] 底图像素读不到，反光按中灰算', e); return null }
  return Texture.from(canvas)
}

/** 只有显卡画布建不起来时错误叫这个名字：这台设备画不出；别的失败只算这一张图的。 */
export const NO_DEVICE = 'LightDeviceError'

/** 整页只建一个显卡画布反复用：建了又拆，WebKit 回收前照样算进上限，会挤掉页面上别人的画面。引擎和贴图每次照样释放。 */
let shared: Promise<{ canvas: HTMLCanvasElement; renderer: Renderer }> | null = null
function device(): NonNullable<typeof shared> {
  return (shared ??= (async () => {
    const canvas = document.createElement('canvas')
    canvas.style.cssText = 'position:absolute;left:0;top:0'
    const renderer = await autoDetectRenderer({ preference: 'webgl', canvas, width: 1, height: 1, resolution: window.devicePixelRatio || 1, autoDensity: true, backgroundAlpha: 0 })
    if (renderer.type !== RendererType.WEBGL) { renderer.destroy(); throw new Error('没有 WebGL') } // 引擎只会用 WebGL 画
    // Pixi 建好渲染器就开一个每帧都醒的计时器，只为隔一阵清一次不用的贴图；它会带着整个酒馆页面一直刷新，关了图也不停。停掉，改由下面隔一会儿叫一次
    Ticker.system.autoStart = false; Ticker.system.stop()
    return { canvas, renderer }
  })().catch((e) => { shared = null; throw Object.assign(new Error('显卡画布建不起来', { cause: e }), { name: NO_DEVICE }) }))
}

/** wanted：等显卡画布的工夫里又不要了（换了图、关了光影）就不建，交回 null。 */
export async function lightLayer(stage: Stage, quality: LightQuality, onFail: (error: unknown) => void, wanted: () => boolean): Promise<LightLayer | null> {
  const { canvas, renderer } = (await device()) as { canvas: HTMLCanvasElement; renderer: WebGLRenderer }
  if (!wanted()) return null
  const box = document.createElement('div')
  box.className = 'mn-light'; box.dataset.testid = 'map-light'; box.dataset.quality = quality
  box.style.cssText = 'inset:0;pointer-events:none;mix-blend-mode:multiply'
  box.append(canvas)
  const engine = new LightingEngine(renderer, LIGHTING_QUALITY[quality], { paced: true })
  const housekeeping = setInterval(() => Ticker.system.update(performance.now()), 10_000)
  const world = new Container(), floor = new Graphics(), root = new Container()
  world.addChild(floor, engine.layer); root.addChild(world)
  engine.setEnabled(true)
  const tint = lightTint(renderer, engine)
  /** 颜色层：tinted = 有彩色的灯；stale = 灯图变过、还没照新的画。 */
  let tinted = false, stale = false, tintAt = 0, running = true

  /** 颜色层上次照着画的：只有灯、墙、明暗、反光变了才重画（要从显卡读一次图）；探索和视野变了不用。 */
  let tintOf: { facts: SceneLightingFacts; albedo: Texture | null; flicker: boolean } | null = null
  let shown: LightShow | null = null, albedo: Texture | null = null, pictureOf: LightShow['picture'] = null, screen: Screen | null = null
  let raf = 0, dead = false, failed = false, losses = 0
  const fail = (error: unknown): void => { if (failed || dead) return; failed = true; queueMicrotask(() => onFail(error)) }
  const render = (): void => {
    if (dead || failed || !screen || renderer.gl.isContextLost()) return
    try { renderer.render(root) } catch (e) { fail(e) }
    if (engine.failed) fail(new Error('光影引擎停了'))
  }
  const tick = (): void => {
    raf = 0
    if (dead || failed || !running || document.hidden || !screen) return
    const { k, ox, oy, w, h } = screen
    if (engine.animate(performance.now(), { minX: -ox / k, minY: -oy / k, maxX: (w - ox) / k, maxY: (h - oy) / k })) render()
    // 颜色：灯块一批批画出来时隔一会儿跟一次，画完再画最后一次；火光跳动不重画
    if (stale && (!engine.building() || performance.now() - tintAt > 300)) { stale = engine.building(); tintAt = performance.now(); tint.redraw(tinted) }
    if (engine.failed) fail(new Error('光影引擎停了'))
    else if (engine.busy()) {
      // 只剩火光在跳时隔一会儿来看一次：高刷新率的屏幕每秒 120 帧，每帧都来问会带着整页一直刷新
      if (engine.onlyFlicker() && !stale) nap = setTimeout(() => { nap = undefined; tick() }, FLICKER_CHECK)
      else raf = requestAnimationFrame(tick)
    }
  }
  let nap: ReturnType<typeof setTimeout> | undefined
  const rest = (): void => { cancelAnimationFrame(raf); raf = 0; clearTimeout(nap); nap = undefined }
  const kick = (): void => { if (!raf && !dead && !failed && running) { clearTimeout(nap); nap = undefined; raf = requestAnimationFrame(tick) } }
  let memoryOf: HTMLCanvasElement | null = null, memoryTexture: Texture | null = null, memoryVersion = -1
  /** 记忆画布当贴图交给引擎现成的探索入口。 */
  function remember(next: LightShow['memory']): void {
    if ((next?.canvas ?? null) !== memoryOf) {
      const old = memoryTexture
      memoryOf = next?.canvas ?? null; memoryTexture = memoryOf ? Texture.from({ resource: memoryOf, alphaMode: 'premultiply-alpha-on-upload' }) : null; memoryVersion = next?.version ?? -1
      engine.setExplored(memoryTexture ?? Texture.EMPTY); old?.destroy(true)
    } else if (next && next.version !== memoryVersion) { memoryVersion = next.version; memoryTexture!.source.update() }
  }
  const update = (): void => {
    if (!shown || dead || failed) return
    try {
      remember(shown.memory ?? null)
      const { notes, ...scene } = toEngineScene(shown.facts)
      if (notes.length) console.info('[trpg-assistant] 光影：', notes.join('；'))
      if (!shown.flicker) scene.lights = scene.lights.map((l) => ({ ...l, animation: 'none' as const }))
      floor.clear().rect(0, 0, scene.bounds.width, scene.bounds.height).fill(0xffffff)
      engine.setMode(shown.sight ? 'player' : 'gm')
      engine.update({ ...scene, albedo, ...(shown.sight ? { sight: shown.sight } : {}) })
      if (tintOf && tintOf.albedo === albedo && tintOf.flicker === shown.flicker && sameLighting(shown.facts, tintOf.facts)) stale ||= engine.building()
      else { tinted = hasTint(quality, scene.lights); stale = engine.building(); tintAt = performance.now(); tint.redraw(tinted) }
      tintOf = { facts: shown.facts, albedo, flicker: shown.flicker }
    } catch (e) { fail(e) }
    trim(); render(); kick()
  }
  /** 限知的黑只盖到图边：引擎会按视野范围多画一圈，画到图外面去。 */
  function trim(): void {
    if (!screen || !shown) return
    const { k, ox, oy, w, h } = screen, { width, height } = shown.facts
    box.style.clipPath = `inset(${Math.max(0, oy)}px ${Math.max(0, w - ox - width * k)}px ${Math.max(0, h - oy - height * k)}px ${Math.max(0, ox)}px)`
  }

  const layer = domLayer(box, Z.light, (s) => {
    if (dead || failed) return
    if (!screen || screen.w !== s.w || screen.h !== s.h || renderer.resolution !== (window.devicePixelRatio || 1)) renderer.resize(Math.max(1, s.w), Math.max(1, s.h), window.devicePixelRatio || 1)
    screen = s
    world.position.set(s.ox, s.oy); world.scale.set(s.k)
    engine.setView(new Matrix(1 / s.k, 0, 0, 1 / s.k, -s.ox / s.k, -s.oy / s.k), s.k)
    box.dataset.at = `${s.ox},${s.oy},${s.k}` // 走查对位置用；只在镜头变了时写
    trim(); tint.place(s); render(); kick()
  })
  stage.map.addLayer(layer)
  const tintLayer = domLayer(tint.box, Z.light, () => undefined) // 同一高度、后加：叠在明暗上面
  stage.map.addLayer(tintLayer)
  const lost = (e: Event): void => { e.preventDefault(); tint.hide(); if (++losses > 1) fail(new Error('显卡上下文反复丢失')) }
  const restored = (): void => { tintOf = null; queueMicrotask(update) }
  canvas.addEventListener('webglcontextlost', lost); canvas.addEventListener('webglcontextrestored', restored)
  document.addEventListener('visibilitychange', kick)

  return {
    show(next) {
      if (next.picture !== pictureOf) { const old = albedo; pictureOf = next.picture; albedo = albedoOf(next.picture); shown = next; update(); old?.destroy(true); return }
      shown = next; update()
    },
    run(on) {
      if (on === running) return
      running = on
      if (on) { render(); kick() } else rest()
    },
    destroy() {
      if (dead) return
      dead = true
      rest()
      clearInterval(housekeeping)
      canvas.removeEventListener('webglcontextlost', lost); canvas.removeEventListener('webglcontextrestored', restored)
      document.removeEventListener('visibilitychange', kick)
      stage.map.removeLayer(layer); box.remove(); stage.map.removeLayer(tintLayer); tint.destroy()
      engine.destroy(); root.destroy({ children: true }); albedo?.destroy(true); albedo = null; memoryTexture?.destroy(true); memoryTexture = null
      if (failed) { renderer.destroy(); shared = null } // 出过错的不再用
      else renderer.resize(1, 1) // 画面缓冲也缩掉
    },
  }
}
