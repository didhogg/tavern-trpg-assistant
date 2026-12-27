// 底图种类登记表 + 底图和数据对不对得上（P8 UNIT 3，执行文档 §2；驾驶员 12-12：对不上的数据不画、横幅报错、地图树感叹号）。
// 一层楼的底图：官方 level.background.src = 图片；level.flags["trpg-assistant"].tiles = 瓦片（旧存档）。
// 每种底图登记它能画哪种坐标；认不出的底图（例：3D、以后的新格式）什么都不画。视频底图按图片的地图空间走（video = true，画布改用视频元素）。
import type { LevelData } from './data'
import { backgroundOf, pluginFlags } from './data'
import type { LevelTiles } from './layer-types'
import type { LayerSpace, MapLayer } from './layers'
import { lngLatToWorld, mercatorFrame, pixelToWorld, worldToLngLat, worldToPixel } from './mercator'
import { geoToPx, pxToGeo, readGeoref, type Georef } from './georef'
import { shownBackgroundOf } from './versions'
import { crsConverter } from './crs'

export type MapBase =
  | { kind: 'none' }
  /** video = 这张「图」是一段视频（场景自带的动态底图）：地图空间和图片一样，画布改用视频元素播。 */
  | { kind: 'image'; src: string; georef?: Georef; video?: true }
  | { kind: 'tiles'; tiles: LevelTiles }
  /** 没有底图图片、但楼层有地理配准（F3：只有数据的导入）：空白画布按数据坐标画。 */
  | { kind: 'canvas'; georef: Georef }
  | { kind: 'unknown'; label: string }

