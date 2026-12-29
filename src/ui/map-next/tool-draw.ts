// T2 画图的纯计算（设计 D03 T2、D03-M3 第 4 条）：1B 只有点 / 折线 / 多边形；吸附只吸已校准网格的格点与格心。
import type { Geometry } from 'geojson'
import type { FeatureStyle, LayerKind } from '../../core/map/layers'
import { PALETTE } from './vector'
import { WALL_PRESETS, type WallPreset } from '../../core/map/wall-edits'
import { cellAt, cellCenter, snapToGrid, type GridSpec, type Pt } from '../../core/map/grid'

export type DrawKind = 'point' | 'line' | 'area'
export const DRAW_KINDS: readonly { kind: DrawKind; label: string; icon: string }[] = [
  { kind: 'point', label: '点', icon: 'map-pin' },
  { kind: 'line', label: '线', icon: 'path' },
  { kind: 'area', label: '面', icon: 'polygon' },
]
/** T2 的子操作：最左固定是 [选择]（快捷键 V），后面才是点 / 线 / 面。 */
export type DrawMode = 'select' | 'tile' | 'light' | DrawKind
export const DRAW_MODES: readonly { mode: DrawMode; label: string; icon: string }[] = [{ mode: 'select', label: '选择', icon: 'cursor' }, ...DRAW_KINDS.map((k) => ({ mode: k.kind as DrawMode, label: k.label, icon: k.icon })), { mode: 'tile', label: '图块', icon: 'image' }, { mode: 'light', label: '灯光', icon: 'lightbulb' }]
export const MIN_POINTS: Record<DrawKind, number> = { point: 1, line: 2, area: 3 }
/**
 * 要素类型登记（设计 D03 T2「自由要素类型」，c22835b4）：每种几何 4 个预设 + 用户自建；类型名就是写进要素的真实中文类型名。
 * layer = 这个预设落进哪一层手画图层（drawFeature 的 kind）；自建类型：点进「地点」层，线 / 面进「自定义」层。
 */
export interface DrawType { name: string; layer: LayerKind }
export const DRAW_TYPES: Record<DrawKind, readonly DrawType[]> = {
  point: [{ name: '地点', layer: 'place' }, { name: '入口', layer: 'place' }, { name: '危险', layer: 'place' }, { name: '线索', layer: 'place' }],
  line: [{ name: '道路', layer: 'road' }, { name: '河流', layer: 'river' }, { name: '边界', layer: 'custom' }, { name: '通道', layer: 'custom' }],
  area: [{ name: '区块', layer: 'region' }, { name: '房间', layer: 'custom' }, { name: '地势', layer: 'terrain' }, { name: '势力', layer: 'custom' }],
}
export const CUSTOM_LAYER: Record<DrawKind, LayerKind> = { point: 'place', line: 'custom', area: 'custom' }
/**
 * 类型分三集（墙门并进画图 §3.3）：常用 = 上面的预设；战术 = 跑团规则认的；自定 = 本战役自己建的。
 * 类型认“哪一集 + 名字”，自定的叫什么都只是普通要素。difficult = 画出来的面直接带“困难地形”勾选。
 */
