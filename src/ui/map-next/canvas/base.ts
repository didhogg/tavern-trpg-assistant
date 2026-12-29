// 底图控制器（规划 §4.9）：这一层现在该画哪种底图（瓦片、视频、栅格、图片、只有数据），读出来、挂上去、定下适应窗口的范围；读不出来写明原因。
//   快切别的图时旧的晚到就丢（token）；换层只换内容，镜头不动。
import type Layer from 'ol/layer/Layer.js'
import { computed, ref, watch } from 'vue'
import { isVideoSrc, baseOf } from '../../../core/map/base'
import { tileFailureNote } from '../../../core/map/content/tile-failure'
import { pluginFlags, type LevelData, type SceneData } from '../../../core/map/data'
import { videoMimeType } from '../../../core/map/media-read'
import { readGeoref } from '../../../core/map/georef'
import { isMapSpace, OPEN_SPACE } from '../../../core/map/content/map-space'
import { rasterModeOf } from '../../../core/map/raster-style'
import { sceneRectOf, sceneTilesOf, tileCorners } from '../../../core/map/scene-frame'
import { READERS, baseKindOf } from '../../../core/map/sources/registry'
import { indexSvg, svgWithout } from '../../../core/map/svg-entities'
import { shownBackgroundOf, shownPlayerOf } from '../../../core/map/versions'
import { playerFitOf, type PlayerFit } from '../../../core/map/player-fit'
import { openVideoElement, type OpenedVideo } from '../../../core/map/video-open'
import { animateMapsOn, mapVideoMode } from '../../../core/map/video-playback'
import { useAppStore } from '../../../stores/app'
import { useMapStore } from '../../../stores/map'
import { extentOf, padExtent, type Extent } from '../vector'
import { pictureLayer } from './picture-layer'
import { Z, type Stage } from './stage'
import { boxInSpace, openLocal, openOnline, rasterTiles, tileLayers, tileSpaceOf, withBackup, type TileBase, type TileInput, type TileRow, type TileSpace } from './tile-layer'
import type { BasePart } from '../../../core/map/base-combo'
import type { TileService } from '../../../core/map/sources/builders/tiles'

