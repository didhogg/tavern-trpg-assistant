// 瓦片底图（规划 §3「地图空间」「底图来源」）：本机瓦片（PMTiles、MBTiles、瓦片目录）、链接瓦片（XYZ / TMS、TileJSON、WMTS、uMap 里写的）、GDAL 才能读的栅格。
//   取块、取消、缓存、缺块先用粗一级放大顶着，都归 OpenLayers。地图空间是定死的（EPSG:3857 的任意一块、任意比例）：这里只替每一级瓦片算好
//   「在这张图里一个瓦片像素多大、左上角在哪」交给 TileGrid，不自己画瓦片；底图有几级、多大只影响清不清楚，不影响位置。
//   一张底图一个图层。本地的有链接备用时合成一个图层：每一块先用本地的，本地没有这一块、或放大超过本地的级别，再用链接的（先看取过存下来的）。
import { plainImage } from '../../../core/map/plain-image'
import { tileUrl } from '../../../core/map/content/tiles'
import TileLayer from 'ol/layer/Tile.js'
import ImageTileSource from 'ol/source/ImageTile.js'
import TileGrid from 'ol/tilegrid/TileGrid.js'
import { PMTiles } from 'pmtiles'
import { classifyTileFailure, type FailureCounts } from '../../../core/map/content/tile-failure'
import { readGeoref } from '../../../core/map/georef'
import { bandsFor, paint, stretchOf, type RasterMode } from '../../../core/map/raster-style'
import type { TileService } from '../../../core/map/sources/builders/tiles'
import { openMbtiles, type TileHeader } from '../../../core/map/sources/mbtiles-read'
import { BytesSource } from '../../../core/map/sources/pmtiles-read'
import type { WindowData } from '../../../core/map/sources/readers/gdal'
import { TileDirSource, describeDir, dirHeader, tileGroups } from '../../../core/map/sources/readers/tile-dir'
import { isWebMercatorCrs, layerStatesAt, lngLatToMeters, MERC_C } from '../../../core/map/tile-frame'
import type { Extent } from '../vector'
import { mapExtent, SCENE, Z, type Stage } from './stage'

export interface TileStats { failed: number; shown: number; lastError: string; /** 读不到的块按原因分类（链接瓦片用）。 */ kinds: FailureCounts; /** 有没有哪一块真的画着东西（全透明的不算）；null = 没让查。 */ ink: boolean | null }
export interface TileBase { stats: TileStats; /** 最清晰的一级对应的缩放级；再放大就会模糊。 */ native: number; /** 重取读不到的块。 */ retry(): void; destroy(): void }

const TILE = 256
const imageOf = async (b: Blob): Promise<HTMLImageElement> => {
  const url = URL.createObjectURL(b), img = new Image()
  try { return await new Promise((ok, no) => { img.onload = () => ok(img); img.onerror = () => no(new Error('这一块的图片打不开')); img.src = url }) } finally { URL.revokeObjectURL(url) }
}
/** 缩成 32×32 看有没有不透明的点。 */
function hasInk(img: HTMLImageElement): boolean {
  const c = document.createElement('canvas'); c.width = c.height = 32
  const g = c.getContext('2d', { willReadFrequently: true })!; g.drawImage(img, 0, 0, 32, 32)
  let d: Uint8ClampedArray
  try { d = g.getImageData(0, 0, 32, 32).data } catch { return true } // 当普通图片显示的在线底图读不了像素：按有图算
  for (let i = 3; i < d.length; i += 4) if (d[i]! > 8) return true
  return false
}
const newStats = (): TileStats => ({ failed: 0, shown: 0, lastError: '', kinds: {}, ink: null })
const aborted = (e: unknown): boolean => (e as { name?: string } | null)?.name === 'AbortError'

