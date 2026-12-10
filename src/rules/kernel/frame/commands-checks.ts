// P7-1 人物统一检定命令：只调用 dnd5e / Foundry 官方 roll* 入口与 getInitiativeRollConfig，不手算规则。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方文档与骰子对象没有类型声明。 */
import type { CheckKind, CheckOptionsRaw, CheckRequest, CheckRollResult, DeathSnapshot } from '../checks'
import { asData, named, plugin, type FrameText } from '../shown'
import { baseItemIds } from './author-classes'
import type { ActorGetter, Operate } from './commands-items'
import { nameText, tableNames } from './registry-keys'
import { itemText } from './sheet-texts'
import { effectName } from './shell-rows'

const g = globalThis as any
const NO_DIALOG = { configure: false }
const NO_MESSAGE = { create: false }

function cleanBonus(raw: unknown): string {
  const s = typeof raw === 'string' ? raw.trim() : ''
  if (!s) return ''
  return s.replace(/^\+\s*/, '').trim()
}

function baseRollOpts(req: CheckRequest, withTarget = true): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  if (req.mode === 'adv') out.advantage = true
  else if (req.mode === 'dis') out.disadvantage = true
  if (withTarget && typeof req.target === 'number' && Number.isFinite(req.target)) out.target = req.target
  const bonus = cleanBonus(req.bonus)
  if (bonus) out.rolls = [{ parts: [bonus] }]
  return out
}

function concEffectLabel(actor: any, effect: any): FrameText {
  const concItem = effect.getFlag?.('dnd5e', 'item')
  const spell = concItem?.id ? actor.items?.get?.(concItem.id) ?? concItem.data : null
  if (spell?.name) return itemText(spell, []).name
  if (!concItem) return plugin('专注')
  return effectName(effect)
}

function combinedMode(a: any, paths: string[], category: 'check' | 'save', rollData: any): number {
  const Mod = g.dnd5e?.dataModels?.shared?.D20RollModificationField
  if (!Mod?.combineFields) return Number(g.foundry?.utils?.getProperty?.(a.system, `${paths.at(-1)}.mode`) ?? 0)
  const { advantage, disadvantage } = Mod.combineFields(a.system, paths, { rules: { category, actor: a, rollData } })
  return advantage && !disadvantage ? 1 : !advantage && disadvantage ? -1 : 0
}

function deathStatus(a: any, rollData?: any): { available: boolean; reason: FrameText | null; success: number; failure: number; hp: number; mode: number } | null {
  const death = a.system?.attributes?.death
  if (!death) return null
  const hp = Number(a.system?.attributes?.hp?.value ?? 0)
  const success = Number(death.success ?? 0)
  const failure = Number(death.failure ?? 0)
  let reason: FrameText | null = null
  if (hp > 0) reason = plugin('当前生命大于 0，无需死亡豁免')
  else if (success >= 3) reason = plugin('死亡豁免已达 3 次成功')
  else if (failure >= 3) reason = plugin('死亡豁免已达 3 次失败')
  const mode = rollData ? combinedMode(a, ['attributes.death.roll', 'rolls.ability.save'], 'save', rollData) : Number(death.roll?.mode ?? 0)
  return { available: !reason, reason, success, failure, hp, mode }
}

const deathSnap = (a: any): DeathSnapshot => ({
  success: Number(a.system?.attributes?.death?.success ?? 0),
  failure: Number(a.system?.attributes?.death?.failure ?? 0),
  hp: Number(a.system?.attributes?.hp?.value ?? 0),
  statuses: [...(a.statuses ?? [])].map(String),
})

function extractNatural(summary: any): 20 | 1 | null {
  const d20 = summary?.dice?.find((d: any) => d.faces === 20)
  const active = d20?.results?.find((r: any) => r.active)?.result
  return active === 20 ? 20 : active === 1 ? 1 : null
}

function rollModeOf(roll: any): 'normal' | 'adv' | 'dis' {
  if (roll?.hasAdvantage) return 'adv'
  if (roll?.hasDisadvantage) return 'dis'
  return 'normal'
}

type CheckHandler = (a: any, req: CheckRequest, rollSummary: (roll: any) => any) => Promise<CheckRollResult>

