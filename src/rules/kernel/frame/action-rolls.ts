// P7-11 按骰道调用官方卡按钮背后的同一个掷骰方法（attack.mjs / save.mjs / check.mjs / damage.mjs / heal.mjs / utility.mjs 的按钮处理器）。
// 目标不从画布取，取选择单里的人；骰点由 dice-lanes 按道喂。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方文档对象无 TypeScript 声明 */
import type {
  ActionAttackOut, ActionCheckOut, ActionRecipe, ActionSaveOut, WorkflowDamageRollResult,
} from '../workflow-types'
import type { LaneDice } from './dice-lanes'
import { advModeOf, cleanBonus, damageTypeLabel, naturalOf, rollOpt } from './workflow-helpers'

const g = globalThis as any
const NO_DIALOG = { configure: false }
const NO_MESSAGE = { create: false }
type Summary = (r: any) => any

export interface RollCtx { recipe: ActionRecipe; act: any; actor: (id: string) => any; dice: LaneDice; summary: Summary }

/** 只在本次掷骰期间挂官方钩子（damage 掷骰的 preRollDamageV2：改所选伤害类型、加玩家加值）。 */
async function withHook<T>(name: string, fn: (...args: any[]) => void, run: () => Promise<T>): Promise<T> {
  const id = g.Hooks.on(name, fn)
  try { return await run() } finally { g.Hooks.off(name, id) }
}

function damageOut(rolls: any[], summary: Summary, isHealing: boolean): WorkflowDamageRollResult {
  const parts = rolls.map((r: any) => {
    const s = summary(r)
    const type = String(r.options?.type ?? '')
    return { formula: String(s.formula ?? ''), total: Number(s.total ?? 0), type, typeLabel: damageTypeLabel(type), dice: s.dice ?? [] }
  })
  return {
    isCritical: rolls.some((r: any) => !!r.isCritical), isHealing, isTempHp: isHealing && parts.some((p) => p.type === 'temphp'),
    total: parts.reduce((n, p) => n + p.total, 0), formula: parts.map((p) => p.formula).filter(Boolean).join(' + '), parts,
  }
}

/** 一发攻击（官方 AttackActivity#rollAttack；弹药消耗由官方处理）。 */
export async function rollAttackLane(c: RollCtx, index: number): Promise<{ out: ActionAttackOut; roll: any } | null> {
  const plan = c.recipe.attacks[index]
  const lane = `attack:${index}`
  if (!plan || !(lane in c.recipe.lanes)) return null
  const target = plan.targetId ? c.actor(plan.targetId) : null
  const ac = plan.acOverride ?? (target ? Number(target.system?.attributes?.ac?.value ?? 10) : null)
  const bonus = cleanBonus(plan.bonus)
  const cfg: Record<string, unknown> = {
    ...(c.recipe.usage.ammunition ? { ammunition: c.recipe.usage.ammunition } : {}),
    ...(c.recipe.usage.attackMode ? { attackMode: c.recipe.usage.attackMode } : {}),
    rolls: [{ options: rollOpt(plan.mode), ...(bonus ? { parts: [bonus] } : {}) }],
    ...(ac !== null ? { target: ac } : {}),
  }
  const rolls = await c.dice.lane(lane, () => c.act.rollAttack(cfg, NO_DIALOG, NO_MESSAGE))
  const roll = rolls?.[0]
  if (!roll) throw Error('未能掷出命中检定')
  const s = c.summary(roll)
  const total = Number(s.total ?? 0)
  const hit = s.isCritical ? true : s.isFumble ? false : ac !== null ? total >= ac : null
  const effectiveHit = plan.manualHit ?? hit
  const critical = plan.manualCrit ?? !!s.isCritical
  return {
    roll,
    out: {
      index, targetId: plan.targetId, formula: String(s.formula ?? ''), total, targetAc: ac, hit, natural: naturalOf(s),
      isCritical: !!s.isCritical, isFumble: !!s.isFumble, mode: advModeOf(roll), dice: s.dice ?? [], effectiveHit, critical,
    },
  }
}

/** 一道伤害 / 治疗（官方 rollDamage；攻击类带上那一发的重击、攻击方式、弹药，与官方 attack.mjs #rollDamage 相同）。 */
export async function rollDamageLane(c: RollCtx, lane: string, critical: boolean, unitFormula?: string): Promise<{ out: WorkflowDamageRollResult; rolls: any[] } | null> {
  if (!(lane in c.recipe.lanes) || typeof c.act.rollDamage !== 'function') return null
  const bonus = cleanBonus(c.recipe.damageBonus)
  const choices = c.recipe.damageTypes
  const cfg: Record<string, unknown> = {
    isCritical: critical,
    ...(c.recipe.usage.ammunition ? { ammunition: c.recipe.usage.ammunition } : {}),
    ...(c.recipe.usage.attackMode ? { attackMode: c.recipe.usage.attackMode } : {}),
  }
  // 仅替换官方本次掷骰的第一段总伤，保留后续修正，不写回物品。
  let normalized = false
  const adjust = (config: any) => {
    const parts = config.rolls?.[0]?.parts
    if (unitFormula && parts?.length) {
      parts[0] = unitFormula
      normalized = true
    }
    config.rolls?.forEach((r: any, i: number) => {
      const pick = choices[String(i)]
      if (pick && (!r.options?.types || [...r.options.types].includes(pick))) { r.options ??= {}; r.options.type = pick }
    })
    if (bonus && config.rolls?.[0]) config.rolls[0].parts = [...(config.rolls[0].parts ?? []), bonus]
  }
  const rolls = await withHook('dnd5e.preRollDamageV2', adjust, () => c.dice.lane(lane, () => c.act.rollDamage(cfg, NO_DIALOG, NO_MESSAGE)))
  if (unitFormula && !normalized) throw Error('未能取得单发伤害，已中止分配')
  if (!rolls?.length) return null
  return { rolls, out: damageOut(rolls, c.summary, c.act.type === 'heal') }
}

