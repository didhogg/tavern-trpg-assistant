// 特征单元的读数（驾驶员 11-25：体型 / 生物类型 / 速度 / 感官（阵营 12-08 起归名字模块），各自的来源与取回方式）。只读官方准备好的数据，不算规则：
//   来源 = 种族条目自己的数据（dnd5e prepareRace 从种族读速度、感官；体型来自种族的体型成长；玩家角色的类型就是种族上的类型）
//          或人物自己存的值（手改）。种族给的那一项可以取下：交回取下记录的写法（frame/off.ts 同一个入口认得的 ref / part / advancement）。
//   体型：库里的写法（作者 5etools 代号 T / S / M …）↔ 人物上的写法（dnd5e tiny / sm / med …）用作者 Plutonium 自己的换算表，
//          界面拿库里的体型选项、按这张表写进人物，不自己换。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方文档对象没有类型声明。 */
import type { KernelRefFlags } from '../../../core/saves/split'
import { flagsKey, type OffRow } from './off'
import { plutoniumBuild } from './plutonium-build'
import { creatureTypeValues, originalCreatureType, type CreatureTypeValues } from './creature-type'
import { subtypeText } from '../creature-subtype'
import type { FrameText } from '../shown'
import type { TraitGrowth } from './sheet-levels'
import { buildTraitLines } from './sheet-trait-lines'
import { alignmentText } from './alignment-text'

/** 一项速度 / 感官：现在的值、人物自己存的值（手改的）、种族条目给的值；种族给的那份可取下（off）。 */
export interface TraitRow { key: string; value: number; own: number; species: number; off: OffRow | null }

/** 一张统一特征行里的一项：名称 / 值（已含单位或公式结果）/ 例外句 / 来源 / 取下目标。 */
export interface SheetTraitValue {
  id: string
  /** 显示名（速度「步行」、伤害「火焰」、语言「通用语」……）。 */
  label: FrameText
  /** 同一项后面的值（「30 尺」「−3」）；没有就省略。 */
  text?: FrameText
  /** 例外句 / 公式说明（物理伤害的抗性例外、伤害修正的公式）。 */
  detail?: FrameText
  /** 「种族-人类」「背景-侍僧」「手动」「效果·祝福术」；取不到就不写。 */
  source?: FrameText
  /** 有作者编号的项（点名字看资料）。 */
  author?: KernelRefFlags
  /** 自动给的（成长 / 模板 / 效果）；false = 手动加的。 */
  automatic: boolean
  /** 手动加的（没有成长来源，写在人物字段里）。 */
  manual: boolean
  /** 取下这一项交回后端的目标；没有可取下写法 = 不能取下。 */
  off?: OffRow
  /** 值来自一条效果、又没有取下目标时（人物直属效果，或没有作者编号的物品效果）：靠这条效果的启用 / 停用开关管。disabled = 已停用，只在抽屉里露出，方便再打开。 */
  effect?: { id: string; itemId?: string; disabled: boolean }
  /** 现在处于已取下状态（人物上没有这一项）。 */
  takenDown: boolean
}

export type TraitLineGroup = 'body' | 'proficiency' | 'defense'
/** 一张统一特征行（页头、属性页特质卡、特征抽屉共用）。 */
export interface SheetTraitLine {
  key: 'size' | 'type' | 'movement' | 'senses' | 'armor' | 'weapon' | 'tool' | 'languages' | 'dr' | 'di' | 'dv' | 'dm' | 'ci'
  title: FrameText
  group: TraitLineGroup
  /** 编辑入口：体型 / 类型等身体项走特征抽屉，其余走对应勾选子页。 */
  edit: 'body' | 'trait'
  values: SheetTraitValue[]
  /** values 里没有现在生效的项（已取下不算空，方便界面原位显示）。 */
  empty: boolean
}

