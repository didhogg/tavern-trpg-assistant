// 物件层的墙门与范围模板（P8 UNIT 4，执行文档 P8-U4_画图网格测距 §3）：全用官方字段，存进场景再交官方 Scene 类洗（stores/map.ts edit）。
//   墙 / 门 / 暗门 = 官方 Scene.walls：{ _id, c:[x0,y0,x1,y1], door: 0 无 / 1 门 / 2 暗门（CONST.WALL_DOOR_TYPES）, ds: 0 关 / 1 开 / 2 锁（WALL_DOOR_STATES） }，其余官方默认。
//   范围模板 = 官方 Scene.regions（v14 官方把旧 MeasuredTemplate 迁成 Region）：shapes 照 vendor/foundry 的 *ShapeData.defineSchema
//     circle { x, y, radius } · cone { x, y, radius, angle, rotation, curvature } · rectangle { x, y, width, height, rotation } · line { x, y, length, width, rotation }；
//     插件 flags["trpg-assistant"].template = true 标出是模板（UNIT 8 的触发区不算）。角度：度，0 = 向右，顺时针（y 向下，同官方）。
//   开关门、锁门、按法术放模板不在这里（UNIT 5）。
import { MAP_FLAG } from './data'

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null)

/** 物件层的显示键（本机隐藏键；左栏「要素」眼睛、镜片、左下 [#] 网格键都改这一份）。 */
export const OBJECT_KEYS = { grid: 'obj:grid', walls: 'obj:walls', templates: 'obj:templates' } as const

export type DoorType = 0 | 1 | 2
export type DoorState = 0 | 1 | 2
export interface WallItem { id: string; c: [number, number, number, number]; door: DoorType; ds: DoorState }
/** 墙门种类登记（画图工作台「战术要素」三个按钮）。 */
export const WALL_KINDS: readonly { id: 'wall' | 'door' | 'secret'; label: string; icon: string; door: DoorType }[] = [
  { id: 'wall', label: '实墙', icon: 'wall', door: 0 },
  { id: 'door', label: '门', icon: 'door', door: 1 },
  { id: 'secret', label: '暗门', icon: 'eye-slash', door: 2 },
]
/** 门态登记（官方 WALL_DOOR_STATES 顺序）。 */
export const DOOR_STATES: readonly { ds: DoorState; label: string }[] = [
  { ds: 0, label: '关着' }, { ds: 1, label: '开着' }, { ds: 2, label: '锁着' },
]

/** 场景上的墙（坏的跳过，不改存档）。levelId 给了 = 只要这层楼的（官方 Wall.levels：空 = 每层都有）。 */
export function wallsOf(scene: unknown, levelId?: string | null): WallItem[] {
  if (!isObject(scene) || !Array.isArray(scene.walls)) return []
  const out: WallItem[] = []
  for (const w of scene.walls) {
    if (!isObject(w) || typeof w._id !== 'string' || !Array.isArray(w.c) || w.c.length !== 4) continue
    if (levelId && Array.isArray(w.levels) && w.levels.length && !w.levels.includes(levelId)) continue
    const c = w.c.map(num)
    if (c.some((x) => x === null)) continue
    const door = num(w.door), ds = num(w.ds)
    out.push({ id: w._id, c: c as [number, number, number, number], door: (door === 1 || door === 2 ? door : 0) as DoorType, ds: (ds === 1 || ds === 2 ? ds : 0) as DoorState })
  }
  return out
}

export type TemplateShape =
  | { type: 'circle'; x: number; y: number; radius: number }
  | { type: 'cone'; x: number; y: number; radius: number; angle: number; rotation: number; curvature?: string }
  | { type: 'rectangle'; x: number; y: number; width: number; height: number; rotation: number; anchorX?: number; anchorY?: number }
  | { type: 'line'; x: number; y: number; length: number; width: number; rotation: number }