/** 署名里常写着网页代码（链接、&copy;）：只留看得见的字。 */
const plainText = (html: string): string => new DOMParser().parseFromString(html, 'text/html').body.textContent?.trim() || html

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
  const shown = (): string => (player() ? shownPlayerOf(d.level()) : shownBackgroundOf(d.level())) ?? ''
  const signature = computed(() => { const r = rasterSource(); return [lid(), map.basePartsOn(sid(), lid()).map((x) => `${x.key}>${x.backupOf ?? ''}>${JSON.stringify(x.use.view?.[x.item]?.style ?? null)}`), JSON.stringify(pluginFlags(d.level()).georef ?? null), r ? rasterRef(r) : '', bases('video').map((x) => x.id), player() ? `p:${shownPlayerOf(d.level())}` : `b:${shownBackgroundOf(d.level()) ?? ''}`].join('|') })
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
    const sc = d.scene(), found = contentBox()
    // 没有底图、地图空间已经定了：看整张图，不是只看有点的那一块
    // 空白图的临时画布：整张场景，不管上面有没有东西
    const plane = !!sc.width && !!sc.height && map.blankPlane
    const c = plane || (found && sc.width && sc.height && isMapSpace(readGeoref(pluginFlags(d.level()).georef)?.source)) ? { box: { minX: 0, minY: 0, maxX: sc.width!, maxY: sc.height! }, margin: MARGIN } : found
    d.setPhase(c || baseOf(d.level()).kind === 'canvas' ? 'ready' : 'unsupported')
    if (c) { d.setHome(c.box, c.margin, keep); d.draw() }
    return !!c
  }

  // ───────── 图片 / SVG / 视频 ─────────
  function show(el: HTMLImageElement | HTMLVideoElement, w: number, h: number, keep: boolean, at?: { size: { w: number; h: number }; m: PlayerFit }): void {
    if (el instanceof HTMLImageElement) { el.classList.add('mn-basepic'); if (at) el.dataset.place = JSON.stringify(at) } // 校准时的放大镜照这张图画、照它的摆法
    layer = at ? pictureLayer(el, at.size, Z.base, at.m) : pictureLayer(el, { w, h }, Z.base)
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
  /** 左栏关掉的 SVG 地点，画面上也藏掉：在内存里的那份 SVG 上藏，原件不动。 */
  function hideSvg(src: string, img: HTMLImageElement, mine: number): void {
    if (!/\.svg(\?|#|$)/i.test(src)) return
    const first = img.src
    let text: string | null = null, url: string | null = null, last = ''
    const apply = async (hidden: readonly string[]): Promise<void> => {
      const key = [...hidden].sort().join('\n')
      if (key === last) return
      last = key
      if (hidden.length && text === null) { const b = await app.svc().assets.bytes(src); text = b ? new TextDecoder().decode(b) : '' }
      if (mine !== token || key !== last) return
      const old = url
      url = hidden.length && text ? URL.createObjectURL(new Blob([svgWithout(text, hidden)], { type: 'image/svg+xml' })) : null
      // 先解好再换：画面不闪
      const next = new Image(); next.src = url ?? first
      await next.decode().catch(() => undefined)
      if (mine === token) img.src = url ?? first
      if (old) URL.revokeObjectURL(old)
    }
    const stop = watch(() => map.svgHidden, (v) => void apply(v), { immediate: true })
    cleanups.push(stop, () => { if (url) URL.revokeObjectURL(url) })
  }
  /** 随这张图存下的作者地图数据里，玩家版对主图的平移缩放。 */
  async function playerFit(src: string, natural: { w: number; h: number }, width: number): Promise<PlayerFit | null> {
    for (const s of map.mapSources.filter((x) => /\.maps\.\d+\.json$/.test(x.entry) && x.uses.some((u) => u.scene === sid()))) {
      const file = s.files.find((f) => f.path === s.entry), bytes = file ? await app.svc().assets.bytes(file.asset) : null
      const m = bytes ? playerFitOf(JSON.parse(new TextDecoder().decode(bytes)), src, natural, width) : null
      if (m) return m
    }
    return null
  }
  async function loadImage(keep: boolean, mine: number): Promise<void> {
    begin(mine)
    const failed = (p: Phase, why: string[] = []): void => { fail(p, why); const c = contentBox(); if (c) { d.setHome(c.box, c.margin, keep); d.draw() } }
    const r = await map.levelImage(sid(), lid(), { player: player() })
    if (mine !== token) return
    let url: string | null = null
    if (r.state === 'missing') { failed('net-failed', r.reasons); return }
    if (r.state === 'asset') { const lent = app.svc().assets.borrow(r.src); cleanups.push(lent.release); url = await lent.url }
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
    // 玩家版写了平移、缩放的照着摆（原件里现读），不然铺满
    let at: { size: { w: number; h: number }; m: PlayerFit } | undefined
    if (player()) {
      await img.decode().catch(() => undefined)
      const natural = { w: img.naturalWidth, h: img.naturalHeight }, m = await playerFit(shownPlayerOf(d.level())!, natural, w)
      if (mine !== token) return
      if (m) at = { size: natural, m }
    }
    show(img, w, h, keep, at)
    if (r.state === 'asset') { void buildSvg(r.src, w, h, mine); hideSvg(r.src, img, mine) }
  }
  /** 挂在这一层的视频底图来源。 */
  const sourceVideo = (s: ReturnType<typeof bases>[number]) => async (): Promise<unknown> => {
    const file = s.files.find((f) => f.path === s.entry) ?? s.files[0]
    return file ? app.svc().assets.bytes(file.asset) : null
  }
  /** 场景自己的动态底图（level.background.src）：和图片底图同一个取法。 */
  const levelVideo = async (): Promise<unknown> => {
    const r = await map.levelImage(sid(), lid(), { player: player() })
    return r.state === 'asset' ? app.svc().assets.bytes(r.src) : r.state === 'cached' || r.state === 'fetched' ? r.blob : null
  }
  async function loadVideo(name: string, read: () => Promise<unknown>, keep: boolean, mine: number): Promise<void> {
    begin(mine)
    const bytes = await read()
    if (mine !== token) return
    if (!bytes) { fail('file-missing', [`「${name}」的原件读不到`]); return }
    let opened: OpenedVideo
    try { opened = await openVideoElement(document, bytes as BlobPart, videoMimeType(name)) } catch (e) { if (mine === token) fail('unsupported', [`这个视频这台设备播不了（${said(e)}）`]); return }
    if (mine !== token) { opened.release(); return }
    settle()
    video = opened
    opened.element.classList.add('mn-basepic') // 光影层拿它取一帧算反光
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

  // ───────── 瓦片（本地、链接、备用、叠加都在这一处决定）、GDAL 栅格 ─────────
  /** 打开以后先看整张地图（地图空间）；底图比它大的那一圈拖过去照样看得到。旧图的空间就是底图的范围，不受影响。 */
  function homeBox(space: TileSpace, bounds: readonly (readonly [number, number, number, number])[]): Extent {
    const sc = d.scene()
    if (sc.width && sc.height) return { minX: 0, minY: 0, maxX: sc.width, maxY: sc.height }
    const all = bounds.map((b) => boxInSpace(space, b))
    return { minX: Math.min(...all.map((b) => b.minX)), minY: Math.min(...all.map((b) => b.minY)), maxX: Math.max(...all.map((b) => b.maxX)), maxY: Math.max(...all.map((b) => b.maxY)) }
  }
  async function loadTiles(keep: boolean, mine: number): Promise<void> {
    begin(mine)
    const space = tileSpaceOf(pluginFlags(d.level()).georef)
    let parts = map.basePartsOn(sid(), lid())
    if (parts.some((p) => !map.sourceItems(p.source.id))) { await map.ensureSources(sid()); if (mine !== token) return; parts = map.basePartsOn(sid(), lid()) }
    const itemOf = (p: BasePart) => map.sourceItems(p.source.id)?.find((i) => i.key === p.item)
    const said1: string[] = [], opened: TileInput[] = []
    const open = async (p: BasePart): Promise<TileInput | 'vector' | null> => {
      const it = itemOf(p), service = it?.detail.service as TileService | undefined, name = it && it.name !== it.key ? it.name : p.source.name
      if (service) return openOnline(p.key, name, service, (z, x, y, signal) => map.serviceTile(p.source.id, p.item, { z, x, y }, { signal, offline: navigator.onLine === false }))
      return openLocal({ ...p.source, name }, (a) => app.svc().assets.bytes(a), app.svc().mapContent?.fileUrl('sql/sql-wasm-browser.wasm'))
    }
    const rows: TileRow[] = [], shown = parts.filter((p) => !p.backupOf), credits: string[] = []
    let vector = false
    try {
      for (const p of shown) {
        const spare = parts.find((x) => x.backupOf === p.key)
        const [a, b] = await Promise.all([open(p), spare ? open(spare) : null])
        for (const x of [a, b]) if (x && x !== 'vector') opened.push(x)
        if (mine !== token) { opened.forEach((x) => x.close?.()); return }
        if (a === 'vector') { vector = true; continue }
        const back = b && b !== 'vector' ? b : null
        if (!a) said1.push(back ? `本地底图「${p.source.name}」的原件不见了，先用链接的那份` : `底图「${p.source.name}」的原件读不到`)
        const input = a ? (back ? withBackup(a, back) : a) : back
        if (!input) continue
        const it = itemOf(p), set = p.use.view?.[p.item]?.style?.opacity, credit = (it?.detail.service as TileService | undefined)?.attribution ?? (it?.detail.attribution as string | undefined)
        if (credit) credits.push(plainText(credit))
        rows.push({ input, order: rows.length, opacity: typeof set === 'number' ? set : typeof it?.detail.opacity === 'number' ? it.detail.opacity : 1 })
      }
    } catch (e) { opened.forEach((x) => x.close?.()); throw e }
    settle()
    if (!rows.length) { fail(vector ? 'unsupported' : 'file-missing', vector ? ['这是矢量瓦片，这个版本还不画'] : said1); const c = contentBox(); if (c) { d.setHome(c.box, c.margin, keep); d.draw() } return }
    if (!space) { opened.forEach((x) => x.close?.()); fail('unsupported', ['这一层的位置设置和瓦片对不上（可能手动改过对齐），暂时不画']); return }
    // 同一份文件里写好上下次序的、有半透明的，照次序叠；几份各自独立的瓦片按「哪一级谁有真瓦片谁在上面」
    const strict = rows.some((r) => r.opacity < 1) || new Set(shown.map((p) => p.source.id)).size < shown.length
    // 链接没写自己在世界的哪一块：按整个世界开的，图可能小得看不见
    const adrift = readGeoref(pluginFlags(d.level()).georef)?.source === OPEN_SPACE
    const now = tiles = tileLayers(stage()!, space, rows, strict, adrift)
    attribution.value = [...new Set(credits)].join(' · ')
    notice.value = said1.join('；')
    // 这一层还有图片底图：垫在瓦片下面
    if (baseOf(d.level()).kind === 'image') await underlay(mine)
    if (mine !== token) return
    const box = homeBox(space, rows.map((r) => r.input.bounds)), native = now.native
    d.setPhase('ready')
    d.setHome(box, MARGIN, keep, (fit) => ({ min: Math.min(fit, native), max: Math.max(fit + 7, native + 5) })) // 上限和图片底图一样宽：挤着的点要放得开
    watchBlur(native); reportTiles(); d.refitSoon(); d.draw()
    if (!parts.some((p) => itemOf(p)?.detail.service)) return
    // 取不到时说一次是哪张底图、为什么；限流 / 断网隔 20 秒自动重取一次（缓存里有的不联网），连上网马上补齐
    const online = parts.filter((p) => itemOf(p)?.detail.service).map((p) => { const it = itemOf(p)!; return it.name !== it.key ? it.name : p.source.name }).join('、')
    let tried = Date.now(), note = ''
    const timer = setInterval(() => {
      const why = tileFailureNote(now.stats.kinds, now.stats.shown), next = why ? `「${online}」${why}` : adrift && now.stats.shown > 0 && now.stats.ink === false ? `「${online}」没写自己在哪里，现在按整个世界打开，图太小看不见；把带经纬度的地点数据导入到这张图，会自动对到那里` : ''
      if (next) { if (next !== note) notice.value = note = next } else if (note && notice.value === note) notice.value = note = '' // 重试成功了：不再挂着旧提示
      if ((now.stats.kinds.limited || now.stats.kinds.offline) && Date.now() - tried > 20_000) { tried = Date.now(); now.retry() }
    }, 1000)
    window.addEventListener('online', now.retry)
    cleanups.push(() => clearInterval(timer), () => window.removeEventListener('online', now.retry))
  }
  /** 瓦片下面垫着的图片底图；取不到就不垫，瓦片照画。 */
  async function underlay(mine: number): Promise<void> {
    const r = await map.levelImage(sid(), lid(), { player: player() }), sc = d.scene()
    if (mine !== token || !sc.width || !sc.height) return
    const lent = r.state === 'asset' ? app.svc().assets.borrow(r.src) : null
    if (lent) cleanups.push(lent.release)
    const url = lent ? await lent.url : r.state === 'cached' || r.state === 'fetched' ? (objectUrl = URL.createObjectURL(r.blob)) : null
    if (mine !== token || !url) { lent?.release(); return }
    const img = new Image(); img.alt = ''; img.draggable = false; img.src = url
    layer = pictureLayer(img, { w: sc.width, h: sc.height }, Z.base - 1)
    stage()!.map.addLayer(layer)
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
      const t = bases('tiles'), v = bases('video'), r = rasterSource(), base = baseOf(d.level())
      if (t.length) await loadTiles(keep, mine)
      else if (v.length) await loadVideo(v[0]!.name, sourceVideo(v[0]!), keep, mine)
      else if (r) await loadRaster(r, keep, mine)
      // 按实际要显示的那一份定怎么放（限知下可能换成玩家版，图和视频可以不一样）
      else if (base.kind === 'image' && isVideoSrc(shown())) await loadVideo(shown().split('/').pop()!, levelVideo, keep, mine)
      else if (base.kind === 'image') await loadImage(keep, mine)
      else applyData(keep)
    } catch (e) { if (mine === token) fail('net-failed', [said(e)]) }
  }
  function destroy(): void { token++; drop(); if (objectUrl) URL.revokeObjectURL(objectUrl) }
  return { slow, pictureOn, reasons, notice, attribution, blurHint, videoUi, videoToggle, signature, ownsExtent, applyData, load, destroy }
}
