// 大窗（NoteDrawer）和它标题栏 [⋯]（NoteDrawerMenu，画在弹窗标题栏里）之间共用的界面态：源码模式、预览互动、要追加的「粘贴整理」正文。按笔记编号分开，不进存档。
import { reactive } from 'vue'

export interface DrawerState { source: boolean; preview: boolean; append: unknown[] | null }
const states = reactive(new Map<string, DrawerState>())
export function drawerState(id: string): DrawerState {
  let s = states.get(id)
  if (!s) { states.set(id, { source: false, preview: false, append: null }); s = states.get(id)! }
  return s
}
export const dropDrawerState = (id: string) => { states.delete(id) }
