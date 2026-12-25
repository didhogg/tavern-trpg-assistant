// 每样内容放到哪（P8-5-R R1 第 1b 步，规划 §4.10）：一份内容只有一个家，界面各处都问这里，不自己判断。
//   只看读取器报的「是什么」（目录项的 what）和有没有位置，不认任何格式、作者或软件；新格式在读取器那边报 what，这里不改。
import type { Georef } from '../georef'
import type { ImageImport } from '../image-file'
import { readerSpec } from '../sources/registry'
import type { SourceDoc } from '../sources/records'
import type { CatalogItem } from '../sources/types'
import { drawerOf } from './drawing'
import type { ImportAnalysis } from './import'
import { skipReasonOf } from './skip-reasons'

/** tree 左栏地图；canvas 画布底图；note 左栏笔记；feature 画布和左栏要素；outside 没有导入；table 文件与数据里的表。 */
export type Home = 'tree' | 'canvas' | 'note' | 'feature' | 'outside' | 'table'

/** 读取器报的结构里有没有能画的几何：报了几何字段 = 有 / 没有；报不出 = null。 */
export function declaredGeometry(it: Pick<CatalogItem, 'kind' | 'detail'>): boolean | null {
  if (Array.isArray(it.detail.geometryFields)) return it.detail.geometryFields.length > 0
  if (it.kind === 'attributes') return false
  return null
}
/** 有没有位置：读取器写明了位置（哪怕画法还没做）= 有；报不出 = null。 */
export const locatedOf = (it: Pick<CatalogItem, 'kind' | 'detail'>): boolean | null => (it.detail.placed === true ? true : declaredGeometry(it))

const FIXED = { structure: 'tree', picture: 'canvas', article: 'note', foreign: 'outside' } as const
/** 这一项的家。空的（0 个）= null，哪里都不列。located 报不出时先当有位置（对象读出来以后由调用方给准话）。 */
export function homeOf(it: Pick<CatalogItem, 'what' | 'count' | 'kind' | 'detail'>, located: boolean | null = locatedOf(it)): Home | null {
  if (it.count === 0) return null
  return it.what === 'thing' ? (located === false ? 'table' : 'feature') : FIXED[it.what]
}

/** 一份来源能当什么。 */
export interface CanBe {
  /** 一张图片当一层的底图。 */
  image?: ImageImport
  /** 不是一张图片的二维底图。 */
  base?: 'tiles' | 'video' | 'raster'
  /** 挂到图上的数据（要素、表、按书给的地图条目）。 */
  data?: true
  /** 自己就是一张或几张完整的地图。 */
  scene?: true
  article?: true
  /** 登记过的附属资料、分隔表（可能说着同一批东西的另一份文件）。 */
  records?: true
  /** 里面有能当表看的列表。 */
  table?: true
  /** 只是普通媒体（图片、视频、文档、模型），文件里没写位置：属于哪张图要看同批的别的文件。 */
  media?: true
  /** 用不了：skipped 没有读取器、failed 读不出来、outside 和二维地图无关。 */
  none?: { as: 'skipped' | 'failed' | 'outside'; reason: string }
}

