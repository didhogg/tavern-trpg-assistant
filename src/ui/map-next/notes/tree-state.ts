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
/** 一本日志变成普通文件夹：原来开着、收着、选中的样子跟过去。 */
export function carryFold(from: string, to: string): void { const was = fold.value.get(from); fold.value = new Map(fold.value).set(to, was ?? foldBase.value === 'all'); if (selected.value === from) selected.value = to }
/** 从别处要左栏露出哪一行（笔记窗口的「整本 N 篇」）；左栏露出来以后清掉。 */
export const wantRow = ref<string | null>(null)
