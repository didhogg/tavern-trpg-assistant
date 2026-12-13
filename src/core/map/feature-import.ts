// 导入转换（P8 UNIT 3，执行文档 §3）：现成解析器读出来的东西 → 合同（场景底图 + layers[]）。
//   tavern-map 包（tavern-map/layer-source 认包、layer-import 解析 Fandom / MapGenie、layer-backup 读备份）→ packageToMap
//   GIS 文件（tavern-map/overlay-read 读成表、overlay-detect 认列）→ tableToLayers
// 坐标：图片包 0..1 × 图宽高；网墨卡托瓦片包 = 世界坐标按 coords.ts mercatorFrame 换成场景像素（同 P8-0 §4 的换算，深水城 1016 点实测对上）。
// 要素属性原样（tavern-map 的字段名不改），只把坐标拿出来放进几何。
import type { Feature, Geometry, Position } from 'geojson'
import type { LayerLink, LayerMapPackage, LayerMarker, LayerTileConfig } from './tavern-map/layer-types'
type Row = Record<string, unknown>
import type { BackupPersonal } from './tavern-map/layer-backup'
import type { ParsedTable } from './tavern-map/overlay-read'
import { detectFields } from './tavern-map/overlay-detect'
import { mercatorFrame, worldToLngLat, worldToPixel } from './mercator'
import { boundsOf, collection, kindLabel, mapGeometry, type LayerFields, type LayerInput, type LayerKind, type LayerSpace, type LayerStyle } from './layers'

/** tavern-map 自建图钉的分类 / 分组（tavern-map layer-pin-store.ts、layer-map.ts CUSTOM_PIN_CATEGORY / CUSTOM_PIN_GROUP 原值）：有自建图钉时补进分类表，同 tavern-map effectiveCategoryList。 */
const CUSTOM_PIN_CATEGORY = { id: 'tavern-map:custom-pin', name: '我的图钉', groupId: 'tavern-map:custom-pin-group', color: '#e9a15b', order: 9999 }
const CUSTOM_PIN_GROUP = { id: 'tavern-map:custom-pin-group', name: '我的', order: 9998 }

/** 一层待写的数据（编号、所属图由落地时给）。 */
export type LayerDraft = Omit<LayerInput, 'id' | 'scene'>

/** 包里的底图：图片（字节由调用方存进图片表）/ 瓦片（在线地址或包里瓦片文件）/ 没有。 */
export type PackageBase =
  | { kind: 'image'; blob: Blob; name: string }
  | { kind: 'tiles'; tiles: LayerTileConfig; files: Record<string, Blob> }
  | null

export interface PackageMap {
  name: string
  width: number
  height: number
  base: PackageBase
  /** 底图为什么没进来（例：格子瓦片还不能显示）；null = 正常。 */
  baseNote: string | null
  layers: LayerDraft[]
  /** 图标图集 / 图标字体（MapGenie 原图标），字节由调用方存进图片表，样式里记地址。 */
  icons: { atlas?: { blob: Blob; frames: Record<string, unknown> }; font?: { blob: Blob; family: string; glyphs: Record<string, string> } }
  counts: { places: number; regions: number; roads: number; customPins: number; movedPins: number }
  /** 包里校准过的网格（tavern-map LayerGridConfig 原样，0..1 坐标；UNIT 4 读进官方 Scene.grid）。 */
  grid?: NonNullable<LayerMapPackage['grid']>
}

/** tavern-map 包 → 一张场景的东西。personal = 备份包里的个人数据：图钉（自建的、挪过的；驾驶员 12-12）、挂在地点上的改过的来源文字、补的链接；
 * 7b 补上：个人笔记（地点 / 区块 / 道路，记成 personalNote，collectNotes 写成手写笔记）、网页抓取文字（记在链接的 text 上，tavern-map 同样）。AI 勾选等 UNIT 9。
 * 网墨卡托瓦片包：数据跟着它自己的瓦片底图 = 场景像素（默认）；放进别的图（或只要数据）= 经纬度（lnglat），换算精确，到了网墨卡托底图上照样对得上。 */