export interface TemplateItem { id: string; name: string; color: string | null; shape: TemplateShape; /** 写明在哪几层；空 = 每层都有。 */ levels: string[]; locked: boolean; /** 受墙阻挡（没写 = 阻挡）。 */ clipWalls: boolean }
/** 模板形状登记（测距工具的 [圆形] [锥形] [方形] [线形]）。 */
export const TEMPLATE_KINDS: readonly { type: TemplateShape['type']; label: string; icon: string }[] = [
  { type: 'circle', label: '圆形', icon: 'circle' },
  { type: 'cone', label: '锥形', icon: 'triangle' },
  { type: 'rectangle', label: '方形', icon: 'square' },
  { type: 'line', label: '线形', icon: 'minus' },
]
/** 官方核心默认锥角（CONFIG.MeasuredTemplate.defaults.angle）。 */
export const CONE_ANGLE = 53.13

/** 这个官方区域是不是范围模板（带本插件的模板标记）。 */
export const isTemplateRegion = (r: unknown): boolean => isObject(r) && isTemplate(r)
/** 模板的默认名：圆形模板、锥形模板、方形模板、线形模板（导入的官方英文名也换成这个）。 */
export const templateName = (type: TemplateShape['type']): string => `${TEMPLATE_KINDS.find((k) => k.type === type)!.label}模板`
const isTemplate = (r: Record<string, unknown>): boolean => isObject(r.flags) && isObject(r.flags[MAP_FLAG]) && (r.flags[MAP_FLAG] as Record<string, unknown>).template === true
function readShape(s: unknown): TemplateShape | null {
  if (!isObject(s)) return null
  const x = num(s.x), y = num(s.y), rot = num(s.rotation) ?? 0
  if (x === null || y === null) return null
  if (s.type === 'circle' && num(s.radius) !== null) return { type: 'circle', x, y, radius: s.radius as number }
  if (s.type === 'cone' && num(s.radius) !== null) return { type: 'cone', x, y, radius: s.radius as number, angle: num(s.angle) ?? CONE_ANGLE, rotation: rot, ...(typeof s.curvature === 'string' ? { curvature: s.curvature } : {}) }
  if (s.type === 'rectangle' && num(s.width) !== null && num(s.height) !== null) return { type: 'rectangle', x, y, width: s.width as number, height: s.height as number, rotation: rot, ...(typeof s.anchorX === 'number' ? { anchorX: s.anchorX } : {}), ...(typeof s.anchorY === 'number' ? { anchorY: s.anchorY } : {}) }
  if (s.type === 'line' && num(s.length) !== null && num(s.width) !== null) return { type: 'line', x, y, length: s.length as number, width: s.width as number, rotation: rot }
  return null
}
/** 场景上插件画的模板（官方区域里带模板标记、第一个形状认得的）。 */
export function templatesOf(scene: unknown): TemplateItem[] {
  if (!isObject(scene) || !Array.isArray(scene.regions)) return []
  const out: TemplateItem[] = []
  for (const r of scene.regions) {
    if (!isObject(r) || typeof r._id !== 'string' || !isTemplate(r) || !Array.isArray(r.shapes)) continue
    const shape = readShape(r.shapes[0])
    const mine = r.flags && isObject(r.flags) && isObject(r.flags[MAP_FLAG]) ? r.flags[MAP_FLAG] as Record<string, unknown> : {}
    if (shape) out.push({ id: r._id, name: typeof r.name === 'string' ? r.name : '', color: typeof r.color === 'string' ? r.color : null, shape, levels: Array.isArray(r.levels) ? r.levels.filter((l): l is string => typeof l === 'string') : [], locked: r.locked === true, clipWalls: mine.clipWalls !== false })
  }
  return out
}
/** 一条新模板（官方 Region 形状；其余字段交官方补默认）。 */
export const templateRegion = (id: string, name: string, shape: TemplateShape, extra: { color?: string; levels?: string[]; locked?: boolean; clipWalls?: boolean } = {}): Record<string, unknown> =>
  ({ _id: id, name, ...(extra.color ? { color: extra.color } : {}), ...(extra.levels?.length ? { levels: extra.levels } : {}), ...(extra.locked ? { locked: true } : {}), shapes: [{ ...shape, ...(shape.type === 'cone' ? { curvature: shape.curvature ?? 'round' } : {}) }], behaviors: [], flags: { [MAP_FLAG]: { template: true, ...(extra.clipWalls === false ? { clipWalls: false } : {}) } } })
