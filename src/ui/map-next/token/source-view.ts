// 左栏【棋子】的排序和筛选：换页签、收起左栏回来还在；不写存档。
import { ref, shallowRef } from 'vue'
import { emptyFilter, type Filter } from '../../../core/map/entry-filter'

export const libView = shallowRef<{ sort: string; desc: boolean; filter: Filter }>({ sort: 'name', desc: false, filter: emptyFilter() })
export const nameDesc = ref(false)
