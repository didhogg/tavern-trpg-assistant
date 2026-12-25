// Fandom 互动地图（P8-rendering 单元 1）：照官方说明 community.fandom.com 的 Help:Interactive Maps 读，一个文件 = 一张地图。
//   mapBounds 是图幅的两个角，不是像素尺寸；origin（左上 / 左下）+ coordinateOrder（xy / yx）说明坐标怎么写。横竖各自换算到图幅上。
//   categories：名字、颜色、图标文件或图钉上的一个字（symbol）；markers[].popup：名字、说明（wiki 写法，原样）、图片、链接（wiki 页面名，不是网址）。
import type { CatalogItem } from '../types'
import { isObj } from '../formats'
import type { JsonRead } from './json'

type Doc = Record<string, unknown>
type Pair = [number, number]
const obj = (v: unknown): Doc => (isObj(v) ? v : {})
const text = (v: unknown): string => (typeof v === 'string' ? v : '')

/** 坐标写法 → 图幅里的位置（左上角 (0, 0)，向右向下为正；单位照作者的）。官方默认：左上角原点、先 y 后 x。 */
export function fandomFrame(raw: Doc): { width: number; height: number; at: (p: Pair) => Pair } {
  const xy = raw.coordinateOrder === 'xy', up = raw.origin === 'bottom-left'
  const fix = (p: Pair): Pair => (xy ? p : [p[1], p[0]])
  const [a, b] = (raw.mapBounds as [Pair, Pair]).map(fix) as [Pair, Pair]
  const x0 = Math.min(a[0], b[0]), x1 = Math.max(a[0], b[0]), y0 = Math.min(a[1], b[1]), y1 = Math.max(a[1], b[1])
  return { width: x1 - x0, height: y1 - y0, at: (p) => { const [x, y] = fix(p); return [x - x0, up ? y1 - y : y - y0] } }
}
/** Fandom 上的文件名：去掉 File: 前缀。空格和下划线算一样、大小写不计较，由找文件的地方比。 */
export const fandomFile = (v: unknown): string => text(v).replace(/^\s*(File|文件|Image)\s*:/i, '').trim()
export const sameFile = (a: string, b: string): boolean => { const n = (s: string): string => s.replace(/[\s_]+/g, ' ').trim().toLowerCase(); return !!n(a) && n(a) === n(b) }
/** 写着的图标名和一个图片文件对不对得上：扩展名可以省。 */
export const sameImage = (file: string, name: string): boolean => sameFile(file, name) || sameFile(file.replace(/\.[^.]+$/, ''), name)
/** 这份地图写明引用的文件（底图、分类图标、标记图片）。 */
export function fandomRefs(raw: Doc): { base: string; others: string[] } {
  const list = (v: unknown): Doc[] => (Array.isArray(v) ? v.filter(isObj) : [])
  return { base: fandomFile(raw.mapImage), others: [...new Set([...list(raw.categories).map((c) => fandomFile(c.icon)), ...list(raw.markers).flatMap((m) => [fandomFile(m.icon), fandomFile(obj(m.popup).image)])].filter(Boolean))] }
}

const HEX = /^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i
/** pages = 连百科页面名一起记（_page：显示字和页面名常常不一样，词条认的是页面名）。 */
export function readFandom(raw: Doc, pages = false): JsonRead {
  const problems: string[] = [], f = fandomFrame(raw)
  if (!(f.width > 0 && f.height > 0)) throw new Error('图幅（mapBounds）的两个角重合，没法摆位置')
  const cats = (raw.categories as unknown[]).filter(isObj)
  const list = cats.map((c, i) => ({ id: String(c.id ?? i), name: text(c.name) || `分类 ${i + 1}`, color: HEX.test(text(c.color)) ? text(c.color) : '', order: i, ...(text(c.symbol) ? { symbol: text(c.symbol), ...(HEX.test(text(c.symbolColor)) ? { symbolColor: text(c.symbolColor) } : {}) } : {}), ...(fandomFile(c.icon) ? { icon: fandomFile(c.icon) } : {}) }))
  const markers = raw.markers as unknown[], good = markers.filter((m): m is Doc => isObj(m) && Array.isArray(m.position) && m.position.length === 2 && m.position.every((n) => typeof n === 'number' && Number.isFinite(n)))
  if (good.length < markers.length) problems.push(`有 ${markers.length - good.length} 个标记没写位置，没读进来`)
  const ids = good.map((m) => (typeof m.id === 'string' || typeof m.id === 'number' ? String(m.id) : '')), own = ids.every(Boolean) && new Set(ids).size === ids.length
  const value = good.map((m) => {
    const p = obj(m.popup), link = obj(p.link), { position: _p, popup: _u, ...more } = m
    const label = text(link.label) || text(link.url), image = fandomFile(p.image)
    return { type: 'Feature', geometry: { type: 'Point', coordinates: f.at(m.position as Pair) }, properties: { ...more, ...(more.categoryId !== undefined ? { categoryId: String(more.categoryId) } : {}), title: text(p.title), ...(text(p.description) ? { description: text(p.description) } : {}), ...(label ? { link: label } : {}), ...(pages ? { _page: text(link.url) } : {}), ...(image ? { image } : {}) } }
  })
  // 官方说明里还没有正式写法的两样：有内容就说出来，不当没有
  for (const [k, label] of [['paths', '路线'], ['regions', '区域']] as const) if (Array.isArray(raw[k]) && (raw[k] as unknown[]).length) problems.push(`文件里还有 ${(raw[k] as unknown[]).length} 条${label}（${k}），现在读不了`)
  const item: CatalogItem = { key: 'markers', name: 'markers', kind: 'Fandom 标记', what: 'thing', count: good.length, detail: {
    idSource: own ? 'id' : 'index', propertyKeys: [...new Set(value.flatMap((v) => Object.keys(v.properties)))], naming: { field: 'title', by: 'format' }, coords: 'pixel', pixelFrame: { width: f.width, height: f.height }, frameFill: true, // 图幅和底图的长宽比可以不同：横竖各算各的
    category: { field: 'categoryId', list }, ...(list.some((c) => c.icon) ? { categoryIconFiles: true } : {}),
  } }
  const { markers: _m, ...root } = raw
  return { items: [item], objects: new Map([['markers', value.map((v, i) => ({ id: own ? ids[i]! : `#${i}`, value: v }))]]), root: { ...root, frame: { width: f.width, height: f.height }, wantBase: fandomFile(raw.mapImage) }, problems }
}
