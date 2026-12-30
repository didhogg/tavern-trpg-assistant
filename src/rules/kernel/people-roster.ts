// 人物列表读数（people.roster 的实现，从 people.ts 拆出来守 400 行）：存档名单与个人调整 + 小窗里官方算好的数 + 读档检查缺的资料。
// 单元 1（docs/units/P6-U1_外壳.md §6.2，驾驶员 11-27 批）：多带列表药丸（状态 + 临时效果）、怪物经验、敌人栏难度目标；
// 每人归哪个标签在这里定一次（界面和难度都用它），界面只显示。
import { kernelActorSchema, type KernelActor } from '../../schemas/kernel'
import type { KernelSaveService } from '../../core/saves/kernel'
import type { Displayed, FrameText } from './shown'
import type { KernelRuntime } from './runtime'

/** 人物分类（存在人物「个人调整」的 category）。名字由界面登记表给（stores/roster.ts CATEGORIES）。 */
export const ROSTER_CATEGORIES = ['party', 'npc', 'enemy'] as const
export type RosterCategory = (typeof ROSTER_CATEGORIES)[number]
/** 分类的显示名（骰盘多人选择、AI 名单与开关树共用）。 */
export const ROSTER_CATEGORY_LABELS: Readonly<Record<RosterCategory, string>> = { party: '队伍', npc: 'NPC', enemy: '敌人' }
const isCategory = (v: unknown): v is RosterCategory => (ROSTER_CATEGORIES as readonly unknown[]).includes(v)
/** 没分类的人：玩家角色算队伍，其余（怪物 / NPC）算 NPC。只决定放哪个标签，不改存档。 */
export const categoryOf = (adjustments: Record<string, unknown>, type: string | null): RosterCategory =>
  isCategory(adjustments.category) ? adjustments.category : type === 'character' || type === null ? 'party' : 'npc'

/** 小窗 roster 命令交回的一人（药丸名字是 FrameText，过出口后成 Shown）。 */
interface LiveRow {
  id: string; name: string; img: string | null; type: string; system: Record<string, unknown>
  items: Array<{ id: string; type: string; name: string; levels: number | null; identifier: string | null; classIdentifier: string | null; spellDc?: number | null }>
  conditions: FrameText[]; effects: FrameText[]
  /** 体型 · 生物类型（官方登记表的语言键）。 */
  kind: FrameText[]
}

export interface RosterSpellSlot { key: string; label: string; level: number; pact: boolean; value: number; max: number }

/** 人物列表一行；loaded = false 时数值都是 null（没装进小窗：缺资料 / 旧格式 / 出错）。 */
export interface RosterRow {
  id: string; name: string; img: string | null; type: string | null; loaded: boolean
  adjustments: Record<string, unknown>
  /** 这个人在哪个标签（个人调整里的分类，没分类按 categoryOf 的默认）。 */
  category: RosterCategory
  /** 职业：名字、等级、这个职业的子职业（没有 = null）。 */
  classes: Array<{ name: string; levels: number | null; subclass: string | null }>; race: string | null; background: string | null
  /** 体型 · 生物类型（已过显示出口；怪物行用）。 */
  kind: string[]
  level: number | null; cr: number | null
  /** 经验值（怪物 = 官方按挑战等级算的经验；玩家角色 = 已有经验）。 */
  xp: number | null
  hp: { value: number | null; max: number | null; effectiveMax: number | null; temp: number | null; tempmax: number | null } | null
  hd: { value: number; max: number } | null
  ac: number | null; init: number | null; inspiration: boolean; exhaustion: number
  passivePerception: number | null; passiveInsight: number | null; passiveInvestigation: number | null
  speed: number | null; spellDc: number | null
  /** 官方算好的负重（value / max，单位是人物表的重量单位；读不到 = null）。 */
  weight?: { value: number; max: number | null } | null
  /** 全部移动方式（方式键 → 引擎算好的数值）。 */
  moves?: Record<string, number>
  /** 各感官的尺数（引擎算好的 attributes.senses.ranges）。 */
  senses?: Record<string, number>
  spellSlots: RosterSpellSlot[]
  death: { success: number; failure: number } | null
  /** 列表药丸：生效中的状态、生效中的临时效果（已过唯一显示出口）。 */
  conditions: string[]; effects: string[]
  /** 读档检查里这个人缺的条目（名字）；有就在行上标「N 项资料不可用」。 */
  missing: string[]
}

/** 敌人栏的难度目标（官方遭遇难度）。partySize = 0 = 队伍栏没有能算的人。 */
export interface RosterDifficulty {
  rating: string | null; label: string | null
  xp: number; partyLevel: number; partySize: number
  thresholds: { low: number; moderate: number; high: number } | null
}

export interface Roster { rows: RosterRow[]; difficulty: RosterDifficulty | null }

type Call = (ownerKey: string, fn: string, ...args: unknown[]) => Promise<{ status: string; result?: unknown; error?: string }>