// ───────── 地图空间里的瓦片格 ─────────
/** 地图空间：场景像素 (px, py) = 网墨卡托的 (c + a·px, f − a·py) 米。 */
export interface TileSpace { a: number; c: number; f: number }
/** 这一层的配准是不是能摆瓦片的（网墨卡托、不旋转、横竖一样大）；不是 = null，不硬画。 */
export function tileSpaceOf(raw: unknown): TileSpace | null {
  const g = readGeoref(raw)
  if (!g || !isWebMercatorCrs(g.crs) || !(g.a > 0) || !(g.e < 0)) return null
  const eps = g.a * 1e-6
  return Math.abs(g.b) > eps || Math.abs(g.d) > eps || Math.abs(g.a + g.e) > eps ? null : { a: g.a, c: g.c, f: g.f }
}
export const toSpace = (s: TileSpace, lng: number, lat: number): [number, number] => { const [x, y] = lngLatToMeters(lng, Math.max(-85.0511287798066, Math.min(85.0511287798066, lat))); return [(x - s.c) / s.a, (s.f - y) / s.a] }
export const boxInSpace = (s: TileSpace, b: readonly [number, number, number, number]): Extent => { const [x0, y0] = toSpace(s, b[0], b[3]), [x1, y1] = toSpace(s, b[2], b[1]); return { minX: x0, minY: y0, maxX: x1, maxY: y1 } }
/** 一级瓦片：每像素多少米、左上角在哪（米）、一块多少像素。 */
export interface GridLevel { res: number; x: number; y: number; tw: number; th: number }
/** 通用切法（z 级把世界切成 2^z 格）的第 0 级到 max 级；size = 一块瓦片的真实像素。 */
export const webGrid = (max: number, size = TILE): GridLevel[] => Array.from({ length: max + 1 }, (_, z) => ({ res: MERC_C / (size * 2 ** z), x: -MERC_C / 2, y: MERC_C / 2, tw: size, th: size }))
export const gridOfService = (v: TileService): GridLevel[] => (v.matrix ? v.matrix.map((m) => ({ res: m.res, x: m.x, y: m.y, tw: m.tw, th: m.th })) : webGrid(v.maxzoom, v.tileSize))
const tileGridOf = (s: TileSpace, levels: readonly GridLevel[], min: number, box: Extent): TileGrid => new TileGrid({
  extent: mapExtent(box), minZoom: min, resolutions: levels.map((l) => l.res / s.a), origins: levels.map((l) => [(l.x - s.c) / s.a, (l.y - s.f) / s.a]), tileSizes: levels.map((l) => [l.tw, l.th]),
})

/** 一份能取块的瓦片。get 交回 null = 没有这一块（用粗一级的顶着，不算出错）；抛错 = 取不到。 */
export interface TileInput { id: string; name: string; min: number; max: number; bounds: readonly [number, number, number, number]; levels: GridLevel[]; get(z: number, x: number, y: number, signal: AbortSignal): Promise<Blob | HTMLImageElement | null>; close?(): void }
type SourceFile = { path: string; asset: string }
type ReadBytes = (asset: string) => Promise<Uint8Array | null>
const blobOf = (b: ArrayBuffer | Uint8Array | null | undefined): Blob | null => (b ? new Blob([b as BlobPart]) : null)
const edges = (h: TileHeader): [number, number, number, number] => [h.minLon, h.minLat, h.maxLon, h.maxLat]
const isPicture = (type: number): boolean => type >= 2 && type <= 5

