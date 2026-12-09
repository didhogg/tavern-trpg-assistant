export type KeepMode = 'normal' | 'kh' | 'kl'
export type CompareDir = 'gte' | 'lte'
export type TargetMode = 'single' | 'opposed'
export type OpposedCompare = 'high' | 'low' | 'tier'

export type AdvancedModId =
  | 'dl'
  | 'dh'
  | 'explode'
  | 'explodeOnce'
  | 'rerollOnce'
  | 'rerollRec'
  | 'success'
  | 'botch'
  | 'fate'

export interface AdvancedModDef {
  id: AdvancedModId
  label: string
  short: string
  category: 'drop' | 'explode' | 'reroll' | 'pool' | 'special'
  defaultVisible: boolean
  defaultFormula: string
  helpTitle: string
  helpLines: string[]
}

export const KEEP_HELP = {
  title: '取高 / 取低（优势与劣势）',
  lines: [
    '• 单颗骰子（如 1d20、1d8、1d100）：切到「取高」或「取低」时，自动同时掷两颗并取高/取低（2dXkh1 / 2dXkl1），落选点数会在明细中划掉。',
    '• 多颗骰池（如 4d6、5d10）：旁边的「留 N 颗」直接控制保留最高或最低的 N 颗（如 4d6kh3 车卡属性）。',
    '• 手写骰式本身已带 kh / kl / dh / dl 时，引擎按你写的表达式直接执行。',
  ],
}

export const ADVANCED_MODS: ReadonlyArray<AdvancedModDef> = [
  {
    id: 'dl',
    label: '舍低 dl',
    short: '舍弃最低',
    category: 'drop',
    defaultVisible: true,
    defaultFormula: '4d6dl1',
    helpTitle: '舍弃最低（dl）',
    helpLines: [
      '从一组骰池里丢掉点数最低的 N 颗，其余求和。',
      '• 示例：4d6dl1（4 颗六面骰丢掉最低 1 颗）',
      '• 若当前已有骰池（如 4d6），点击直接添加 dl1 并可微调颗数。',
    ],
  },
  {
    id: 'dh',
    label: '舍高 dh',
    short: '舍弃最高',
    category: 'drop',
    defaultVisible: false,
    defaultFormula: '4d6dh1',
    helpTitle: '舍弃最高（dh）',
    helpLines: [
      '从一组骰池里丢掉点数最高的 N 颗，其余求和。',
      '• 示例：4d6dh1（4 颗六面骰丢掉最高 1 颗）',
    ],
  },
  {
    id: 'explode',
    label: '爆炸 !',
    short: '无限加骰',
    category: 'explode',
    defaultVisible: true,
    defaultFormula: '1d6!',
    helpTitle: '爆炸骰 / 加骰（! / x）',
    helpLines: [
      '掷出最大点数（或达到设定阈值）时，额外追加掷一颗并把点数累计进总和，可连续触发。',
      '• 示例：1d6!（出 6 继续掷）、1d10!>=9（9 或 10 爆炸）',
      '• 兼容 FVTT 写法 1d6x，默认最多连爆 20 次防死循环（可在 ⚙ 修改）。',
    ],
  },
  {
    id: 'explodeOnce',
    label: '单爆 xo',
    short: '仅爆一次',
    category: 'explode',
    defaultVisible: false,
    defaultFormula: '1d6xo',
    helpTitle: '单次爆炸（xo）',
    helpLines: [
      '与爆炸骰相同，但每颗基础骰命中阈值时最多只额外追加掷 1 颗，不会无限连爆。',
      '• 示例：1d6xo 或 1d10xo>=9',
    ],
  },
  {
    id: 'rerollOnce',
    label: '重骰 ro',
    short: '重骰一次',
    category: 'reroll',
    defaultVisible: true,
    defaultFormula: '2d6ro<3',
    helpTitle: '重骰一次（ro）',
    helpLines: [
      '某颗骰子掷出符合条件的点数时，立刻重掷 1 次并用新点数替换（旧点数划掉保留参考）。',
      '• 示例：2d6ro<3（小于 3 重掷一次）、1d20ro=1（简写 1d20r1）',
    ],
  },
  {
    id: 'rerollRec',
    label: '连重 rr',
    short: '持续重骰',
    category: 'reroll',
    defaultVisible: false,
    defaultFormula: '2d6rr<2',
    helpTitle: '持续重骰（rr / r）',
    helpLines: [
      '掷出满足条件的点数时循环重骰，直到不再命中或达到安全上限（默认 10 次）。',
      '• 示例：2d6rr<2（1 点不停重骰）或 FVTT 写法 2d6rr1',
    ],
  },
  {
    id: 'success',
    label: '成功数 >=',
    short: '成功数统计',
    category: 'pool',
    defaultVisible: true,
    defaultFormula: '10d10>=8',
    helpTitle: '骰池成功数统计（>=N / cs>=N）',
    helpLines: [
      '不累加点数之和，而是统计“有多少颗骰子达到或超过目标面”，常用于骰池类规则。',
      '• 示例：10d10>=8 或 FVTT 写法 10d10cs>=8',
      '• 也可搭配 ≤：1d100<=50（直接判是否达到 1 成功）。',
    ],
  },
  {
    id: 'botch',
    label: '大败扣 f1',
    short: '大失败扣除',
    category: 'pool',
    defaultVisible: false,
    defaultFormula: '10d10>=8f=1',
    helpTitle: '大失败扣除成功数（f=1 / df=1）',
    helpLines: [
      '配合成功数统计使用：每掷出一颗 1 点，自动抵消 1 个成功数。',
      '• 示例：10d10>=8f=1（兼容 10d10cs>=8df1），若原本没有 >=N 会自动一并补上。',
    ],
  },
  {
    id: 'fate',
    label: '命运骰 dF',
    short: 'Fudge / Fate',
    category: 'special',
    defaultVisible: true,
    defaultFormula: '4dF',
    helpTitle: '命运骰（4dF / Fudge）',
    helpLines: [
      '六面分别为两个 + (+1)、两个 − (−1)、两个空白 (0)，点数求和通常在 −4 到 +4 之间。',
      '• 点击按钮直接累加 dF 颗数（如点 4 下变成 4dF），可与 +3 等修正值合用。',
    ],
  },
]