/** 人物列表一次读全员（每次现算，不另存）。字段路径照 dnd5e 6.1 数据模型；职业 / 种族 / 背景名字用存档引用上的【库】名字。 */
export async function readRoster(ctx: { saves: KernelSaveService; call: Call; runtime: KernelRuntime }, ownerKey: string): Promise<Roster> {
  const kernel = await ctx.saves.read(ownerKey)
  if (!kernel) return { rows: [], difficulty: null }
  const out = await ctx.call(ownerKey, 'roster')
  if (out.status !== 'complete') throw new Error(`读人物列表失败：${out.error ?? out.status}`)
  const lives = out.result as LiveRow[]
  // 药丸名字过唯一显示出口（只送名字，不送整份数值）
  const display = await ctx.runtime.displayFor(ownerKey, [])
  const pills = (await display.show(lives.map((r) => ({ conditions: r.conditions, effects: r.effects, kind: r.kind })))).value as Array<Displayed<{ conditions: FrameText[]; effects: FrameText[]; kind: FrameText[] }>>
  const byId = new Map(lives.map((r, i) => [r.id, { live: r, pills: pills[i] }]))
  const check = await ctx.saves.check(ownerKey)
  const rows = kernel.actors.map(a => rosterRow(a, byId.get(a.id), check.missing.filter(m => m.actorId === a.id).map(m => m.ref.label ?? m.ref.hash)))
  return { rows, difficulty: await readDifficulty(ctx, ownerKey, rows, display) }
}

type RosterData = { live: LiveRow; pills: Displayed<Pick<LiveRow, 'conditions' | 'effects' | 'kind'>> }

/** 存档已有的名字、头像和分类可以先显示，派生数字等引擎准备好再补。 */
export function savedRoster(actors: KernelActor[]): RosterRow[] {
  return actors.map(actor => rosterRow(actor, undefined, []))
}

function readSpellSlots(sys: Record<string, any>): RosterSpellSlot[] { // eslint-disable-line @typescript-eslint/no-explicit-any -- 引擎算好的法术位字典
  return Object.entries<any>(sys.spells ?? {}).flatMap(([key, slot]) => { // eslint-disable-line @typescript-eslint/no-explicit-any -- dnd5e slot 结构
    const max = Number(slot?.override ?? slot?.max ?? 0)
    if (!slot?.type || !(max > 0)) return []
    const level = Number(slot.level ?? 0) || 0
    const pact = slot.type === 'pact'
    const label = pact ? (level > 0 ? `契约(${level}环)` : '契约') : `${level}环`
    return [{ key, label, level, pact, value: Math.min(Number(slot?.value ?? 0), max), max }]
  }).sort((a, b) => Number(a.pact) - Number(b.pact) || a.level - b.level)
}

function rosterRow(a: KernelActor, got: RosterData | undefined, missing: string[]): RosterRow {
  const live = got?.live
  const sys = (live?.system ?? {}) as Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any -- 引擎算好的数值，按 dnd5e 路径读
  const label = (item?: LiveRow['items'][number]): string | null => item ? a.refs.find((r) => r.itemId === item.id)?.label ?? item.name : null
  const type = live?.type ?? (typeof a.doc?.type === 'string' ? a.doc.type : null)
  const spellSlots = live ? readSpellSlots(sys) : []
  const hdMax = Number(sys.attributes?.hd?.max ?? 0)
  const classSpellDc = live?.items?.find((i) => typeof i.spellDc === 'number' && i.spellDc > 0)?.spellDc ?? null
  const hasCasting = Boolean(sys.attributes?.spellcasting) || spellSlots.length > 0
  const spellDc = classSpellDc ?? (hasCasting && typeof sys.attributes?.spell?.dc === 'number' && sys.attributes.spell.dc > 0 ? sys.attributes.spell.dc : null)
  return {
    id: a.id, name: live?.name ?? a.name, img: live?.img ?? (typeof a.doc?.img === 'string' ? a.doc.img : null), type, loaded: !!live, adjustments: a.adjustments,
    category: categoryOf(a.adjustments, type),
    classes: (live?.items ?? []).filter((i) => i.type === 'class').map((i) => ({
      name: label(i) ?? i.name, levels: i.levels,
      subclass: label(live?.items.find((s) => s.type === 'subclass' && !!s.classIdentifier && s.classIdentifier === i.identifier)),
    })),
    kind: (got?.pills.kind ?? []) as string[],
    race: label(live?.items.find((i) => i.type === 'race')), background: label(live?.items.find((i) => i.type === 'background')),
    level: sys.details?.level ?? null, cr: sys.details?.cr ?? null, xp: sys.details?.xp?.value ?? null,
    hp: sys.attributes?.hp ? {
      value: sys.attributes.hp.value ?? null, max: sys.attributes.hp.max ?? null,
      effectiveMax: sys.attributes.hp.effectiveMax ?? sys.attributes.hp.max ?? null,
      temp: sys.attributes.hp.temp ?? null, tempmax: sys.attributes.hp.tempmax ?? null,
    } : null,
    hd: hdMax > 0 ? { value: Math.max(0, Number(sys.attributes.hd.value ?? 0)), max: hdMax } : null,
    ac: sys.attributes?.ac?.value ?? null,
    init: typeof sys.attributes?.init?.total === 'number' ? sys.attributes.init.total : null,
    inspiration: sys.attributes?.inspiration === true,
    exhaustion: Number(sys.attributes?.exhaustion ?? 0) || 0,
    passivePerception: sys.skills?.prc?.passive ?? null,
    passiveInsight: sys.skills?.ins?.passive ?? null,
    passiveInvestigation: sys.skills?.inv?.passive ?? null,
    speed: sys.attributes?.movement?.speeds?.walk ?? null, // 引擎算好的步行速度（已计力竭 / 状态）
    weight: sys.attributes?.encumbrance && Number.isFinite(Number(sys.attributes.encumbrance.value))
      ? { value: Number(sys.attributes.encumbrance.value), max: Number.isFinite(Number(sys.attributes.encumbrance.max)) ? Number(sys.attributes.encumbrance.max) : null }
      : null,
    moves: Object.fromEntries(Object.entries(sys.attributes?.movement?.speeds ?? {}).filter((e): e is [string, number] => typeof e[1] === 'number')),
    senses: Object.fromEntries(Object.entries(sys.attributes?.senses?.ranges ?? {}).flatMap(([k, v]) => (Number(v) > 0 ? [[k, Number(v)] as const] : []))),
    spellDc, spellSlots,
    death: type === 'character' && sys.attributes?.death ? { success: Number(sys.attributes.death.success ?? 0), failure: Number(sys.attributes.death.failure ?? 0) } : null,
    conditions: (got?.pills.conditions ?? []) as string[], effects: (got?.pills.effects ?? []) as string[],
    missing,
  }
}