/** 看一块真的瓦片有多少像素（有的是 512）：从最低一级、范围中间开始找；找不到按 256。 */
async function pixelsOf(h: TileHeader, get: (z: number, x: number, y: number) => Promise<Blob | null>): Promise<number> {
  const at = (lng: number, lat: number, z: number): [number, number] => { const [x, y] = lngLatToMeters(lng, lat), n = 2 ** z; return [Math.min(n - 1, Math.max(0, Math.floor((x / MERC_C + 0.5) * n))), Math.min(n - 1, Math.max(0, Math.floor((0.5 - y / MERC_C) * n)))] }
  for (let z = h.minZoom; z <= Math.min(h.maxZoom, h.minZoom + 6); z++) {
    const [x, y] = at((h.minLon + h.maxLon) / 2, (h.minLat + h.maxLat) / 2, z), b = await get(z, x, y)
    if (!b) continue
    try { const m = await createImageBitmap(b), w = m.width; m.close(); return w || TILE } catch { return TILE } // 解不开的一块：大小按通用的算
  }
  return TILE
}
/** 打开一份本机瓦片。原件读不到 = null；里面是矢量瓦片 = 'vector'。 */
export async function openLocal(s: { id: string; name: string; reader: string; entry: string; files: readonly SourceFile[] }, bytes: ReadBytes, wasm: URL | undefined): Promise<TileInput | 'vector' | null> {
  const file = s.files.find((f) => f.path === s.entry) ?? (s.reader === 'tiledir' ? undefined : s.files[0])
  const head = file ? await bytes(file.asset) : null
  if (!head) return null
  const done = async (h: TileHeader, get: (z: number, x: number, y: number, signal?: AbortSignal) => Promise<Blob | null>, close?: () => void): Promise<TileInput | 'vector'> => {
    if (!isPicture(h.tileType)) { close?.(); return 'vector' }
    return { id: s.id, name: s.name, min: h.minZoom, max: h.maxZoom, bounds: edges(h), levels: webGrid(h.maxZoom, await pixelsOf(h, get)), get, ...(close ? { close } : {}) }
  }
  if (s.reader === 'mbtiles') { const m = await openMbtiles(head, wasm); return done(m.header, async (z, x, y) => blobOf(m.get(z, x, y)), () => m.close()) }
  if (s.reader !== 'tiledir') { const pm = new PMTiles(new BytesSource(head, s.id)); return done(await pm.getHeader() as unknown as TileHeader, async (z, x, y, signal) => blobOf((await pm.getZxy(z, x, y, signal))?.data)) }
  const text = new TextDecoder().decode(head)
  let json: unknown
  try { json = JSON.parse(text) } catch { json = undefined }
  const d = describeDir(s.entry, text, json), root = s.entry.split('/').slice(0, -1).join('/')
  const g = tileGroups(s.files.map((f) => f.path)).find((x) => x.root === root)
  if (!d || 'problem' in d || !g) return null
  const asset = new Map(s.files.map((f) => [f.path, f.asset]))
  const src = new TileDirSource(g.tiles, d.ok.scheme, async (path) => { const a = asset.get(path); return a ? bytes(a) : null })
  return done({ ...(dirHeader(g.tiles, d.ok.scheme) as unknown as TileHeader), tileType: 2 }, async (z, x, y) => blobOf((await src.getZxy(z, x, y) as { data: Uint8Array } | undefined)?.data))
}
export interface OnlineTile { state: 'cached' | 'fetched' | 'missing'; bytes?: Blob; reason?: string }
/** 一张链接底图：取块走插件自己的读取缓存（断网时取过的照画）。 */
export const openOnline = (id: string, name: string, v: TileService, fetchTile: (z: number, x: number, y: number, signal: AbortSignal) => Promise<OnlineTile>): TileInput => {
  /** 这张底图的网站不许跨站读取：以后直接当普通图片显示。 */
  let plain = false
  return {
    id, name, min: v.minzoom, max: v.maxzoom, bounds: v.bounds, levels: gridOfService(v),
    async get(z, x, y, signal) {
      const m = v.matrix?.[z], n = 2 ** z
      if (m ? x < 0 || y < 0 || x >= m.cols || y >= m.rows : x < 0 || y < 0 || x >= n || y >= n) return null
      const direct = (): Promise<HTMLImageElement> => plainImage(tileUrl(v, { z, x, y }), signal)
      if (plain) return direct()
      const r = await fetchTile(z, x, y, signal)
      if (r.bytes && r.state !== 'missing') return r.bytes
      // 读不到字节（多半是网站不让跨站读，也可能是这一块没有）：当普通图片试一次，打得开就说明是前一种
      if (navigator.onLine !== false) try { const img = await direct(); plain = true; return img } catch (e) { if (aborted(e)) throw e }
      throw new Error(r.reason ?? '没有这一块')
    },
  }
}
/** 本地的先用，本地没有这一块、放大超过本地的级别时用备用的那份（同一张图，切法相同）。 */
export const withBackup = (main: TileInput, spare: TileInput): TileInput => {
  if (spare.levels.length !== webGrid(spare.max).length || spare.levels.some((l, z) => Math.abs(l.res * l.tw - MERC_C / 2 ** z) > 1e-3)) return main // 备用的切法和通用的不一样：对不上格子，不混着用
  const max = Math.max(main.max, spare.max), size = main.levels[0]!.tw
  return {
    ...main, min: Math.min(main.min, spare.min), max, levels: webGrid(max, size),
    async get(z, x, y, signal) { return (z >= main.min && z <= main.max ? await main.get(z, x, y, signal) : null) ?? (z >= spare.min && z <= spare.max ? spare.get(z, x, y, signal) : null) },
    close() { main.close?.(); spare.close?.() },
  }
}

