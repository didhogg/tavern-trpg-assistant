// [关联] 的子页签登记表（驾驶员 12-14：[关联] 下每个类别一个子页签）。通用的在 relations/register.ts 登记，体系的（绑定库内容）由体系交来。
import { computed, reactive, type Component } from 'vue'
import type { Holder } from '../../../core/map/relations'

export interface RelPane {
  id: string
  label: string
  order: number
  component: Component
  /** 这个子页签在这种挂主上出不出现（例：关联地图只给要素）。 */
  when?: (h: Holder) => boolean
  /** 页签上的条数（没有 = 不显示数字）。 */
  count?: (h: Holder) => number
}
export const REL_PANES = reactive<RelPane[]>([])
/** 体系交来的那一份（ui/map/systems.ts 跟着战役体系换）：绑定库内容的子页签、条目分小类的名字。 */
export const systemRelations = reactive<{ panes: RelPane[]; bindGroup: ((tag: string) => Promise<string>) | null }>({ panes: [], bindGroup: null })
export const relPanes = computed(() => [...REL_PANES, ...systemRelations.panes].sort((a, b) => a.order - b.order))
