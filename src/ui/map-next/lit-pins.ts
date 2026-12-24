// 从笔记去看它在一张图上的好几个图钉：这几个一起亮着，点别处、按 Esc、换图就灭。只在内存里，不进存档，也不算多选。
import { shallowRef } from 'vue'
/** seen = 画面已经挪过去了。 */
export const litPins = shallowRef<{ scene: string; ids: ReadonlySet<string>; seen: boolean } | null>(null)
export const lightPins = (scene: string, ids: readonly string[]): void => { litPins.value = { scene, ids: new Set(ids), seen: false } }
export const dimPins = (): boolean => { if (!litPins.value) return false; litPins.value = null; return true }
