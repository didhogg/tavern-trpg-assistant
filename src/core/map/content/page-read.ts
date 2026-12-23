// 只有界面线程读得出来的东西（P8-rendering 单元 1）：视频的尺寸、SVG 里图形的形状、WMTS 服务说明（OpenLayers 的读法要用网页的 XML 解析）。
//   读好随建缓存的请求交给后台线程（ctx.hints）。导入和「重新读取」都走这一处，重读以后不会少东西。
import { probeVideo } from '../sources/client'
import type { TileMatrix, TileService } from '../sources/builders/tiles'
import type { SourceDoc } from '../sources/records'
import type { Geometry } from 'geojson'

export type PageHint = Record<string, unknown>
/** 这份来源建缓存前要不要界面线程先读。 */
export const needsPage = (reader: string): boolean => reader in READ
/** SVG 里的一个地点（形状在图自己的像素里）。 */
export interface SvgHintPlace { id: string; tag: string; name: string; description: string; number: string; batch: number; path: string[]; drawnText: boolean; geometry: Geometry; reach: number; at: [number, number]; attrs: Record<string, string> }

const READ: Record<string, (blob: Blob) => Promise<PageHint>> = {
  video: (blob) => probeVideo(blob),
  svg: async (blob) => {
    const [{ indexSvg }, { svgSize }] = await Promise.all([import('../svg-entities'), import('./home')])
    const text = await blob.text()
    const root = new DOMParser().parseFromString(text, 'image/svg+xml').documentElement
    const size = svgSize(Object.fromEntries(Array.from(root.attributes).map((a) => [a.name, a.value])))
    if (!size) return { places: [] }
    // 图上写着的全部文字（一个字母一段的也有）连起来、去掉空格：地点的名字在里面 = 图上已经写过，不再写一遍
    const words = Array.from(root.querySelectorAll('text')).map((t) => t.textContent ?? '').join('').replace(/\s+/g, '')
    const idx = indexSvg(text, size, document.body)
    try {
      const places = (idx?.entities ?? []).flatMap((e): SvgHintPlace[] => (e.place ? [{ id: e.id, tag: e.tag, name: e.place.name, description: e.place.description, number: e.place.number, batch: e.place.batch, path: e.place.path, drawnText: e.place.drawnText, geometry: e.place.geometry, reach: Math.hypot(e.box.w, e.box.h) / 2, at: [e.box.x + e.box.w / 2, e.box.y + e.box.h / 2], attrs: e.attrs }] : []))
      return { places, size, words }
    } finally { idx?.dispose() }
  },
  wmts: async (blob) => readWmts(await blob.text()),
}

/** 读一份来源的入口文件；用不着、读不出 = undefined（读不出时后台那边照实写原因）。 */
export async function pageHint(d: Pick<SourceDoc, 'reader' | 'entry'>, blobOf: (path: string) => Promise<Blob | null>): Promise<PageHint | undefined> {
  const read = READ[d.reader]
  if (!read || typeof document === 'undefined') return undefined
  const b = await blobOf(d.entry)
  return b ? read(b) : undefined
}

