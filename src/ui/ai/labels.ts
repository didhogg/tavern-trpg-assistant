import type { AiBlockStatus } from '../../ai/view'
import type { AiMode, AiPartMode, AiPool, AiSendMode } from '../../ai/settings'
import type { AiTableShow } from '../../ai/roll-marks'

/**
 * AI 可见性界面的固定说明字（插件自己的话，执行文档 §6）：送法、状态、模式、数据池、通道选项的名字与外观。
 * 界面只认这里的登记，不在组件里散写；有几种送法 / 状态由后端（ai/settings.ts、ai/view.ts）定，这里只给名字。
 */

export type EyeShape = 'open' | 'spark' | 'dashed' | 'slash' | 'half'
export type EyeTone = 'primary' | 'success' | 'accent' | 'muted' | 'danger'

/** 送法（跟上级只在下拉里出现）。 */
export const SEND_MODE: Record<AiSendMode, { label: string; shape: EyeShape; tone: EyeTone }> = {
  inherit: { label: '跟上级', shape: 'open', tone: 'muted' },
  constant: { label: '常驻', shape: 'open', tone: 'primary' },
  mention: { label: '提到才送', shape: 'spark', tone: 'success' },
  names: { label: '只给名字', shape: 'dashed', tone: 'accent' },
  off: { label: '不送', shape: 'slash', tone: 'muted' },
}

/** 资料条目里一块的送法（P11-2 ④）。 */
export const PART_MODE: Record<AiPartMode, string> = { with: '跟条目', mention: '提到才送', names: '只给名字', off: '不送' }

/** 能掷的骰表怎么给 AI（P7-12）。 */
export const TABLE_SHOW: Record<AiTableShow, string> = { result: '只给本次骰出的结果', full: '整张表', both: '整张表 + 本次骰出的结果' }
export const TABLE_SHOW_OPTIONS = (Object.keys(TABLE_SHOW) as AiTableShow[]).map((value) => ({ value, label: TABLE_SHOW[value] }))

/** 块的状态（§6.6 最后一格）：标签字 + 色调；筛选药丸与上下文面板都用这一份。 */
export const BLOCK_STATUS: Record<AiBlockStatus, { label: string; tone: EyeTone; hint: string }> = {
  constant: { label: '常驻', tone: 'primary', hint: '每次都送' },
  triggered: { label: '本轮触发', tone: 'success', hint: '聊天里提到了，这一轮送了' },
  waiting: { label: '待触发', tone: 'success', hint: '聊天里提到才送，这一轮没提到' },
  names: { label: '只给名字', tone: 'accent', hint: '只把名字列进名单' },
  squeezed: { label: '超预算未送', tone: 'danger', hint: '提到了，但酒馆世界书预算满了，整块跳过（不截断）' },
  skipped: { label: '本轮跳过', tone: 'muted', hint: '下一次发送不送这块，发完自动恢复' },
  empty: { label: '空', tone: 'muted', hint: '本来就没有内容' },
  missing: { label: '出不来文字', tone: 'danger', hint: '该送，但文字没生成出来' },
  off: { label: '不送', tone: 'muted', hint: '对 AI 隐藏' },
}

/** 三种模式卡（D3）。 */
export const MODES: Array<{ id: AiMode; label: string; sub: string; icon: string; note: string }> = [
  { id: 'manual', label: '手动', sub: '静态白名单', icon: 'hand', note: '下方区块树用来批量勾选当前已有的；新加的人物 / 资料默认不送' },
  { id: 'semi', label: '半自动', sub: '自定骨架 · 自动继承', icon: 'scales', note: '新加的人物、改分组、新学的法术，自动按下方区块的勾选与送法跟上' },
  { id: 'auto', label: '自动', sub: '内置预设 · 一键配置', icon: 'sparkle', note: '选一套预设填满下方区块树和数据池，之后照样可以微调' },
]
export const modeLabel = (m: AiMode): string => MODES.find((x) => x.id === m)?.label ?? m

/** 数据池（D5）。 */
export const POOLS: Array<{ value: AiPool; label: string }> = [
  { value: 'save', label: '仅存档池' },
  { value: 'save+library', label: '存档池 + 开着的库' },
  { value: 'library', label: '仅开着的库' },
]

/** 通道：酒馆 extension_prompt_types / extension_prompt_roles 的编号与说法（T0 读过酒馆源码）。 */
export const CHANNEL_POSITIONS = [
  { value: '1', label: '聊天里（按深度）' },
  { value: '0', label: '提示词内' },
  { value: '2', label: '提示词前' },
]
export const CHANNEL_ROLES = [
  { value: '0', label: '系统' },
  { value: '1', label: '用户' },
  { value: '2', label: 'AI' },
]

/** 一个节点 / 块的眼睛长什么样：按送法与状态（形态 + 颜色 + 角标，不只靠颜色）。 */
export function eyeLook(input: { mode: AiSendMode | 'mixed' | null; check?: 'on' | 'off' | 'mixed' | 'empty'; triggered?: boolean; squeezed?: boolean; overridden?: boolean }): { shape: EyeShape; tone: EyeTone; dot: boolean; alert: boolean; lit: boolean } {
  const half = input.check === 'mixed'
  const mode = input.mode === 'mixed' || input.mode === null ? (input.check === 'off' || input.check === 'empty' ? 'off' : 'constant') : input.mode
  const look = SEND_MODE[mode]
  return {
    shape: half ? 'half' : look.shape,
    tone: input.squeezed ? 'danger' : look.tone,
    dot: !!input.overridden,
    alert: !!input.squeezed,
    lit: !!input.triggered,
  }
}

/** 悬停说明（§6.2）：送法 · token，加上手改 / 触发 / 超预算。 */
export function eyeTip(input: { mode: AiSendMode | 'mixed' | null; check?: string; tokens?: number; blocks?: number; on?: number; triggered?: number; squeezed?: number; overridden?: number; status?: AiBlockStatus }): string[] {
  const lines: string[] = []
  const tok = input.tokens ? ` · 约 ${input.tokens} tok` : ''
  if (input.status) lines.push(`${BLOCK_STATUS[input.status].label}${tok}`)
  else if (input.check === 'mixed') lines.push(`部分开启${tok}`)
  else if (input.mode && input.mode !== 'mixed') lines.push(`${SEND_MODE[input.mode].label}${tok}`)
  else lines.push(`送法不一${tok}`)
  if (input.triggered) lines.push(`本轮触发 ${input.triggered} 块`)
  if (input.squeezed) lines.push(`⚠ 超预算未送 ${input.squeezed} 块`)
  if (input.overridden) lines.push(`已手动微调 ${input.overridden} 块`)
  return lines
}

/** 1240 → 1.2k（顶栏用）。 */
export const shortNum = (n: number): string => (n >= 10000 ? `${Math.round(n / 1000)}k` : n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k` : String(n))
