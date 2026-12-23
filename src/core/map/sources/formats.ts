// 认格式用的轻量判断（P8-1）：只看 JSON 自己的结构和规范扩展名，不引读取库，界面线程的登记表（registry.ts）也能用。
//   读法在 readers/json.ts（它从这里取同一份判断）。
import { UVTT_EXTENSIONS } from '../vendor/atlas-uvtt/uvttTypes'

const GEOJSON_TYPES = new Set(['FeatureCollection', 'Feature', 'Point', 'MultiPoint', 'LineString', 'MultiLineString', 'Polygon', 'MultiPolygon', 'GeometryCollection'])

export function isGeoJson(value: unknown): boolean {
  return !!value && typeof value === 'object' && !Array.isArray(value) && GEOJSON_TYPES.has((value as { type?: unknown }).type as string)
}

/** 几何自己当要素写的（GeoJSON 省略外壳，Leaflet 也收）：FeatureCollection 的 features 里直接放 Polygon、GeometryCollection…。 */
export const isBareGeometry = (v: unknown): v is Record<string, unknown> & { type: string } =>
  !!v && typeof v === 'object' && !Array.isArray(v) && (v as { type?: unknown }).type !== 'Feature' && (v as { type?: unknown }).type !== 'FeatureCollection' && GEOJSON_TYPES.has((v as { type?: unknown }).type as string)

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

const isPair = (v: unknown): v is [number, number] => Array.isArray(v) && v.length === 2 && v.every((n) => typeof n === 'number' && Number.isFinite(n))

/** uMap 工程（umap-project.org 导出的 .umap）：顶层 type = "umap"，layers 里每层是一份 GeoJSON。 */
export const isUmap = (raw: unknown): raw is Record<string, unknown> & { layers: unknown[] } => isObj(raw) && raw.type === 'umap' && Array.isArray(raw.layers)

/** Fandom 互动地图（community.fandom.com 的 Help:Interactive Maps）：写明图幅 mapBounds（两个角）、分类表和标记表。 */
export const isFandomMap = (raw: unknown): raw is Record<string, unknown> => isObj(raw) && Array.isArray(raw.mapBounds) && raw.mapBounds.length === 2 && raw.mapBounds.every(isPair) && Array.isArray(raw.markers) && Array.isArray(raw.categories)

/** TileJSON（规范必填：tilejson 版本号和 tiles 地址表）。 */
export const isTileJson = (raw: unknown): raw is Record<string, unknown> => isObj(raw) && typeof raw.tilejson === 'string' && Array.isArray(raw.tiles) && raw.tiles.some((t) => typeof t === 'string')

/** MapLibre / Mapbox 样式文件（样式规范必填：version = 8、sources、layers）里有图片瓦片来源。 */
export function styleRasters(raw: unknown): Array<{ id: string; source: Record<string, unknown> }> {
  if (!isObj(raw) || raw.version !== 8 || !isObj(raw.sources) || !Array.isArray(raw.layers)) return []
  const sources = raw.sources
  const shown = raw.layers.filter(isObj).filter((l) => l.type === 'raster' && typeof l.source === 'string').map((l) => l.source as string)
  return [...new Set(shown)].flatMap((id) => { const s = sources[id]; return isObj(s) && s.type === 'raster' && Array.isArray(s.tiles) ? [{ id, source: s }] : [] })
}

/** WMTS 服务说明（OGC 07-057r7）：根元素是 wmts 命名空间的 Capabilities。看开头 2 KB。 */
export const isWmtsText = (head: string): boolean => /<(?:\w+:)?Capabilities\b[^>]*opengis\.net\/wmts\//.test(head)

/** SQLite 文件头。 */
export const isSqlite = (head: Uint8Array): boolean => String.fromCharCode(...head.subarray(0, 15)) === 'SQLite format 3'

// ───────── 附属资料：说同一批东西的另一份文件（规划 §3「附属资料」） ─────────
/** 一个列表里哪几列是什么；路径用点分开。不同软件的差别只写在这张登记里，核对和显示都不认软件。 */
export interface RecordList { path: string; id: string; /** 名字列，第一个用来显示；写几个（全名、简称）时核对名字任一个对上都算；「a b」= 两列连起来。 */ name: readonly string[]; x?: string; y?: string; label: string }
export interface RecordForm { id: string; /** 图幅的宽、高写在哪。 */ frame?: [string, string]; title?: string; lists: readonly RecordList[] }
export const RECORD_FORMS: readonly RecordForm[] = [
  // 奇幻地图生成器的整份导出：图幅在 info，各个列表在 pack（只导地块的那份放在 cells 下面）
  ...(['pack', 'cells'] as const).map((root): RecordForm => ({ id: `world-${root}`, frame: ['info.width', 'info.height'], title: 'info.mapName', lists: [
    { path: `${root}.burgs`, id: 'i', name: ['name'], x: 'x', y: 'y', label: '城镇' },
    { path: `${root}.markers`, id: 'i', name: ['name'], x: 'x', y: 'y', label: '标记' },
    { path: `${root}.states`, id: 'i', name: ['fullName', 'name'], label: '国家' },
    { path: `${root}.provinces`, id: 'i', name: ['fullName', 'name'], label: '省份' },
    { path: `${root}.cultures`, id: 'i', name: ['name'], label: '文化' },
    { path: `${root}.religions`, id: 'i', name: ['name'], label: '宗教' },
    { path: `${root}.rivers`, id: 'i', name: ['name'], label: '河流' },
    { path: `${root}.routes`, id: 'i', name: ['name'], label: '道路' },
    { path: `${root}.zones`, id: 'i', name: ['name'], label: '区域' },
  ] })),
  // 城镇生成器的资料：建筑和居民
  { id: 'town', lists: [{ path: 'buildings', id: 'id', name: ['name'], label: '建筑' }, { path: 'people', id: 'id', name: ['firstName lastName'], label: '人物' }] },
]
export const atPath = (v: unknown, path: string): unknown => path.split('.').reduce<unknown>((o, k) => (isObj(o) ? o[k] : undefined), v)
/** 这份 JSON 是哪种资料：登记的第一个列表真的是一组带编号和名字的东西才算；有图幅的登记还要图幅是正数。不是 = null。 */
export function recordFormOf(raw: unknown): RecordForm | null {
  if (!isObj(raw)) return null
  return RECORD_FORMS.find((f) => {
    if (f.frame && !f.frame.every((p) => Number(atPath(raw, p)) > 0)) return false
    const l = f.lists[0]!, rows = atPath(raw, l.path)
    return Array.isArray(rows) && rows.filter(isObj).some((r) => r[l.id] !== undefined && l.name.some((n) => n.split(' ').every((k) => typeof r[k] === 'string')))
  }) ?? null
}
