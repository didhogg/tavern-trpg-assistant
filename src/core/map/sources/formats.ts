// 认格式用的轻量判断（P8-1）：只看 JSON 自己的结构和规范扩展名，不引读取库，界面线程的登记表（registry.ts）也能用。
//   读法在 readers/json.ts（它从这里取同一份判断）。
import { UVTT_EXTENSIONS } from '../vendor/atlas-uvtt/uvttTypes'

const GEOJSON_TYPES = new Set(['FeatureCollection', 'Feature', 'Point', 'MultiPoint', 'LineString', 'MultiLineString', 'Polygon', 'MultiPolygon', 'GeometryCollection'])

export function isGeoJson(value: unknown): boolean {
  return !!value && typeof value === 'object' && !Array.isArray(value) && GEOJSON_TYPES.has((value as { type?: unknown }).type as string)
}

export const isUvttName = (name: string): boolean => (UVTT_EXTENSIONS as readonly string[]).includes(name.split('.').pop()?.toLowerCase() ?? '')

export const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)

/**
 * FVTT 场景导出：Foundry 文档自己的编号（_id，每个文档导出都有）+ 名字，且有场景才有的字段（楼层 / 墙 / 网格 + 底图）。单个或一组。
 * 没有 _id 的不是 Foundry 文档（例如别的工具自造的地图包碰巧也有 name / grid / width），不认。
 */
export function fvttScenesOf(raw: unknown): Record<string, unknown>[] {
  const list = Array.isArray(raw) ? raw : [raw]
  return list.length && list.every(isFvttScene) ? list : []
}
export const isFvttScene = (v: unknown): v is Record<string, unknown> => isObj(v) && typeof v._id === 'string' && !!v._id && typeof v.name === 'string' && (Array.isArray(v.levels) || Array.isArray(v.walls) || (isObj(v.grid) && ('background' in v || 'img' in v || 'width' in v)))
/** FVTT 日志（JournalEntry）：有名字、有 pages 数组（v10 起的日志页）。 */
const isFvttJournal = (v: unknown): v is Record<string, unknown> => isObj(v) && typeof v.name === 'string' && typeof v._id === 'string' && Array.isArray(v.pages)
/** FVTT 冒险（Adventure 文档）：官方 Adventure 的嵌入集合字段（BaseAdventure 的 schema）。 */
export const ADVENTURE_COLLECTIONS = ['scenes', 'journal', 'actors', 'items', 'tables', 'macros', 'cards', 'playlists', 'combats', 'folders'] as const
const isFvttAdventure = (v: unknown): v is Record<string, unknown> => {
  if (!isObj(v) || typeof v.name !== 'string' || isFvttScene(v)) return false
  const d = v as Record<string, unknown>
  return Array.isArray(d.scenes) || Array.isArray(d.journal)
}

/** 这份 JSON 是哪种 FVTT 文档导出（单个或一组同类）；都不是 = null。 */
export function fvttKindOf(raw: unknown): 'Scene' | 'JournalEntry' | 'Adventure' | null {
  const list = Array.isArray(raw) ? raw : [raw]
  if (!list.length) return null
  if (list.every(isFvttScene)) return 'Scene'
  if (list.every(isFvttJournal)) return 'JournalEntry'
  if (!Array.isArray(raw) && isFvttAdventure(raw)) return 'Adventure'
  return null
}


/**
 * 5etools 地图数据（DND 5e 体系）：作者 MapsUtil.getImageData 的返回，和作者网站「Maps」页读的 data/generated/gendata-maps.json 同一个格式：
 *   { 书 / 冒险编号: { id, name, source, prop: 'adventure' | 'book', chapters: [{ name, ix, images: [{ type: 'image', imageType: 'map' | 'mapPlayer', href, mapRegions?, grid?, … }] }] } }
 * 只看作者结构自己的标志（chapters[].images[] 里是作者的 image 条目），不看文件名。
 */
export const FIVETOOLS_MAP_TYPES = ['map', 'mapPlayer'] as const
export function isFiveToolsMaps(raw: unknown): boolean {
  if (!isObj(raw)) return false
  const entries = Object.values(raw)
  if (!entries.length) return false
  return entries.every((e) => isObj(e) && typeof e.id === 'string' && (e.prop === 'adventure' || e.prop === 'book') && Array.isArray(e.chapters) && e.chapters.length > 0
    && e.chapters.every((c) => isObj(c) && Array.isArray(c.images) && c.images.length > 0 && c.images.every((i) => isObj(i) && i.type === 'image' && (FIVETOOLS_MAP_TYPES as readonly unknown[]).includes(i.imageType))))
}
