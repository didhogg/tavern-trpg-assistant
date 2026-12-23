// uMap 工程（.umap，P8-rendering 单元 1）：一个文件 = 一张地图。底图 tilelayer、叠在上面的 overlay、layers 里每层一份 GeoJSON。
//   字段照 uMap 自己的导出（github.com/umap-project/umap，字段登记 umap/static/umap/js/modules/schema.js）：
//     tilelayer / overlay：url_template、minZoom、maxZoom、tms、attribution、opacity；layers[]._umap_options：id、name、displayOnLoad、remoteData、外观；
//     要素 properties._umap_options：外观，缺的往上一级找（要素 → 图层 → 工程）。
//   最外层的 geometry 是作者打开地图时的视野中心（配着 zoom 用），不是地点。图标写的是站内相对地址，用工程自己的 uri 补全。
import type { CatalogItem } from '../types'
import { isObj } from '../formats'
import { describeTiles, expandSubdomains } from '../builders/tiles'
import { featureLayer, type JsonRead } from './json'

type Doc = Record<string, unknown>
const obj = (v: unknown): Doc => (isObj(v) ? v : {})
const text = (v: unknown): string => (typeof v === 'string' ? v.trim() : '')
/** CSS 颜色名换成 #rrggbb；换不了 = 不给（用默认色）。 */
export type ColorOf = (css: string) => string | null

/** 一张链接底图；没写地址（用网站默认底图、没有叠加层）= null。 */
function tileItem(key: 'tilelayer' | 'overlay', raw: unknown, name: string, order: number): CatalogItem | null {
  const t = obj(raw), url = text(t.url_template)
  if (!url) return null
  const { service, problems } = describeTiles(t.tms === true ? 'tms' : 'xyz', { minzoom: t.minZoom, maxzoom: t.maxZoom, ...(text(t.attribution) ? { attribution: text(t.attribution) } : {}) }, expandSubdomains(url, undefined))
  const opacity = typeof t.opacity === 'number' ? t.opacity : typeof t.opacity === 'string' && t.opacity.trim() ? Number(t.opacity) : NaN
  return { key, name: text(t.name) || name, kind: `${service.scheme.toUpperCase()} 在线瓦片`, what: 'picture', count: null, detail: { service, baseOrder: order, ...(Number.isFinite(opacity) ? { opacity: Math.min(1, Math.max(0, opacity)) } : {}) }, ...(problems.length ? { problems } : {}) }
}

/** 作者写的外观（颜色、线宽、填充、图标）→ 要素外观的档位；没写的不给。 */
function styleOf(layers: readonly Doc[], colorOf: ColorOf): Doc | undefined {
  const pick = (k: string): unknown => layers.map((o) => o[k]).find((v) => v !== undefined && v !== null && v !== '')
  const out: Doc = {}
  const color = text(pick('color')), hex = color ? colorOf(color) : null
  if (hex) out.color = hex
  const weight = Number(pick('weight'))
  if (weight > 0) out.strokeWidth = weight <= 2.5 ? 'sm' : weight <= 4.5 ? 'md' : 'lg'
  if (text(pick('dashArray'))) out.strokeStyle = 'dashed'
  if (pick('fill') === false) out.fillOpacity = 0
  else { const f = Number(pick('fillOpacity')); if (pick('fillOpacity') !== undefined && Number.isFinite(f)) out.fillOpacity = [0, 0.15, 0.3, 0.5].reduce((a, b) => (Math.abs(b - f) < Math.abs(a - f) ? b : a)) }
  if (pick('stroke') === false) out.borderStyle = 'none'
  return Object.keys(out).length ? out : undefined
}

export function readUmap(raw: Doc, colorOf: ColorOf): JsonRead {
  const map = obj(raw.properties), uri = text(raw.uri), items: CatalogItem[] = [], problems: string[] = []
  const objects: JsonRead['objects'] = new Map()
  const over = tileItem('overlay', map.overlay, '叠加底图', 0), base = tileItem('tilelayer', map.tilelayer, '底图', 1)
  for (const it of [over, base]) if (it) items.push(it)
  if (!base) problems.push('工程没写底图（用的是网站自己的默认底图），这张图没有底图')
  const used = new Set<string>(items.map((i) => i.key))
  for (const [i, l] of (raw.layers as unknown[]).entries()) {
    const layer = obj(l), own = { ...obj(layer.properties), ...obj(layer._umap_options), ...obj(layer._storage) }
    const id = typeof own.id === 'string' || typeof own.id === 'number' ? String(own.id) : ''
    const key = id && !used.has(id) ? id : `layer-${i}`
    used.add(key)
    const name = text(own.name) || `图层 ${i + 1}`
    const features = (Array.isArray(layer.features) ? layer.features : []).map((f): unknown => {
      if (!isObj(f)) return f
      const p = obj(f.properties), mine = { ...obj(p._umap_options), ...obj(p._storage_options) }
      const style = styleOf([mine, own, map], colorOf)
      const icon = [mine, own, map].map((o) => text(o.iconUrl)).find(Boolean)
      let href = ''
      // 相对地址用工程自己的网址补全；地址里带变量（{…}）的是按别的字段取值，补不出来
      if (icon && !icon.includes('{')) { try { href = new URL(icon, uri || undefined).href } catch { href = '' } }
      return { ...f, properties: { ...p, ...(style ? { _style: style } : {}), ...(href ? { _iconUrl: href } : {}) } }
    })
    const got = featureLayer(key, name, features, l, { naming: { field: 'name', by: 'format' }, treeOrder: i, frame: 'EPSG:4326', ...(own.displayOnLoad === false ? { visible: false } : {}), ...(features.some((f) => isObj(f) && !!obj(f.properties)._iconUrl) ? { iconPath: ['_iconUrl'], iconPlate: true } : {}) })
    const remote = text(obj(own.remoteData).url)
    if (remote) got.item.problems = [`这一层的内容在另一个网址（${remote.split(/[?#]/)[0]}），文件里没有，没读到`]
    items.push(got.item); objects.set(key, got.objects)
  }
  const { layers: _l, ...root } = raw, lim = obj(map.limitBounds), range = ['west', 'south', 'east', 'north'].map((k) => (lim[k] === undefined || lim[k] === '' ? NaN : Number(lim[k])))
  // range = 作者限定的地图范围（limitBounds 四边都写了才算）
  return { items, objects, root: { ...root, title: text(map.name), ...(range.every(Number.isFinite) ? { range } : {}) }, problems }
}
