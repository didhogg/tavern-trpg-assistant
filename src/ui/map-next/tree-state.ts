// 左栏【地图】哪几行开着：只在这次打开期间记着（不写本机、不进存档）；换了战役重新来。
import { ref } from 'vue'
import { freshFolds } from '../kit/tree/folds'

export const mapFolds = ref(freshFolds())
/** 第一次看到树时的那个地图集：只有它开着，别的收着。 */
export const firstAtlas = ref<string | null>(null)
let owner = ''
export function resetFor(key: string): void { if (key === owner) return; owner = key; mapFolds.value = freshFolds(); firstAtlas.value = null }
