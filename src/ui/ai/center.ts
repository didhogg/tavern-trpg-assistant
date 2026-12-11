import { markRaw, type Component } from 'vue'
import { bookNodeId, type BookId } from '../../ai/books'
import { useModalStore } from '../../stores/modal'
import AiCenter from './AiCenter.vue'
import AiBookManager from './AiBookManager.vue'
import AiBookPicker from './AiBookPicker.vue'
import AiPromptPage from './AiPromptPage.vue'
import { AI_CENTER_PANELS } from './panels'

/** 打开 AI 中心（整个助手共用的窗口，哪一页都显示）；panel 不给 = 第一项。 */
export function openAiCenter(panel?: string): void {
  useModalStore().openApp({
    key: 'ai-center',
    title: 'AI 中心',
    component: markRaw(AiCenter),
    props: { initial: panel ?? AI_CENTER_PANELS[0].id },
    variant: 'dialog',
    width: 860,
    height: 620,
  })
}

/** AI 中心里推进来的一页（‹ 返回上一页）。replace = 换掉当前这一页（选书 → 管理器，返回直接回 AI 中心）。 */
function pushPage(page: { key: string; title: string; component: Component; props?: Record<string, unknown> }, replace = false): void {
  const modal = useModalStore()
  const p = { ...page, component: markRaw(page.component) }
  if (replace) modal.replace(p)
  else modal.push(p)
}

/** 书籍与章节管理（§6.7 入口 B）。 */
export function openBookManager(book: BookId, name: string, replace = false): void {
  pushPage({ key: `ai-book:${bookNodeId(book)}`, title: `书籍与章节 ·《${name}》`, component: AiBookManager, props: { book: { set: book.set, prop: book.prop, id: book.id }, name } }, replace)
}
/** 「+ 选择书籍…」。 */
export function openBookPicker(): void {
  pushPage({ key: 'ai-book-picker', title: '选择书籍', component: AiBookPicker })
}
/** 本插件提示词（上下文内容 → 「本插件提示词」）：本插件这一轮送进去的文字接成一整篇。 */
export function openPromptPage(): void {
  pushPage({ key: 'ai-prompt', title: '本插件提示词', component: AiPromptPage })
}
