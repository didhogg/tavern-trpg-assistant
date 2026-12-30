// 准备法术数（法术页「准备」悬浮窗的设置页）：两个只读命令，只算不存。
//   evalFormula：通用——一个公式在人物（或某件物品）上算出几。用官方 simplifyBonus（官方算 preparation.max 也是它），预览改了以后的数用。
//   prepareInfo：这个职业 / 子职业「每天最多能准备几个」的现状 + 能选的计算方式（登记表 PREPARE_MODES，公式由这个职业自己的数据拼：施法属性、标识、成长表）。
/* eslint-disable @typescript-eslint/no-explicit-any -- dnd5e 文档没有类型声明。 */
import type { ActorGetter, Operate } from './commands-items'
import { asData, type FrameText } from '../shown'
import { nameText } from './registry-keys'
import { plutoniumBuild } from './plutonium-build'
import { rawClass, rawSubclass } from './class-import'
import { chooseGrantedSpellKeys, countClassSpells, manualCount, spellLimitRow, type SpellChooseCandidate, type SpellLimit } from './spell-limits'

const g = globalThis as any

export interface PrepareMode { key: string; label: string; formula: string }
interface ClassFacts { ability: string; id: string; scale: boolean }

/**
 * 计算方式登记表：名字 + 写进去的公式怎么拼（拼不出 = 这个职业用不了这种，不出现）+ 同一种算法的其他写法（现用公式是这些写法也算选中这一种）。
 * 写进去的是「至少 1 个、向下取整」的写法（作者职业导入存的就是这种：`max(1, floor(...))`，规则里「至少准备 1 个」）；
 * 官方职业数据里常见的 `施法属性调整值 + 职业等级` 是别名。加一种 = 加一行，不写职业名。
 */
const PREPARE_MODES: Array<{ key: string; label: string; formula: (c: ClassFacts) => string | null; aliases?: (c: ClassFacts) => string[] }> = [
  { key: 'ability-level', label: '施法属性调整值 + 职业等级（至少 1 个）', formula: (c) => (c.ability && c.id ? `max(1, floor(@classes.${c.id}.levels + @abilities.${c.ability}.mod))` : null),
    aliases: (c) => [`@abilities.${c.ability}.mod + @classes.${c.id}.levels`, `@classes.${c.id}.levels + @abilities.${c.ability}.mod`] },
  { key: 'ability-half', label: '施法属性调整值 + 职业等级的一半（向下取整，至少 1 个）', formula: (c) => (c.ability && c.id ? `max(1, floor(@classes.${c.id}.levels / 2 + @abilities.${c.ability}.mod))` : null),
    aliases: (c) => [`@abilities.${c.ability}.mod + floor(@classes.${c.id}.levels / 2)`] },
  { key: 'scale', label: '职业成长表里的「最多准备数」', formula: (c) => (c.scale && c.id ? `@scale.${c.id}.max-prepared` : null) },
]
/** 公式比对时不计空格（人物现有的公式和登记表拼出来的写法差几个空格也算同一种）。 */
const squash = (f: unknown): string => String(f ?? '').replace(/\s+/g, '')

export interface SpellSetupClass { itemId: string; cantrips: SpellLimit; known: SpellLimit | null }
export interface SpellSetupSlot {
  key: string; label: FrameText; level: number | null; pact: boolean
  max: number; value: number; defaultMax: number; override: number | null
}
export interface SpellSetup { classes: SpellSetupClass[]; slots: SpellSetupSlot[]; /** 完全没有施法职业时人物自己的戏法上限（手动勾选后才有 max>0）。 */ actorCantrips: SpellLimit | null; /** 官方 CONFIG.DND5E.spellcasting.spell.table 原样（1～20 级全施法者表）。 */ slotTable: number[][] }

