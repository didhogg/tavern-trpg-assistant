// 左栏 [笔记] 的界面态（UNIT 7）：选中的 #标签、展开的文件夹。只在本机会话里，不进存档。
import { reactive } from 'vue'

export const notesUi = reactive({ tags: [] as string[], openFolders: new Set<string>() })