type Raster = { size?: number[]; geoTransform?: unknown; coordinateSystem?: { wkt?: string } }
export function sourceCan(a: Pick<ImportAnalysis, 'states' | 'loaded' | 'vtt'>, d: SourceDoc): CanBe {
  const spec = readerSpec(d.reader)
  if (!spec.detect && !spec.serves) return { none: { as: 'skipped', reason: skipReasonOf(d.entry) } }
  const st = a.states.find((s) => s.id === d.id), l = a.loaded[d.id]
  if (!st?.read.ok || !l) return { none: { as: 'failed', reason: st?.read.ok === false ? st.read.reason : '没有读出内容' } }
  const items = l.items
  const outside = (reason = '和地图无关，或者现在还画不了（现在只支持二维）'): CanBe => ({ none: { as: 'outside', reason } })
  if (spec.relate === 'document') return { scene: true }
  if (spec.relate === 'scenes') {
    const scene = !!a.vtt[d.id]?.scenes.length, article = items.some((i) => i.what === 'article')
    return scene || article ? { ...(scene ? { scene: true as const } : {}), ...(article ? { article: true as const } : {}) } : outside()
  }
  const data = items.some((i) => i.what === 'thing' || i.what === 'structure') ? { data: true as const } : {}
  if (spec.relate === 'records' || spec.relate === 'tables' || spec.relate === 'rows') return items.some((i) => i.count) ? { ...data, table: true, ...(spec.relate === 'rows' ? {} : { records: true as const }) } : outside('里面没有能用的列表')
  const table = spec.relate === 'places' ? { table: true as const } : {}
  if (spec.baseAs && items.some((i) => i.what === 'picture')) return { base: spec.baseAs, ...data, ...table, ...(spec.baseAs === 'video' ? { media: true as const } : {}) }
  const pictures = items.filter((i) => i.what === 'picture')
  const raster = pictures.find((i) => i.kind === 'raster' && drawerOf(i))
  if (raster) {
    const r = raster.detail as Raster
    if (r.size?.[0] && r.size[1]) return { base: 'raster', ...data, ...(georefFromGdal(r.geoTransform, r.coordinateSystem?.wkt) || d.deps.length ? {} : { media: true as const }) }
  }
  const pic = pictures.find((i) => drawerOf(i)?.levelBackground)
  if (pic) {
    const det = pic.detail as { width?: number; height?: number; attrs?: unknown; gdal?: Raster }
    const svg = pic.kind === 'image/svg+xml' ? svgSize(det.attrs) : null
    const width = det.width ?? svg?.width ?? det.gdal?.size?.[0], height = det.height ?? svg?.height ?? det.gdal?.size?.[1]
    if (!width || !height) return { media: true, ...outside('读不出这张图的尺寸') }
    const f = d.files.find((x) => x.path === d.entry)!
    const georef = georefFromGdal(det.gdal?.geoTransform, det.gdal?.coordinateSystem?.wkt)
    return { ...data, image: { kind: 'image', name: d.name, width, height, src: f.asset, bytes: f.size, type: f.mime, ...(georef ? { georef } : {}) }, ...(georef || d.deps.length ? {} : { media: true as const }) }
  }
  if (data.data) return { ...data, ...table }
  return { ...(items.every((i) => i.what === 'picture' || i.what === 'foreign') ? { media: true as const } : {}), ...outside() }
}

/** SVG 的尺寸（读取器把根元素属性原样记在 detail.attrs）：width / height 是数字或 px 就用；否则（百分比、没写）用 viewBox 的宽高；都没有 = 不知道尺寸。 */
export function svgSize(attrs: unknown): { width: number; height: number } | null {
  const a = (attrs && typeof attrs === 'object' ? attrs : {}) as Record<string, unknown>
  const num = (v: unknown): number | undefined => { const m = typeof v === 'string' ? /^\s*(\d+(?:\.\d+)?)\s*(?:px)?\s*$/.exec(v) : null; const n = m ? Number(m[1]) : typeof v === 'number' ? v : NaN; return Number.isFinite(n) && n > 0 ? n : undefined }
  const vb = typeof a.viewBox === 'string' ? a.viewBox.trim().split(/[\s,]+/).map(Number) : []
  const okVb = vb.length === 4 && vb.every(Number.isFinite) && vb[2]! > 0 && vb[3]! > 0
  const width = num(a.width) ?? (okVb ? vb[2] : undefined), height = num(a.height) ?? (okVb ? vb[3] : undefined)
  return width && height ? { width, height } : null
}
/** GDAL 的地理变换（[左上 x, 每像素 x, 旋转, 左上 y, 旋转, 每像素 y]，按像素格角）→ 插件的仿射配准（同 world file 写法）。 */
export function georefFromGdal(gt: unknown, crs?: string): Georef | undefined {
  if (!Array.isArray(gt) || gt.length !== 6 || !gt.every((n) => typeof n === 'number' && Number.isFinite(n))) return undefined
  const [c, a, b, f, d, e] = gt as number[]
  if (a === 1 && b === 0 && c === 0 && d === 0 && e === 1 && f === 0) return undefined // GDAL 没有配准时给的默认值
  return { kind: 'affine', a: a!, b: b!, c: c!, d: d!, e: e!, f: f!, source: 'gdal', ...(crs ? { crs } : {}) }
}

/** 这一批里能当一层底图的图片，按文件名自然排序。 */
export function imagesOf(a: Pick<ImportAnalysis, 'docs' | 'states' | 'loaded' | 'vtt'>): Array<{ source: string; name: string; image: ImageImport }> {
  return a.docs.filter((d) => !d.parent).flatMap((d) => { const image = sourceCan(a, d).image; return image ? [{ source: d.id, name: d.name.replace(/\.[^.]+$/, ''), entry: d.entry, image }] : [] })
    .sort((x, y) => x.entry.localeCompare(y.entry, undefined, { numeric: true, sensitivity: 'base' })).map(({ source, name, image }) => ({ source, name, image }))
}
