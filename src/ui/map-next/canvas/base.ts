// 底图控制器（规划 §4.9）：这一层现在该画哪种底图（瓦片、视频、栅格、图片、只有数据），读出来、挂上去、定下适应窗口的范围；读不出来写明原因。
//   快切别的图时旧的晚到就丢（token）；换层只换内容，镜头不动。
import type Layer from 'ol/layer/Layer.js'
import { computed, ref } from 'vue'
import { baseOf } from '../../../core/map/base'
import { tileFailureNote } from '../../../core/map/content/tile-failure'
import { pluginFlags, type LevelData, type SceneData } from '../../../core/map/data'
import { videoMimeType } from '../../../core/map/media-read'
import { rasterModeOf } from '../../../core/map/raster-style'
import { sceneRectOf, sceneTilesOf, tileCorners } from '../../../core/map/scene-frame'
import { READERS, baseKindOf } from '../../../core/map/sources/registry'
import { indexSvg } from '../../../core/map/svg-entities'
import { frameFromGeoref, lngLatToPixel, type TileFrame } from '../../../core/map/tile-frame'
import { shownBackgroundOf, shownPlayerOf } from '../../../core/map/versions'
import { openVideoElement, type OpenedVideo } from '../../../core/map/video-open'
import { animateMapsOn, mapVideoMode } from '../../../core/map/video-playback'
import { useAppStore } from '../../../stores/app'
import { useMapStore } from '../../../stores/map'
import { extentOf, padExtent, type Extent } from '../vector'
import { pictureLayer } from './picture-layer'
import { Z, type Stage } from './stage'
import { localTiles, onlineTiles, rasterTiles, readTiles, type TileBase } from './tile-layer'

export type Phase = 'loading' | 'ready' | 'file-missing' | 'net-failed' | 'unsupported'
export interface BaseDeps {
  scene: () => SceneData
  level: () => LevelData
  root: () => HTMLElement | null
  setPhase: (p: Phase) => void
  /** 定下适应窗口的范围和缩放上下限；keep = 换层，镜头不动。 */
  setHome: (box: Extent, margin: number, keep: boolean, range?: (fit: number) => { min: number; max: number }) => void
  /** 底图范围定了：把要素、图块、图钉画上去。 */
  draw: () => void
  refitSoon: () => void
}
const MARGIN = 24
const said = (e: unknown): string => (e instanceof Error ? e.message : String(e))
type Service = { minzoom: number; maxzoom: number; bounds: [number, number, number, number]; attribution: string | null }

