export type KeepMode = 'normal' | 'kh' | 'kl'
export type TargetMode = 'single' | 'opposed'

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

export * from './target-presets'
