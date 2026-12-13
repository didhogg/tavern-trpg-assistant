// 写作框和里面节点（药丸、渲染块）之间传的东西：是不是在编辑（编辑 = 药丸尾巴带 ×、块右上带 [改][×]；不编辑 = 都能点着互动）。
import type { InjectionKey, Ref } from 'vue'

export const NOTE_EDITING: InjectionKey<Ref<boolean>> = Symbol('note-editing')