const spellKey = (source: unknown, hash: unknown): string | null => source && hash ? `${String(source).toLowerCase()}|${String(hash).toLowerCase()}` : null
/** 作者 additionalSpells 展开后：已到等级、固定白送的（type=spell）和「自己挑 N 个」（choose）里该从这个职业名下免掉的那几条。 */
function grantedSpellKeys(B: any, cls: any, sc: any, level: number, ctx?: { items?: any[]; sourceKeys?: string[]; classIdentifier?: string; subclassIdentifier?: string; grants?: any[] }): Set<string> {
  const out = new Set<string>()
  const blocks = [...(Array.isArray(cls?.additionalSpells) ? cls.additionalSpells : []), ...(Array.isArray(sc?.additionalSpells) ? sc.additionalSpells : [])]
  if (!blocks.length || !B?.Charactermancer_AdditionalSpellsUtil?.getFlatData) return out
  const flat = B.Charactermancer_AdditionalSpellsUtil.getFlatData({ additionalSpells: blocks, casterProgression: cls?.casterProgression ?? sc?.casterProgression ?? null })
  const chooses: any[] = []
  for (const block of flat) for (const f of Object.values(block.spells ?? {}) as any[]) {
    if (!f || f.isExpanded) continue
    if (f.type === 'spell') {
      if (!f.uid) continue
      const need = f.requiredLevel ?? f.requiredCasterLevel
      if (need != null && Number(need) > level) continue
      // 作者的写法是“名字|来源#c”：#c 是戏法记号，来源不写 = 默认那本；拆法用作者自己的
      const ent = g.DataUtil.proxy.unpackUid('spell', String(f.uid).split('#')[0], 'spell')
      const key = spellKey(ent.source, g.UrlUtil.URL_TO_HASH_BUILDER[g.UrlUtil.PG_SPELLS](ent))
      if (key) out.add(key)
    } else if (f.type === 'choose') chooses.push(f)
  }
  if (!chooses.length || !ctx?.items?.length) return out
  const keys = new Set(ctx.sourceKeys ?? [])
  const candidates: SpellChooseCandidate[] = []
  for (const item of ctx.items) {
    if (item?.type !== 'spell' || item.system?.linkedActivity || !keys.has(String(item.system?.sourceItem ?? ''))) continue
    const f = item.flags?.plutonium
    const key = spellKey(f?.source, f?.hash)
    if (!key) continue
    candidates.push({
      id: String(item.id ?? item._id ?? ''), key, level: Number(item.system?.level ?? 0),
      source: String(f?.source ?? item.system?.source?.book ?? ''),
    })
  }
  const waived = chooseGrantedSpellKeys(chooses, candidates, {
    level, fixed: out, classIdentifier: ctx.classIdentifier, subclassIdentifier: ctx.subclassIdentifier, grants: ctx.grants,
  })
  for (const key of waived) out.add(key)
  return out
}
export interface SpellOptionsClass {
  itemId: string
  /** 归属来源标识，和 spellSetup 计数认的来源（class:<职业标识>）同一写法。 */
  sourceKey: string
  /** 作者按这个职业自己等级算的能学最高环阶；0/null = 现在没有可学环阶，null 也用于“不知道”时配 keys: null。 */
  maxLevel: number | null
  /** 这个职业有没有戏法（作者有没有戏法成长）。 */
  cantrips: boolean
  /** 可学法术编号集合（来源＋hash，全小写）；null = 作者资料里这个职业算不出来（“不知道”）。 */
  keys: string[] | null
}
export interface SpellOptions { classes: SpellOptionsClass[] }

/** 每次都问作者的加载器（它自己有缓存）：这里再存一份的话，后来加进库的自制法术永远认不出来。 */
const allSpells = async (B: any): Promise<any[]> => (await B.Vetools.pGetAllSpells({ isIncludeLoadedBrew: true, isIncludeLoadedPrerelease: true, isApplyBlocklist: true }))?.spell ?? []
async function rawSubclassOf(sub: any): Promise<any> {
  const f = sub?.flags?.plutonium
  if (!f?.source || !f?.hash) return null
  try { return await rawSubclass({ name: sub.name, source: f.source, hash: f.hash }) } catch (e) {
    console.warn('[trpg-assistant] 子职业作者资料读不出来', sub?.name, f.source, f.hash, e)
    return null
  }
}

