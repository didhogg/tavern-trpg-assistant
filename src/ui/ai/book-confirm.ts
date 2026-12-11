import { shallowRef } from 'vue'
import { isChapterId } from '../../ai/books'
import type { AiSendMode } from '../../ai/settings'
import { useAiStore } from '../../stores/ai'

/**
 * 书的整章 / 整本设常驻前的轻确认（执行文档 §6.7 第 5 条，T7）：超过通道参数里的阈值先问一句。
 * 阅读器、书籍管理器、AI 中心里的眼睛都走这一个入口；同一时间最多一个确认气泡（App.vue 里挂一个 AiBookConfirm）。
 * 要不要问由后端 ai.overLimit 判断（按章拆块、数 token 都在后端），这里只管显示与按钮。
 */
export interface BookConfirmState {
  target: string
  name: string
  tokens: number
  /** 是整章还是整本（文案用）。 */
  scope: '章' | '本书'
  anchor: HTMLElement | null
}

export const bookConfirm = shallowRef<BookConfirmState | null>(null)

/** 设送法；书的整章 / 整本设常驻且超阈值时改为弹确认（返回 'asked'）。 */
export async function setGuarded(target: string, mode: AiSendMode, name: string, anchor: HTMLElement | null): Promise<'done' | 'asked'> {
  const ai = useAiStore()
  const tokens = await ai.overLimit(target, mode)
  if (tokens === null) {
    ai.set(target, { mode })
    return 'done'
  }
  bookConfirm.value = { target, name, tokens, scope: isChapterId(target) ? '章' : '本书', anchor }
  return 'asked'
}
