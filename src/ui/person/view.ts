// 人物页从读数里取要显示的东西：只取字段、不算数。名字和说明来自 dnd5e 官方角色表的显示数据（view，已过唯一中文出口）；
// 玩家角色（CharacterActorSheet）和怪物（NPCActorSheet）的官方分部分不同，这里两种都认；编号的名字查名字表（glossary）。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方显示数据没有类型声明，界面只读字段 */
import type { Glossary } from '../../rules/kernel/people'
import type { PersonSheet } from '../../stores/person'

export interface Pip { n: number; filled: boolean; label: string }
export interface Labeled { label: string; value?: number | string | null; key?: string }

const parts = (s: PersonSheet): Record<string, any> => s.view?.parts ?? {}
const list = <T>(v: unknown): T[] => Array.isArray(v) ? v as T[] : v && typeof v === 'object' ? [v as T] : []

export const isNpc = (s: PersonSheet): boolean => s.view?.base?.isNPC === true
/** 名字表里一个编号的名字；没有就原样。 */
export const named = (g: Glossary | null, table: string, code: unknown): string => code == null || code === '' ? '' : (g?.tables[table]?.[String(code)] as string | undefined) ?? String(code)

export function coinName(g: Glossary | null, code: unknown, style: 'full' | 'short' = 'full'): string {
  if (code == null || code === '') return ''
  const key = String(code).toLowerCase(), abbr = key.toUpperCase()
  const label = named(g, 'currencies', key)
  return label.toUpperCase() === abbr ? abbr : style === 'short' ? label : `${label} ${abbr}`
}

/** 职业与等级（玩家角色）：名字取官方显示数据里的物品名，等级取原始数据。 */
export function classes(s: PersonSheet): Array<{ id: string; name: string; levels: number | null }> {
  const levels = new Map<string, number | null>((s.items ?? []).filter((i: any) => i.type === 'class').map((i: any) => [i.id, i.system?.levels ?? null]))
  return list<any>(s.view?.base?.itemCategories?.classes).map((c) => ({ id: c.id, name: String(c.name ?? ''), levels: levels.get(c.id) ?? null }))
}
/** 生命骰面名：官方职业物品里已经是「d8」，人物 / 怪物层有的是数字 8；统一成「d8」，不再重复拼 d（生命骰弹窗曾显示「dd8」）。 */
export const dieName = (v: unknown): string => { const t = String(v ?? '').trim(); return !t ? '' : /^d/i.test(t) ? t.toLowerCase() : `d${t}` }
/** 种族 / 背景（玩家角色）：带库条目引用，点了看库里的资料卡。 */
export const species = (s: PersonSheet): { name: string; ref?: any } | null => parts(s).details?.species ?? null
export const background = (s: PersonSheet): { name: string; ref?: any } | null => parts(s).details?.background ?? null

/** 页头和特征共用同一份显示读数，保留旧人物页没有细分读数时的写法。 */
export function creatureType(s: PersonSheet, g: Glossary | null): string {
  const ct = parts(s).details?.creatureType
  const t = s.traits?.type ?? s.view?.base?.system?.details?.type ?? s.system.details?.type
  const name = ct?.title || (t?.value && t.value !== 'custom' ? named(g, 'creatureTypes', t.value) : t?.custom) || ''
  const subtype = t?.subtypeLabel ?? ct?.subtitle ?? t?.subtype
  return subtype ? `${name}（${subtype}）` : name
}
export const alignment = (s: PersonSheet): string => String(s.view?.base?.system?.details?.alignment ?? s.system.details?.alignment ?? '')
export const size = (s: PersonSheet, g: Glossary | null): string => named(g, 'actorSizes', s.system.traits?.size)

