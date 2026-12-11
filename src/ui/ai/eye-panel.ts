import { shallowRef } from 'vue'

/**
 * 眼睛详细设置浮窗的开关（执行文档 §6.3）：全插件同一时间最多一个（开新的就关旧的）。
 * owner = 打开它的那颗眼睛（组件实例的编号）；sheet = 触屏长按从底部滑出。
 */
export interface EyePanelState { owner: number; sheet: boolean }

export const eyePanel = shallowRef<EyePanelState | null>(null)
let seq = 0
export const nextEyeId = (): number => ++seq

/** Mac 显示 ⌘，其余 Ctrl。 */
export const modKey = (): string => (/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent) ? '⌘' : 'Ctrl')
/** 这台设备主要靠触屏（没有悬停）。 */
export const touchFirst = (): boolean => typeof matchMedia === 'function' && matchMedia('(hover: none)').matches
