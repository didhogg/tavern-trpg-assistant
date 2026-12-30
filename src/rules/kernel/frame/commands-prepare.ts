// 准备法术数（法术页「准备」悬浮窗的设置页）：两个只读命令，只算不存。
//   evalFormula：通用——一个公式在人物（或某件物品）上算出几。用官方 simplifyBonus（官方算 preparation.max 也是它），预览改了以后的数用。
//   prepareInfo：这个职业 / 子职业「每天最多能准备几个」的现状 + 能选的计算方式（登记表 PREPARE_MODES，公式由这个职业自己的数据拼：施法属性、标识、成长表）。
/* eslint-disable @typescript-eslint/no-explicit-any -- dnd5e 文档没有类型声明。 */
import type { ActorGetter, Operate } from './commands-items'
import { asData, type FrameText } from '../shown'
import { nameText } from './registry-keys'
import { plutoniumBuild } from './plutonium-build'
import { rawClass, rawSubclass } from './class-import'
import { countClassSpells, manualCount, spellLimit, type SpellLimit } from './spell-limits'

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

export interface SpellSetupClass { itemId: string; cantrips: SpellLimit | null; known: SpellLimit | null }
export interface SpellSetupSlot {
  key: string; label: FrameText; level: number | null; pact: boolean
  max: number; value: number; defaultMax: number; override: number | null
}
export interface SpellSetup { classes: SpellSetupClass[]; slots: SpellSetupSlot[] }

const spellKey = (source: unknown, hash: unknown): string | null => source && hash ? `${String(source).toLowerCase()}|${String(hash).toLowerCase()}` : null
/** 作者 additionalSpells 展开后，已经到达等级、固定白送的（不是 expanded 可选表）法术编号（来源＋hash）。 */
function grantedSpellKeys(B: any, cls: any, sc: any, level: number): Set<string> {
  const out = new Set<string>()
  const blocks = [...(Array.isArray(cls?.additionalSpells) ? cls.additionalSpells : []), ...(Array.isArray(sc?.additionalSpells) ? sc.additionalSpells : [])]
  if (!blocks.length || !B?.Charactermancer_AdditionalSpellsUtil?.getFlatData) return out
  const flat = B.Charactermancer_AdditionalSpellsUtil.getFlatData({ additionalSpells: blocks, casterProgression: cls?.casterProgression ?? sc?.casterProgression ?? null })
  const add = (name: string, source: string): void => {
    try {
      const hash = B.UrlUtil.URL_TO_HASH_BUILDER[B.UrlUtil.PG_SPELLS]({ name, source })
      const key = spellKey(source, hash)
      if (key) out.add(key)
    } catch { /* 编不出编号的这条不参与排除 */ }
  }
  for (const block of flat) for (const f of Object.values(block.spells ?? {}) as any[]) {
    if (f?.type !== 'spell' || f?.isExpanded) continue
    const need = f.requiredLevel ?? f.requiredCasterLevel
    if (need != null && Number(need) > level) continue
    const uid = String(f.uid ?? '')
    if (!uid) continue
    try {
      const ent = B.DataUtil.proxy.unpackUid('spell', uid, 'spell')
      if (ent?.name && ent?.source) { add(String(ent.name), String(ent.source)); continue }
    } catch { /* 作者 uid 拆不开时按 name|source 再拆一次 */ }
    const [name, source] = uid.split('|')
    if (name && source) add(name, source)
  }
  return out
}
async function rawSubclassOf(sc: any, cls: any, rawCls: any): Promise<any> {
  const B = plutoniumBuild as any
  const subs = Array.isArray(rawCls?.subclasses) ? rawCls.subclasses : []
  const name = String(sc?.name ?? ''), ident = String(sc?.system?.identifier ?? ''), shortName = String(sc?.flags?.plutonium?.shortName ?? '')
  const toIdent = (s: unknown): string => { try { return String(B?.UtilDocumentItem?.getNameAsIdentifier?.(String(s)) ?? '') } catch { return '' } }
  const hit = subs.find((x: any) => [x.name, x.shortName].includes(name) || (shortName && [x.name, x.shortName].includes(shortName)) || [x.name, x.shortName].some((v: unknown) => v && toIdent(v) === ident))
  if (hit) return hit
  const source = String(sc?.flags?.plutonium?.source ?? sc?.system?.source?.book ?? rawCls?.source ?? '')
  const className = String(cls?.name ?? rawCls?.name ?? '')
  try {
    return await rawSubclass({ name, shortName: shortName || String(sc?.system?.identifier ?? name), source, className, classSource: String(rawCls?.source ?? cls?.flags?.plutonium?.source ?? source) })
  } catch { return null }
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
        const rawSc = sub && rawCls ? await rawSubclassOf(sub, cls, rawCls) : null
        const tableOnSub = !!rawSc && (rawSc.casterProgression != null || rawSc.cantripProgression != null || rawSc.spellsKnownProgression != null)
        const sourceKeys = [`class:${String(cls.system?.identifier ?? '')}`, ...(sub && tableOnSub ? [`subclass:${String(sub.system?.identifier ?? '')}`] : [])]
        const granted = grantedSpellKeys(B, rawCls, rawSc, level)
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
        classes.push({
          itemId: String(cls.id),
          cantrips: spellLimit(count.cantrips, cantripDefault, manualCount(manual.cantrips)),
          known: spellLimit(count.known, knownDefault, manualCount(manual.known)),
        })
      }
      const rawSlots = Object.entries<any>(a.system?.spells ?? {})
      const clone = a.clone()
      const updates: Record<string, unknown> = {}
      for (const [key] of rawSlots) updates[`system.spells.${key}.override`] = null
      if (Object.keys(updates).length) await clone.update(updates)
      const slots: SpellSetupSlot[] = []
      for (const [key, slot] of rawSlots) {
        const pact = slot?.type === 'pact' || key === 'pact'
        const level = Number(slot?.level)
        if (!pact && !(Number.isInteger(level) && level >= 1 && level <= 9)) continue
        const defaultMax = Math.max(0, Math.trunc(Number(clone.system?.spells?.[key]?.max ?? slot?.max ?? 0)))
        const overrideRaw = slot?.override
        const override = overrideRaw === null || overrideRaw === undefined ? null : Math.max(0, Math.trunc(Number(overrideRaw)))
        if (pact && !(defaultMax > 0 || override !== null)) continue
        const max = override ?? defaultMax
        const value = Math.min(Math.max(0, Math.trunc(Number(slot?.value ?? 0))), max)
        slots.push({
          key, label: nameText(String(slot?.label ?? ''), null) ?? asData(String(slot?.label ?? '')), level: pact ? (Number.isFinite(level) && level > 0 ? level : null) : level,
          pact, max, value, defaultMax, override,
        })
      }
      slots.sort((x, y) => Number(x.pact) - Number(y.pact) || (x.level ?? 0) - (y.level ?? 0))
      return { classes, slots }
    }),
  }
}
