// 复制到其他地图的纯计算（P8-5D 步骤 5，设计 §11A；执行规划 §0.2 第 7 条、§6.2）：点、线、面可以跨图复制，图块不行（图块只能在同一张图复制）。
//   这里只算：哪些能复制、不能的写原因、两张图能不能按原坐标放、对不上时整组怎么落点和缩放、复制出的要素长什么样。
//   不碰界面和存储；写入走 stores/map.ts（一次提交、一步撤销、失败整批不写）。
import type { Feature, Geometry, Position } from 'geojson'
import { FEATURE_FLAG, FEATURE_STYLE_KEY } from './layers'
import { REL_FIELDS, readKeys } from './relations'

/** 纯数据副本（界面里读到的对象常是响应式代理，structuredClone 克隆不了；这里只有 JSON 能表达的数据）。 */
export const plain = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T
export type CopyGeom = 'point' | 'line' | 'area'
/** 要复制的一件：形状已经换成「场景像素」；换不出来（这一层的坐标对不回场景）= px 为 null。 */
/** 来源这个对象「现在画成什么样」里，来自图层 / 分类 / 地图自带的那部分：复制到别的图层后这些规则不再跟着走，所以连同显示结果一起写进副本自己的外观。 */
export interface CopyDisplay { icon?: unknown; pointSize?: string; color?: string }
export interface CopyItem { key: string; geom: CopyGeom; name: string; category: string | null; props: Record<string, unknown>; px: Geometry | null; srcLayerName: string; srcLayerId: string; display?: CopyDisplay }
/** 一张图的一个楼层：场景编号、楼层、场景像素宽高、一格多少像素（没校准 = null）。 */
export interface Frame { scene: string; level: string | null; w: number; h: number; grid: number | null }
export interface Pt { x: number; y: number }

/** 两张图的关系：同一个场景的不同楼层 = 坐标一样（按原坐标放）；其余坐标不可比（点图放下）。 */
export interface Relation {
  /** true = 按原坐标自动放。 */
  same: boolean
  /** 不可比时的大小选项：按格（两边网格都校准了）/ 按像素（总是可用）。 */
  sizes: Array<'grid' | 'px'>
}
export function relationOf(src: Frame, dst: Frame): Relation {
  const same = src.scene === dst.scene
  return { same, sizes: same ? ['px'] : dst.grid && src.grid ? ['grid', 'px'] : ['px'] }
}
/** 缩放倍数：按格 = 目标一格 / 来源一格；按像素 = 1。 */
export const scaleOf = (src: Frame, dst: Frame, size: 'grid' | 'px'): number => (size === 'grid' && src.grid && dst.grid ? dst.grid / src.grid : 1)

function eachPos(g: Geometry, fn: (p: Position) => void): void {
  if (g.type === 'GeometryCollection') { g.geometries.forEach((m) => eachPos(m, fn)); return }
  const rec = (n: unknown): void => { if (Array.isArray(n) && typeof n[0] === 'number') fn(n as Position); else if (Array.isArray(n)) n.forEach(rec) }
  rec(g.coordinates)
}
/** 把几何里每个坐标换一遍（保留第三位高度等额外值）。 */
export function mapPx(g: Geometry, fn: (x: number, y: number) => [number, number]): Geometry {
  if (g.type === 'GeometryCollection') return { ...g, geometries: g.geometries.map((m) => mapPx(m, fn)) }
  const rec = (n: unknown): unknown => (Array.isArray(n) && typeof n[0] === 'number' ? (() => { const [x, y] = fn(n[0] as number, n[1] as number); return [x, y, ...(n as number[]).slice(2)] })() : Array.isArray(n) ? n.map(rec) : n)
  return { ...g, coordinates: rec(g.coordinates) } as Geometry
}
export function boundsOf(gs: readonly Geometry[]): { x0: number; y0: number; x1: number; y1: number } | null {
  let b: { x0: number; y0: number; x1: number; y1: number } | null = null
  for (const g of gs) eachPos(g, (p) => { const x = p[0]!, y = p[1]!; b = b ? { x0: Math.min(b.x0, x), y0: Math.min(b.y0, y), x1: Math.max(b.x1, x), y1: Math.max(b.y1, y) } : { x0: x, y0: y, x1: x, y1: y } })
  return b
}

