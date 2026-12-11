import { z } from 'zod'
import { AI_TABLE_SHOW, type AiTableShow } from './roll-marks'

/**
 * AI 开关表（P11-1 T1，执行文档 §4.6）：存档里 workspace.data.ai，只存开关和手改，不存任何资料内容
 * （送给 AI 的文字每次从存档与【库】现场生成）。跟存档走：读档、另存、分支都一起带上。
 *
 * 读的时候逐项宽容：哪一项坏了只把那一项换回默认，别的照留（不让一个坏值把整张表清空）。
 */

/** 送法：跟上级 / 常驻 / 提到才送 / 只给名字 / 不送。对应酒馆自身的几种送法，所以固定。 */
export const AI_SEND_MODES = ['inherit', 'constant', 'mention', 'names', 'off'] as const
export type AiSendMode = (typeof AI_SEND_MODES)[number]
/** 眼睛从「不送」点回来时恢复的送法：不包括「跟上级」和「不送」。 */
export const AI_VISIBLE_MODES = ['constant', 'mention', 'names'] as const
export type AiVisibleMode = (typeof AI_VISIBLE_MODES)[number]
/** 三种模式：手动 = 静态白名单；半自动 = 你自定骨架；自动 = 预设 + 微调（D3）。 */
export const AI_MODES = ['manual', 'semi', 'auto'] as const
export type AiMode = (typeof AI_MODES)[number]
/** 数据池（D5）：仅存档池 / 存档池 + 本战役开着的库 / 仅开着的库。 */
export const AI_POOLS = ['save', 'save+library', 'library'] as const
export type AiPool = (typeof AI_POOLS)[number]

/**
 * 资料条目里每一块的送法（P11-2 ④，按作者自己的分块）：with = 跟条目（条目送它就送）；mention = 用自己的名字单独触发；
 * names = 只把名字列进条目后面的「另有：」；off = 不送。条目本身送不送仍由条目的送法决定。
 */
export const AI_PART_MODES = ['with', 'mention', 'names', 'off'] as const
export type AiPartMode = (typeof AI_PART_MODES)[number]

/** 连锁三档（P11-2 ①）。 */
export const AI_RECURSION = ['off', 'one', 'all'] as const
export type AiRecursion = (typeof AI_RECURSION)[number]

const sendMode = z.enum(AI_SEND_MODES)
const count = z.number().int().nonnegative()

export const aiOverrideSchema = z.object({
  mode: sendMode.optional(),
  /** 触发词（提到才送）；不填 = 用来源自动生成的。 */
  keys: z.array(z.string()).optional(),
  lastVisible: z.enum(AI_VISIBLE_MODES).optional(),
  /** null = 跟通道参数。 */
  scanDepth: count.nullable().optional(),
  sticky: count.nullable().optional(),
  /** 资料条目里各块的手改送法（块编号 = 段名#第几个同名；描述 = fluff）。 */
  parts: z.record(z.string(), z.enum(AI_PART_MODES)).optional(),
  /** 这一块里能掷的骰表怎么给 AI（P7-12）；不写 = 跟通道参数。 */
  tableShow: z.enum(AI_TABLE_SHOW).optional(),
})
export type AiOverride = z.infer<typeof aiOverrideSchema>

export const aiPresetTweakSchema = z.object({
  rules: z.record(z.string(), sendMode).optional(),
  pool: z.enum(AI_POOLS).optional(),
  kinds: z.array(z.string()).optional(),
})
export type AiPresetTweak = z.infer<typeof aiPresetTweakSchema>

export const aiChannelSchema = z.object({
  /** 常驻块位置：酒馆 extension_prompt_types（0 提示词内 / 1 聊天里 / 2 提示词前）。 */
  position: z.union([z.literal(0), z.literal(1), z.literal(2)]),
  /** 聊天里的深度（position = 1 时用）。 */
  depth: count,
  /** 酒馆 extension_prompt_roles：0 系统 / 1 用户 / 2 AI。 */
  role: z.union([z.literal(0), z.literal(1), z.literal(2)]),
  /** 提到才送的扫描深度；null = 跟酒馆世界书设置。 */
  scanDepth: count.nullable(),
  /** 触发后粘滞几轮；null = 不粘滞。 */
  sticky: count.nullable(),
  /**
   * 连锁（P11-2 ①）：本插件「提到才送」的条目被触发后，酒馆要不要接着扫它的正文去触发别的。
   * off = 不连锁；one = 只一层（人物块能带出身上的东西，资料不再往下带）；all = 不限；null = 跟模式默认（见 effectiveRecursion）。
   */
  recursion: z.enum(AI_RECURSION).nullable(),
  /** 送出前去掉累赘写法（表格对齐空格、星号、井号……，一个字不删；P11-2 ③）；null = 跟模式默认（见 effectiveCompact）。 */
  compact: z.boolean().nullable(),
  /** 书的整章 / 整本设常驻时，超过这么多 token 先确认（T7，§6.7 第 5 条）。老存档没有这一项 = 默认值。 */
  chapterLimit: count,
  /** 骰式后面跟本次骰出的结果（P7-12，驾驶员 12-12：默认跟，每次发送前重掷）；null = 默认（跟）。 */
  diceResults: z.boolean().nullable(),
  /**
   * 能掷的骰表怎么给 AI（P7-12，驾驶员 12-12）：result = 只给本次骰出的那一行（默认，三种模式都是；手动模式点亮 = 选了送这张表，
   * 显示方式另算）；full = 整张；both = 整张 + 本次骰出。null = 默认（只给结果）。
   */
  tableShow: z.enum(AI_TABLE_SHOW).nullable(),
})
export type AiChannel = z.infer<typeof aiChannelSchema>

