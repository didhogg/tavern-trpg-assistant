// 画布 / 详情 / 清单共用（UNIT 3；从 layers.ts 原样挪出来，行数超限）：要素的键 = 「图层编号/要素编号」。
import { readPointIcon, type PointIcon } from './point-icon'
import type { Geometry, MultiPolygon, Polygon, Position } from 'geojson'
import { areaGeometry, mapArea } from './spatial'
import { effectiveIcon, type IconLevel } from './icon-resolve'
import { LOOSE, folderLabel, folderOf, type Folder } from './folders'
import { featureCategory, featureName, featureParent, nameValue, type MapFeature, type MapLayer } from './layers'
export { UNCATEGORIZED } from './folders'
export const featureKey = (layerId: string, featureId: string): string => `${layerId}/${featureId}`
/** 按键找要素（找不到 = null）。 */
export function findFeature(layers: readonly MapLayer[], key: string): { layer: MapLayer; feature: MapFeature } | null {
  const i = key.indexOf('/')
  if (i < 0) return null
  const layer = layers.find((l) => l.id === key.slice(0, i))
  const feature = layer?.features.find((f) => f.id === key.slice(i + 1))
  return layer && feature ? { layer, feature } : null
}
/** 藏起来的键：整层 = 图层编号；一个文件夹 = 「图层编号|文件夹编号」；直接挂着的那一批 = 「图层编号|（文件夹编号）直接」；单个对象 = 对象键「图层编号/对象编号」。 */
export const hiddenKey = (layerId: string, folder?: string | null): string => (folder ? `${layerId}|${folder}` : layerId)
export const looseKey = (layerId: string, folder: Folder | null): string => hiddenKey(layerId, `${folder?.id ?? ''}${LOOSE}`)
/** 它的上级藏没藏：所在的每一级文件夹、整层，有一个藏着就算。 */
export function isPlaceHidden(hidden: ReadonlySet<string>, l: MapLayer, f: MapFeature): boolean {
  if (!hidden.size) return false
  if (hidden.has(l.id)) return true
  const at = folderOf(l, f)
  if (hidden.has(looseKey(l.id, at))) return true
  for (let x = at; x; x = x.parent) if (hidden.has(hiddenKey(l.id, x.id))) return true
  return false
}
/** 这个对象画不画：自己或上级藏着就不画。画布、点选、附近、左栏都用这一个判断。 */
export const isFeatureHidden = (hidden: ReadonlySet<string>, l: MapLayer, f: MapFeature): boolean => hidden.size > 0 && (hidden.has(featureKey(l.id, f.id)) || isPlaceHidden(hidden, l, f))

