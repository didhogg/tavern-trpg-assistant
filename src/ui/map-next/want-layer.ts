// 从右栏去某一层的图层设置：左栏打开、切到【要素】、翻到那一层。MapShell 管打开左栏，MapFeatureList 管翻过去。
import { ref } from 'vue'
export const wantLayer = ref<{ id: string; focus: 'name' | 'category' | 'icon' | null } | null>(null)
/** 左栏【棋子】点「在场棋子」：要素页把「棋子」分类展开。 */
export const wantTokens = ref(false)
