// [关联] 子页签停在哪一类（本次会话，不进存档）：要素一份、整张地图一份。
import { reactive } from 'vue'

export const relTab = reactive<{ feature: string; scene: string }>({ feature: '', scene: '' })