/** 这一块没有、或取不到：往粗里找一级一级的上级瓦片，裁出对应的那一角放大顶着，不留白洞。上级也取不到 = null。 */
async function coarser(t: TileInput, z: number, x: number, y: number, signal: AbortSignal): Promise<HTMLCanvasElement | null> {
  const lv = t.levels[z]!, left = lv.x + x * lv.tw * lv.res, top = lv.y - y * lv.th * lv.res
  for (let up = z - 1; up >= t.min; up--) {
    const l = t.levels[up]!, w = l.tw * l.res, h = l.th * l.res, ux = Math.floor((left - l.x) / w + 1e-6), uy = Math.floor((l.y - top) / h + 1e-6)
    let got: Blob | HTMLImageElement | null
    try { got = await t.get(up, ux, uy, signal) } catch (e) { if (aborted(e)) throw e; got = null } // 上级也取不到：再粗一级
    if (!got) continue
    const img = got instanceof Blob ? await imageOf(got) : got, kx = img.naturalWidth / w, ky = img.naturalHeight / h
    const cv = document.createElement('canvas'); cv.width = lv.tw; cv.height = lv.th
    const g = cv.getContext('2d')!; g.imageSmoothingQuality = 'high'
    g.drawImage(img, (left - (l.x + ux * w)) * kx, ((l.y - uy * h) - top) * ky, lv.tw * lv.res * kx, lv.th * lv.res * ky, 0, 0, lv.tw, lv.th)
    return cv
  }
  return null
}
export interface TileRow { input: TileInput; opacity: number; /** 0 = 最上面。 */ order: number }
/** 几张瓦片底图放进同一个地图空间，各一个图层。strict = 严格按作者 / 用户的次序叠（叠加层）；否则同一张图的远景近景，哪一级谁有真瓦片谁在上面。 */
export function tileLayers(stage: Stage, space: TileSpace, rows: readonly TileRow[], strict: boolean, look = false): TileBase {
  const stats = { ...newStats(), ink: look ? false : null }, all = rows.map((row) => {
    const { input: t } = row, box = boxInSpace(space, t.bounds)
    const layer = new TileLayer({ zIndex: Z.base + (rows.length - row.order) / 1000, opacity: row.opacity, source: new ImageTileSource({ projection: SCENE, tileGrid: tileGridOf(space, t.levels, t.min, box), interpolate: true, transition: 0, loader: async (z, x, y, { signal }) => {
      let blob: Blob | HTMLImageElement | null, broken: unknown = null
      try { blob = await t.get(z, x, y, signal) } catch (e) { if (aborted(e)) throw e; blob = null; broken = e; { stats.failed++; stats.lastError = e instanceof Error ? e.message : String(e); const c = classifyTileFailure(stats.lastError); stats.kinds[c] = (stats.kinds[c] ?? 0) + 1 } }
      if (!blob) { const up = await coarser(t, z, x, y, signal); if (up) { if (!broken) stats.shown++; return up } throw broken instanceof Error ? broken : new Error('没有这一块') }
      const img = blob instanceof Blob ? await imageOf(blob) : blob, lv = t.levels[z]!
      stats.shown++
      if (stats.ink === false) stats.ink = hasInk(img)
      if (img.naturalWidth === lv.tw && img.naturalHeight === lv.th) return img
      // 和这一级说好的像素数不一样（备用的那份是 512、说明里没写大小）：缩到格子的大小
      const cv = document.createElement('canvas'); cv.width = lv.tw; cv.height = lv.th
      cv.getContext('2d')!.drawImage(img, 0, 0, lv.tw, lv.th)
      return cv
    } }) })
    stage.map.addLayer(layer)
    /** 每一级折成通用级别（z 级一个瓦片像素多大），好和画面现在的缩放比。 */
    const zoomAt = (l: GridLevel): number => Math.log2(MERC_C / (TILE * l.res))
    return { id: t.id + row.order, layer, minZoom: zoomAt(t.levels[t.min]!), maxZoom: zoomAt(t.levels[t.levels.length - 1]!), order: row.order }
  })
  const base = Math.log2(MERC_C / (TILE * space.a)) // 场景 1 像素 = 屏幕 1 像素时相当于第几级
  let at: number | null = null
  const stack = (): void => {
    const z = Math.round(stage.zoom() + base)
    if (z === at) return
    at = z
    for (const s of layerStatesAt(all.map((r) => ({ ...r, minZoom: Math.round(r.minZoom), maxZoom: Math.round(r.maxZoom) })), z)) { const l = all.find((r) => r.id === s.id)!.layer; l.setVisible(s.show); l.setZIndex(Z.base + s.z / 10_000) }
  }
  const off = strict || all.length < 2 ? () => undefined : stage.onMove(stack)
  if (!strict && all.length > 1) stack()
  return { stats, native: Math.max(...all.map((r) => r.maxZoom)) - base, retry: () => { stats.failed = 0; stats.kinds = {}; all.forEach((r) => r.layer.getSource()!.refresh()) }, destroy: () => { off(); for (const r of all) stage.map.removeLayer(r.layer); for (const r of rows) r.input.close?.() } }
}

