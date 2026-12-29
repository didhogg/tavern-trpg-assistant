// 批量修改的纯计算（P8-5D 步骤 5，设计 §11）：选了一批东西后「每一项能用在几个、哪些不适用、为什么」，以及框选命中谁。
//   不碰界面和存储；写入走 stores/map.ts 的 commitMany（一次校验、一次提交、一步撤销、失败整批退回）。
import type { DrawItems } from './layer-draw'

export type ObjKind = 'point' | 'line' | 'area' | 'tile' | 'wall'
/** 选中的一件：要素 = 「图层编号/要素编号」，图块 = 图块编号。 */
export interface MultiItem { kind: 'feature' | 'tile' | 'wall'; id: string }
/** 计划里一件东西的事实（由 store 查出来：几何类别、所在图层、能不能改类型…）。 */
export interface SelFact { item: MultiItem; geom: ObjKind; layerId?: string; layerName?: string; /** 这一层有类型（分类）列。 */ hasCategory: boolean; /** 导入来源图层（改的是本战役这一份，原件不动）。 */ imported: boolean }

export interface OpPlan { /** 能用在几个。 */ n: number; /** 不适用的原因（已按原因合并计数，例「图块没有类型」）。 */ why: string[] }
export interface BatchPlan {
  total: number
  counts: Record<ObjKind, number>
  category: OpPlan; icon: OpPlan; move: OpPlan; copy: OpPlan; delete: OpPlan
}
const KIND_NAME: Record<ObjKind, string> = { point: '点', line: '线', area: '面', tile: '图块', wall: '墙' }
export const kindName = (k: ObjKind): string => KIND_NAME[k]
/** 「点 8 · 面 3 · 图块 1」。 */
export function countsText(c: Record<ObjKind, number>): string {
  return (['wall', 'point', 'line', 'area', 'tile'] as const).filter((k) => c[k] > 0).map((k) => `${KIND_NAME[k]} ${c[k]}`).join(' · ')
}

function op(facts: readonly SelFact[], ok: (f: SelFact) => boolean, whyOf: (f: SelFact) => string): OpPlan {
  const why = new Map<string, number>()
  let n = 0
  for (const f of facts) { if (ok(f)) { n += 1; continue } const w = whyOf(f); why.set(w, (why.get(w) ?? 0) + 1) }
  return { n, why: [...why.entries()].map(([w, c]) => `${c} 个${w}`) }
}

/** 一批东西的影响说明：每项「用于 N 个」和不适用原因，一点就写，不先写。 */
export function planBatch(facts: readonly SelFact[]): BatchPlan {
  const counts: Record<ObjKind, number> = { point: 0, line: 0, area: 0, tile: 0, wall: 0 }
  for (const f of facts) counts[f.geom] += 1
  return {
    total: facts.length,
    counts,
    category: op(facts, (f) => f.geom !== 'tile' && f.hasCategory, (f) => (f.geom === 'tile' ? '是图块，没有类型' : f.geom === 'wall' ? '是墙' : '所在图层没有分类列')),
    icon: op(facts, (f) => f.geom === 'point', (f) => (f.geom === 'tile' ? '是图块，没有图标' : '是线或面，没有图标')),
    move: op(facts, (f) => f.geom !== 'tile' && f.geom !== 'wall' && !f.imported, (f) => (f.geom === 'tile' ? '是图块，不在图层里' : f.geom === 'wall' ? '是墙，不在图层里' : '来自导入的数据，不能换图层')),
    copy: op(facts, (f) => f.geom !== 'tile' && f.geom !== 'wall', (f) => (f.geom === 'wall' ? '是墙，墙只能在同一张图复制' : '是图块，图块只能在同一张图复制')),
    delete: op(facts, () => true, () => ''),
  }
}
/** 「用于 11 个（图块没有类型）」。 */
export function usageText(p: OpPlan): string {
  return `用于 ${p.n} 个${p.why.length ? `（${p.why.join('；')}）` : ''}`
}

// ───────── 框选 ─────────
export interface Rect { x0: number; y0: number; x1: number; y1: number }
export const normRect = (a: { x: number; y: number }, b: { x: number; y: number }): Rect => ({ x0: Math.min(a.x, b.x), y0: Math.min(a.y, b.y), x1: Math.max(a.x, b.x), y1: Math.max(a.y, b.y) })
const inRect = (r: Rect, x: number, y: number): boolean => x >= r.x0 && x <= r.x1 && y >= r.y0 && y <= r.y1
/** 线段 a→b 和矩形有没有碰上（端点在里面，或穿过四条边）。 */
export function segHitsRect(r: Rect, a: readonly [number, number], b: readonly [number, number]): boolean {
  if (inRect(r, a[0], a[1]) || inRect(r, b[0], b[1])) return true
  if (Math.max(a[0], b[0]) < r.x0 || Math.min(a[0], b[0]) > r.x1 || Math.max(a[1], b[1]) < r.y0 || Math.min(a[1], b[1]) > r.y1) return false
  const cross = (o: readonly [number, number], p: readonly [number, number], q: readonly [number, number]): number => (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0])
  const edges: Array<[[number, number], [number, number]]> = [[[r.x0, r.y0], [r.x1, r.y0]], [[r.x1, r.y0], [r.x1, r.y1]], [[r.x1, r.y1], [r.x0, r.y1]], [[r.x0, r.y1], [r.x0, r.y0]]]
  return edges.some(([c, d]) => cross(a, b, c) * cross(a, b, d) <= 0 && cross(c, d, a) * cross(c, d, b) <= 0)
}
const ringHas = (ring: ReadonlyArray<readonly [number, number]>, x: number, y: number): boolean => {
  let inside = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]!, [xj, yj] = ring[j]!
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}
/**
 * 框里有谁：点 = 在框里；线 = 有一段碰到框；面 = 边碰到框，或框整个落在面里（在大面里框一小块也算它）。
 * 面压着面时都算（框选是「框里有的都要」，不是挑最上面的）。items 已经是看得见、可选的（藏起来的层 / 限知隐藏的不在里面）。
 */
export function boxHits(items: Pick<DrawItems, 'markers' | 'streets' | 'regions'>, rect: Rect): string[] {
  const out = new Set<string>()
  for (const m of items.markers) if (inRect(rect, m.x, m.y)) out.add(m.key)
  for (const s of items.streets) for (let i = 1; i < s.points.length; i++) if (segHitsRect(rect, s.points[i - 1]!, s.points[i]!)) { out.add(s.key); break }
  for (const r of items.regions) {
    const outers = r.polygons
    const hit = outers.some((ring) => {
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) if (segHitsRect(rect, ring[j]!, ring[i]!)) return true
      return ringHas(ring, (rect.x0 + rect.x1) / 2, (rect.y0 + rect.y1) / 2)
    })
    if (hit) out.add(r.key)
  }
  return [...out]
}

/** 加选 / 减选：已经在里面 = 去掉，不在 = 加上（Shift + 单击、左栏 Ctrl/⌘ + 单击、[加入选择]）。 */
export function toggleItem(list: readonly MultiItem[], item: MultiItem): MultiItem[] {
  return list.some((x) => x.kind === item.kind && x.id === item.id) ? list.filter((x) => !(x.kind === item.kind && x.id === item.id)) : [...list, item]
}
/** 并入一批（框选结果加进已选；不重复）。 */
export function addItems(list: readonly MultiItem[], more: readonly MultiItem[]): MultiItem[] {
  const out = [...list]
  for (const m of more) if (!out.some((x) => x.kind === m.kind && x.id === m.id)) out.push(m)
  return out
}
