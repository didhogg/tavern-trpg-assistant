// 画图撤销 / 重做（P8 UNIT 4，驾驶员 12-13 第 3 条）：搬 tavern-map 区块编辑器 regionDraft.past / future 的做法，
//   改成每一步 = 一件东西（一条要素 / 一道墙 / 一个模板）改之前、改之后的原样；最多 10 步（同 tavern-map MAX_PIN_HISTORY、UNIT 1 位置撤销）。
//   只在本机内存里（不进存档）；画图工作台 [完成] 退出时清空。真正写回由 stores/map.ts 按 target 换回原样。
import { MAX_PIN_HISTORY } from './positions'

export type DrawTarget =
  | { type: 'feature'; layer: string; id: string }
  | { type: 'wall' | 'template'; scene: string; id: string }
  /** 图层设置里的名称列 / 分类列 / 图标列（设计 §4A.6：和地图 ↶↷ 同一份历史）；keys = 这一步动过的那几项，撤销只换回这几项。 */
  | { type: 'layer-fields'; layer: string; keys: string[] }
/** 一步：before = 改前原样（null = 原来没有），after = 改后原样（null = 删掉了）。 */
export interface DrawStep {
  target: DrawTarget; before: Record<string, unknown> | null; after: Record<string, unknown> | null
  /** 这一步同时改了图层的名称字段（改名时导入层原来没有名称字段，M4 B1）：撤销 / 重做把它一起换回，仍是 1 步。 */
  layerName?: { layer: string; before: string | undefined; after: string | undefined }
}
export interface DrawHistory { past: DrawStep[]; future: DrawStep[] }

export const emptyHistory = (): DrawHistory => ({ past: [], future: [] })
/** 记一步（新的一步清掉重做）。 */
export function pushStep(h: DrawHistory, step: DrawStep, max = MAX_PIN_HISTORY): DrawHistory {
  const past = [...h.past, step]
  while (past.length > max) past.shift()
  return { past, future: [] }
}
/** 撤销：交回要换回的原样（target + before）和新历史。 */
export function undoStep(h: DrawHistory, max = MAX_PIN_HISTORY): { step: DrawStep; history: DrawHistory } | null {
  const step = h.past[h.past.length - 1]
  if (!step) return null
  const future = [...h.future, step]
  while (future.length > max) future.shift()
  return { step, history: { past: h.past.slice(0, -1), future } }
}
/** 重做：交回要再放上去的原样（target + after）。 */
export function redoStep(h: DrawHistory, max = MAX_PIN_HISTORY): { step: DrawStep; history: DrawHistory } | null {
  const step = h.future[h.future.length - 1]
  if (!step) return null
  const past = [...h.past, step]
  while (past.length > max) past.shift()
  return { step, history: { past, future: h.future.slice(0, -1) } }
}