/** 按画法给形状：起点 + 拖到的点（定方向），大小 = 像素。 */
export function templateShape(type: TemplateShape['type'], from: { x: number; y: number }, to: { x: number; y: number }, sizePx: number, widthPx: number): TemplateShape {
  const rotation = Math.round((Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI * 100) / 100
  if (type === 'circle') return { type, x: from.x, y: from.y, radius: sizePx }
  if (type === 'cone') return { type, x: from.x, y: from.y, radius: sizePx, angle: CONE_ANGLE, rotation, curvature: 'round' }
  if (type === 'rectangle') return { type, x: from.x, y: from.y, width: sizePx, height: sizePx, rotation }
  return { type, x: from.x, y: from.y, length: sizePx, width: widthPx, rotation }
}
/** 画布用的外形（多边形，场景像素）。 */
export function templateOutline(s: TemplateShape, steps = 48): Array<{ x: number; y: number }> {
  const rad = (d: number) => (d * Math.PI) / 180
  const rot = (px: number, py: number, deg: number) => { const a = rad(deg), c = Math.cos(a), si = Math.sin(a); return { x: s.x + px * c - py * si, y: s.y + px * si + py * c } }
  if (s.type === 'circle') return Array.from({ length: steps }, (_, k) => ({ x: s.x + s.radius * Math.cos((2 * Math.PI * k) / steps), y: s.y + s.radius * Math.sin((2 * Math.PI * k) / steps) }))
  if (s.type === 'cone') {
    const half = s.angle / 2, n = Math.max(4, Math.round(steps * (s.angle / 360)))
    const arc = Array.from({ length: n + 1 }, (_, k) => { const a = rad(s.rotation - half + (s.angle * k) / n); return { x: s.x + s.radius * Math.cos(a), y: s.y + s.radius * Math.sin(a) } })
    return [{ x: s.x, y: s.y }, ...arc]
  }
  if (s.type === 'rectangle') return [rot(0, 0, s.rotation), rot(s.width, 0, s.rotation), rot(s.width, s.height, s.rotation), rot(0, s.height, s.rotation)]
  const hw = s.width / 2
  return [rot(0, -hw, s.rotation), rot(s.length, -hw, s.rotation), rot(s.length, hw, s.rotation), rot(0, hw, s.rotation)]
}

/** 场景里可由本插件写的内嵌集合：墙、范围区域（模板）、图块、棋子、笔记图钉（5E 新放的笔记锚点）。导入的绘图和已有图钉归来源修改，不在这里写。 */
export type EmbeddedField = 'walls' | 'regions' | 'tiles' | 'notes' | 'drawings' | 'tokens' | 'lights'

/** 场景里按编号换掉 / 删掉 / 加上一件嵌入物（item = null 删）。at = 新加（或删除后撤销放回）时放在第几位；不给 = 加在最后。换掉已有的永远原位，保住叠放次序。 */
export function withEmbedded(scene: Record<string, unknown>, field: EmbeddedField, id: string, item: Record<string, unknown> | null, at?: number): Record<string, unknown> {
  const list = Array.isArray(scene[field]) ? [...(scene[field] as unknown[])] : []
  const i = list.findIndex((x) => isObject(x) && x._id === id)
  if (item === null) { if (i >= 0) list.splice(i, 1) } else if (i >= 0) list[i] = item; else if (at !== undefined && at >= 0 && at < list.length) list.splice(at, 0, item); else list.push(item)
  return { ...scene, [field]: list }
}
/** 场景里一件嵌入物的原样（撤销用）。 */
export function embeddedOf(scene: unknown, field: EmbeddedField, id: string): Record<string, unknown> | null {
  if (!isObject(scene) || !Array.isArray(scene[field])) return null
  const hit = (scene[field] as unknown[]).find((x) => isObject(x) && x._id === id)
  return isObject(hit) ? structuredClone(hit) : null
}
/** 一件嵌入物在集合里的位置（删掉后撤销要放回原位；找不到 = -1）。 */
export function embeddedIndex(scene: unknown, field: EmbeddedField, id: string): number {
  if (!isObject(scene) || !Array.isArray(scene[field])) return -1
  return (scene[field] as unknown[]).findIndex((x) => isObject(x) && x._id === id)
}
