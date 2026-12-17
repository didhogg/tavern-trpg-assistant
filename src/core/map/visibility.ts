// 要素显示开关（M4 B2，设计 §0.0 M4 第 1 条）：只存本机、按图各记各的，绝不写战役存档。
//   本机有这张图的记录 = 完全按记录（记录里列的键就是藏起来的）；没有记录 = 按数据原本的样子（文件里 visible:false 的层藏着、网格自带的显示设置）。
//   只管画布画不画：附近、位置链各管各的，不看这里（设计 §0.0 M4 第 8 条②）。
import { OBJECT_KEYS } from './objects'

export interface LayerVisible { id: string; visible?: boolean }
/** 数据原样的隐藏集合（没有本机记录时用；「恢复默认勾选」也回到它）。 */
export function defaultHidden(layers: readonly LayerVisible[], gridHidden: boolean): Set<string> {
  const out = new Set<string>()
  if (gridHidden) out.add(OBJECT_KEYS.grid)
  for (const l of layers) if (l.visible === false) out.add(l.id)
  return out
}
/** 这张图现在藏着什么：有本机记录按记录，没有按数据原样。 */
export const effectiveHidden = (layers: readonly LayerVisible[], record: readonly string[] | undefined, gridHidden: boolean): Set<string> =>
  record ? new Set(record) : defaultHidden(layers, gridHidden)
/** 勾选一批键（show = true 显出来 / false 藏起来），交回新的隐藏键列表（顺序稳定、不重复）。 */
export function withShown(hidden: Iterable<string>, keys: readonly string[], show: boolean): string[] {
  const next = new Set(hidden)
  for (const k of keys) { if (show) next.delete(k); else next.add(k) }
  return [...next]
}
