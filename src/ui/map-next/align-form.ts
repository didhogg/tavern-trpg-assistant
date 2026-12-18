// 对齐位置页填到一半的内容（设计 B0 规则 10：点选、预览时窗口先收起，回来已填内容都在）。只在界面里活着，不进存档；按「图 + 层」各记各的。
import { reactive } from 'vue'

export type AlignMethod = 'pixel' | 'range' | 'points'
export interface AlignForm {
  method: AlignMethod
  /** 直接按底图位置：只改这一份数据。 */
  pixelLayer: string
  range: { dx0: string; dy0: string; dx1: string; dy1: string; px: string; py: string; pw: string; ph: string; yDown: boolean }
  /** 对点：底图位置（场景像素）+ 数据位置（数据自己的坐标，手填）。 */
  points: Array<{ px: string; py: string; dx: string; dy: string }>
}
const forms = reactive(new Map<string, AlignForm>())
export const formKey = (scene: string, level: string): string => `${scene}/${level}`
export function formOf(scene: string, level: string, init: () => AlignForm): AlignForm {
  const k = formKey(scene, level)
  if (!forms.has(k)) forms.set(k, init())
  return forms.get(k)!
}
export const dropForm = (scene: string, level: string): void => { forms.delete(formKey(scene, level)) }
