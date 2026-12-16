// 搜索框旁的 [⇅] 全部展开 / 收起（P8-3 B1，设计 v6 D05）：按钮在外壳的搜索行里，树在标签内容里；
//   左栏地图树挂上时把「现在是不是全开着」和「切换」登记到这里，卸下时撤掉。整页只有一棵左栏地图树。
import { shallowRef } from 'vue'

export interface TreeAll { allOpen: () => boolean; any: () => boolean; toggle: () => void }
export const leftTreeAll = shallowRef<TreeAll | null>(null)
