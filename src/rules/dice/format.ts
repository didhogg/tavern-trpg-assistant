import type { FreeRollResult } from './engine'
import type { OpposedEvaluation, TargetEvaluation } from './presets'

export type RollMode = 'normal' | 'adv' | 'dis'

/** 自由骰单人一行文字：`1d20+5 = 17（[12]+5｜成功）`。 */
export function freeLineText(
  result: FreeRollResult,
  opts: { target?: TargetEvaluation | null } = {},
): string {
  const parts = [result.detail]
  if (opts.target) parts.push(`${opts.target.label} · ${opts.target.summary}`)
  return `${result.expression} = ${result.total}（${parts.filter(Boolean).join('｜')}）`
}

/** 自由骰双方对抗一行文字。 */
export function freeOpposedLineText(params: {
  selfName: string
  self: FreeRollResult
  oppName: string
  oppText: string
  outcome: OpposedEvaluation
}): string {
  return `${params.selfName} (${params.self.expression}=${params.self.total}) vs ${params.oppName} (${params.oppText}) → ${params.outcome.label}`
}

/** 写进酒馆输入框的注释；说明里的连续短横线会被替换，避免提前结束注释。 */
export function commentFromLine(line: string, note: string): string {
  const cleaned = note.trim().replace(/-{2,}/g, '—').replace(/[<>]/g, '')
  return `<!-- [掷骰] ${cleaned ? `${cleaned}：` : ''}${line} -->`
}
