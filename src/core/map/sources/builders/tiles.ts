// 在线瓦片服务（P8-2 第二步；登记表 READERS 里 serves 的 xyz / tms / tilejson）：不下载整套，读取目录只记「这个服务怎么取」。
//   描述照 TileJSON 3.0.0 规范（github.com/mapbox/tilejson-spec）的字段：tiles（地址模板，可多份 = 子域名轮换）、scheme（xyz / tms）、
//   minzoom、maxzoom、bounds（西南东北经纬度）、attribution（署名，必须随图显示）、tileSize。
//   tilejson 协议：服务自己的 TileJSON 文档在导入时取一次、按原件保存（原件表），这里从原件读，重开不联网；
//   xyz / tms：地址就是模板，其余字段来自位置的 options（用户 / 来源写明的），没写的按 TileJSON 规范的默认值。
//   瓦片按范围现取现存（content/tiles.ts、MapContentService.serviceTiles），不在建目录时抓。
import type { Builder } from '../build-core'
import { bytesOf } from '../build-core'
import type { CatalogItem } from '../types'
import { styleRasters } from '../formats'

export interface TileService {
  protocol: string
  tiles: string[]
  scheme: 'xyz' | 'tms'
  minzoom: number
  maxzoom: number
  bounds: [number, number, number, number]
  /** 作者没写范围（bounds 是整个世界的默认值）：不知道图在世界的哪一块。 */
  open?: true
  attribution: string | null
  tileSize: number
  /** 瓦片网格的坐标系：TileJSON / XYZ 约定都是 Web 墨卡托。 */
  crs: 'EPSG:3857'
  /** WMTS 自己写的瓦片矩阵（从粗到细，下标就是级别）：每像素多少米、左上角的米、一块多少像素、横竖各几块。没写 = 通用的网墨卡托切法。 */
  matrix?: TileMatrix[]
}
export interface TileMatrix { id: string; res: number; x: number; y: number; tw: number; th: number; cols: number; rows: number }

/** TileJSON 规范的默认值。 */
const DEFAULTS = { scheme: 'xyz' as const, minzoom: 0, maxzoom: 30, bounds: [-180, -85.05112877980659, 180, 85.0511287798066] as [number, number, number, number], tileSize: 256 }

const num = (v: unknown, d: number): number => typeof v === 'number' && Number.isFinite(v) ? v : d
/** 按 TileJSON 字段读一份服务描述（tilejson 文档或位置 options 同一写法）；地址模板另给时以另给的为准。 */
export function describeTiles(protocol: string, raw: Record<string, unknown>, templates?: string[]): { service: TileService; problems: string[] } {
  const problems: string[] = []
  const tiles = templates ?? (Array.isArray(raw.tiles) ? raw.tiles.filter((t): t is string => typeof t === 'string') : [])
  if (!tiles.length) problems.push('服务描述里没有瓦片地址（tiles）')
  const b = Array.isArray(raw.bounds) && raw.bounds.length === 4 && raw.bounds.every((x) => typeof x === 'number' && Number.isFinite(x)) ? raw.bounds as [number, number, number, number] : null
  const scheme = raw.scheme === 'tms' || protocol === 'tms' ? 'tms' : 'xyz'
  const minzoom = num(raw.minzoom, DEFAULTS.minzoom), maxzoom = num(raw.maxzoom, DEFAULTS.maxzoom)
  if (minzoom > maxzoom) problems.push(`最小缩放 ${minzoom} 大于最大缩放 ${maxzoom}`)
  if (typeof raw.attribution !== 'string' || !raw.attribution.trim()) problems.push('服务没写署名（attribution）：显示时要由用户补上来源说明')
  return { service: { protocol, tiles, scheme, minzoom, maxzoom, bounds: b ?? DEFAULTS.bounds, ...(b ? {} : { open: true as const }), attribution: typeof raw.attribution === 'string' && raw.attribution.trim() ? raw.attribution : null, tileSize: num(raw.tileSize, DEFAULTS.tileSize), crs: 'EPSG:3857' }, problems }
}

/** 子域名轮换：模板里的 {s} 按 subdomains 展开成多份（TileJSON 的 tiles 数组就是这个意思）。 */
export const expandSubdomains = (template: string, subdomains: unknown): string[] => {
  template = template.replaceAll('{r}', '') // {r} = 高分屏后缀（@2x），取普通的那份
  if (!template.includes('{s}')) return [template]
  const list = Array.isArray(subdomains) ? subdomains.filter((x): x is string => typeof x === 'string') : typeof subdomains === 'string' ? subdomains.split('') : ['a', 'b', 'c']
  return list.map((s) => template.replaceAll('{s}', s))
}

const itemOf = (key: string, name: string, kind: string, service: TileService, problems: string[] = []): CatalogItem => ({ key, name, kind, what: 'picture', count: null, detail: { service }, ...(problems.length ? { problems } : {}) })
export const buildTiles: Builder = async (ctx, _key, src) => {
  const loc = src.location?.kind === 'service' ? src.location : null
  if (loc && loc.protocol !== 'tilejson') {
    const raw: Record<string, unknown> = { ...(loc.options ?? {}) }
    const { service, problems } = describeTiles(loc.protocol, raw, expandSubdomains(loc.url, raw.subdomains))
    return { items: [itemOf('tiles', 'tiles', `${service.scheme.toUpperCase()} 在线瓦片`, service)], problems, root: {} }
  }
  // 服务自己的说明文件：导入网址时取到的那一份，或者用户直接丢进来的
  let raw: Record<string, unknown>
  try { raw = JSON.parse(new TextDecoder().decode(await bytesOf(ctx, src.entry))) as Record<string, unknown> } catch (error) { throw new Error(`TileJSON 读不出：${error instanceof Error ? error.message : String(error)}`, { cause: error }) }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('TileJSON 不是一个 JSON 对象')
  const layers = styleRasters(raw)
  if (layers.length) return { items: layers.map(({ id, source }) => { const { service, problems } = describeTiles('xyz', source, (source.tiles as unknown[]).filter((t): t is string => typeof t === 'string').flatMap((t) => expandSubdomains(t, undefined))); return itemOf(id, id, '样式文件里的图片瓦片', service, problems) }), problems: [], root: { name: raw.name } }
  const { service, problems } = describeTiles('tilejson', raw)
  return { items: [itemOf('tiles', 'tiles', 'TileJSON 在线瓦片', service)], problems, root: raw }
}

/** WMTS：界面线程用 OpenLayers 读好的几张底图（content/page-read.ts），这里只记下来。 */
export const buildWmts: Builder = async (ctx, _key, src) => {
  const hint = ctx.hints?.[src.id] as { layers?: Array<{ id: string; title: string; service: TileService }>; problems?: string[] } | undefined
  if (!hint?.layers) throw new Error('WMTS 服务说明要在界面线程读，这次请求没带')
  if (!hint.layers.length) throw new Error(hint.problems?.[0] ?? '服务说明里没有能用的图片瓦片')
  return { items: hint.layers.map((l) => itemOf(l.id, l.title || l.id, 'WMTS 在线瓦片', l.service)), problems: hint.problems ?? [], root: {} }
}
