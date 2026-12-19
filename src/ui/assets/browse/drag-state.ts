// 素材页里拖动的状态（树里的分类 / 结果区里的素材卡共用）：dragover 里读不到拖的是什么，所以先记在这里；松手、取消、Esc、越界都清零。
import { reactive } from 'vue'

export const dragState = reactive<{ kind: 'none' | 'category' | 'cards'; /** 分类编号 或 素材 key 列表 */ ids: string[]; /** 分类所属用途（拖分类时） */ use: string }>({ kind: 'none', ids: [], use: '' })
export function beginDrag(kind: 'category' | 'cards', ids: string[], use = ''): void { dragState.kind = kind; dragState.ids = ids; dragState.use = use }
export function endDrag(): void { dragState.kind = 'none'; dragState.ids = []; dragState.use = '' }
