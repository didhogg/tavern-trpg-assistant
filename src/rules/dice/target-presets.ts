export type CompareDir = 'gte' | 'lte'
export type OpposedCompare = 'high' | 'low' | 'tier'

export type TargetPresetId = 'basic' | 'dnd20' | 'dnd19' | 'coc7' | 'coc7Strict' | 'pool' | 'custom'

export interface TargetPresetDef {
  id: TargetPresetId
  label: string
  dir: CompareDir
  targetLabel: string
  defaultTarget: number
  quickTargets: number[]
  critMin: number
  critMax: number
  fumbleMin: number
  fumbleMax: number
  tiered: boolean
  hint: string
}

export const TARGET_PRESETS: ReadonlyArray<TargetPresetDef> = [
  {
    id: 'basic',
    label: '仅判成功 / 失败',
    dir: 'gte',
    targetLabel: '目标值 DC',
    defaultTarget: 10,
    quickTargets: [5, 10, 15, 20, 25],
    critMin: 0,
    critMax: 0,
    fumbleMin: 0,
    fumbleMax: 0,
    tiered: false,
    hint: '不额外区分大成功与大失败，只比较总和与目标值。',
  },
  {
    id: 'dnd20',
    label: 'D&D / d20 标准 (20/1)',
    dir: 'gte',
    targetLabel: '难度 DC',
    defaultTarget: 15,
    quickTargets: [5, 10, 15, 20, 25, 30],
    critMin: 20,
    critMax: 20,
    fumbleMin: 1,
    fumbleMax: 1,
    tiered: false,
    hint: '大于等于 DC 成功；天然 20 标大成功，天然 1 标大失败。',
  },
  {
    id: 'dnd19',
    label: 'd20 扩暴 (19-20/1)',
    dir: 'gte',
    targetLabel: '难度 DC',
    defaultTarget: 15,
    quickTargets: [5, 10, 15, 20, 25, 30],
    critMin: 19,
    critMax: 20,
    fumbleMin: 1,
    fumbleMax: 1,
    tiered: false,
    hint: '天然 19–20 均判大成功，天然 1 判大失败。',
  },
  {
    id: 'coc7',
    label: 'CoC 7e 百分分级',
    dir: 'lte',
    targetLabel: '技能 / 属性值',
    defaultTarget: 60,
    quickTargets: [25, 40, 50, 60, 75, 90],
    critMin: 1,
    critMax: 5,
    fumbleMin: 96,
    fumbleMax: 100,
    tiered: true,
    hint: '≤ 目标成功，并自动算困难 (1/2) 与极难 (1/5)；默认 1–5 大成功、96–100 大失败。',
  },
  {
    id: 'coc7Strict',
    label: 'CoC 7e 严格',
    dir: 'lte',
    targetLabel: '技能 / 属性值',
    defaultTarget: 60,
    quickTargets: [25, 40, 50, 60, 75, 90],
    critMin: 1,
    critMax: 1,
    fumbleMin: 96,
    fumbleMax: 100,
    tiered: true,
    hint: '仅出 1 大成功；目标 < 50 时 96–100 大失败，目标 ≥ 50 时仅 100 大失败。',
  },
  {
    id: 'pool',
    label: '骰池成功数达标',
    dir: 'gte',
    targetLabel: '所需成功数',
    defaultTarget: 3,
    quickTargets: [1, 2, 3, 4, 5],
    critMin: 0,
    critMax: 0,
    fumbleMin: 0,
    fumbleMax: 0,
    tiered: false,
    hint: '总成功数 ≥ 所需成功数判成功；若无任何成功且出现大失败骰 (✗) 判大失败。',
  },
  {
    id: 'custom',
    label: '自定义区间',
    dir: 'gte',
    targetLabel: '目标值 / DC',
    defaultTarget: 15,
    quickTargets: [5, 10, 15, 20, 50],
    critMin: 20,
    critMax: 20,
    fumbleMin: 1,
    fumbleMax: 1,
    tiered: false,
    hint: '自由指定方向、目标值及大成功/大失败自然骰面区间。',
  },
]