interface BaseKind { id: string; label: string; spaces: readonly LayerSpace[]; test: (b: MapBase) => boolean }
/** 登记表：哪种底图能画哪种坐标的数据。 */
export const MAP_BASE_KINDS: readonly BaseKind[] = [
  { id: 'image-georef', label: '图片（带地理配准）', spaces: ['px', 'lnglat'], test: (b) => b.kind === 'image' && !!b.georef },
  { id: 'image', label: '图片', spaces: ['px'], test: (b) => b.kind === 'image' },
  { id: 'canvas-georef', label: '空白画布（按数据坐标）', spaces: ['px', 'lnglat'], test: (b) => b.kind === 'canvas' },
  { id: 'tiles-mercator', label: '瓦片（网墨卡托）', spaces: ['px', 'lnglat'], test: (b) => b.kind === 'tiles' && b.tiles.projection === 'webmercator' && !!b.tiles.worldBounds },
]
const VIDEO = /\.(webm|mp4|m4v|ogv|mov)(\?|#|$)/i
export const isVideoSrc = (src: string): boolean => VIDEO.test(src)

/** 这一层的底图是什么（有层级版本 = 当前版本的；official = 第一个版本，也就是官方 level.background.src 那一处）。 */
export function baseOf(level: LevelData | null, opts: { official?: boolean } = {}): MapBase {
  if (!level) return { kind: 'none' }
  const tiles = pluginFlags(level).tiles
  if (tiles && typeof tiles === 'object') return { kind: 'tiles', tiles: tiles as LevelTiles }
  const src = opts.official ? backgroundOf(level) : shownBackgroundOf(level) // 有层级版本 = 当前版本的底图（versions.ts）
  if (!src) { const g = readGeoref(pluginFlags(level).georef); return g ? { kind: 'canvas', georef: g } : { kind: 'none' } }
  const georef = readGeoref(pluginFlags(level).georef)
  return { kind: 'image', src, ...(georef ? { georef } : {}), ...(VIDEO.test(src) ? { video: true as const } : {}) }
}
/**
 * 这一层实际的底图（把「底图在来源里」也算进去）：楼层本身没有底图图片、没有配准，但层上挂着瓦片 / 视频 / 栅格底图来源时，是一张像素平面（kind image、没有配准）；
 * 有配准的瓦片 / 栅格层本来就是 canvas。显示、地图树的 [!]、横幅都用这一个，不各自再判断。
 */
export function effectiveBase(level: LevelData | null, hasSourceBases: boolean, opts: { official?: boolean } = {}): MapBase {
  const b = baseOf(level, opts)
  return b.kind === 'none' && hasSourceBases ? { kind: 'image', src: '' } : b
}
export const hasBase = (level: LevelData | null): boolean => baseOf(level).kind !== 'none'
const kindOf = (b: MapBase): BaseKind | null => MAP_BASE_KINDS.find((k) => k.test(b)) ?? null

/** 底图的名字（报错用）。 */
export function baseLabel(b: MapBase): string {
  if (b.kind === 'none') return '没有底图'
  if (b.kind === 'unknown') return b.label
  if (b.kind === 'image' && b.video) return '视频底图'
  return kindOf(b)?.label ?? (b.kind === 'tiles' ? `瓦片（${b.tiles.projection ?? '格子'}）` : '图片')
}
const SPACE_LABEL: Record<LayerSpace, string> = { px: '像素坐标', lnglat: '经纬度坐标' }

/** 一层数据在这个底图上：ok = 画；no-base = 没底图不画（左栏照列，不算错）；mismatch = 对不上（横幅 + 感叹号）。 */
/** no-geometry：读取器明确说这一层没有几何（属性表等），本来就不画，也谈不上和底图对不上。 */
export type DrawState = { state: 'ok' } | { state: 'no-base' } | { state: 'no-geometry' } | { state: 'mismatch'; reason: string }
const squash = (s: string): string => s.replace(/\s+/g, '')
const isProjectedWkt = (s: string): boolean => /^\s*(PROJCS|PROJCRS|PROJECTEDCRS)\s*\[/i.test(s)
/** 一层数据自己的坐标 → 经纬度（数据坐标系是投影坐标系时用 proj4 换回去；经纬度 / 没写 / 认不出但没写明是投影 = 原样当经纬度）。 */
function dataToDegrees(crs: string | undefined): ((x: number, y: number) => [number, number]) | null {
  if (!crs) return null
  const c = crsConverter(crs)
  return c.kind === 'projected' ? c.fromCrs : null
}
const degreesToData = (crs: string | undefined): ((lng: number, lat: number) => [number, number]) | null => { if (!crs) return null; const c = crsConverter(crs); return c.kind === 'projected' ? c.toCrs : null }
export function drawState(base: MapBase, layer: Pick<MapLayer, 'space' | 'crs'> & { meta?: Pick<NonNullable<MapLayer['meta']>, 'geometry'> }): DrawState {
  if (layer.meta?.geometry === 'no') return { state: 'no-geometry' }
  if (base.kind === 'none') return { state: 'no-base' }
  const k = kindOf(base)
  if (!k) return { state: 'mismatch', reason: `底图是「${baseLabel(base)}」，画不了数据` }
  if (!k.spaces.includes(layer.space)) {
    // 缺定位：底图是一张没有位置信息的平面（没配准），而数据是经纬度——原因是「底图缺定位」，不是「画不了」
    if (base.kind === 'image' && !base.georef && layer.space === 'lnglat') return { state: 'mismatch', reason: '这一层的底图没有位置信息（没配准），经纬度的数据落不上去：需要底图带配准，或手动对齐位置' }
    return { state: 'mismatch', reason: `数据是${SPACE_LABEL[layer.space]}，底图「${k.label}」画不了` }
  }
  // 新来源带着自己的坐标系：和底图配准的坐标系都是坐标定义原文（WKT）且不一样 = 对不上（这次不做投影换算，如实报，不硬画）
  const g = base.kind === 'image' || base.kind === 'canvas' ? base.georef : undefined
  if (layer.space === 'lnglat' && g?.crs && crsConverter(g.crs).kind === 'unknown') return { state: 'mismatch', reason: '这张底图带有坐标，但认不出用的是哪种投影，数据暂时不画（可手动对齐位置）' }
  if (layer.space === 'lnglat' && layer.crs && isProjectedWkt(layer.crs) && crsConverter(layer.crs).kind === 'unknown') return { state: 'mismatch', reason: '数据用的是一种认不出的投影坐标系，暂时不画（原件还在，可手动对齐位置）' }
  return { state: 'ok' }
}

/** 一层数据的坐标 → 场景像素（经纬度的数据在网墨卡托瓦片底图上换算；像素原样）。画不了的 = null。 */
export function toScenePx(base: MapBase, layer: Pick<MapLayer, 'space' | 'crs'>): ((x: number, y: number) => [number, number]) | null {
  if (drawState(base, layer).state !== 'ok') return null
  if (layer.space === 'px') return (x, y) => [x, y]
  const toDeg = dataToDegrees(layer.crs)
  if ((base.kind === 'image' || base.kind === 'canvas') && base.georef) {
    // 配准写的是投影坐标（网墨卡托的米、UTM…）：经纬度先换成那个坐标系再算像素；度数配准 / 没写坐标系原样；认不出的坐标系不硬画
    const toPx = geoToPx(base.georef)
    const c = crsConverter(base.georef.crs)
    // 数据和底图是同一个投影坐标系：不绕经纬度，原值直接算（没有往返误差）
    if (toDeg && c.kind === 'projected' && layer.crs && squash(layer.crs) === squash(base.georef.crs ?? '')) return (x, y) => toPx(x, y)
    const fromDeg = c.kind === 'projected' ? (lng: number, lat: number) => toPx(...c.toCrs(lng, lat)) : toPx
    return toDeg ? (x, y) => fromDeg(...toDeg(x, y)) : fromDeg
  }
  if (base.kind !== 'tiles') return null
  const f = mercatorFrame(base.tiles)
  const fromDeg = (lng: number, lat: number): [number, number] => { const w = lngLatToWorld(lng, lat); const p = worldToPixel(f, w.wx, w.wy); return [p.x, p.y] }
  return toDeg ? (x, y) => fromDeg(...toDeg(x, y)) : fromDeg
}

/** 反过来：场景像素 → 这一层数据自己的坐标（画图编辑写回用）。画不了的 = null。 */
export function fromScenePx(base: MapBase, layer: Pick<MapLayer, 'space' | 'crs'>): ((x: number, y: number) => [number, number]) | null {
  if (drawState(base, layer).state !== 'ok') return null
  if (layer.space === 'px') return (x, y) => [x, y]
  const fromDeg = degreesToData(layer.crs)
  if ((base.kind === 'image' || base.kind === 'canvas') && base.georef) {
    const toGeo = pxToGeo(base.georef)
    const c = crsConverter(base.georef.crs)
    if (fromDeg && c.kind === 'projected' && layer.crs && squash(layer.crs) === squash(base.georef.crs ?? '')) return (x, y) => toGeo(x, y)
    const toDeg = c.kind === 'projected' ? (x: number, y: number) => c.fromCrs(...toGeo(x, y)) : toGeo
    return fromDeg ? (x, y) => fromDeg(...toDeg(x, y)) : toDeg
  }
  if (base.kind !== 'tiles') return null
  const f = mercatorFrame(base.tiles)
  const toDeg = (x: number, y: number): [number, number] => { const w = pixelToWorld(f, x, y); return worldToLngLat(w.wx, w.wy) }
  return fromDeg ? (x, y) => fromDeg(...toDeg(x, y)) : toDeg
}