export function packageToMap(pkg: LayerMapPackage, personal: BackupPersonal | null = null, opts: { mercator?: 'px' | 'lnglat' } = {}): PackageMap {
  let toPx: (x: number, y: number) => [number, number]
  let width: number, height: number
  let base: PackageBase = null
  let baseNote: string | null = null
  let space: LayerSpace = 'px'
  const tile = pkg.kind === 'tiles' ? pkg.tile : undefined
  if (tile && tile.projection === 'webmercator' && tile.worldBounds) {
    const f = mercatorFrame(tile)
    width = (tile.worldBounds.maxX - tile.worldBounds.minX) * f.scale
    height = (tile.worldBounds.maxY - tile.worldBounds.minY) * f.scale
    toPx = opts.mercator === 'lnglat' ? (x, y) => worldToLngLat(x, y) : (x, y) => { const p = worldToPixel(f, x, y); return [p.x, p.y] }
    space = opts.mercator === 'lnglat' ? 'lnglat' : 'px'
    const { template, ...rest } = tile
    base = { kind: 'tiles', tiles: { ...rest, template: pkg.tileFiles && Object.keys(pkg.tileFiles).length ? template : '' }, files: pkg.tileFiles ?? {} }
    if (!base.tiles.template && !base.tiles.remoteTemplate && !Object.keys(base.files).length) { base = null; baseNote = '包里没有瓦片，也没有在线地址' }
  } else {
    width = pkg.width || 1
    height = pkg.height || 1
    toPx = (x, y) => [x * width, y * height]
    if (tile) baseNote = '这种瓦片（不是网墨卡托，或缺范围）还不能显示，只导入数据'
    else if (pkg.image) base = { kind: 'image', blob: pkg.image, name: pkg.imageName ?? `${pkg.name}.png` }
  }

  // 图钉：挪过的用新位置；自建的加进地点层（custom: true）
  const pins = personal?.pins
  const moved = pins?.overrides ?? {}
  const markers: LayerMarker[] = [...pkg.markers.map((m) => (moved[m.id] ? { ...m, x: moved[m.id]!.x, y: moved[m.id]!.y } : m)), ...(pins?.customPins ?? [])]
  const edited = personal?.sources ?? {}
  const added = personal?.links ?? {}
  const notes = personal?.notes ?? {}
  // 抓取文字：导入的来源链接按「地点:链接」记，用户链接按网址记（tavern-map BackupPersonal）
  const textOf = (id: string, l: LayerLink): LayerLink => { const t = personal?.sourceLinkText?.[`${id}:${l.id}`]?.text ?? personal?.linkTexts?.[l.url]; return t && !l.text ? { ...l, text: t } : l }
  const mine = (key: string): Row => (notes[key]?.trim() ? { personalNote: notes[key] } : {})
  const place = (m: LayerMarker): Feature => {
    const { id, x, y, ...props } = m
    const links = [...(props.links ?? []), ...(added[id] ?? [])].map((l) => textOf(id, l))
    const sourceLinks = props.sourceLinks?.map((l) => textOf(id, l))
    return { type: 'Feature', id, geometry: { type: 'Point', coordinates: toPx(x, y) }, properties: { ...props, ...(sourceLinks ? { sourceLinks } : {}), ...(links.length ? { links } : {}), ...(edited[id] ? { sourceText: edited[id] } : {}), ...mine(id) } }
  }
  const ring = (r: Array<[number, number]>): Position[] => { const out = r.map(([x, y]) => toPx(x, y)); const a = out[0], b = out[out.length - 1]; if (a && b && (a[0] !== b[0] || a[1] !== b[1])) out.push([...a]); return out }
  const source = { kind: pkg.source, key: pkg.sourceKey ?? pkg.id, ...(pkg.sourceLabel ? { label: pkg.sourceLabel } : {}), ...(pkg.sourceUrl ? { url: pkg.sourceUrl } : {}) }
  const layers: LayerDraft[] = []
  if (markers.length) {
    const custom = (pins?.customPins?.length ?? 0) > 0
    const style: LayerStyle = {
      categories: custom && !pkg.categories.some((c) => c.id === CUSTOM_PIN_CATEGORY.id) ? [...pkg.categories, CUSTOM_PIN_CATEGORY] : pkg.categories,
      groups: custom && !pkg.groups.some((g) => g.id === CUSTOM_PIN_GROUP.id) ? [...pkg.groups, CUSTOM_PIN_GROUP] : pkg.groups,
    }
    layers.push({ name: kindLabel('place'), kind: 'place', space, data: collection(markers.map(place)), fields: { name: 'name', category: 'categoryId', parent: 'regionId' }, style, source: { ...source, key: `${source.key}#place` } })
  }
  if (pkg.regions.length) {
    layers.push({
      name: kindLabel('region'), kind: 'region', space, fields: { name: 'name', parent: 'parentId' }, source: { ...source, key: `${source.key}#region` },
      data: collection(pkg.regions.map(({ id, polygons, labelX, labelY, ...props }) => {
        const label = labelX !== undefined && labelY !== undefined ? toPx(labelX, labelY) : null
        // （经纬度时 labelX / labelY 也是经纬度，和几何同一种坐标）
        return { type: 'Feature', id, geometry: polygons.length === 1 ? { type: 'Polygon', coordinates: [ring(polygons[0]!)] } : { type: 'MultiPolygon', coordinates: polygons.map((r) => [ring(r)]) }, properties: { ...props, ...(label ? { labelX: label[0], labelY: label[1] } : {}), ...mine(`region:${id}`) } }
      })),
    })
  }
  if (pkg.streets?.length) {
    layers.push({
      name: kindLabel('road'), kind: 'road', space, fields: { name: 'name', category: 'type' }, source: { ...source, key: `${source.key}#road` },
      data: collection(pkg.streets.map(({ id, points, ...props }) => ({ type: 'Feature', id, geometry: { type: 'LineString', coordinates: points.map(([x, y]) => toPx(x, y)) }, properties: { ...props, ...mine(`road:${id}`) } }))),
    })
  }
  return {
    name: pkg.name, width, height, base, baseNote, layers,
    ...(pkg.grid ? { grid: pkg.grid } : {}),
    icons: {
      ...(pkg.iconAtlas ? { atlas: { blob: pkg.iconAtlas.image, frames: pkg.iconAtlas.frames as unknown as Record<string, unknown> } } : {}),
      ...(pkg.iconFont ? { font: { blob: pkg.iconFont.data, family: pkg.iconFont.family, glyphs: pkg.iconFont.glyphs } } : {}),
    },
    counts: { places: pkg.markers.length, regions: pkg.regions.length, roads: pkg.streets?.length ?? 0, customPins: pins?.customPins?.length ?? 0, movedPins: Object.keys(moved).length },
  }
}

