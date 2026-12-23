// 测试共用：一批分析 → 关系清单 → 导入计划（和 stores/map-import.ts 的 buildPlan 同一条路，没有浏览器的「眼睛」）。
import { buildPlan } from '../../src/core/map/content/build-tree'
import type { ImportAnalysis } from '../../src/core/map/content/import'
import type { AutoTarget, ImportPlan } from '../../src/core/map/content/plan'
import { relationsOf } from '../../src/core/map/content/relate'
import type { MapView } from '../../src/core/map/data'

/** eyes：看内容的几双眼睛（瓦片比对等）；不给 = 没有浏览器，跳过那一步。 */
export async function planOf(a: ImportAnalysis, target: AutoTarget, view: MapView, eyes?: Parameters<typeof relationsOf>[2]): Promise<ImportPlan> {
  a.relations = await relationsOf(a, undefined, eyes)
  return buildPlan(a.relations, target, view)
}