export const speeds = (s: PersonSheet): Labeled[] => list<Labeled>(parts(s).sidebar?.speed)
export const senses = (s: PersonSheet): Labeled[] => list<Labeled>(parts(s).sidebar?.senses ?? parts(s).details?.senses)
/** 技能：官方给哪些就列哪些（玩家角色 18 项全列，怪物只列有熟练的）。 */
export const skills = (s: PersonSheet): Array<{ key: string; label: string; total: number; passive: number; proficient: number; hover: string; baseAbility: string }> =>
  list<any>(parts(s).details?.skills ?? parts(s).sidebar?.skills)

/** 死亡豁免：官方数据里有这一项（玩家角色和怪物类型都有）就显示，三种视图一样；不再按官方「重要 NPC 且 0 血」才露出。 */
export const deathShown = (s: PersonSheet): boolean => !!s.system?.attributes?.death || !!parts(s).sidebar?.death || parts(s).header?.showDeathSaves === true
/** 力竭的级数圆点（官方给的，决定最多几级）；怪物没有时为空。 */
export const exhaustionPips = (s: PersonSheet): Pip[] => [...list<Pip>(parts(s).sidebar?.exhaustion?.left), ...list<Pip>(parts(s).sidebar?.exhaustion?.right)]
/** 怪物的传奇动作 / 传奇抗性圆点。 */
export const legendary = (s: PersonSheet): { act: Pip[]; res: Pip[] } => ({ act: list<Pip>(parts(s).header?.legact), res: list<Pip>(parts(s).header?.legres) })
export const showExperience = (s: PersonSheet): boolean => parts(s).header?.showExperience === true
export function levelStatus(s: PersonSheet) {
  const level = Number(s.system.details?.level ?? 0)
  const xp = s.system.details?.xp
  const showXp = !isNpc(s) && showExperience(s) && !!xp
  const capped = typeof s.maxLevel === 'number' && level >= s.maxLevel
  const nextXp = !capped && Number.isFinite(xp?.max) && xp.max > 0 ? Number(xp.max) : null
  return { level, xp, showXp, capped, nextXp, ready: showXp && level > 0 && nextXp !== null && xp.value >= nextXp }
}

/** 插件记在人物 flags 里的那一半（玩家角色类型没有挑战等级、怪物类型没有总等级，官方数据模型没有这个字段；见 commands-sheet TRACKED）。 */
const trackedNumber = (s: PersonSheet, key: 'challengeRating' | 'totalLevel'): number | null => { const v = s.flags?.['tavern-trpg']?.[key]; return typeof v === 'number' && Number.isFinite(v) ? v : null }
/** 这个人的挑战等级：怪物类型取官方字段，玩家角色类型取插件记的；没填 = null。 */
export const challengeOf = (s: PersonSheet): number | null => isNpc(s) ? (typeof s.system.details?.cr === 'number' ? s.system.details.cr : null) : trackedNumber(s, 'challengeRating')
/** 怪物类型的总等级（插件记的备注）；没填 = null。 */
export const noteLevelOf = (s: PersonSheet): number | null => trackedNumber(s, 'totalLevel')
/** 击败能得的经验（后端给：怪物取官方，玩家角色记了挑战等级就查官方表）。 */
export const rewardOf = (s: PersonSheet): number | null => typeof s.rewardXp === 'number' ? s.rewardXp : null

/** 挑战等级的写法（1/8、1/4、1/2）：只是数字排版。 */
export function crText(cr: unknown): string {
  if (typeof cr !== 'number' || !Number.isFinite(cr)) return '—'
  const frac: Record<number, string> = { 0.125: '1/8', 0.25: '1/4', 0.5: '1/2' }
  return frac[cr] ?? String(cr)
}
export const signed = (n: unknown): string => { const v = Number(n); return Number.isFinite(v) ? (v >= 0 ? `+${v}` : `−${Math.abs(v)}`) : '' }

// ---- 属性页 ----
/** 工具熟练：和技能同样的官方列表。 */
export const tools = (s: PersonSheet): ReturnType<typeof skills> => list<any>(parts(s).details?.tools ?? parts(s).sidebar?.tools)