export const DEFAULT_VISIBLE_ADVANCED_IDS: AdvancedModId[] = ADVANCED_MODS.filter((m) => m.defaultVisible).map((m) => m.id)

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

export interface TargetEvalConfig {
  preset: TargetPresetId
  dir: CompareDir
  targetValue: number
  critMin: number
  critMax: number
  fumbleMin: number
  fumbleMax: number
  tiered: boolean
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
  if (cfg.preset === 'pool') {
    const passed = roll.total >= dc
    if (!passed && roll.isSuccessPool && roll.successCount <= 0 && roll.failureCount > 0) {
      return { passed: false, rank: 0, label: '大失败', tone: 'danger', summary: `总成功 ${roll.total} < ${dc}（出现大失败骰）` }
    }
    if (passed && roll.total >= dc + 3 && dc > 0) {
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
  const fumbleMin = isStrictCoc ? (dc < 50 ? 96 : 100) : cfg.fumbleMin
  const fumbleMax = isStrictCoc ? 100 : cfg.fumbleMax
  const isCrit = inRange(raw, cfg.critMin, cfg.critMax)
  const isFumble = inRange(raw, fumbleMin, fumbleMax)
  const passed = cfg.dir === 'gte' ? roll.total >= dc : roll.total <= dc

  if (isCrit) return { passed: true, rank: 5, label: '大成功', tone: 'gold', summary: `目标 ${cfg.dir === 'gte' ? '≥' : '≤'}${dc}` }
  if (isFumble) return { passed: false, rank: 0, label: '大失败', tone: 'danger', summary: `目标 ${cfg.dir === 'gte' ? '≥' : '≤'}${dc}` }

  if (cfg.tiered && cfg.dir === 'lte' && dc > 0) {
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