const CHECK_HANDLERS: Record<CheckKind, CheckHandler> = {
  ability: async (a, req, rollSummary) => {
    const key = String(req.key ?? '')
    if (!a.system?.abilities?.[key]) throw Error(`没有这项属性：${key}`)
    const rolls = await a.rollAbilityCheck({ ability: key, ...baseRollOpts(req) }, NO_DIALOG, NO_MESSAGE)
    const roll = rolls?.[0]
    if (!roll) throw Error('属性检定未掷出')
    return buildResult('ability', key, key, roll, rollSummary)
  },
  save: async (a, req, rollSummary) => {
    const key = String(req.key ?? '')
    if (!a.system?.abilities?.[key]) throw Error(`没有这项属性豁免：${key}`)
    const rolls = await a.rollSavingThrow({ ability: key, ...baseRollOpts(req) }, NO_DIALOG, NO_MESSAGE)
    const roll = rolls?.[0]
    if (!roll) throw Error('属性豁免未掷出')
    return buildResult('save', key, key, roll, rollSummary)
  },
  skill: async (a, req, rollSummary) => {
    const key = String(req.key ?? '')
    const sk = a.system?.skills?.[key]
    if (!sk) throw Error(`没有这项技能：${key}`)
    const ability = req.ability && a.system?.abilities?.[req.ability] ? req.ability : String(sk.ability ?? '')
    const rolls = await a.rollSkill({ skill: key, ...(req.ability ? { ability } : {}), ...baseRollOpts(req) }, NO_DIALOG, NO_MESSAGE)
    const roll = rolls?.[0]
    if (!roll) throw Error('技能检定未掷出')
    return buildResult('skill', key, ability || null, roll, rollSummary)
  },
  tool: async (a, req, rollSummary) => {
    const key = String(req.key ?? '')
    const tool = a.system?.tools?.[key]
    if (!tool) throw Error(`没有这项工具熟练：${key}`)
    const ability = req.ability && a.system?.abilities?.[req.ability] ? req.ability : String(tool.ability ?? '')
    const rolls = await a.rollToolCheck({ tool: key, ...(req.ability ? { ability } : {}), ...baseRollOpts(req) }, NO_DIALOG, NO_MESSAGE)
    const roll = rolls?.[0]
    if (!roll) throw Error('工具检定未掷出')
    return buildResult('tool', key, ability || null, roll, rollSummary)
  },
  initiative: async (a, req, rollSummary) => {
    if (!a.system?.attributes?.init) throw Error('这个人物没有先攻字段')
    const ic = a.getInitiativeRollConfig()
    if (!ic) throw Error('无法生成先攻掷骰配置')
    if (req.mode === 'adv') ic.options.advantage = true
    else if (req.mode === 'dis') ic.options.disadvantage = true
    const bonus = cleanBonus(req.bonus)
    if (bonus) ic.parts.push(bonus)
    if (typeof req.target === 'number' && Number.isFinite(req.target)) ic.options.target = req.target
    const fixed = ic.options?.fixed !== undefined
    const roll = fixed
      ? new g.CONFIG.Dice.BasicRoll(String(ic.options.fixed), ic.data, ic.options)
      : new g.CONFIG.Dice.D20Roll(['1d20', ...ic.parts].join(' + '), ic.data, ic.options)
    await roll.evaluate({ allowInteractive: false })
    const out = buildResult('initiative', null, String(ic.options?.ability ?? a.system.attributes.init.ability ?? 'dex'), roll, rollSummary)
    return { ...out, fixed }
  },
  concentration: async (a, req, rollSummary) => {
    const conc = a.system?.attributes?.concentration
    if (!conc) throw Error('这个人物不支持专注检定')
    const dcFrom = req.dcFrom ?? (typeof req.damage === 'number' && Number.isFinite(req.damage) ? 'damage' : typeof req.target === 'number' && Number.isFinite(req.target) ? 'manual' : 'default')
    const damage = dcFrom === 'damage' && typeof req.damage === 'number' && Number.isFinite(req.damage) && req.damage >= 0 ? req.damage : null
    const dc = dcFrom === 'damage' && damage !== null
      ? Number(a.getConcentrationDC(damage))
      : dcFrom === 'manual' && typeof req.target === 'number' && Number.isFinite(req.target) && req.target >= 0
        ? req.target
        : 10
    const beforeEffects = [...(a.concentration?.effects ?? [])].map((e: any) => String(e.id))
    const rolls = await a.rollConcentration({ ...baseRollOpts(req, false), target: dc }, NO_DIALOG, NO_MESSAGE)
    const roll = rolls?.[0]
    if (!roll) throw Error('专注检定未掷出')
    const success = roll.total >= dc
    if (!success && beforeEffects.length > 0) await a.endConcentration()
    const afterEffects = [...(a.concentration?.effects ?? [])].map((e: any) => String(e.id))
    const out = buildResult('concentration', null, String(conc.ability || g.CONFIG?.DND5E?.defaultAbilities?.concentration || 'con'), roll, rollSummary)
    return {
      ...out,
      target: dc,
      success,
      concentration: { dc, dcFrom, damage, beforeIds: beforeEffects, afterIds: afterEffects },
    }
  },
  death: async (a, req, rollSummary) => {
    const state = deathStatus(a)
    if (!state) throw Error('这个人物不支持死亡豁免')
    if (!state.available) {
      if (state.hp > 0) throw Error('当前生命大于 0，无需死亡豁免')
      if (state.success >= 3) throw Error('死亡豁免已达 3 次成功')
      throw Error('死亡豁免已达 3 次失败')
    }
    const before = deathSnap(a)
    const rolls = await a.rollDeathSave({ ...baseRollOpts(req, false) }, NO_DIALOG, NO_MESSAGE)
    const roll = rolls?.[0]
    if (!roll) throw Error('死亡豁免未掷出')
    const after = deathSnap(a)
    const out = buildResult('death', null, null, roll, rollSummary)
    return { ...out, target: 10, success: roll.total >= 10, death: { before, after } }
  },
}

