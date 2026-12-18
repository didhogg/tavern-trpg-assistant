// 「新建空白地图」入口（树行「新建空白地图…」「新建子地图…」）：进同一个添加工作台的「新建空白图」页签，预填目标集和上级。
import { openAddMap } from './add-map'

export function openNewBlank(prefill: { atlas?: string | null; parent?: string | null } = {}): void {
  openAddMap({ ...prefill, tab: 'blank' })
}