export const AI_SETTINGS_VERSION = 1

export interface AiSettings {
  version: number
  enabled: boolean
  mode: AiMode
  rules: Record<string, AiSendMode>
  semiPool: AiPool
  semiKinds: string[]
  preset: string | null
  presetTweaks: Record<string, AiPresetTweak>
  overrides: Record<string, AiOverride>
  manualSnapshot: Record<string, AiOverride> | null
  channel: AiChannel
  /** 不当触发词的词（P11-2 ②，用户自己填）：自动生成的触发词遇到就不用；手填的触发词不受影响。 */
  bannedKeys: string[]
}

/** 默认值：总开关关（驾驶员 12-11 定）、手动、仅存档池。 */
export function defaultAiSettings(): AiSettings {
  return {
    version: AI_SETTINGS_VERSION,
    enabled: false,
    mode: 'manual',
    rules: {},
    semiPool: 'save',
    semiKinds: [],
    preset: null,
    presetTweaks: {},
    overrides: {},
    manualSnapshot: null,
    channel: { position: 1, depth: 1, role: 0, scanDepth: null, sticky: null, recursion: null, compact: null, chapterLimit: 3000, diceResults: null, tableShow: null },
    bannedKeys: [],
  }
}

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)

export interface AiReadResult { settings: AiSettings; problems: string[] }

/** 一张记录表：坏的条目单独丢掉，好的照留。 */
function readRecord<T>(raw: unknown, schema: z.ZodType<T>, field: string, problems: string[]): Record<string, T> {
  if (raw === undefined) return {}
  if (!isObject(raw)) { problems.push(field); return {} }
  const out: Record<string, T> = {}
  for (const [key, value] of Object.entries(raw)) {
    const parsed = schema.safeParse(value)
    if (parsed.success) out[key] = parsed.data
    else problems.push(`${field}.${key}`)
  }
  return out
}

/** 读存档里的 ai 段：没有 = 默认；某项坏了只换那一项，并在 problems 里列出。 */
export function readAiSettings(raw: unknown): AiReadResult {
  const base = defaultAiSettings()
  const problems: string[] = []
  if (raw === undefined || raw === null) return { settings: base, problems }
  if (!isObject(raw)) return { settings: base, problems: ['ai'] }
  const pick = <T>(field: keyof AiSettings, schema: z.ZodType<T>, fallback: T): T => {
    if (raw[field] === undefined) return fallback
    const parsed = schema.safeParse(raw[field])
    if (parsed.success) return parsed.data
    problems.push(field)
    return fallback
  }
  const channelRaw = raw.channel
  let channel = base.channel
  if (channelRaw !== undefined) {
    if (!isObject(channelRaw)) problems.push('channel')
    else {
      const next: Record<string, unknown> = { ...base.channel }
      for (const [key, schema] of Object.entries(aiChannelSchema.shape)) {
        if (channelRaw[key] === undefined) continue
        // 旧存档的连锁是开 / 关：开 = 当时的默认值（不是特意选的）→ 跟模式默认；关 = 特意关掉 → 关
        if (key === 'recursion' && typeof channelRaw[key] === 'boolean') { next[key] = channelRaw[key] ? null : 'off'; continue }
        const parsed = (schema as z.ZodType).safeParse(channelRaw[key])
        if (parsed.success) next[key] = parsed.data
        else problems.push(`channel.${key}`)
      }
      channel = next as AiChannel
    }
  }
  const settings: AiSettings = {
    version: AI_SETTINGS_VERSION,
    enabled: pick('enabled', z.boolean(), base.enabled),
    mode: pick('mode', z.enum(AI_MODES), base.mode),
    rules: readRecord(raw.rules, sendMode, 'rules', problems),
    semiPool: pick('semiPool', z.enum(AI_POOLS), base.semiPool),
    semiKinds: pick('semiKinds', z.array(z.string()), base.semiKinds),
    preset: pick('preset', z.string().nullable(), base.preset),
    presetTweaks: readRecord(raw.presetTweaks, aiPresetTweakSchema, 'presetTweaks', problems),
    overrides: readRecord(raw.overrides, aiOverrideSchema, 'overrides', problems),
    manualSnapshot: raw.manualSnapshot === undefined || raw.manualSnapshot === null ? null : readRecord(raw.manualSnapshot, aiOverrideSchema, 'manualSnapshot', problems),
    channel,
    bannedKeys: pick('bannedKeys', z.array(z.string()), base.bannedKeys),
  }
  return { settings, problems }
}