export const presetById = (id: TargetPresetId): TargetPresetDef => TARGET_PRESETS.find((p) => p.id === id) ?? TARGET_PRESETS[1]

export interface TargetPresetValues {
  dir: CompareDir
  targetValue: number
  critMin: number
  critMax: number
  fumbleMin: number
  fumbleMax: number
  tiered: boolean
  strictSplit: number
  strictLowFumble: number
  strictHighFumble: number
  poolCritMargin: number
  poolBotchFumble: boolean
}

export function defaultPresetValues(id: TargetPresetId): TargetPresetValues {
  const def = presetById(id)
  return {
    dir: def.dir,
    targetValue: def.defaultTarget,
    critMin: def.critMin,
    critMax: def.critMax,
    fumbleMin: def.fumbleMin,
    fumbleMax: def.fumbleMax,
    tiered: def.tiered,
    strictSplit: 50,
    strictLowFumble: 96,
    strictHighFumble: 100,
    poolCritMargin: 3,
    poolBotchFumble: true,
  }
}

export interface TargetEvalConfig {
  preset: TargetPresetId
  dir: CompareDir
  targetValue: number
  critMin: number
  critMax: number
  fumbleMin: number
  fumbleMax: number
  tiered: boolean
  strictSplit?: number
  strictLowFumble?: number
  strictHighFumble?: number
  poolCritMargin?: number
  poolBotchFumble?: boolean
}

export type JudgeRank = 5 | 4 | 3 | 2 | 1 | 0 // 5=大成功 4=极难 3=困难 2=成功 1=失败 0=大失败

export interface TargetEvaluation {
  passed: boolean
  rank: JudgeRank
  label: string
  tone: 'gold' | 'pass' | 'fail' | 'danger'
  summary: string
}

export interface EvalRollInput {
  total: number
  primaryRaw: number | null
  isSuccessPool: boolean
  successCount: number
  failureCount: number
}

function inRange(n: number | null, min: number, max: number): boolean {
  if (n === null || min <= 0 || max <= 0) return false
  const lo = Math.min(min, max), hi = Math.max(min, max)
  return n >= lo && n <= hi
}