export interface Planned { item: CopyItem; geometry: Geometry }
export interface Skipped { key: string; name: string; why: string }
export interface CopyPlan {
  planned: Planned[]
  skipped: Skipped[]
  /** 整批不能提交的原因（落点超出图边界、没有可复制的对象…）；null = 可以。 */
  blocked: string | null
  /** 不可比的两张图还没点落点：预览整组跟着光标走，点一下才算。 */
  needsPoint: boolean
  /** 整组中心（来源场景像素）；预览跟光标用。 */
  center: Pt | null
  scale: number
}
/**
 * 算一次复制：
 *   · 能对上（同一场景）：形状原样，不动一个坐标；
 *   · 对不上：整组以中心为锚点放到 at，整组一起按 scale 缩放（彼此距离和方向不变）；at 没给 = needsPoint。
 * 超出目标图边界、形状有非有限数都不提交（不偷偷裁掉或挪位置）。
 */
export function planCopy(items: readonly CopyItem[], src: Frame, dst: Frame, o: { size: 'grid' | 'px'; at: Pt | null }): CopyPlan {
  const skipped: Skipped[] = []
  const usable: CopyItem[] = []
  for (const it of items) {
    if (!it.px) skipped.push({ key: it.key, name: it.name, why: '这一层的坐标对不回场景，暂时不能复制' })
    else usable.push(it)
  }
  const none = (blocked: string | null): CopyPlan => ({ planned: [], skipped, blocked, needsPoint: false, center: null, scale: 1 })
  if (!usable.length) return none('没有可以复制的对象')
  const rel = relationOf(src, dst)
  const b = boundsOf(usable.map((u) => u.px!))
  if (!b) return none('没有可以复制的对象')
  const center = { x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2 }
  const scale = rel.same ? 1 : scaleOf(src, dst, o.size)
  if (!rel.same && !o.at) return { planned: usable.map((u) => ({ item: u, geometry: u.px! })), skipped, blocked: null, needsPoint: true, center, scale }
  const fn = rel.same ? (x: number, y: number): [number, number] => [x, y] : (x: number, y: number): [number, number] => [o.at!.x + (x - center.x) * scale, o.at!.y + (y - center.y) * scale]
  const planned = usable.map((u) => ({ item: u, geometry: mapPx(u.px!, fn) }))
  let bad: string | null = null
  for (const p of planned) eachPos(p.geometry, (q) => {
    if (!Number.isFinite(q[0]!) || !Number.isFinite(q[1]!)) bad = '有对象换算后不是有效坐标，没有复制'
    else if (!bad && (q[0]! < 0 || q[1]! < 0 || q[0]! > dst.w || q[1]! > dst.h)) bad = '放到这里会超出目标地图的边界，请换个落点或换成按像素'
  })
  return { planned: bad ? [] : planned, skipped, blocked: bad, needsPoint: false, center, scale }
}

/**
 * 复制出的新要素：形状换成算好的；名字、类型、外观和其余属性保留。
 *   · 目标层的名称 / 类型列名可能不同：来源自己的名称 / 类型列不再带；来源里另一个恰好和目标列同名的无关属性不覆盖，改名成「原名（来源）」留着；
 *   · 关联：relatedPlaces 里指着「这次一起复制的对象」的换成它的副本（rel：旧键 → 新键），指着没复制的保持原样（仍指回原对象，可追溯）；
 *   · 外观：来源图层 / 分类 / 地图自带带来的图标和颜色，烘进副本自己的外观（副本自己已有的优先），复制出去不丢图标；
 *   · 来源：副本记一笔「复制自」（图层名 + 原要素键）；插件自己记的原形状标记不带。
 */
