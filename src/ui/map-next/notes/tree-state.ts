// 左栏【笔记】展开了哪些、怎么排、选中哪一行：只在内存里，这次打开插件期间记着，换战役清掉。不进存档，也不写本机。
import { ref } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useUiStore } from '../../../stores/ui'
import { freshFolds } from '../../kit/tree/folds'
import type { SortMode } from '../../../core/map/tree'

export const noteFolds = ref(freshFolds())
export const firstMap = ref<string | null>(null), selected = ref<string | null>(null), order = ref<SortMode>('manual')
let owner = ''
export function resetFor(key: string): void { if (key === owner) return; owner = key; noteFolds.value = freshFolds(); firstMap.value = null; selected.value = null }
/** 一本日志变成普通文件夹：原来开着、收着、选中的样子跟过去。 */
export function carryFold(from: string, to: string): void { const f = noteFolds.value; noteFolds.value = { ...f, own: new Map(f.own).set(to, f.own.get(from) ?? f.base === 'all') }; if (selected.value === from) selected.value = to }
/** 从别处要左栏露出哪一行（笔记窗口的「整本 N 篇」）；左栏露出来以后清掉。 */
export const wantRow = ref<string | null>(null)

/** 在左栏【笔记】里展开一本日志：窗口顶上、图钉下面的“整本 24 篇 ›”。 */
export function showBook(id: string): void { const map = useMapStore(); useUiStore().go('map'); if (map.local) map.local.ui.leftTab = 'notes'; wantRow.value = `b:${id}` }
