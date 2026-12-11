import { markRaw, type Component } from 'vue'
import AiModePanel from './AiModePanel.vue'
import AiContextPanel from './AiContextPanel.vue'
import AiChannelPanel from './AiChannelPanel.vue'

/**
 * AI 中心左栏 = 登记表（执行文档 §6.5、D14）：首批三项；宏与正则、MVU / EJS、AI DM 等做完登记一行才出现，没做之前不显示。
 * badge = 左栏 / 窄屏胶囊上的小数字（不给 = 不显示）。
 */
export interface AiCenterPanel {
  id: string
  label: string
  /** 窄屏横向胶囊上的短名。 */
  short: string
  icon: string
  component: Component
  badge?: 'sent'
}

export const AI_CENTER_PANELS: AiCenterPanel[] = [
  { id: 'visibility', label: '模式与可见性', short: '模式与开关', icon: 'eye', component: markRaw(AiModePanel) },
  { id: 'context', label: '上下文内容', short: '上下文', icon: 'list-bullets', component: markRaw(AiContextPanel), badge: 'sent' },
  { id: 'channel', label: '通道与偏好', short: '偏好', icon: 'gear', component: markRaw(AiChannelPanel) },
]