export type TypeSet = 'common' | 'tactic' | 'custom'
export const TYPE_SETS: Record<TypeSet, { label: string; hint: string }> = { common: { label: '常用', hint: '道路、河流、区块…' }, tactic: { label: '战术', hint: '墙、门、地形…' }, custom: { label: '自定', hint: '本战役自建的类型' } }
export interface PickedType extends DrawType { difficult?: boolean; /** 画出来的是楼梯（官方 Region）：按住拖方框。 */ stair?: boolean; /** 画出来的是明暗区（官方 Region），不是要素。 */ darkness?: boolean; /** 画出来的是墙（这个种类），不是要素。 */ wall?: WallPreset }
const DIFFICULT = '困难地形'
const DARK_ZONE = '明暗区'
const STAIR = '楼梯'
const walls = (ids: readonly WallPreset[]): PickedType[] => ids.map((id) => ({ name: WALL_PRESETS.find((w) => w.id === id)!.label, layer: 'custom', wall: id }))
export const TACTIC_TYPES: Record<DrawKind, readonly PickedType[]> = {
  point: [],
  line: walls(WALL_PRESETS.map((w) => w.id)),
  // 墙只在线里（围房间就画线、点回起点收成一圈）；面里只放真正是一块地的
  area: [{ name: DIFFICULT, layer: 'custom', difficult: true }, { name: DARK_ZONE, layer: 'custom', darkness: true }, { name: STAIR, layer: 'custom', stair: true }],
}
export const setsOf = (kind: DrawKind): TypeSet[] => (['common', 'tactic', 'custom'] as const).filter((s) => s !== 'tactic' || TACTIC_TYPES[kind].length > 0)
export const typesOf = (kind: DrawKind, set: TypeSet, customs: readonly string[]): readonly PickedType[] => (set === 'common' ? DRAW_TYPES[kind] : set === 'tactic' ? TACTIC_TYPES[kind] : customs.map((name) => ({ name, layer: CUSTOM_LAYER[kind] })))
export const TYPE_NAME_MAX = 16
/** 类型名落进哪层手画图层。 */
export const layerOfType = (kind: DrawKind, name: string): LayerKind => DRAW_TYPES[kind].find((t) => t.name === name)?.layer ?? CUSTOM_LAYER[kind]
/** 自建类型名：去首尾空格、1–16 字；不合格 = null。 */
export function cleanTypeName(raw: string): string | null { const n = raw.trim(); return n && [...n].length <= TYPE_NAME_MAX ? n : null }
/** 这条要素的几何是点 / 线 / 面。 */
export const kindOfGeometry = (g: Geometry | null): DrawKind | null => (!g ? null : g.type === 'Point' || g.type === 'MultiPoint' ? 'point' : g.type === 'LineString' || g.type === 'MultiLineString' ? 'line' : g.type === 'Polygon' || g.type === 'MultiPolygon' ? 'area' : null)
/** 已用过的自建类型（整个战役的手画图层里读，不另存清单）：该几何里、不是预设的类型名，按出现先后；战术画的困难地形面不算。 */
export function usedCustomTypes(kind: DrawKind, found: ReadonlyArray<{ kind: DrawKind | null; category: string | null; difficult?: boolean }>): string[] {
  const preset = new Set(DRAW_TYPES[kind].map((t) => t.name))
  const out: string[] = []
  for (const f of found) if (f.kind === kind && f.category && !preset.has(f.category) && !(f.difficult && f.category === DIFFICULT) && !out.includes(f.category)) out.push(f.category)
  return out
}
/** 6 色板（羊皮纸协调色，同 vector.ts PALETTE）：点 / 面从朱红起，线从暖棕起（设计稿的顺序）。 */
const SWATCH_ORDER: Record<DrawKind, readonly number[]> = { point: [0, 1, 2, 3, 4, 5], line: [5, 1, 0, 2, 3, 4], area: [0, 1, 2, 3, 4, 5] }
export const swatches = (kind: DrawKind): string[] => SWATCH_ORDER[kind].map((i) => PALETTE[i]!)
/** 一笔画下去的默认外观（工作台第一次出现时选中的那一档）。 */
export const defaultStyle = (kind: DrawKind): FeatureStyle => (kind === 'point' ? { color: swatches('point')[0]!, pointSize: 'md' } : kind === 'line' ? { color: swatches('line')[0]!, strokeWidth: 'md', strokeStyle: 'solid' } : { color: swatches('area')[0]!, fillOpacity: 0.3, borderStyle: 'solid' })
/** 默认名：新 + 类型名（新地点 1、新房间 1）。 */
export const typePrefix = (name: string): string => `新${name}`
/** 默认名：同层里「前缀 N」的最大 N + 1（允许重名，不拦截）。 */
export function defaultName(prefix: string, existing: readonly string[]): string {
  let max = 0
  for (const n of existing) { const m = n.startsWith(`${prefix} `) ? /^\d+$/.test(n.slice(prefix.length + 1)) ? Number(n.slice(prefix.length + 1)) : 0 : 0; if (m > max) max = m }
  return `${prefix} ${max + 1}`
}
export const canFinish = (kind: DrawKind, n: number): boolean => n >= MIN_POINTS[kind]
export function toGeometry(kind: DrawKind, pts: readonly Pt[]): Geometry {
  const c = pts.map((p) => [Math.round(p.x * 100) / 100, Math.round(p.y * 100) / 100])
  if (kind === 'point') return { type: 'Point', coordinates: c[0]! }
  if (kind === 'line') return { type: 'LineString', coordinates: c }
  return { type: 'Polygon', coordinates: [[...c, c[0]!]] }
}
/** 吸附：已校准的网格才有（方格、六边形）；格点与格心取近的。alt = 临时自由落点。 */
export function snapDraw(grid: GridSpec | null, p: Pt, on: boolean, alt: boolean): { pt: Pt; snapped: boolean } {
  if (!on || alt || !grid || grid.type === 0) return { pt: p, snapped: false }
  const v = snapToGrid(grid, p, 'vertex')
  const c = cellCenter(grid, cellAt(grid, p))
  const near = Math.hypot(v.x - p.x, v.y - p.y) <= Math.hypot(c.x - p.x, c.y - p.y) ? v : c
  return { pt: near, snapped: true }
}
/** 点是否离起点够近可以闭合（屏幕像素）。 */
export const nearStart = (screenDist: number, touch: boolean): boolean => screenDist <= (touch ? 18 : 12)
