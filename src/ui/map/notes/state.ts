// 左栏 [笔记] 的界面态（UNIT 7）：分流（全部 / 手写 / 来源）、选中的 #标签、展开的文件夹、刚新建要直接编辑的那条。只在本机会话里，不进存档。
import { reactive } from 'vue'

export type NoteKind = 'all' | 'manual' | 'source'
export const notesUi = reactive({ kind: 'all' as NoteKind, tags: [] as string[], openFolders: new Set<string>(), fresh: null as string | null })