const MERC_HALF = Math.PI * 6378137
/** WMTS 服务说明 → 每张能画的底图（网墨卡托、图片格式）。瓦片级别、行列次序照文件写的来。 */
export async function readWmts(text: string): Promise<{ layers: Array<{ id: string; title: string; service: TileService }>; problems: string[] }> {
  const [{ default: WMTSCapabilities }, { optionsFromCapabilities }] = await Promise.all([import('ol/format/WMTSCapabilities.js'), import('ol/source/WMTS.js')])
  const caps = new WMTSCapabilities().read(text) as { Contents?: { Layer?: Array<Record<string, unknown>>; TileMatrixSet?: Array<Record<string, unknown>> }; ServiceProvider?: { ProviderName?: string }; ServiceIdentification?: { Title?: string } } | null
  const list = caps?.Contents?.Layer ?? [], sets = caps?.Contents?.TileMatrixSet ?? []
  const problems: string[] = []
  if (!list.length) return { layers: [], problems: ['服务说明里没有图层'] }
  const mercator = (crs: unknown): boolean => /(3857|900913|3785)$/.test(String(crs))
  const layers = list.flatMap((l) => {
    const id = String(l.Identifier), title = typeof l.Title === 'string' ? l.Title : id
    const links = (l.TileMatrixSetLink ?? []) as Array<{ TileMatrixSet: string }>
    const set = links.map((k) => sets.find((s) => s.Identifier === k.TileMatrixSet)).find((s) => s && mercator(s.SupportedCRS))
    const format = ((l.Format ?? []) as string[]).find((f) => /^image\/(png|jpe?g|webp)/i.test(f))
    if (!set || !format) { problems.push(`「${title}」${set ? '不是图片瓦片' : '没有网墨卡托的瓦片'}，现在画不了`); return [] }
    const o = optionsFromCapabilities(caps!, { layer: id, matrixSet: set.Identifier, format })
    const grid = o?.tileGrid as unknown as { getResolutions(): number[]; getOrigin(z: number): number[]; getTileSize(z: number): number | number[]; getMatrixId(z: number): string } | undefined
    if (!o || !grid) { problems.push(`「${title}」的瓦片矩阵读不出来`); return [] }
    const raw = set.TileMatrix as Array<{ Identifier: string; MatrixWidth: number; MatrixHeight: number }>
    const matrix = grid.getResolutions().map((res, z): TileMatrix => {
      const [x, y] = grid.getOrigin(z) as [number, number], s = grid.getTileSize(z), mid = grid.getMatrixId(z), m = raw.find((k) => k.Identifier === mid)
      return { id: mid, res, x, y, tw: Array.isArray(s) ? s[0]! : s, th: Array.isArray(s) ? s[1]! : s, cols: m?.MatrixWidth ?? Infinity, rows: m?.MatrixHeight ?? Infinity }
    })
    const dims = (o.dimensions ?? {}) as Record<string, string>
    const fill = (u: string): string => Object.entries({ Style: String(o.style ?? ''), TileMatrixSet: String(set.Identifier), Layer: id, ...dims }).reduce((t, [k, v]) => t.replace(new RegExp(`\\{${k}\\}`, 'gi'), encodeURIComponent(v)), u)
    const tiles = (o.urls ?? []).map((u) => (o.requestEncoding === 'REST' ? fill(u).replace(/\{tilematrix\}/gi, '{TileMatrix}').replace(/\{tilerow\}/gi, '{TileRow}').replace(/\{tilecol\}/gi, '{TileCol}')
      : `${u}${u.includes('?') ? (/[?&]$/.test(u) ? '' : '&') : '?'}SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=${encodeURIComponent(id)}&STYLE=${encodeURIComponent(String(o.style ?? ''))}&FORMAT=${encodeURIComponent(format)}&TILEMATRIXSET=${encodeURIComponent(String(set.Identifier))}&TILEMATRIX={TileMatrix}&TILEROW={TileRow}&TILECOL={TileCol}${Object.entries(dims).map(([k, v]) => `&${k}=${encodeURIComponent(v)}`).join('')}`))
    if (!tiles.length) { problems.push(`「${title}」没写瓦片地址`); return [] }
    const box = l.WGS84BoundingBox as number[] | undefined
    const top = matrix[0]!, worldOf = (x: number, y: number): [number, number] => [(x / MERC_HALF) * 180, (Math.atan(Math.sinh((y / MERC_HALF) * Math.PI)) * 180) / Math.PI]
    const [w, n] = worldOf(top.x, top.y), [e, s] = Number.isFinite(top.cols) ? worldOf(top.x + top.cols * top.tw * top.res, top.y - top.rows * top.th * top.res) : [180, -85.0511287798066]
    const bounds = (box?.length === 4 && box.every(Number.isFinite) ? box : [Math.max(-180, w), Math.max(-85.0511287798066, s), Math.min(180, e), Math.min(85.0511287798066, n)]) as [number, number, number, number]
    const attribution = [caps?.ServiceProvider?.ProviderName, caps?.ServiceIdentification?.Title].find((x): x is string => typeof x === 'string' && !!x.trim()) ?? null
    return [{ id, title, service: { protocol: 'wmts', tiles, scheme: 'xyz' as const, minzoom: 0, maxzoom: matrix.length - 1, bounds, attribution, tileSize: matrix[0]!.tw, crs: 'EPSG:3857' as const, matrix } }]
  })
  return { layers, problems }
}
