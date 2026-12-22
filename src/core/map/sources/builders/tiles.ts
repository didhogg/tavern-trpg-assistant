// 在线瓦片服务（P8-2 第二步；登记表 READERS 里 serves 的 xyz / tms / tilejson）：不下载整套，读取目录只记「这个服务怎么取」。
//   描述照 TileJSON 3.0.0 规范（github.com/mapbox/tilejson-spec）的字段：tiles（地址模板，可多份 = 子域名轮换）、scheme（xyz / tms）、
//   minzoom、maxzoom、bounds（西南东北经纬度）、attribution（署名，必须随图显示）、tileSize。
//   tilejson 协议：服务自己的 TileJSON 文档在导入时取一次、按原件保存（原件表），这里从原件读，重开不联网；
//   xyz / tms：地址就是模板，其余字段来自位置的 options（用户 / 来源写明的），没写的按 TileJSON 规范的默认值。
//   瓦片按范围现取现存（content/tiles.ts、MapContentService.serviceTiles），不在建目录时抓。
import type { Builder } from '../build-core'
import { bytesOf } from '../build-core'

export interface TileService {
  protocol: string
  tiles: string[]
  scheme: 'xyz' | 'tms'
  minzoom: number
  maxzoom: number
  bounds: [number, number, number, number]
  attribution: string | null
  tileSize: number
  /** 瓦片网格的坐标系：TileJSON / XYZ 约定都是 Web 墨卡托。 */
  crs: 'EPSG:3857'
}

/** TileJSON 规范的默认值。 */
const DEFAULTS = { scheme: 'xyz' as const, minzoom: 0, maxzoom: 30, bounds: [-180, -85.05112877980659, 180, 85.0511287798066] as [number, number, number, number], tileSize: 256 }

const num = (v: unknown, d: number): number => typeof v === 'number' && Number.isFinite(v) ? v : d
/** 按 TileJSON 字段读一份服务描述（tilejson 文档或位置 options 同一写法）；地址模板另给时以另给的为准。 */
export function describeTiles(protocol: string, raw: Record<string, unknown>, templates?: string[]): { service: TileService; problems: string[] } {
  const problems: string[] = []
  const tiles = templates ?? (Array.isArray(raw.tiles) ? raw.tiles.filter((t): t is string => typeof t === 'string') : [])
  if (!tiles.length) problems.push('服务描述里没有瓦片地址（tiles）')
  const b = Array.isArray(raw.bounds) && raw.bounds.length === 4 && raw.bounds.every((x) => typeof x === 'number' && Number.isFinite(x)) ? raw.bounds as [number, number, number, number] : DEFAULTS.bounds
  const scheme = raw.scheme === 'tms' || protocol === 'tms' ? 'tms' : 'xyz'
  const minzoom = num(raw.minzoom, DEFAULTS.minzoom), maxzoom = num(raw.maxzoom, DEFAULTS.maxzoom)
  if (minzoom > maxzoom) problems.push(`最小缩放 ${minzoom} 大于最大缩放 ${maxzoom}`)
  if (typeof raw.attribution !== 'string' || !raw.attribution.trim()) problems.push('服务没写署名（attribution）：显示时要由用户补上来源说明')
  return { service: { protocol, tiles, scheme, minzoom, maxzoom, bounds: b, attribution: typeof raw.attribution === 'string' && raw.attribution.trim() ? raw.attribution : null, tileSize: num(raw.tileSize, DEFAULTS.tileSize), crs: 'EPSG:3857' }, problems }
}

/** 子域名轮换：模板里的 {s} 按 subdomains 展开成多份（TileJSON 的 tiles 数组就是这个意思）。 */
export const expandSubdomains = (template: string, subdomains: unknown): string[] => {
  if (!template.includes('{s}')) return [template]
  const list = Array.isArray(subdomains) ? subdomains.filter((x): x is string => typeof x === 'string') : typeof subdomains === 'string' ? subdomains.split('') : ['a', 'b', 'c']
  return list.map((s) => template.replaceAll('{s}', s))
}

export const buildTiles: Builder = async (ctx, _key, src) => {
  const loc = src.location
  if (loc?.kind !== 'service') throw new Error('瓦片服务读取器只读在线服务位置')
  let raw: Record<string, unknown> = { ...(loc.options ?? {}) }
  let templates: string[] | undefined
  if (loc.protocol === 'tilejson') {
    // 原件表里的 TileJSON 文档（导入时取到的那一份）
    let doc: unknown
    try { doc = JSON.parse(new TextDecoder().decode(await bytesOf(ctx, src.entry))) } catch (error) { throw new Error(`TileJSON 读不出：${error instanceof Error ? error.message : String(error)}`, { cause: error }) }
    if (!doc || typeof doc !== 'object' || Array.isArray(doc)) throw new Error('TileJSON 不是一个 JSON 对象')
    raw = doc as Record<string, unknown>
  } else templates = expandSubdomains(loc.url, raw.subdomains)
  const { service, problems } = describeTiles(loc.protocol, raw, templates)
  return { items: [{ key: 'tiles', name: 'tiles', kind: `${loc.protocol === 'tilejson' ? 'TileJSON' : service.scheme.toUpperCase()} 在线瓦片`, what: 'picture', count: null, detail: { service } }], problems, root: loc.protocol === 'tilejson' ? raw : {} }
}
