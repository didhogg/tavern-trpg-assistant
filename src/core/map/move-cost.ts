// 困难地形（P8-6B §2.4 第 2 条）。纯函数；移动方式是体系给的编号，这里不认得任何一种。
//   两个来源：手绘面上勾的（properties.difficultTerrain，离地的移动方式不吃）、导入区域的 modifyMovementCost 行为（按各自方式的倍率）。
import type { Polygons } from './region-shapes'

export const DRAWN_KEY = 'difficultTerrain'
export const DRAWN_COST = 2
export interface TerrainArea {
  polygons: Polygons
  /** 导入区域：各移动方式的倍率；null = 手绘勾选的。 */
  by: Record<string, number> | null
}
type Row = Record<string, unknown>
const isRow = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)

/** 区域里启用着的移动代价行为 → 各方式倍率；没有、停用、全是 1 = null。同一区域多条取大。 */
export function regionCosts(region: unknown): Record<string, number> | null {
  if (!isRow(region) || !Array.isArray(region.behaviors)) return null
  const out: Record<string, number> = {}
  for (const b of region.behaviors) {
    if (!isRow(b) || b.type !== 'modifyMovementCost' || b.disabled === true || !isRow(b.system) || !isRow(b.system.difficulties)) continue
    for (const [mode, v] of Object.entries(b.system.difficulties)) if (typeof v === 'number' && Number.isFinite(v)) out[mode] = Math.max(out[mode] ?? 0, v)
  }
  return Object.values(out).some((v) => v !== 1) ? out : null
}
function inside(polygons: Polygons, x: number, y: number): boolean {
  const ring = (points: ReadonlyArray<readonly number[]>): boolean => {
    let hit = false
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
      const [xi, yi] = points[i] as [number, number], [xj, yj] = points[j] as [number, number]
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit
    }
    return hit
  }
  return polygons.some((rings) => rings.reduce((acc, r) => acc !== ring(r), false))
}
/** 这一点的移动代价倍率（没在任何地形里 = 1；叠着取最大）。mode = 移动方式编号，airborne = 离地。 */
export function terrainMultiplierAt(areas: readonly TerrainArea[], p: { x: number; y: number }, mode: string, airborne: boolean): number {
  let found: number | null = null
  for (const a of areas) {
    const cost = a.by ? a.by[mode] : airborne ? undefined : DRAWN_COST
    if (cost !== undefined && inside(a.polygons, p.x, p.y)) found = found === null ? cost : Math.max(found, cost)
  }
  return found ?? 1
}
