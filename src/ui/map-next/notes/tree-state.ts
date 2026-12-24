// 左栏【笔记】展开了哪些、怎么排、选中哪一行：只在内存里，这次打开插件期间记着，换战役清掉。不进存档，也不写本机。
import { ref, shallowRef } from 'vue'
import type { SortMode } from '../../../core/map/tree'

/** 用户自己开过、收过的；没碰过的照 foldBase。 */
export const fold = shallowRef<ReadonlyMap<string, boolean>>(new Map())
/** 没碰过的行：first = 第一次打开的样子；全部展开、收起以后是 all、none。 */
export const foldBase = ref<'first' | 'all' | 'none'>('first')
export const firstMap = ref<string | null>(null), selected = ref<string | null>(null), order = ref<SortMode>('manual')
let owner = ''
export function resetFor(key: string): void { if (key === owner) return; owner = key; fold.value = new Map(); foldBase.value = 'first'; firstMap.value = null; selected.value = null }