/**
 * 省 token 的写法只在自动 / 半自动里默认打开（P11-2 §0：手动模式点亮什么就送什么，原样）。用户单独设过就按设的。
 * 本插件不设 token 总量上限、不截断（驾驶员 12-11 铁律）。
 */
export function effectiveRecursion(settings: Pick<AiSettings, 'mode' | 'channel'>): AiRecursion {
  return settings.channel.recursion ?? (settings.mode === 'manual' ? 'all' : 'off')
}
export function effectiveCompact(settings: Pick<AiSettings, 'mode' | 'channel'>): boolean {
  return settings.channel.compact ?? settings.mode !== 'manual'
}

/** 骰式后跟不跟本次骰出的结果（默认跟）。 */
export const effectiveDiceResults = (settings: Pick<AiSettings, 'channel'>): boolean => settings.channel.diceResults ?? true
/** 一块里的骰表怎么给 AI：这一块手改过按手改，否则按通道参数，都没设 = 只给结果。 */
export const effectiveTableShow = (settings: Pick<AiSettings, 'channel'>, override?: Pick<AiOverride, 'tableShow'>): AiTableShow => override?.tableShow ?? settings.channel.tableShow ?? 'result'

/** 不当触发词：比的时候不分大小写、去掉两头空白。 */
export function isBannedKey(banned: readonly string[], key: string): boolean {
  const k = key.trim().toLowerCase()
  return banned.some((b) => b.trim().toLowerCase() === k)
}

/**
 * 节点编号约定（执行文档 §4.2）：凡是属于某个人物的节点都放在 `actor/<人物编号>` 下面
 * （人物本身、分页、身上的自建物品 / 效果……），所以人物被彻底清除后，一条规则就能认出哪些设置没了主人。
 * 人物换分组不改编号，单块手改跟着人走。
 */
export function actorOfNode(nodeId: string): string | null {
  const m = /^actor\/([^/]+)/.exec(nodeId)
  return m ? m[1] : null
}

/** 清掉「主人已被彻底清除」的设置；回收站里的人还在存档里，不清。没有可清的返回原对象。 */
export function pruneAiSettings(settings: AiSettings, liveActorIds: ReadonlySet<string>): AiSettings {
  const dead = (id: string): boolean => { const a = actorOfNode(id); return a !== null && !liveActorIds.has(a) }
  const strip = <T>(rec: Record<string, T>): Record<string, T> => {
    if (!Object.keys(rec).some(dead)) return rec
    return Object.fromEntries(Object.entries(rec).filter(([k]) => !dead(k)))
  }
  const overrides = strip(settings.overrides)
  const rules = strip(settings.rules)
  const manualSnapshot = settings.manualSnapshot ? strip(settings.manualSnapshot) : null
  let tweaksChanged = false
  const presetTweaks: Record<string, AiPresetTweak> = {}
  for (const [id, tweak] of Object.entries(settings.presetTweaks)) {
    const r = tweak.rules ? strip(tweak.rules) : undefined
    if (r !== tweak.rules) tweaksChanged = true
    presetTweaks[id] = r === tweak.rules ? tweak : { ...tweak, rules: r }
  }
  if (overrides === settings.overrides && rules === settings.rules && manualSnapshot === settings.manualSnapshot && !tweaksChanged) return settings
  return { ...settings, overrides, rules, manualSnapshot, presetTweaks: tweaksChanged ? presetTweaks : settings.presetTweaks }
}

/** 存档里还在的人物编号（含回收站里的）。 */
export function liveActorIds(data: Record<string, unknown>): Set<string> {
  const kernel = isObject(data.kernel) ? data.kernel : null
  const actors = kernel && Array.isArray(kernel.actors) ? kernel.actors : []
  return new Set(actors.flatMap((a) => (isObject(a) && typeof a.id === 'string' ? [a.id] : [])))
}