/** 敌人栏难度：队伍栏（没进回收站、装进小窗的人）当队伍，敌人栏当遭遇，交官方算；敌人栏没人 = null。 */
async function readDifficulty(ctx: { call: Call }, ownerKey: string, rows: RosterRow[], display: { show: (v: unknown) => Promise<{ value: unknown }> }): Promise<RosterDifficulty | null> {
  const live = rows.filter((r) => r.loaded && r.adjustments.trashed !== true)
  const enemies = live.filter((r) => r.category === 'enemy').map((r) => r.id)
  if (!enemies.length) return null
  const party = live.filter((r) => r.category === 'party').map((r) => r.id)
  const out = await ctx.call(ownerKey, 'difficulty', party, enemies)
  if (out.status !== 'complete') throw new Error(`算遭遇难度失败：${out.error ?? out.status}`)
  return (await display.show(out.result)).value as RosterDifficulty
}

/** 装人结果：legacy = 旧格式人物（只有整份内容，不能按引用重建）。 */
export interface LoadedActor { id: string; name: string; status: 'complete' | 'missing' | 'pending' | 'error' | 'legacy'; error?: string; missing?: Array<{ label: string; reason: string }> }

export type Saved = KernelActor & { base?: Record<string, unknown> }
/** 存档人物带上战役层的 B′ 完整数据（有的话）。 */
export const withBase = (kernel: { bases?: Record<string, Record<string, unknown>> }, actor: KernelActor): Saved => {
  // P6-R：有完整数据就按它建回。有取下安排时完整数据是没取下的基准，照安排取下再叠差别（runtime.compact）；
  // 没有取下时完整数据就是现在的样子，差别不用（P6-R 之前写进去的差别也不叠，免得叠两遍）
  if (actor.doc) return actor.off?.length ? { ...actor, base: actor.doc } : { ...actor, base: actor.doc, state: kernelActorSchema.shape.state.parse(undefined), off: [] }
  const base = kernel.bases?.[actor.id]
  return base ? { ...actor, base } : actor
}

export async function loadActors(deps: { saves: KernelSaveService; runtime: KernelRuntime }, ownerKey: string, ids?: string[]): Promise<LoadedActor[]> {
  const kernel = await deps.saves.read(ownerKey)
  if (!kernel) return []
  const wanted = ids ? new Set(ids) : null
  const actors = wanted ? kernel.actors.filter(a => wanted.has(a.id)) : kernel.actors
  if (!actors.length) return []
  const { session } = await deps.runtime.session(ownerKey)
  const present = new Set(await session.call('presentActorIds'))
  const todo = actors.filter(a => !present.has(a.id) && !a.legacy)
  const results = todo.length ? await deps.runtime.rebuildMany(ownerKey, todo.map(a => withBase(kernel, a)), undefined, session) : []
  const byId = new Map(todo.map((a, i) => [a.id, results[i]]))
  return actors.map((a): LoadedActor => {
    if (present.has(a.id)) return { id: a.id, name: a.name, status: 'complete' }
    if (a.legacy) return { id: a.id, name: a.name, status: 'legacy' }
    const r = byId.get(a.id)!
    return { id: a.id, name: a.name, status: r.status, ...(r.error ? { error: r.error } : {}),
      ...(r.missing?.length ? { missing: r.missing.map((m) => ({ label: m.ref.label ?? m.ref.hash, reason: m.reason })) } : {}) }
  })
}
