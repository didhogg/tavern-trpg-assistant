// 瓦片底图（规划 §4.9）：本机瓦片（PMTiles、瓦片目录）、在线瓦片、GDAL 才能读的栅格，都是 OpenLayers 的瓦片图层，只是取一块的办法不同。
//   取块、取消、缓存、缺块先用上一级放大垫着，都归 OpenLayers；这里只把「场景里的第几格」换成真实瓦片号，和几份叠放时谁在上面（tile-frame.ts）。
//   场景像素 1 个 = 最细一级（zRef）瓦片的 1 个像素，所以真实级别 z 的一个瓦片像素 = 2^(zRef − z) 个场景像素。
import TileLayer from 'ol/layer/Tile.js'
import ImageTileSource from 'ol/source/ImageTile.js'
import TileGrid from 'ol/tilegrid/TileGrid.js'
import { PMTiles, TileType, type Header } from 'pmtiles'
import { tileBox, type LngLatBox } from '../../../core/map/content/tiles'
import { classifyTileFailure, type FailureCounts } from '../../../core/map/content/tile-failure'
import { bandsFor, paint, stretchOf, type RasterMode } from '../../../core/map/raster-style'
import { BytesSource } from '../../../core/map/sources/pmtiles-read'
import type { WindowData } from '../../../core/map/sources/readers/gdal'
import { TileDirSource, describeDir, dirHeader, tileGroups } from '../../../core/map/sources/readers/tile-dir'
import { layerStatesAt, tileOrigin, type TileFrame } from '../../../core/map/tile-frame'
import type { Extent } from '../vector'
import { mapExtent, SCENE, Z, type Stage } from './stage'

export interface TileStats { failed: number; shown: number; lastError: string; /** 读不到的块按原因分类（在线瓦片用）。 */ kinds: FailureCounts }
export interface TileBase { stats: TileStats; /** 最清晰的一级对应的缩放级；再放大就会模糊。 */ native: number; /** 重取读不到的块。 */ retry(): void; destroy(): void }
type Fetch = (z: number, x: number, y: number, signal: AbortSignal) => Promise<Blob | null | undefined>

const TILE = 256
const imageOf = async (b: Blob): Promise<HTMLImageElement> => {
  const url = URL.createObjectURL(b), img = new Image()
  try { return await new Promise((ok, no) => { img.onload = () => ok(img); img.onerror = () => no(new Error('这一块的图片打不开')); img.src = url }) } finally { URL.revokeObjectURL(url) }
}
const gridOf = (zRef: number, min: number, max: number, box: Extent): TileGrid => new TileGrid({ extent: mapExtent(box), origin: [0, 0], tileSize: TILE, minZoom: min, resolutions: Array.from({ length: max + 1 }, (_, z) => 2 ** (zRef - z)) })
const newStats = (): TileStats => ({ failed: 0, shown: 0, lastError: '', kinds: {} })
const aborted = (e: unknown): boolean => (e as { name?: string } | null)?.name === 'AbortError'

/** 按真实瓦片号取一块的图层；null / undefined = 没有这一块（用上一级的放大垫着，不算出错）。 */
function xyzLayer(frame: TileFrame, min: number, max: number, box: Extent, stats: TileStats, get: Fetch): TileLayer<ImageTileSource> {
  return new TileLayer({ zIndex: Z.base, source: new ImageTileSource({ projection: SCENE, tileGrid: gridOf(frame.zRef, min, max, box), interpolate: true, transition: 0, loader: async (z, x, y, { signal }) => {
    const o = tileOrigin(frame, z)
    let blob: Blob | null | undefined
    try { blob = o ? await get(z, o.x + x, o.y + y, signal) : null } catch (e) { if (!aborted(e)) { stats.failed++; stats.lastError = e instanceof Error ? e.message : String(e); const c = classifyTileFailure(stats.lastError); stats.kinds[c] = (stats.kinds[c] ?? 0) + 1 } throw e }
    if (!blob) throw new Error('没有这一块')
    const img = await imageOf(blob)
    stats.shown++
    return img
  } }) })
}

export interface TileInput { id: string; name: string; header: Header; raster: boolean; /** 用户设的顺序，0 = 最上面。 */ order: number; get(z: number, x: number, y: number, signal?: AbortSignal): Promise<{ data: ArrayBuffer | Uint8Array } | undefined> }
type SourceFile = { path: string; asset: string }
type ReadBytes = (asset: string) => Promise<Uint8Array | null>