/** 公式（官方 UtilityActivity#rollFormula）。 */
export async function rollFormulaLane(c: RollCtx): Promise<WorkflowDamageRollResult | null> {
  if (!('formula' in c.recipe.lanes) || typeof c.act.rollFormula !== 'function') return null
  const bonus = cleanBonus(c.recipe.formulaBonus)
  const cfg = bonus ? { rolls: [{ parts: [bonus], data: c.act.getRollData?.() ?? {} }] } : {}
  const rolls = await c.dice.lane('formula', () => c.act.rollFormula(cfg, NO_DIALOG, NO_MESSAGE))
  return rolls?.length ? damageOut(rolls, c.summary, false) : null
}

/** 豁免（同官方 SaveActivity#rollSave：属性 / DC 取卡上，活动自带加值按官方 replaceFormulaData）。 */
export async function rollSaveLanes(c: RollCtx): Promise<ActionSaveOut[]> {
  const out: ActionSaveOut[] = []
  const ability = c.recipe.saveAbility || c.act.save?.ability?.first?.() || 'dex'
  const dc = Number(c.act.save?.dc?.value ?? 10)
  const actBonus = g.CONFIG.Dice.BasicRoll.replaceFormulaData(c.act.save?.bonus ?? '', c.act.getRollData(), { missing: 0 })
  const parts = [cleanBonus(actBonus), cleanBonus(c.recipe.saveBonus)].filter(Boolean)
  for (const tid of c.recipe.targets) {
    const lane = `save:${tid}`
    if (!(lane in c.recipe.lanes)) continue
    const plan = c.recipe.saves[tid]
    const a = c.actor(tid)
    const rolls = await c.dice.lane(lane, () => a.rollSavingThrow({ ability, target: dc, ...rollOpt(plan?.mode), ...(parts.length ? { rolls: [{ parts }] } : {}) }, NO_DIALOG, NO_MESSAGE))
    const roll = rolls?.[0]
    if (!roll) throw Error(`未能为「${a.name}」掷出豁免`)
    const s = c.summary(roll)
    const total = Number(s.total ?? 0)
    out.push({
      actorId: String(a.id), actorName: String(a.name ?? ''), formula: String(s.formula ?? ''), total, dc, passed: total >= dc,
      natural: naturalOf(s), mode: advModeOf(roll), dice: s.dice ?? [], effectivePassed: plan?.manualPassed ?? total >= dc,
    })
  }
  return out
}

/** 检定（同官方 CheckActivity#rollCheck：属性 / 技能 / 工具与 DC 取卡上按钮；活动加值、工具物品自带加值照官方；没选目标时施法者自己掷）。 */
export async function rollCheckLanes(c: RollCtx, button: Record<string, any> | null): Promise<ActionCheckOut[]> {
  if (!button) return []
  const out: ActionCheckOut[] = []
  const act = c.act
  const { ability, skill, tool } = button
  const dc = Number.isFinite(Number(button.dc)) && button.dc !== '' && button.dc !== undefined ? Number(button.dc) : (Number.isFinite(Number(act.check?.dc?.value)) ? Number(act.check.dc.value) : null)
  const ownerData = act.getRollData()
  if (act.ability === 'spellcasting') ownerData.mod = act.actor?.system?.abilities?.[act.spellcastingAbility]?.mod ?? 0
  const Basic = g.CONFIG.Dice.BasicRoll
  const bonus = Basic.replaceFormulaData(act.check?.bonus ?? '', ownerData, { missing: 0 })
  const bonusData = Basic.constructParts({ activityBonus: bonus })
  const who = c.recipe.targets.length ? c.recipe.targets : [c.recipe.casterId]
  for (const tid of who) {
    const lane = `check:${tid}`
    if (!(lane in c.recipe.lanes)) continue
    const a = c.actor(tid)
    const plan = c.recipe.checks[tid]
    const rollData: Record<string, any> = { ...(dc !== null ? { target: dc } : {}), ...rollOpt(plan?.mode) }
    if (ability && (ability in (g.CONFIG.DND5E.abilities ?? {}) || ability === 'spellcasting')) rollData.ability = ability
    if (bonusData.parts.length) rollData.rolls = [bonusData]
    const rolls = await c.dice.lane(lane, () => {
      if (skill) return a.rollSkill({ ...rollData, skill }, NO_DIALOG, NO_MESSAGE)
      if (tool) {
        const own = act.item?.type === 'tool' && (!act.item.system?.type?.baseItem || tool === act.item.system.type.baseItem)
        return a.rollToolCheck({ ...rollData, tool, ...(own ? { bonus: act.item.system.bonus, prof: act.item.system.prof, item: act.item } : {}) }, NO_DIALOG, NO_MESSAGE)
      }
      return a.rollAbilityCheck(rollData, NO_DIALOG, NO_MESSAGE)
    })
    const roll = rolls?.[0]
    if (!roll) throw Error(`未能为「${a.name}」掷出检定`)
    const s = c.summary(roll)
    const total = Number(s.total ?? 0)
    out.push({ actorId: String(a.id), actorName: String(a.name ?? ''), formula: String(s.formula ?? ''), total, dc, passed: plan?.manualPassed ?? (dc === null ? null : total >= dc), dice: s.dice ?? [] })
  }
  return out
}
