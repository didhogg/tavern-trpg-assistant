// P7-11 卡上「应用」：全部走官方卡上组件背后的同一段代码。
//   伤害 = DamageApplicationElement（aggregateDamageRolls 带属性 → actor.applyDamage(…, {multiplier, isDelta, origin: 卡})）
//   效果 = EffectApplicationElement#_prepareEffectData（持续时间、专注绑定、再施刷新都由官方算）
//   附魔 = EnchantActivity#applyEnchantment；形态变形 = TransformActivity 卡按钮 transformActor（form 模式只改自己）
//   受害者专注 = 官方 getConcentrationDC → rollConcentration → 不过 endConcentration
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方文档对象无 TypeScript 声明 */
import type { ActionTargetOut, WorkflowConcRollResult } from '../workflow-types'
import { effectIdOf, effectOf } from './action-card'
import type { RollCtx } from './action-rolls'
import { damageRows } from './damage-rows'
import { advModeOf, cleanBonus, hpDeltaPreview, naturalOf, rollOpt } from './workflow-helpers'

const g = globalThis as any
const NO_DIALOG = { configure: false }
const NO_MESSAGE = { create: false }

export interface ApplyCtx extends RollCtx { card: any; caster: any }

/** 官方 DamageApplicationElement 的伤害描述（保留魔法 / 银质等属性，抗性穿透靠它）。 */
export function damageDescriptions(rolls: any[]): any[] {
  if (!rolls.length) return []
  const aggregate = g.dnd5e.dice.aggregateDamageRolls
  return aggregate(rolls, { respectProperties: true }).map((r: any) => ({
    properties: new Set(r.options?.properties ?? []), type: r.options?.type, value: Math.max(0, r.total),
  }))
}

async function concentrationLane(c: ApplyCtx, a: any, lost: number): Promise<{ check: ActionTargetOut['concentrationCheck']; roll: WorkflowConcRollResult | null; ended: boolean }> {
  const effects = [...(a.concentration?.effects ?? [])]
  if (lost <= 0 || !effects.length) return { check: null, roll: null, ended: false }
  const dc = Number(a.getConcentrationDC(lost))
  const check = { dc, lost, effectIds: effects.map((e: any) => String(e.id)) }
  const lane = `conc:${a.id}`
  const plan = c.recipe.conc[a.id]
  let roll: WorkflowConcRollResult | null = null
  let passed: boolean | null = plan?.manualPassed ?? null
  if (lane in c.recipe.lanes) {
    const bonus = cleanBonus(plan?.bonus)
    const rolls = await c.dice.lane(lane, () => a.rollConcentration({ target: dc, ...rollOpt(plan?.mode), ...(bonus ? { rolls: [{ parts: [bonus] }] } : {}) }, NO_DIALOG, NO_MESSAGE))
    const r = rolls?.[0]
    if (r) {
      const s = c.summary(r)
      const total = Number(s.total ?? 0)
      roll = { targetId: String(a.id), formula: String(s.formula ?? ''), total, dc, passed: total >= dc, natural: naturalOf(s), mode: advModeOf(r), dice: s.dice ?? [] }
      passed ??= total >= dc
    }
  }
  if (passed === false) { await a.endConcentration(); return { check, roll, ended: true } }
  return { check, roll, ended: false }
}

/** 官方 EffectApplicationElement 的挂效果：卡当 chatMessage，准备好的数据建新效果或刷新原来那个。 */
async function applyEffects(c: ApplyCtx, a: any): Promise<ActionTargetOut['effectsApplied']> {
  const ids = c.recipe.effects[a.id] ?? []
  if (!ids.length) return []
  const El = g.dnd5e.applications.components.EffectApplicationElement
  const AE = g.CONFIG.ActiveEffect.documentClass
  const out: ActionTargetOut['effectsApplied'] = []
  for (const ref of [...(c.act.applicableEffects ?? [])]) {
    const effect = effectOf(ref)
    if (!effect || !ids.includes(effectIdOf(ref))) continue
    const { action, data } = await El.prototype._prepareEffectData.call({ chatMessage: c.card }, effect, a)
    if (action === 'update') await a.effects.get(data._id).update(data)
    else await AE.create(data, { parent: a })
    out.push({ name: String(effect.name ?? ''), refreshed: action === 'update' })
  }
  return out
}

/** 一个目标：伤害 / 治疗 → 受害者专注 → 效果；前后快照。 */
export async function applyToTarget(c: ApplyCtx, a: any, rolls: any[], multiplier: number): Promise<ActionTargetOut> {
  const hp = a.system?.attributes?.hp ?? {}
  const hpBefore = Number(hp.value ?? 0)
  const tempBefore = Number(hp.temp ?? 0)
  const acBefore = Number(a.system?.attributes?.ac?.value ?? 10)
  const damages = damageDescriptions(rolls)
  let rows: ActionTargetOut['rows'] = []
  let appliedAmount = 0
  let tempApplied = 0
  let lost = 0
  if (damages.length && multiplier > 0) {
    rows = damageRows(a, damages, { multiplier }) ?? []
    const calc = hpDeltaPreview(a, damages, { multiplier })
    appliedAmount = calc.appliedAmount; tempApplied = calc.tempApplied; lost = calc.lost
    await a.applyDamage(damages, { multiplier, isDelta: true, origin: c.card })
  }
  const conc = await concentrationLane(c, a, lost)
  const effectsApplied = await applyEffects(c, a)
  const now = a.system?.attributes?.hp ?? {}
  return {
    actorId: String(a.id), actorName: String(a.name ?? ''), hpBefore, hpAfter: Number(now.value ?? hpBefore), max: Number(now.max ?? 0),
    tempBefore, tempAfter: Number(now.temp ?? tempBefore), appliedAmount, tempApplied, rows, concentrationCheck: conc.check,
    multiplier, acBefore, acAfter: Number(a.system?.attributes?.ac?.value ?? acBefore), conc: conc.roll, concentrationEnded: conc.ended, effectsApplied,
  }
}

/** 附魔：官方 applyEnchantment（会按官方限制校验物品）。 */
export async function applyEnchant(c: ApplyCtx): Promise<string | null> {
  const pick = c.recipe.enchant
  if (!pick || c.act.type !== 'enchant') return null
  const item = c.actor(pick.actorId).items.get(pick.itemId)
  if (!item) throw Error('要附魔的物品不在了')
  const profile = c.recipe.usage.profile ?? c.act.availableEnchantments?.[0]?._id
  const concentration = c.caster.effects.get(c.card.system?.concentration)
  const done = await c.act.applyEnchantment(profile, item, { chatMessage: c.card, concentration })
  return done ? String(item.name ?? '') : null
}

/** 形态变形（transform.mode === 'form'）：调官方卡按钮处理器，只改施法者自己的效果，不碰地图。 */
export async function applyForm(c: ApplyCtx): Promise<string[]> {
  const before = new Set(c.caster.effects.map((e: any) => e.id))
  const target = { dataset: { action: 'transformActor' }, closest: () => null, disabled: false }
  await c.act.onChatAction({ type: 'click', currentTarget: target, target }, target, c.card)
  return c.caster.effects.filter((e: any) => !before.has(e.id)).map((e: any) => String(e.name ?? ''))
}
