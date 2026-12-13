// 缺底本「先只读打开」的界面态（只在这次打开插件时有效，不进存档也不进本机记忆：找回底本后自然消失）。
import { ref } from 'vue'

/** 正在只读看的缺底本图（底本图编号）；null = 没在看。 */
export const missingView = ref<string | null>(null)
export function viewMissing(map: string | null): void { missingView.value = map }