const pixelGrid = (top: number, max: number, box: Extent): TileGrid => new TileGrid({ extent: mapExtent(box), origin: [0, 0], tileSize: TILE, minZoom: 0, resolutions: Array.from({ length: max + 1 }, (_, z) => 2 ** (top - z)) })

/** GDAL 才能读的栅格：每一块向后台要原图的一个窗口，按 raster-style.ts 上色。原图像素 = 场景像素。 */
export async function rasterTiles(stage: Stage, o: { width: number; height: number; mode: RasterMode; render: (win: { x: number; y: number; w: number; h: number }, out: { w: number; h: number }, bands: number[], nearest: boolean) => Promise<WindowData> }, live: () => boolean): Promise<TileBase | null> {
  const stats = newStats(), bands = bandsFor(o.mode), nearest = o.mode.kind === 'palette', { width: W, height: H } = o
  // 灰度的拉伸范围：先看一张整图的缩略；彩色按原值
  const s = Math.min(1, 512 / Math.max(W, H)), px = (v: number): number => Math.max(1, Math.round(v))
  const stretch = o.mode.kind === 'gray' ? stretchOf((await o.render({ x: 0, y: 0, w: W, h: H }, { w: px(W * s), h: px(H * s) }, bands, false)).bands[0]!) : null
  if (!live()) return null
  const top = Math.max(0, Math.ceil(Math.log2(Math.max(W, H) / TILE)))
  const layer = new TileLayer({ zIndex: Z.base, source: new ImageTileSource({ projection: SCENE, tileGrid: pixelGrid(top, top, { minX: 0, minY: 0, maxX: W, maxY: H }), interpolate: !nearest, transition: 0, loader: async (z, x, y) => {
    const unit = TILE * 2 ** (top - z), k = TILE / unit
    const win = { x: x * unit, y: y * unit, w: Math.min(W - x * unit, unit), h: Math.min(H - y * unit, unit) }, out = { w: Math.min(TILE, px(win.w * k)), h: Math.min(TILE, px(win.h * k)) }
    const cv = document.createElement('canvas')
    cv.width = cv.height = TILE
    try {
      const img = new ImageData(out.w, out.h)
      paint(o.mode, (await o.render(win, out, bands, nearest)).bands, stretch, img.data)
      cv.getContext('2d')!.putImageData(img, 0, 0)
    } catch (e) { stats.failed++; stats.lastError = e instanceof Error ? e.message : String(e); throw e }
    stats.shown++
    return cv
  } }) })
  stage.map.addLayer(layer)
  return { stats, native: 0, retry: () => layer.getSource()!.refresh(), destroy: () => { stage.map.removeLayer(layer) } }
}