export function evaluateTarget(roll: EvalRollInput, cfg: TargetEvalConfig): TargetEvaluation {
  const dc = Number.isFinite(cfg.targetValue) ? cfg.targetValue : 0
  if (cfg.preset === 'basic') {
    const passed = cfg.dir === 'gte' ? roll.total >= dc : roll.total <= dc
    return {
      passed,
      rank: passed ? 2 : 1,
      label: passed ? '成功' : '失败',
      tone: passed ? 'pass' : 'fail',
      summary: `目标 ${cfg.dir === 'gte' ? '≥' : '≤'}${dc}（${passed ? '达标' : `差 ${Math.abs(dc - roll.total)}`}）`,
    }
  }

  if (cfg.preset === 'pool') {
    const passed = roll.total >= dc
    const botchFumble = cfg.poolBotchFumble ?? true
    const critMargin = cfg.poolCritMargin ?? 3
    if (!passed && botchFumble && roll.isSuccessPool && roll.successCount <= 0 && roll.failureCount > 0) {
      return { passed: false, rank: 0, label: '大失败', tone: 'danger', summary: `总成功 ${roll.total} < ${dc}（出现大失败骰）` }
    }
    if (passed && critMargin > 0 && dc > 0 && roll.total >= dc + critMargin) {
      return { passed: true, rank: 5, label: '大成功', tone: 'gold', summary: `${roll.total} 成功 ≥ ${dc}` }
    }
    return {
      passed,
      rank: passed ? 2 : 1,
      label: passed ? '成功' : '失败',
      tone: passed ? 'pass' : 'fail',
      summary: `${roll.total} ${passed ? '≥' : '<'} 目标 ${dc}`,
    }
  }

  const raw = roll.primaryRaw
  const isStrictCoc = cfg.preset === 'coc7Strict'
  const split = cfg.strictSplit ?? 50
  const lowFumble = cfg.strictLowFumble ?? 96
  const highFumble = cfg.strictHighFumble ?? 100
  const fumbleMin = isStrictCoc ? (dc < split ? lowFumble : highFumble) : cfg.fumbleMin
  const fumbleMax = isStrictCoc ? 100 : cfg.fumbleMax
  const isCrit = inRange(raw, cfg.critMin, cfg.critMax)
  const isFumble = inRange(raw, fumbleMin, fumbleMax)
  const passed = cfg.dir === 'gte' ? roll.total >= dc : roll.total <= dc

  if (isCrit) return { passed: true, rank: 5, label: '大成功', tone: 'gold', summary: `目标 ${cfg.dir === 'gte' ? '≥' : '≤'}${dc}` }
  if (isFumble) return { passed: false, rank: 0, label: '大失败', tone: 'danger', summary: `目标 ${cfg.dir === 'gte' ? '≥' : '≤'}${dc}` }

  const allowTier = (cfg.preset === 'coc7' || cfg.preset === 'coc7Strict' || cfg.preset === 'custom') && cfg.tiered && cfg.dir === 'lte' && dc > 0
  if (allowTier) {
    const extreme = Math.floor(dc / 5)
    const hard = Math.floor(dc / 2)
    if (roll.total <= extreme) return { passed: true, rank: 4, label: '极难成功', tone: 'gold', summary: `≤${extreme} (1/5) · 目标 ${dc}` }
    if (roll.total <= hard) return { passed: true, rank: 3, label: '困难成功', tone: 'pass', summary: `≤${hard} (1/2) · 目标 ${dc}` }
    return { passed, rank: passed ? 2 : 1, label: passed ? '普通成功' : '失败', tone: passed ? 'pass' : 'fail', summary: `${passed ? '≤' : '>'}${dc}` }
  }

  return {
    passed,
    rank: passed ? 2 : 1,
    label: passed ? '成功' : '失败',
    tone: passed ? 'pass' : 'fail',
    summary: `目标 ${cfg.dir === 'gte' ? '≥' : '≤'}${dc}（${passed ? '达标' : `差 ${Math.abs(dc - roll.total)}`}）`,
  }
}

export interface OpposedEvaluation {
  winner: 'self' | 'opponent' | 'tie'
  label: string
  tone: 'gold' | 'pass' | 'fail' | 'warn'
  diffText: string
}

export function evaluateOpposed(
  selfRoll: EvalRollInput,
  oppRoll: EvalRollInput,
  mode: OpposedCompare,
  selfTierTarget: number,
  oppTierTarget: number,
  presetBase: TargetEvalConfig,
): OpposedEvaluation {
  if (mode === 'tier') {
    const selfEval = evaluateTarget(selfRoll, { ...presetBase, dir: 'lte', targetValue: selfTierTarget, tiered: true })
    const oppEval = evaluateTarget(oppRoll, { ...presetBase, dir: 'lte', targetValue: oppTierTarget, tiered: true })
    if (selfEval.rank > oppEval.rank) {
      return { winner: 'self', label: '我方胜出', tone: 'pass', diffText: `${selfEval.label} 胜过 ${oppEval.label}` }
    }
    if (oppEval.rank > selfEval.rank) {
      return { winner: 'opponent', label: '对方胜出', tone: 'fail', diffText: `${selfEval.label} 负于 ${oppEval.label}` }
    }
    return { winner: 'tie', label: '平局 · 维持现状', tone: 'warn', diffText: `双方同为 ${selfEval.label}` }
  }
  const diff = mode === 'high' ? selfRoll.total - oppRoll.total : oppRoll.total - selfRoll.total
  if (diff > 0) return { winner: 'self', label: `我方胜 (+${diff})`, tone: 'pass', diffText: `${selfRoll.total} vs ${oppRoll.total}` }
  if (diff < 0) return { winner: 'opponent', label: `对方胜 (${diff})`, tone: 'fail', diffText: `${selfRoll.total} vs ${oppRoll.total}` }
  return { winner: 'tie', label: '平局 · 维持现状', tone: 'warn', diffText: `${selfRoll.total} = ${oppRoll.total}` }
}