/** 读一份本机瓦片的头（PMTiles 只读开头；瓦片目录按实际有的瓦片算）。原件读不到 = null。 */
export async function readTiles(s: { id: string; name: string; reader: string; entry: string; files: readonly SourceFile[] }, order: number, bytes: ReadBytes): Promise<TileInput | null> {
  const file = s.files.find((f) => f.path === s.entry) ?? (s.reader === 'tiledir' ? undefined : s.files[0])
  const head = file ? await bytes(file.asset) : null
  if (!head) return null
  if (s.reader !== 'tiledir') {
    const pm = new PMTiles(new BytesSource(head, s.id)), header = await pm.getHeader()
    return { id: s.id, name: s.name, order, header, raster: header.tileType !== TileType.Mvt && header.tileType !== TileType.Mlt, get: (z, x, y, signal) => pm.getZxy(z, x, y, signal) }
  }
  const text = new TextDecoder().decode(head)
  let json: unknown
  try { json = JSON.parse(text) } catch { json = undefined }
  const d = describeDir(s.entry, text, json), root = s.entry.split('/').slice(0, -1).join('/')
  const g = tileGroups(s.files.map((f) => f.path)).find((x) => x.root === root)
  if (!d || 'problem' in d || !g) return null
  const asset = new Map(s.files.map((f) => [f.path, f.asset]))
  const src = new TileDirSource(g.tiles, d.ok.scheme, async (path) => { const a = asset.get(path); return a ? bytes(a) : null })
  return { id: s.id, name: s.name, order, header: dirHeader(g.tiles, d.ok.scheme) as unknown as Header, raster: true, get: (z, x, y) => src.getZxy(z, x, y) as never }
}

/** 几份本机瓦片叠成一张底图：每一级谁有真实瓦片谁在上面，重叠按用户的顺序。 */
export function localTiles(stage: Stage, frame: TileFrame, list: readonly TileInput[], box: Extent): TileBase {
  const stats = newStats()
  const rows = list.filter((i) => i.raster).map((i) => {
    const minZoom = Math.max(i.header.minZoom, frame.zAlign), maxZoom = Math.max(minZoom, i.header.maxZoom)
    const layer = xyzLayer(frame, minZoom, maxZoom, box, stats, async (z, x, y, signal) => { const t = await i.get(z, x, y, signal); return t ? new Blob([t.data as BlobPart]) : null })
    stage.map.addLayer(layer)
    return { id: i.id, minZoom, maxZoom, order: i.order, layer }
  })
  let at: number | null = null
  const stack = (): void => {
    const z = Math.round(stage.zoom()) + frame.zRef
    if (z === at) return
    at = z
    for (const s of layerStatesAt(rows, z)) { const l = rows.find((r) => r.id === s.id)!.layer; l.setVisible(s.show); l.setZIndex(Z.base + s.z / 10_000) }
  }
  const off = stage.onMove(stack)
  stack()
  return { stats, native: Math.max(...rows.map((r) => r.maxZoom)) - frame.zRef, retry: () => rows.forEach((r) => r.layer.getSource()!.refresh()), destroy: () => { off(); for (const r of rows) stage.map.removeLayer(r.layer) } }
}

export interface OnlineTile { state: 'cached' | 'fetched' | 'missing'; bytes?: Blob; reason?: string }
/** 在线瓦片：取块走插件自己的读取缓存（断网时缓存里有的照画）。 */
export function onlineTiles(stage: Stage, frame: TileFrame, o: { minzoom: number; maxzoom: number; box: Extent; fetchTile: (box: LngLatBox, z: number, signal: AbortSignal) => Promise<OnlineTile[]> }): TileBase {
  const stats = newStats(), max = Math.min(o.maxzoom, frame.zRef), min = Math.min(Math.max(o.minzoom, frame.zAlign), max)
  const layer = xyzLayer(frame, min, max, o.box, stats, async (z, x, y, signal) => {
    const b = tileBox({ z, x, y }), e = 1e-9 // 略向里缩，免得边上被算进邻块
    const r = (await o.fetchTile({ west: b.west + e, east: b.east - e, north: b.north - e, south: b.south + e }, z, signal))[0]
    if (r?.bytes && r.state !== 'missing') return r.bytes
    throw new Error(r?.reason ?? '没有这一块')
  })
  stage.map.addLayer(layer)
  return { stats, native: max - frame.zRef, retry: () => { stats.failed = 0; stats.kinds = {}; layer.getSource()!.refresh() }, destroy: () => { stage.map.removeLayer(layer) } }
}

/** GDAL 才能读的栅格：每一块向后台要原图的一个窗口，按 raster-style.ts 上色。原图像素 = 场景像素。 */
export async function rasterTiles(stage: Stage, o: { width: number; height: number; mode: RasterMode; render: (win: { x: number; y: number; w: number; h: number }, out: { w: number; h: number }, bands: number[], nearest: boolean) => Promise<WindowData> }, live: () => boolean): Promise<TileBase | null> {
  const stats = newStats(), bands = bandsFor(o.mode), nearest = o.mode.kind === 'palette', { width: W, height: H } = o
  // 灰度的拉伸范围：先看一张整图的缩略；彩色按原值
  const s = Math.min(1, 512 / Math.max(W, H)), px = (v: number): number => Math.max(1, Math.round(v))
  const stretch = o.mode.kind === 'gray' ? stretchOf((await o.render({ x: 0, y: 0, w: W, h: H }, { w: px(W * s), h: px(H * s) }, bands, false)).bands[0]!) : null
  if (!live()) return null
  const top = Math.max(0, Math.ceil(Math.log2(Math.max(W, H) / TILE)))
  const layer = new TileLayer({ zIndex: Z.base, source: new ImageTileSource({ projection: SCENE, tileGrid: gridOf(top, 0, top, { minX: 0, minY: 0, maxX: W, maxY: H }), interpolate: !nearest, transition: 0, loader: async (z, x, y) => {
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