// ───────── GIS 文件 ─────────

/** 怎么对到底图上：raw = 原样（文件就是像素）；fit = 按外框等比铺满底图；geo = 按经纬度（只在网墨卡托瓦片底图上）。 */
export type AlignMode = 'raw' | 'fit' | 'geo'
export interface TableLayerPlan {
  name: string
  kind: LayerKind
  count: number
  fields: LayerFields
  /** 看着像经纬度（外框在 ±180 / ±90 里，或格式本身就是地理格式）。 */
  geographic: boolean
}
const GEO_FORMATS = new Set(['kml', 'kmz', 'gpx'])
const family = (g: Geometry | null): LayerKind | null => {
  if (!g) return null
  if (g.type === 'Point' || g.type === 'MultiPoint') return 'place'
  if (g.type === 'LineString' || g.type === 'MultiLineString') return 'road'
  if (g.type === 'Polygon' || g.type === 'MultiPolygon') return 'region'
  return 'custom'
}
const num = (v: unknown): number | null => { const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() ? Number(v) : NaN; return Number.isFinite(n) ? n : null }

/** 表里每行的几何：GeoJSON 系自带；CSV 用经纬度列，没有就用 x / y 列（像素）。 */
export function tableGeometries(table: ParsedTable): Array<Geometry | null> {
  if (table.geometries) return table.geometries
  const { fields } = detectFields(table.columns, table.rows)
  const lower = new Map(table.columns.map((c) => [c.toLowerCase(), c]))
  const xc = fields.lng ?? lower.get('x'), yc = fields.lat ?? lower.get('y')
  return table.rows.map((r) => { const x = xc ? num(r[xc]) : null, y = yc ? num(r[yc]) : null; return x !== null && y !== null ? { type: 'Point', coordinates: [x, y] } : null })
}