function buildResult(kind: CheckKind, key: string | null, ability: string | null, roll: any, rollSummary: (r: any) => any): CheckRollResult {
  const s = rollSummary(roll)
  const target = typeof roll.options?.target === 'number' && Number.isFinite(roll.options.target) ? roll.options.target : null
  const success = target !== null ? s.total >= target : null
  return {
    kind,
    key,
    ability,
    formula: String(s.formula ?? ''),
    total: Number(s.total ?? 0),
    target,
    success,
    natural: extractNatural(s),
    mode: rollModeOf(roll),
    isCritical: !!s.isCritical,
    isFumble: !!s.isFumble,
    fixed: false,
    dice: s.dice ?? [],
  }
}

/** P7-11 行动整机的检定道复用同一套官方检定入口。 */
export function runCheck(a: any, req: CheckRequest, rollSummary: (roll: any) => any): Promise<CheckRollResult> {
  return CHECK_HANDLERS[req.kind](a, req, rollSummary)
}

export function createCheckCommands(operate: Operate, actor: ActorGetter, rollSummary: (roll: any) => any) {
  return {
    checkOptions: (actorId: string) => operate([], async (): Promise<CheckOptionsRaw> => {
      const a = actor(actorId)
      const C = g.CONFIG.DND5E
      const T = g.dnd5e.documents.Trait
      const rollData = a.getRollData({ roll: true })
      const abilityLabels = tableNames('abilities', C.abilities)
      const skillLabels = tableNames('skills', C.skills)
      const abilities = Object.keys(C.abilities ?? {})
        .filter((k) => a.system?.abilities?.[k])
        .map((k) => {
          const ab = a.system.abilities[k]
          const mod = Number(ab.mod ?? 0)
          const prof = Number(a.system?.attributes?.prof ?? 0)
          return {
            key: k,
            label: abilityLabels[k] ?? asData(k),
            mod,
            save: Number(ab.save?.value ?? ab.save ?? 0),
            dc: Number(ab.dc ?? 8 + prof + mod),
            checkMode: combinedMode(a, [`abilities.${k}.check.roll`, 'rolls.ability.check'], 'check', rollData),
            saveMode: combinedMode(a, [`abilities.${k}.save.roll`, 'rolls.ability.save'], 'save', rollData),
          }
        })
      const skills = Object.keys(C.skills ?? {})
        .filter((k) => a.system?.skills?.[k])
        .map((k) => {
          const sk = a.system.skills[k]
          const ab = String(sk.ability ?? C.skills[k]?.ability ?? '')
          return {
            key: k,
            label: skillLabels[k] ?? asData(k),
            ability: ab,
            total: Number(sk.total ?? 0),
            passive: Number(sk.passive ?? 0),
            proficient: Number(sk.proficient ?? 0),
            mode: combinedMode(a, [`abilities.${ab}.check.roll`, 'rolls.ability.check', 'rolls.ability.skill', `skills.${k}.roll`], 'check', rollData),
          }
        })
      const toolKeys = Object.keys(a.system?.tools ?? {})
      const ids = toolKeys.length ? await baseItemIds().catch((e: unknown) => { console.warn('[trpg-assistant] 基础物品编号读取失败', e); return new Map() }) : new Map()
      const tools = toolKeys.map((k) => {
        const t = a.system.tools[k]
        const base = C.tools?.[k]?.id ?? k
        const raw = String(T.getBaseItem(base, { indexOnly: true })?.name ?? T.keyLabel(k, { trait: 'tool' }) ?? k)
        const id = ids.get(k)
        const label = id ? named(raw, id, true) : (nameText(raw, null) ?? asData(raw))
        const ab = String(t.ability ?? C.tools?.[k]?.ability ?? 'int')
        return {
          key: k,
          label,
          ability: ab,
          total: Number(t.total ?? 0),
          proficient: Number(t.proficient ?? 0),
          mode: combinedMode(a, [`abilities.${ab}.check.roll`, 'rolls.ability.check', 'rolls.ability.tool', `tools.${k}.roll`], 'check', rollData),
        }
      })
      const initRaw = a.system?.attributes?.init
      const initCfg = initRaw ? a.getInitiativeRollConfig() : null
      const initAb = String(initRaw?.ability || C.defaultAbilities?.initiative || 'dex')
      const init = initRaw ? {
        total: Number(initRaw.total ?? 0),
        ability: initAb,
        fixed: typeof initCfg?.options?.fixed === 'number' ? initCfg.options.fixed : null,
        mode: combinedMode(a, [`abilities.${initAb}.check.roll`, 'attributes.init.roll', 'rolls.ability.check'], 'check', rollData),
      } : null
      const spellDcs = [...(a.items ?? [])]
        .filter((i: any) => (i.type === 'class' || i.type === 'subclass') && i.system?.spellcasting?.ability)
        .flatMap((i: any) => {
          const dc = Number(i.system.spellcasting.save ?? i.system.spellcasting.dc ?? 0)
          if (!(dc > 0)) return []
          return [{ id: String(i.id), label: itemText(i, []).name, ability: String(i.system.spellcasting.ability), dc }]
        })
      const actorSpellDc = Number(a.system?.attributes?.spell?.dc ?? 0)
      if (!spellDcs.length && actorSpellDc > 0) {
        spellDcs.push({ id: 'actor-spell', label: plugin('施法豁免'), ability: String(a.system?.attributes?.spellcasting || ''), dc: actorSpellDc })
      }
      const concRaw = a.system?.attributes?.concentration
      const concAb = String(concRaw?.ability || C.defaultAbilities?.concentration || 'con')
      const concentration = concRaw ? {
        save: Number(concRaw.save ?? 0),
        ability: concAb,
        mode: combinedMode(a, [`abilities.${concAb}.save.roll`, 'attributes.concentration.roll', 'rolls.ability.save'], 'save', rollData),
        effects: [...(a.concentration?.effects ?? [])].map((e: any) => ({ id: String(e.id), name: concEffectLabel(a, e) })),
      } : null
      return { id: a.id, name: String(a.name ?? ''), isNPC: !!a.system?.isNPC, abilities, skills, tools, spellDcs, init, concentration, death: deathStatus(a, rollData) }
    }),

    checkRoll: (actorId: string, req: CheckRequest, points: number[] = []) => operate(points, async () => {
      const handler = CHECK_HANDLERS[req.kind]
      if (!handler) throw Error(`不支持的检定类型：${String(req.kind)}`)
      return handler(actor(actorId), req, rollSummary)
    }, [actorId]),
  }
}
