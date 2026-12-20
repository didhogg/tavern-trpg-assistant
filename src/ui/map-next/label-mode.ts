// 地名标注模式（设计 D24「GIS 地理要素 · 地名标注」）：本机通用观看偏好，实时生效，不写存档、不进撤销。
//   auto = 自动避让（默认，排队避让，放不下的不画）；hover = 只在悬停 / 选中时显示；all = 全部显示（不避让，可能重叠）；off = 全部隐藏。
import { ref } from 'vue'

export type LabelMode = 'auto' | 'hover' | 'all' | 'off'
export const LABEL_MODES: ReadonlyArray<{ id: LabelMode; label: string; hint: string }> = [
  { id: 'auto', label: '自动避让', hint: '名字挤不下时自动少画几个，放大后出现' },
  { id: 'hover', label: '仅悬停', hint: '只显示鼠标指着的、选中的名字' },
  { id: 'all', label: '全显', hint: '所有名字都画出来，挤的地方会叠在一起' },
  { id: 'off', label: '隐藏', hint: '图上不显示名字（选中后右栏照样看得到）' },
]
const KEY = 'trpg-assistant.map.labelMode'
const read = (): LabelMode => { try { const v = localStorage.getItem(KEY); return LABEL_MODES.some((m) => m.id === v) ? (v as LabelMode) : 'auto' } catch { return 'auto' } }
export const labelMode = ref<LabelMode>(read())
export function setLabelMode(m: LabelMode): void {
  labelMode.value = m
  try { if (m === 'auto') localStorage.removeItem(KEY); else localStorage.setItem(KEY, m) } catch { /* 存不了本机偏好：这次照样生效，下次回默认 */ }
}