/** 看一张表能出几层（按几何分：面 → 区块、线 → 道路、点 → 地点），给导入预览。 */
export function planTable(table: ParsedTable, baseName: string): TableLayerPlan[] {
  const geoms = tableGeometries(table)
  const groups = new Map<LayerKind, number>()
  geoms.forEach((g) => { const k = family(g); if (k) groups.set(k, (groups.get(k) ?? 0) + 1) })
  const { fields } = detectFields(table.columns, table.rows)
  const b = boundsOf(geoms.map((geometry) => ({ geometry })))
  const geographic = (!!table.format && GEO_FORMATS.has(table.format)) || (!!b && b.minX >= -180 && b.maxX <= 180 && b.minY >= -90 && b.maxY <= 90 && (b.maxX - b.minX) < 360 && !(table.type === 'csv' && !fields.lng))
  const many = groups.size > 1
  return [...groups].map(([kind, count]) => ({
    name: many ? `${baseName} · ${kindLabel(kind)}` : baseName, kind, count, geographic,
    fields: { ...(fields.name ? { name: fields.name } : {}), ...(fields.category ? { category: fields.category } : {}) },
  }))
}

/** 底图的范围（场景像素）和它是不是网墨卡托瓦片（能直接放经纬度）。null = 没底图（只要数据）。 */
export interface AlignTarget { width: number; height: number; mercator: boolean }

/** 默认对齐方式：经纬度 + 网墨卡托底图 = 按经纬度；经纬度或没有底图以外的 = 铺满；像素 = 原样。 */
export function defaultAlign(plan: Pick<TableLayerPlan, 'geographic'>, target: AlignTarget | null): AlignMode {
  if (!plan.geographic) return 'raw'
  if (!target || target.mercator) return 'geo'
  return 'fit'
}

/** 一张表 → 几层（按 planTable 的分法）。flip = 上下翻转（经纬度铺满时默认翻：北在上）。 */
export function tableToLayers(table: ParsedTable, baseName: string, opts: { align: AlignMode; target: AlignTarget | null; flip?: boolean; sourceKey?: string }): LayerDraft[] {
  const geoms = tableGeometries(table)
  const plans = planTable(table, baseName)
  const geographic = plans[0]?.geographic ?? false
  const { fields } = detectFields(table.columns, table.rows)
  const idCol = fields.id
  let space: LayerSpace = 'px'
  let fn: ((p: Position) => Position) | null = null
  if (opts.align === 'geo') space = 'lnglat'
  else if (opts.align === 'fit' && opts.target) {
    const b = boundsOf(geoms.map((geometry) => ({ geometry })))
    if (b) {
      const w = Math.max(b.maxX - b.minX, 1e-9), h = Math.max(b.maxY - b.minY, 1e-9)
      const s = Math.min(opts.target.width / w, opts.target.height / h)
      const ox = (opts.target.width - w * s) / 2, oy = (opts.target.height - h * s) / 2
      const flip = opts.flip ?? geographic
      fn = (p) => [ox + (p[0]! - b.minX) * s, oy + (flip ? b.maxY - p[1]! : p[1]! - b.minY) * s]
    }
  } else if (opts.flip) {
    fn = (p) => [p[0]!, -p[1]!]
  }
  return plans.map((plan) => {
    const features: Feature[] = []
    table.rows.forEach((row, i) => {
      const g = geoms[i] ?? null
      if (family(g) !== plan.kind) return
      const id = idCol && row[idCol] !== undefined && row[idCol] !== null ? `${row[idCol]}` : `f${i + 1}`
      features.push({ type: 'Feature', id, geometry: (fn ? mapGeometry(g, fn) : g) as Geometry, properties: { ...row } })
    })
    return { name: plan.name, kind: plan.kind, space, data: collection(features), fields: plan.fields, source: { kind: table.format ?? table.type, key: `${opts.sourceKey ?? baseName}${table.part ? `#${table.part}` : ''}#${plan.kind}`, label: baseName } }
  })
}

/** 一层待写数据整体缩放（像素坐标的图片包放进别的图：包的 0..1 范围对到那张图的范围）。 */
export function scaleDraft(d: LayerDraft, sx: number, sy: number): LayerDraft {
  if (d.space === 'lnglat' || (sx === 1 && sy === 1)) return d
  return {
    ...d,
    data: collection(d.data.features.map((f) => {
      const p = { ...(f.properties ?? {}) }
      if (typeof p.labelX === 'number' && typeof p.labelY === 'number') { p.labelX *= sx; p.labelY *= sy }
      return { ...f, geometry: mapGeometry(f.geometry, (q) => [q[0]! * sx, q[1]! * sy]) as Geometry, properties: p }
    })),
  }
}
