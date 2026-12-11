import { markRaw } from 'vue'
import { useModalStore } from '../../stores/modal'
import AiCenter from './AiCenter.vue'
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