/** 单个手画要素的基础外观（设计 D03 T2，c22835b4）：放在要素属性 _style 里；没有 = 回退图层默认色与默认粗细。 */
export const FEATURE_STYLE_KEY = '_style'
export const POINT_SIZES = ['sm', 'md', 'lg'] as const
export const STROKE_WIDTHS = ['sm', 'md', 'lg'] as const
export const STROKE_STYLES = ['solid', 'dashed'] as const
export const FILL_OPACITIES = [0, 0.15, 0.3, 0.5] as const
export const BORDER_STYLES = ['solid', 'dashed', 'none'] as const
export interface FeatureStyle {
  color?: string
  /** 点的自定义图标（P8-ASSET-1，point-icon.ts）；线和面没有。 */
  icon?: PointIcon
  /** 这个点「明确不用图标」（B8，`_style.icon = { none: true }`）：只画圆点，不再往下一级找。5A 只认，写入归 5D。 */
  noIcon?: true
  pointSize?: (typeof POINT_SIZES)[number]
  strokeWidth?: (typeof STROKE_WIDTHS)[number]
  strokeStyle?: (typeof STROKE_STYLES)[number]
  fillOpacity?: (typeof FILL_OPACITIES)[number]
  borderStyle?: (typeof BORDER_STYLES)[number]
}
const oneOf = <T extends string | number>(list: readonly T[], v: unknown): T | undefined => list.find((x) => x === v)
/** 读要素的 _style：只认设计列出的键和值，别的（导入数据里碰巧同名的）一律忽略；一项都没有 = undefined。 */
export function readFeatureStyle(v: unknown): FeatureStyle | undefined {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return undefined
  const o = v as Record<string, unknown>
  const out: FeatureStyle = {}
  if (typeof o.color === 'string' && /^#[0-9a-f]{3,8}$/i.test(o.color)) out.color = o.color
  const ps = oneOf(POINT_SIZES, o.pointSize); if (ps) out.pointSize = ps
  const sw = oneOf(STROKE_WIDTHS, o.strokeWidth); if (sw) out.strokeWidth = sw
  const ss = oneOf(STROKE_STYLES, o.strokeStyle); if (ss) out.strokeStyle = ss
  const fo = oneOf(FILL_OPACITIES, o.fillOpacity); if (fo !== undefined) out.fillOpacity = fo
  const bs = oneOf(BORDER_STYLES, o.borderStyle); if (bs) out.borderStyle = bs
  const ic = readPointIcon(o.icon); if (ic) out.icon = ic
  else if (o.icon && typeof o.icon === 'object' && (o.icon as Record<string, unknown>).none === true) out.noIcon = true
  return Object.keys(out).length ? out : undefined
}

/**
 * 改一个要素的外观（右栏 / 画图工作台 / 图标共用）：和原来的 _style 逐项合并，值为 undefined 的项去掉，合并后一项都没有 = 整个 _style 去掉（undefined）。
 * 所以换颜色、换大小不会带走图标，清除图标也不会带走颜色和大小。原来 _style 里不认识的键（作者原数据碰巧同名的）原样留着不动。
 */
export function mergeFeatureStyle(existing: unknown, patch: Record<string, unknown>): Record<string, unknown> | undefined {
  const merged: Record<string, unknown> = { ...(existing && typeof existing === 'object' && !Array.isArray(existing) ? existing as Record<string, unknown> : {}), ...patch }
  for (const k of Object.keys(merged)) if (merged[k] === undefined) delete merged[k]
  return Object.keys(merged).length ? merged : undefined
}

/** 没单独设过颜色时跟着谁：它所在的那一类，没有就是这一层。name = 跟着的那一类叫什么。 */
export function followColor(l: MapLayer, f: MapFeature, layerColor: string): { color: string; name: string } { const c = folderOf(l, f); return { color: c?.color ?? layerColor, name: c?.color ? folderLabel(c) || l.name : l.name } }
/** 现在显示的颜色：自己的 → 那一类的 → 这一层的。画布、左栏、右栏、工作台都问这里。 */
export const shownColor = (l: MapLayer, f: MapFeature, layerColor: string): string => readFeatureStyle(f.properties[FEATURE_STYLE_KEY])?.color ?? followColor(l, f, layerColor).color

export interface TextLook { size: number; color: string | null }
export interface DrawItems {
  /** polygons = 每个面的外环（现有画法用）；geometry = 完整的面（含洞、多面，场景像素；空间计算用）。 */
  /** ghost = 底图上已经画着（SVG 里标出的地点）：不再画一层，点选、高亮、名字照常；drawnName = 名字也已经画着，或者作者没起名字、只有我们拼的编号：图上不写。 */
  regions: Array<{ /** 这是一个图钉带着的区块（键 = 图钉的键）：平时不画线、不写字，悬停和选中才亮。 */ own?: true; ghost?: true; drawnName?: true; key: string; layerId: string; id: string; name: string; /** 作者 / 用户给了名字；false = name 是「…（未命名）」，标注不画（没写 = 当有名字）。 */ named?: boolean; parentId?: string; polygons: Array<Array<[number, number]>>; geometry: Polygon | MultiPolygon; labelX?: number; labelY?: number; color: string; opacity: number; style?: FeatureStyle; /** 文档自己写的文字外观（FVTT 绘图文字的字号 = 场景像素、颜色）；标注按它画。 */ text?: TextLook; }>
  streets: Array<{ ghost?: true; drawnName?: true; key: string; layerId: string; id: string; name: string; type?: string; points: Array<[number, number]>; river: boolean; opacity: number; style?: FeatureStyle; /** 文档自己写的文字外观（FVTT 绘图文字的字号 = 场景像素、颜色）；标注按它画。 */ text?: TextLook; }>
  markers: Array<{ /** 图标后面垫一块自己颜色的底。 */ plate?: true; /** 图钉上写的一个字（作者给这一类写的），和字的颜色（空 = 自动）。 */ symbol?: { text: string; color: string }; ghost?: true; drawnName?: true; key: string; layerId: string; id: string; name: string; named?: boolean; categoryId: string; x: number; y: number; custom?: boolean; opacity: number; style?: FeatureStyle; /** 文档自己写的文字外观（FVTT 绘图文字的字号 = 场景像素、颜色）；标注按它画。 */ text?: TextLook; /** 统一有效图标（icon-resolve.ts）：画布只认它，不自己翻 _style。 */ icon?: PointIcon; iconLevel?: IconLevel }>
}
/** 属性里的 _text（读取器登记的文字外观，views.ts 写入）：{ size, color }；不合格 = 没有。 */
export function textLookOf(v: unknown): TextLook | null {
  if (!v || typeof v !== 'object') return null
  const o = v as Record<string, unknown>
  return typeof o.size === 'number' && o.size > 0 ? { size: o.size, color: typeof o.color === 'string' && /^#[0-9a-f]{6}$/i.test(o.color) ? o.color : null } : null
}
/** 几何集合拆成一件件（作者写在一起的几条墙、几段河）：每件照自己的形状画，仍是同一个对象。 */
const partsOf = (g: Geometry): Geometry[] => (g.type === 'GeometryCollection' ? g.geometries.flatMap(partsOf) : [g])
/** 要画的东西（场景像素）：藏起来的层 / 分类不出；toPx = 这一层的坐标换算（画不了的层调用方不传进来）。 */
export function drawItems(layers: ReadonlyArray<{ layer: MapLayer; toPx: (x: number, y: number) => [number, number] }>, hidden: ReadonlySet<string>): DrawItems {
  const out: DrawItems = { regions: [], streets: [], markers: [] }
  for (const { layer: l, toPx } of layers) {
    if (hidden.has(l.id)) continue
    const opacity = typeof l.style.opacity === 'number' ? Math.min(1, Math.max(0.05, l.style.opacity)) : 1
    const color = typeof l.style.color === 'string' ? l.style.color : ''
    const pt = (p: Position): [number, number] => toPx(p[0]!, p[1]!)
    const ghost = !!l.meta?.paintedByBase
    for (const f of l.features) {
      if (isFeatureHidden(hidden, l, f)) continue
      if (!f.geometry) continue
      const key = featureKey(l.id, f.id)
      const name = featureName(l, f)
      const own = readFeatureStyle(f.properties[FEATURE_STYLE_KEY])
      // 颜色：对象自己的 → 所在文件夹的（作者 / 用户给分类定的）→ 图层的
      const cat = folderOf(l, f), st = !own?.color && cat?.color ? { ...own, color: cat.color } : own
      const style = { ...(st ? { style: st } : {}), ...(ghost ? { ghost: true as const, ...(f.properties._drawnName === true ? { drawnName: true as const } : {}) } : {}) }
      const room = f.area ? areaGeometry(f.area) : null
      if (room) out.regions.push({ own: true, key, layerId: l.id, id: f.id, name, named: nameValue(l, f) !== null, polygons: (room.type === 'Polygon' ? [room.coordinates[0] ?? []] : room.coordinates.map((p) => p[0] ?? [])).map((r) => r.map(pt)), geometry: mapArea(room, (p) => pt(p)), color, opacity, ...(st ? { style: st } : {}) })
      for (const g of partsOf(f.geometry)) {
      const area = areaGeometry(g)
      const tl = textLookOf(f.properties._text)
      const look = tl ? { text: tl } : {}
      if (area) {
        const polys = area.type === 'Polygon' ? [area.coordinates[0] ?? []] : area.coordinates.map((p) => p[0] ?? [])
        const lx = f.properties.labelX, ly = f.properties.labelY
        const label = typeof lx === 'number' && typeof ly === 'number' ? toPx(lx, ly) : null
        const parentId = featureParent(l, f)
        out.regions.push({ key, layerId: l.id, id: f.id, name, named: nameValue(l, f) !== null, ...(parentId ? { parentId } : {}), polygons: polys.map((r) => r.map(pt)), geometry: mapArea(area, (p) => pt(p)), ...(label ? { labelX: label[0], labelY: label[1] } : {}), color, opacity, ...style, ...look })
      } else if (g.type === 'LineString' || g.type === 'MultiLineString') {
        const lines = g.type === 'LineString' ? [g.coordinates] : g.coordinates
        const type = featureCategory(l, f) ?? undefined
        lines.forEach((line, i) => out.streets.push({ key, layerId: l.id, id: lines.length > 1 ? `${f.id}#${i}` : f.id, name: nameValue(l, f) ?? '', ...(type ? { type } : {}), points: line.map(pt), river: l.kind === 'river', opacity, ...style, ...look }))
      } else if (g.type === 'Point' || g.type === 'MultiPoint') {
        const pts = g.type === 'Point' ? [g.coordinates] : g.coordinates
        const eff = effectiveIcon(l, f)
        const iconPart = eff ? { icon: eff.icon, iconLevel: eff.level, ...(eff.level === 'origin' && l.meta?.icons?.plate ? { plate: true as const } : {}) } : {}
        for (const p of pts) { const [x, y] = pt(p); out.markers.push({ key, layerId: l.id, id: f.id, name, named: nameValue(l, f) !== null, categoryId: featureCategory(l, f) ?? '', x, y, ...(f.properties.custom === true ? { custom: true } : {}), opacity, ...style, ...look, ...iconPart, ...(!eff && cat?.symbol ? { symbol: { text: cat.symbol, color: cat.symbolColor ?? '' } } : {}) }) }
      }
      }
    }
  }
  return out
}