export function useBase(stage: () => Stage | null, d: BaseDeps) {
  const map = useMapStore(), app = useAppStore()
  const slow = ref(false), pictureOn = ref(false), reasons = ref<string[]>([]), notice = ref(''), attribution = ref(''), blurHint = ref('')
  const videoUi = ref<{ playing: boolean; blocked: boolean; loop: boolean; mute: boolean; expanded: boolean } | null>(null)
  let token = 0, layer: Layer | null = null, tiles: TileBase | null = null, video: OpenedVideo | null = null, objectUrl: string | null = null
  let slowTimer: ReturnType<typeof setTimeout> | undefined
  const cleanups: Array<() => void> = []

  const sid = (): string => d.scene()._id
  const lid = (): string => d.level()._id
  const bases = (kind: 'tiles' | 'video') => map.basesOn(sid(), lid()).filter((s) => READERS.find((r) => r.id === s.reader)?.baseAs === kind)
  const rasterSource = () => map.basesOn(sid(), lid()).find((s) => baseKindOf(s.reader) === 'raster')
  const rasterRef = (s: NonNullable<ReturnType<typeof rasterSource>>): string => map.rasterRefOf(s.id, s.uses.find((u) => u.as === 'base' && u.scene === sid() && u.level === lid())?.part)
  /** 限知、而且这一层（当前版本）设了玩家底图 = 画玩家底图。 */
  const player = (): boolean => map.local?.sight === 'limited' && !!shownPlayerOf(d.level())
  /** 现在该画的底图是哪一份：变了才重新读。 */
  const signature = computed(() => { const r = rasterSource(); return [lid(), bases('tiles').map((x) => x.id), r ? rasterRef(r) : '', bases('video').map((x) => x.id), player() ? `p:${shownPlayerOf(d.level())}` : `b:${shownBackgroundOf(d.level()) ?? ''}`].join('|') })
  /** 底图自己定范围的（瓦片、视频、栅格）：数据变了只重画，不动范围。 */
  const ownsExtent = (): boolean => !!(bases('tiles').length || bases('video').length || rasterSource())

  const settle = (): void => { clearTimeout(slowTimer); slow.value = false }
  const begin = (mine: number): void => { d.setPhase('loading'); slowTimer = setTimeout(() => { if (mine === token) slow.value = true }, 300) }
  const fail = (p: Phase, why: string[]): void => { settle(); reasons.value = why; d.setPhase(p) }
  function drop(): void {
    const s = stage()
    settle()
    for (const f of cleanups.splice(0)) f()
    if (layer) s?.map.removeLayer(layer)
    tiles?.destroy(); video?.release()
    layer = null; tiles = null; video = null
    videoUi.value = null; pictureOn.value = false; notice.value = ''; attribution.value = ''; blurHint.value = ''
    map.svgIndex?.dispose(); map.svgIndex = null
    app.svc().assets.releaseBytes()
  }
  /** 第一次放大超过最清晰一级：轻提示 3 秒，这张底图只提示一次。 */
  function watchBlur(native: number): void {
    let shown = false, timer: ReturnType<typeof setTimeout> | undefined
    const off = stage()!.onRest(() => { if (shown || stage()!.zoom() <= native + 0.05) return; shown = true; blurHint.value = '已超过原图最清晰的一级，再放大会变模糊'; timer = setTimeout(() => { blurHint.value = '' }, 3000) })
    cleanups.push(off, () => clearTimeout(timer))
  }
  /** 取块的情况写在画布元素上（排查和测试用）。 */
  function reportTiles(): void {
    const write = (): void => { const el = d.root(); if (tiles && el) { el.dataset.tilesShown = String(tiles.stats.shown); el.dataset.tilesFailed = String(tiles.stats.failed); el.dataset.tilesError = tiles.stats.lastError } }
    const t = setTimeout(write, 1500)
    cleanups.push(stage()!.onRest(write), () => clearTimeout(t))
  }

  // ───────── 只有数据 / 只有图块：按内容定范围 ─────────
  function contentBox(): { box: Extent; margin: number } | null {
    const e = extentOf(map.featureItems)
    if (e) return { box: padExtent(e), margin: 0 }
    const st = sceneTilesOf(d.scene() as never)
    if (!st.length) return null
    const r = sceneRectOf(d.scene() as never), box: Extent = { minX: 0, minY: 0, maxX: Math.max(0, r.width), maxY: Math.max(0, r.height) }
    for (const t of st) for (const [x, y] of tileCorners(t)) { box.minX = Math.min(box.minX, x); box.maxX = Math.max(box.maxX, x); box.minY = Math.min(box.minY, y); box.maxY = Math.max(box.maxY, y) }
    return { box, margin: MARGIN }
  }
  /** keep = 换层，镜头不动。交回画了没有。 */
  function applyData(keep: boolean): boolean {
    const c = contentBox()
    d.setPhase(c || baseOf(d.level()).kind === 'canvas' ? 'ready' : 'unsupported')
    if (c) { d.setHome(c.box, c.margin, keep); d.draw() }
    return !!c
  }

  // ───────── 图片 / SVG / 视频 ─────────
  function show(el: HTMLImageElement | HTMLVideoElement, w: number, h: number, keep: boolean): void {
    layer = pictureLayer(el, { w, h }, Z.base)
    stage()!.map.addLayer(layer)
    pictureOn.value = true
    d.setPhase('ready')
    d.setHome({ minX: 0, minY: 0, maxX: w, maxY: h }, MARGIN, keep)
    d.draw()
  }
  /** SVG 里的实体索引（只用来点选和量外框，画面还是那张图）。 */
  async function buildSvg(src: string, w: number, h: number, mine: number): Promise<void> {
    const root = d.root()
    if (!root || !/\.svg(\?|#|$)/i.test(src)) return // 普通图片不为判断是不是 SVG 去读整份原件
    try {
      const bytes = await app.svc().assets.bytes(src)
      if (!bytes || mine !== token) return
      const text = new TextDecoder().decode(bytes)
      if (!/<svg[\s>]/i.test(text.slice(0, 4096))) return
      const idx = indexSvg(text, { width: w, height: h }, root)
      if (mine !== token || !idx?.entities.length) idx?.dispose(); else map.svgIndex = idx
      root.dataset.svgEntities = String(idx?.entities.length ?? 0)
    } catch (e) { console.warn('[trpg-assistant] 量不出这张 SVG 里的图形，只当底图显示', e) }
  }
  async function loadImage(keep: boolean, mine: number): Promise<void> {
    begin(mine)
    const failed = (p: Phase, why: string[] = []): void => { fail(p, why); const c = contentBox(); if (c) { d.setHome(c.box, c.margin, keep); d.draw() } }
    const r = await map.levelImage(sid(), lid(), { player: player() })
    if (mine !== token) return
    let url: string | null = null
    if (r.state === 'missing') { failed('net-failed', r.reasons); return }
    if (r.state === 'asset') url = await app.svc().assets.url(r.src)
    else if (r.state === 'cached' || r.state === 'fetched') { if (objectUrl) URL.revokeObjectURL(objectUrl); url = objectUrl = URL.createObjectURL(r.blob) }
    if (mine !== token) return
    if (!url) { failed('file-missing'); return }
    const img = new Image()
    img.alt = ''; img.draggable = false; img.src = url
    let w = d.scene().width ?? 0, h = d.scene().height ?? 0
    if (!w || !h) { await img.decode().catch(() => undefined); w = img.naturalWidth; h = img.naturalHeight }
    if (mine !== token) return
    if (!w || !h) { failed('file-missing'); return }
    settle()
    // 图还在解码时先摆上；最后打不开（文件不在、坏了）就撤掉并说明，不留一个破图标
    img.onerror = () => { if (mine !== token || !layer) return; stage()?.map.removeLayer(layer); layer = null; pictureOn.value = false; failed('file-missing') }
    show(img, w, h, keep)
    if (r.state === 'asset') void buildSvg(r.src, w, h, mine)
  }
  async function loadVideo(s: ReturnType<typeof bases>[number], keep: boolean, mine: number): Promise<void> {
    begin(mine)
    const file = s.files.find((f) => f.path === s.entry) ?? s.files[0]
    const bytes = file ? await app.svc().assets.bytes(file.asset) : null
    if (mine !== token) return
    if (!bytes) { fail('file-missing', [`「${s.name}」的原件读不到`]); return }
    let opened: OpenedVideo
    try { opened = await openVideoElement(document, bytes as BlobPart, videoMimeType(s.name)) } catch (e) { if (mine === token) fail('unsupported', [`这个视频这台设备播不了（${said(e)}）`]); return }
    if (mine !== token) { opened.release(); return }
    settle()
    video = opened
    const pref = map.local?.video[sid()] ?? { loop: true, mute: true }, v = opened.element
    v.loop = pref.loop; v.muted = pref.mute; v.autoplay = false
    videoUi.value = { playing: false, blocked: false, loop: pref.loop, mute: pref.mute, expanded: false }
    show(v, v.videoWidth, v.videoHeight, keep)
    d.refitSoon()
    document.addEventListener('visibilitychange', playIfSeen)
    cleanups.push(() => document.removeEventListener('visibilitychange', playIfSeen))
    playIfSeen()
  }
  /** 谁看得见才播：窗口不可见、系统设了减弱动效时停在当前帧；系统不许自动播放就等用户点。 */
  function playIfSeen(): void {
    const v = video?.element
    if (!v || !videoUi.value) return
    const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
    const mode = mapVideoMode({ animate: animateMapsOn(null, reduced), loading: false, contextLost: false, viewShown: document.visibilityState === 'visible' && !!stage()?.host.isConnected, shownToPlayers: false })
    if (mode === 'play') play(v); else { v.pause(); videoUi.value.playing = false }
  }
  const play = (v: HTMLVideoElement): void => { void v.play().then(() => true, () => false).then((ok) => { const u = videoUi.value; if (u && video?.element === v) { u.playing = ok; u.blocked = !ok } }) }
  function videoToggle(what: 'play' | 'loop' | 'mute' | 'open'): void {
    const v = video?.element, u = videoUi.value
    if (!v || !u) return
    if (what === 'open') { u.expanded = !u.expanded; return }
    if (what === 'play') { if (v.paused) play(v); else { v.pause(); u.playing = false } return }
    if (what === 'loop') { u.loop = !u.loop; v.loop = u.loop } else { u.mute = !u.mute; v.muted = u.mute }
    if (map.local) map.local.video[sid()] = { loop: u.loop, mute: u.mute }
  }

  // ───────── 瓦片、在线瓦片、GDAL 栅格 ─────────
  const boxOf = (f: TileFrame, west: number, south: number, east: number, north: number): Extent => { const a = lngLatToPixel(f, west, north), b = lngLatToPixel(f, east, south); return { minX: a[0], minY: a[1], maxX: b[0], maxY: b[1] } }
  /** 瓦片底图：缩小最多到整张图放进画布，放大最多比最清晰的一级再大 2 级。 */
  function showTiles(box: Extent, keep: boolean): void {
    const native = tiles!.native
    d.setPhase('ready')
    d.setHome(box, MARGIN, keep, (fit) => ({ min: fit, max: Math.max(fit, native + 2) }))
    watchBlur(native); reportTiles(); d.refitSoon(); d.draw()
  }
  async function loadTiles(list: ReturnType<typeof bases>, keep: boolean, mine: number): Promise<void> {
    begin(mine)
    const frame = frameFromGeoref(pluginFlags(d.level()).georef), online = list.find((s) => s.reader === 'tiles')
    if (online) { await loadOnline(online, frame, keep, mine); return }
    const got = await Promise.all(list.map((s, order) => readTiles(s, order, (a) => app.svc().assets.bytes(a))))
    if (mine !== token) return
    settle()
    const gone = list.filter((_, i) => !got[i])
    if (gone.length) { fail('file-missing', gone.map((s) => `「${s.name}」的原件读不到`)); return }
    const infos = got.map((x) => x!), raster = infos.filter((i) => i.raster)
    if (!raster.length) { fail('unsupported', ['这是矢量瓦片，这个版本还不画']); return }
    if (!frame) { fail('unsupported', ['这一层的位置设置和瓦片对不上（可能手动改过对齐），暂时不画']); return }
    const box = raster.map(({ header: h }) => boxOf(frame, h.minLon, h.minLat, h.maxLon, h.maxLat)).reduce((a, b) => ({ minX: Math.min(a.minX, b.minX), minY: Math.min(a.minY, b.minY), maxX: Math.max(a.maxX, b.maxX), maxY: Math.max(a.maxY, b.maxY) }))
    tiles = localTiles(stage()!, frame, raster, box)
    showTiles(box, keep)
  }
  async function loadOnline(s: ReturnType<typeof bases>[number], frame: TileFrame | null, keep: boolean, mine: number): Promise<void> {
    const find = (): Service | undefined => (map.sourceItems(s.id)?.[0]?.detail as { service?: Service } | undefined)?.service
    if (!find()) await map.ensureSources(sid())
    if (mine !== token) return
    settle()
    const service = find()
    if (!service) { fail('net-failed', [`「${s.name}」的服务描述读不出来`]); return }
    if (!frame) { fail('unsupported', ['这一层的位置设置和瓦片对不上，暂时不画']); return }
    const box = boxOf(frame, ...service.bounds)
    const now = tiles = onlineTiles(stage()!, frame, { minzoom: service.minzoom, maxzoom: service.maxzoom, box, fetchTile: (b, z, signal) => map.serviceTiles(s.id, b, z, { signal }).then((r) => r.tiles.map((t) => ({ state: t.state, ...('bytes' in t && t.bytes ? { bytes: t.bytes } : {}), ...('reason' in t && t.reason ? { reason: t.reason } : {}) }))) })
    attribution.value = service.attribution ?? ''
    showTiles(box, keep)
    let tried = Date.now(), note = ''
    const timer = setInterval(() => {
      const next = tileFailureNote(now.stats.kinds, now.stats.shown)
      if (next) notice.value = note = next; else if (note && notice.value === note) notice.value = note = '' // 重试成功了：不再挂着旧提示
      // 限流 / 断网：隔 20 秒自动重取一次读不到的块（缓存里有的不联网）
      if ((now.stats.kinds.limited || now.stats.kinds.offline) && Date.now() - tried > 20_000) { tried = Date.now(); now.retry() }
    }, 3000)
    window.addEventListener('online', now.retry)
    cleanups.push(() => clearInterval(timer), () => window.removeEventListener('online', now.retry))
  }
  async function loadRaster(s: NonNullable<ReturnType<typeof rasterSource>>, keep: boolean, mine: number): Promise<void> {
    begin(mine)
    const at = rasterRef(s), info = await map.rasterBandInfo(at)
    if (mine !== token) return
    const mode = rasterModeOf(info.bands), [w, h] = info.size
    if (!mode || !w || !h) { fail('unsupported', ['这张影像的波段读不出来']); return }
    const got = await rasterTiles(stage()!, { width: w, height: h, mode, render: (win, out, bands, nearest) => map.rasterRenderTile(at, win, out, bands, nearest) }, () => mine === token)
    if (!got) return
    settle()
    tiles = got; pictureOn.value = true
    notice.value = mode.kind === 'gray' && mode.note ? mode.note : ''
    d.setPhase('ready')
    d.setHome({ minX: 0, minY: 0, maxX: w, maxY: h }, MARGIN, keep)
    reportTiles(); d.refitSoon(); d.draw()
  }

  async function load(keep = false): Promise<void> {
    const mine = ++token
    drop()
    try {
      const t = bases('tiles'), v = bases('video'), r = rasterSource()
      if (t.length) await loadTiles(t, keep, mine)
      else if (v.length) await loadVideo(v[0]!, keep, mine)
      else if (r) await loadRaster(r, keep, mine)
      else if (baseOf(d.level()).kind === 'image') await loadImage(keep, mine)
      else applyData(keep)
    } catch (e) { if (mine === token) fail('net-failed', [said(e)]) }
  }
  function destroy(): void { token++; drop(); if (objectUrl) URL.revokeObjectURL(objectUrl) }
  return { slow, pictureOn, reasons, notice, attribution, blurHint, videoUi, videoToggle, signature, ownsExtent, applyData, load, destroy }
}
