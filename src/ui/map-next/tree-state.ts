// 左栏树的展开态：只在当前会话内存里（不写 localStorage、不进存档；设计 a5fe6510 M2-5）。
import { ref } from 'vue'

export const openAtlas = ref<Set<string>>(new Set())
export const closedScene = ref<Set<string>>(new Set())
/** 第一次显示树时按「当前集 + 当前图祖先链」初始化；之后用户怎么折叠就怎么记。 */
export const initialised = ref(false)

export function toggleAtlas(id: string): void { const s = new Set(openAtlas.value); if (s.has(id)) s.delete(id); else s.add(id); openAtlas.value = s }
export function toggleScene(id: string): void { const s = new Set(closedScene.value); if (s.has(id)) s.delete(id); else s.add(id); closedScene.value = s }
export function showScene(atlas: string, chain: readonly string[]): void {
  if (!openAtlas.value.has(atlas)) openAtlas.value = new Set(openAtlas.value).add(atlas)
  if (chain.some((id) => closedScene.value.has(id))) { const s = new Set(closedScene.value); for (const id of chain) s.delete(id); closedScene.value = s }
}