export function copiedFeature(item: CopyItem, geometry: Geometry, id: string, into: { name: string; category?: string }, drop: readonly string[], ctx: { rel?: ReadonlyMap<string, string>; /** false = 副本和来源在同一个图层里，图层 / 分类规则照样管它，不用烘进外观。 */ bake?: boolean } = {}): Feature {
  const wanted = [into.name, ...(into.category ? [into.category] : [])]
  const kept: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(item.props)) { if (k === FEATURE_FLAG || drop.includes(k)) continue; kept[k] = plain(v) }
  const props = makeRoom(kept, wanted) // 目标的名称 / 类型列被无关属性占着的，那些属性改名留着（不覆盖）
  props[into.name] = item.name
  if (into.category && item.category) props[into.category] = item.category
  if (ctx.rel?.size && Array.isArray(props[REL_FIELDS.places])) props[REL_FIELDS.places] = readKeys(props[REL_FIELDS.places]).map((k) => ctx.rel!.get(k) ?? k)
  const own = (props[FEATURE_STYLE_KEY] && typeof props[FEATURE_STYLE_KEY] === 'object' ? props[FEATURE_STYLE_KEY] : {}) as Record<string, unknown>
  const d = ctx.bake === false ? undefined : item.display
  if (d && (d.icon !== undefined || d.color || d.pointSize)) {
    props[FEATURE_STYLE_KEY] = { ...(d.icon !== undefined ? { icon: plain(d.icon) } : {}), ...(d.pointSize ? { pointSize: d.pointSize } : {}), ...(d.color ? { color: d.color } : {}), ...own }
  }
  props[FEATURE_FLAG] = { copiedFrom: { layer: item.srcLayerName, key: item.key } }
  return { type: 'Feature', id, geometry: plain(geometry), properties: props }
}

/** 给「原名（来源）」找一个没被占用的名字：「名（来源）」，已有就「名（来源2）」「名（来源3）」…，不覆盖任何已有的属性。 */
function freeName(stem: string, taken: ReadonlySet<string>): string {
  const first = `${stem}（来源）`
  if (!taken.has(first)) return first
  for (let i = 2; ; i++) { const n = `${stem}（来源${i}）`; if (!taken.has(n)) return n }
}
/** props 里已经占着 targets（要写入的目标列）的无关属性：改名成不重名的「原名（来源）」留着，其余原样（值不丢、不覆盖）。 */
function makeRoom(props: Record<string, unknown>, targets: readonly string[]): Record<string, unknown> {
  if (!targets.some((t) => t in props)) return { ...props }
  const taken = new Set([...Object.keys(props), ...targets])
  const out: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(props)) {
    if (!targets.includes(k)) { out[k] = v; continue }
    const nk = freeName(k, taken)
    taken.add(nk)
    out[nk] = v
  }
  return out
}

/**
 * 换图层时名称 / 类型列对齐：来源层和目标层用的列名不同（title → name），值挪到目标层的列上，来源自己的列去掉。
 * 先从原属性一次取出要搬的值，再统一落位：名称列和类型列交叉互换（a=名称、b=类型 → b=名称、a=类型）也各归各位；
 * 目标列名恰好被另一个无关属性占着的，那个属性改名成不重名的「原名（来源）」留着，已有的「（来源）」备注也不覆盖。列名一样 / 目标没有这一列 = 原样不动。
 */
export function alignColumns(props: Record<string, unknown>, from: { name?: string; category?: string }, to: { name?: string; category?: string }): Record<string, unknown> {
  const moves: Array<{ from: string; to: string }> = []
  for (const k of ['name', 'category'] as const) {
    const a = from[k], b = to[k]
    if (a && b && a !== b && a in props) moves.push({ from: a, to: b })
  }
  if (!moves.length) return { ...props }
  const leaving = new Set(moves.map((m) => m.from))
  const rest = Object.fromEntries(Object.entries(props).filter(([k]) => !leaving.has(k)))
  const out = makeRoom(rest, moves.map((m) => m.to))
  for (const m of moves) out[m.to] = props[m.from]
  return out
}