export interface SheetTraits {
  /** 种族条目（人物身上的编号与名字）；怪物 / 没有种族的人为 null。 */
  species: { id: string; name: string } | null
  size: { value: string; species: string | null; off: OffRow | null; codes: Record<string, string> }
  /** 类型改在哪：玩家角色改种族条目上的类型（itemId），怪物改自己的。 */
  type: CreatureTypeValues & { subtypeLabel: FrameText; original: (CreatureTypeValues & { subtypeLabel: FrameText }) | null; target: { itemId?: string; path: string } | null }
  /** keys = 人物上这一类有哪些种类（dnd5e 的键；库里速度 / 感官的写法和它一致：作者 Plutonium 原话 these keys match those of dnd5e's）。 */
  movement: { units: string; hover: boolean; keys: string[]; rows: TraitRow[] }
  senses: { units: string; special: string; keys: string[]; rows: TraitRow[] }
  alignment: string
  /** 阵营的显示文字（作者阵营表）。阵营不再是特征模块的一类（12-08 移到名字模块），这里只给名字块和名字弹窗读。 */
  alignmentLabel: FrameText
  /** 页头 / 属性页 / 抽屉共用的 13 类统一行。 */
  rows: SheetTraitLine[]
}

const num = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? v : Number(v) || 0)
const typeName = (adv: any): string => adv.constructor?.typeName ?? adv.type

export function sheetTraits(a: any, entries: unknown[] = [], levels: TraitGrowth[] = [], off: OffRow[] = [], baseIds?: Map<string, KernelRefFlags>): SheetTraits {
  const sys = a.system
  const src = a._source?.system ?? {}
  const race = a.type === 'character' && sys.details?.race && typeof sys.details.race === 'object' ? sys.details.race : null
  const ref = race ? flagsKey(race) : null
  const sizeAdv = race ? (Object.values(race.advancement?.byId ?? {}) as any[]).find((adv) => typeName(adv) === 'Size') : null
  const traitRows = (now: Record<string, unknown> | undefined, own: Record<string, unknown> | undefined, species: Record<string, unknown> | undefined, part: string): TraitRow[] =>
    Object.keys(now ?? {}).map((key) => {
      const fromSpecies = num(species?.[key])
      return { key, value: num(now?.[key]), own: num(own?.[key]), species: fromSpecies, off: ref && fromSpecies ? { ref, part: `${part}.${key}` } : null }
    }).filter((r) => r.value || r.own || r.species)
  const type = creatureTypeValues(race ? race.system?.type : sys.details?.type)
  const original = race || a.type !== 'character' ? originalCreatureType(race ?? a, entries, !!race) : null
  const base: Omit<SheetTraits, 'rows'> = {
    species: race ? { id: race.id, name: race.name } : null,
    size: {
      value: String(sys.traits?.size ?? ''),
      species: sizeAdv?.value?.size ?? null,
      off: ref && sizeAdv ? { ref, advancement: sizeAdv.id } : null,
      // 作者换算表：5etools 体型代号 → dnd5e 体型键（Plutonium VET_SIZE_TO_ABV，原样交出）
      codes: { ...(plutoniumBuild?.VET_SIZE_TO_ABV ?? {}) },
    },
    type: {
      ...type, subtypeLabel: subtypeText(type.subtype),
      original: original && { ...original, subtypeLabel: subtypeText(original.subtype) },
      target: race ? { itemId: race.id, path: 'system.type' } : a.type === 'character' ? null : { path: 'system.details.type' },
    },
    movement: {
      units: String(sys.attributes?.movement?.units ?? ''), hover: !!sys.attributes?.movement?.hover, keys: Object.keys(sys.attributes?.movement?.speeds ?? {}),
      rows: traitRows(sys.attributes?.movement?.speeds, src.attributes?.movement?.speeds, race?.system?.movement?.speeds, 'system.movement.speeds'),
    },
    senses: {
      units: String(sys.attributes?.senses?.units ?? ''), special: String(src.attributes?.senses?.special ?? ''), keys: Object.keys(sys.attributes?.senses?.ranges ?? {}),
      rows: traitRows(sys.attributes?.senses?.ranges, src.attributes?.senses?.ranges, race?.system?.senses?.ranges, 'system.senses.ranges'),
    },
    alignment: String(src.details?.alignment ?? ''),
    alignmentLabel: alignmentText(String(src.details?.alignment ?? '')),
  }
  return { ...base, rows: buildTraitLines(base, a, entries, levels, off, baseIds) }
}