export function createPrepareCommands(operate: Operate, actor: ActorGetter) {
  return {
    /** 一个公式算出几（只算不存）。target.itemId 给了就用这件物品的取值数据（@classes.xxx.levels 之类），不给用人物的。 */
    evalFormula: (actorId: string, target: { itemId?: string }, formula: string) => operate([], async () => {
      const a = actor(actorId)
      const doc = target.itemId ? a.items.get(target.itemId, { strict: true }) : a
      const value = g.dnd5e.utils.simplifyBonus(String(formula ?? ''), doc.getRollData({ deterministic: true }))
      return { value: Number.isFinite(value) ? value : 0 }
    }),
    /** 某个职业 / 子职业的准备法术数现状与计算方式：formula 现在存的公式；max / value 官方算好的上限与已准备数；modes 能选的方式；current 现在这条公式是其中哪种（对不上 = null，界面落在「自定义」）。 */
    prepareInfo: (actorId: string, itemId: string) => operate([], async () => {
      const item = actor(actorId).items.get(itemId, { strict: true })
      const sc = item.system.spellcasting ?? {}
      const facts: ClassFacts = {
        ability: String(sc.ability ?? ''),
        id: String(item.type === 'subclass' ? item.system.classIdentifier ?? '' : item.system.identifier ?? ''),
        scale: [...(item.advancement?.byType?.ScaleValue ?? [])].some((s: any) => s.identifier === 'max-prepared'),
      }
      const usable = PREPARE_MODES.flatMap((m) => { const formula = m.formula(facts); return formula ? [{ ...m, written: formula }] : [] })
      const modes: PrepareMode[] = usable.map((m) => ({ key: m.key, label: m.label, formula: m.written }))
      const formula = String(sc.preparation?.formula ?? '')
      const current = usable.find((m) => [m.written, ...(m.aliases?.(facts) ?? [])].some((f) => squash(f) === squash(formula)))?.key ?? null
      return { itemId, formula, max: Number(sc.preparation?.max ?? 0), value: Number(sc.preparation?.value ?? 0), modes, current }
    }),
    /** 每个施法职业按作者清单能学哪些法术（只算不存；中文库里的编号由库列表按同一英文编号对上；算不出交回 keys:null = 不知道）。 */
    spellOptions: (actorId: string) => operate([], async () => {
      const a = actor(actorId)
      const B = plutoniumBuild as any
      const items = [...a.items] as any[]
      const casters = items.filter((i) => i.type === 'class' && (() => { const sc = i.spellcasting ?? i.system?.spellcasting; return sc && sc.progression !== 'none' })())
      casters.sort((lhs, rhs) => Number(rhs.system?.levels ?? 0) - Number(lhs.system?.levels ?? 0))
      const spellDatas = await allSpells(B)
      const classes: SpellOptionsClass[] = []
      for (const cls of casters) {
        const itemId = String(cls.id)
        const sourceKey = `class:${String(cls.system?.identifier ?? '')}`
        const level = Number(cls.system?.levels ?? 0)
        const source = String(cls.flags?.plutonium?.source ?? cls.system?.source?.book ?? '')
        const unknown = (why: string): void => {
          console.warn('[trpg-assistant] 法术可学清单算不出来', itemId, why)
          classes.push({ itemId, sourceKey, maxLevel: null, cantrips: false, keys: null })
        }
        const rawCls = await rawClass({ name: cls.name, source }).catch((e: unknown) => {
          console.warn('[trpg-assistant] 职业作者资料读不出来', cls.name, source, e)
          return null
        })
        if (!rawCls) { unknown('没有职业作者资料'); continue }
        const sub = cls.subclass ?? items.find((i) => i.type === 'subclass' && i.system?.classIdentifier === cls.system?.identifier) ?? null
        const rawSc = sub ? await rawSubclassOf(sub) : null
        if (sub && !rawSc) { unknown('没有子职业作者资料'); continue }
        try {
          const meta = B.Charactermancer_Spell_Util.getExistingCasterMeta({ cls: rawCls, sc: rawSc, actor: a, targetLevel: level })
          const maxLevel = typeof meta?.spellLevelLowHigh === 'number' && Number.isFinite(meta.spellLevelLowHigh) ? meta.spellLevelLowHigh : null
          const cantrips = meta?.maxLearnedCantrips != null && Number.isFinite(Number(meta.maxLearnedCantrips))
          const comp = new B.Charactermancer_Spell_Modal({
            actor: a, existingClass: rawCls, existingCasterMeta: meta, spellDatas, cls: rawCls, sc: rawSc, maxLevel: 9,
          })
          const keys = new Set<string>()
          for (const sp of spellDatas) {
            const lvl = Number(sp?.level ?? 0)
            if (lvl === 0) { if (!cantrips) continue } else if (maxLevel == null || lvl > maxLevel) continue
            if (!comp.isAvailableClassSpell_(sp) && !comp.isAvailableSubclassSpell_(sp) && !comp.isAvailableExpandedSpell_(sp)) continue
            const key = spellKey(sp.source, g.UrlUtil.URL_TO_HASH_BUILDER[g.UrlUtil.PG_SPELLS](sp))
            if (key) keys.add(key)
          }
          // 有法术位/戏法成长却一条作者清单都没有 = 这个职业没写能学哪些，不交回空表
          if (!keys.size && (cantrips || (maxLevel != null && maxLevel > 0))) { unknown('作者清单是空的'); continue }
          classes.push({ itemId, sourceKey, maxLevel, cantrips, keys: [...keys] })
        } catch (e) {
          unknown(e instanceof Error ? e.message : String(e))
        }
      }
      return { classes }
    }),
    /** 法术位与戏法 / 已会上限的默认值和现值（只读，不写存档）：所有施法职业 + 1～9 环与契约魔法。 */
    spellSetup: (actorId: string) => operate([], async () => {
      const a = actor(actorId)
      const B = plutoniumBuild as any
      const items = [...a.items] as any[]
      const casters = items.filter((i) => i.type === 'class' && (() => { const sc = i.spellcasting ?? i.system?.spellcasting; return sc && sc.progression !== 'none' })())
      casters.sort((lhs, rhs) => Number(rhs.system?.levels ?? 0) - Number(lhs.system?.levels ?? 0))
      const spellItems = items.filter((i) => i.type === 'spell')
      const classes: SpellSetupClass[] = []
      for (const cls of casters) {
        const level = Number(cls.system?.levels ?? 0)
        const source = String(cls.flags?.plutonium?.source ?? cls.system?.source?.book ?? '')
        const rawCls: any = await rawClass({ name: cls.name, source }).catch(() => null)
        const sub = cls.subclass ?? items.find((i) => i.type === 'subclass' && i.system?.classIdentifier === cls.system?.identifier) ?? null
        // 作者给已导入的子职业存了完整编号；identifier 是系统的短标识，不是作者的 shortName。
        const rawSc = sub ? await rawSubclassOf(sub) : null
        const tableOnSub = !!rawSc && (rawSc.casterProgression != null || rawSc.cantripProgression != null || rawSc.spellsKnownProgression != null)
        const sourceKeys = [`class:${String(cls.system?.identifier ?? '')}`, ...(sub && tableOnSub ? [`subclass:${String(sub.system?.identifier ?? '')}`] : [])]
        const granted = grantedSpellKeys(B, rawCls, rawSc, level, {
          items, sourceKeys, classIdentifier: String(cls.system?.identifier ?? ''), subclassIdentifier: sub ? String(sub.system?.identifier ?? '') : undefined,
          grants: Array.isArray(a.flags?.['tavern-trpg']?.grants) ? a.flags['tavern-trpg'].grants : [],
        })
        const count = countClassSpells(spellItems, sourceKeys, casters.length === 1, granted)
        let cantripDefault: number | null = null
        if (rawCls && B?.Charactermancer_Spell_Util?.getMaxLearnedCantrips) {
          try {
            const v = B.Charactermancer_Spell_Util.getMaxLearnedCantrips({ cls: rawCls, sc: rawSc, targetLevel: level })
            if (typeof v === 'number' && Number.isFinite(v)) cantripDefault = v
          } catch { cantripDefault = null }
        }
        const knownTable = rawCls?.spellsKnownProgression ?? rawSc?.spellsKnownProgression
        const knownRaw = Array.isArray(knownTable) ? knownTable[level - 1] : undefined
        const knownDefault = typeof knownRaw === 'number' && Number.isFinite(knownRaw) ? knownRaw : null
        const manual = cls.flags?.['tavern-trpg']?.spellLimits ?? {}
        const manualKnown = manualCount(manual.known)
        classes.push({
          itemId: String(cls.id),
          cantrips: spellLimitRow(count.cantrips, cantripDefault, manualCount(manual.cantrips)),
          known: knownDefault !== null || manualKnown !== null ? spellLimitRow(count.known, knownDefault, manualKnown) : null,
        })
      }
      const grantSet = new Set<string>()
      const actorCantrips = casters.length
        ? null
        : spellLimitRow(countClassSpells(spellItems, [], true, grantSet).cantrips, null, manualCount(a.flags?.['tavern-trpg']?.spellLimits?.cantrips))
      const rawSlots = Object.entries<any>(a.system?.spells ?? {})
      const updates: Record<string, unknown> = {}
      for (const [key] of rawSlots) updates[`system.spells.${key}.override`] = null
      const clone = a.clone(updates)
      const slots: SpellSetupSlot[] = []
      const addSlot = (key: string, slot: any, pact: boolean, level: number): void => {
        // 官方在没有契约等级时不写 max：那就是默认 0，不能拿手动填的数当默认
        const defaultMax = Math.max(0, Math.trunc(Number(clone.system?.spells?.[key]?.max ?? 0)))
        const overrideRaw = slot?.override
        const override = overrideRaw === null || overrideRaw === undefined ? null : Math.max(0, Math.trunc(Number(overrideRaw)))
        const max = override ?? defaultMax
        const value = Math.min(Math.max(0, Math.trunc(Number(slot?.value ?? 0))), max)
        slots.push({
          key, label: nameText(String(slot?.label ?? ''), null) ?? asData(String(slot?.label ?? '')), level: pact ? (Number.isFinite(level) && level > 0 ? level : 1) : level,
          pact, max, value, defaultMax, override,
        })
      }
      for (let level = 1; level <= 9; level++) {
        const key = `spell${level}`
        addSlot(key, rawSlots.find(([k]) => k === key)?.[1] ?? a.system?.spells?.[key] ?? { label: `${level} 环` }, false, level)
      }
      addSlot('pact', a.system?.spells?.pact ?? rawSlots.find(([k]) => k === 'pact')?.[1] ?? { label: '契约魔法', level: 1 }, true, Number(a.system?.spells?.pact?.level ?? 1) || 1)
      slots.sort((x, y) => Number(x.pact) - Number(y.pact) || (x.level ?? 0) - (y.level ?? 0))
      const rawTable = g.CONFIG?.DND5E?.spellcasting?.spell?.table ?? g.CONFIG?.DND5E?.SPELL_SLOT_TABLE
      const slotTable: number[][] = Array.isArray(rawTable) ? rawTable.map((row: any) => Array.isArray(row) ? row.map((n: any) => Math.max(0, Math.trunc(Number(n) || 0))) : []) : []
      return { classes, slots, actorCantrips, slotTable }
    }),
  }
}
