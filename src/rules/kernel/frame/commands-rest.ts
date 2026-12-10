/* eslint-disable @typescript-eslint/no-explicit-any -- Foundry 文档和模型没有类型声明。 */
import type { ActorGetter } from './commands-items'
import type { RestAction, RestKind, RestOptions, RestPeriod, RestPlan, RestRandom, RestReadout, RestRolls } from '../rest'
import { spendHitDie } from './hit-dice'
import { restPools, restRows } from './rest-rows'
import { effectName, spellSlots } from './shell-rows'

const g = globalThis as any
const clockPeriods = ['dawn', 'dusk', 'day'] as const
const finite = (n: unknown, fallback = 0) => Number.isFinite(n) ? Number(n) : fallback
const whole = (n: unknown, fallback = 0) => Math.max(0, Math.trunc(finite(n, fallback)))
const actorHp = (a: any) => a.system.attributes.hp
const optionConfig = (kind: RestKind) => g.CONFIG.DND5E.restTypes[kind]
const itemActivities = (item: any): any[] => Array.from(item.system.activities ?? [])
const preparedStates = () => g.CONFIG.DND5E.spellPreparationStates

/** 官方 2014 两项法术位恢复的登记项。额度由施法职业和官方公式取值。 */
const slotRecovery = new Map([
  ['arcane-recovery', { source: 'wizard', ceiling: 5 }],
  ['natural-recovery', { source: 'druid', ceiling: 5 }],
])

function recoveryMeta(actor: any, item: any) {
  const rule = slotRecovery.get(item.system.identifier)
  if (!rule) return null
  const owner = actor.classes?.[rule.source]
  if (!owner) return null
  const level = whole(owner.system.levels)
  if (!level) return null
  const budget = g.dnd5e.utils.simplifyBonus('ceil(@level/2)', { level })
  return { budget, ceiling: rule.ceiling }
}

function spellChoices(actor: any): RestOptions['casters'] {
  const casters = [...actor.items].filter(i => ['class', 'subclass'].includes(i.type) && Number(i.system.spellcasting?.preparation?.max) > 0)
  const states = preparedStates()
  return casters.flatMap((caster: any) => {
    const source = caster.type === 'class' ? caster.system.identifier : caster.system.classIdentifier
    const spells = [...actor.items].filter(i => i.type === 'spell' && i.system.level > 0
      && i.system.canPrepare && i.system.classIdentifier === source)
      .map(i => ({ id: i.id, level: i.system.level, prepared: i.system.prepared === states.prepared.value,
        always: i.system.prepared === states.always.value }))
    if (!spells.length) return []
    const preparation = caster.system.spellcasting.preparation
    return [{ id: caster.id, max: preparation.max, prepared: preparation.value, spells }]
  })
}

function restActions(actor: any, kind: RestKind): RestAction[] {
  const types: string[] = optionConfig(kind).activationPeriods ?? []
  const hasMissing = Object.values<any>(actor.system.spells ?? {}).some(s => s.type === 'spell' && s.max > s.value)
  return [...actor.items].filter(item => !item.isHidden && !item.getFlag('dnd5e', 'cachedFor')).flatMap<RestAction>(item => {
    const recovery = kind === 'short' && hasMissing ? recoveryMeta(actor, item) : null
    // 导入条目可能只带正文和物品次数。公式规则按稳定编号登记，缺机械写法时留正文。
    if (recovery && item.system.uses?.max && item.system.uses.value > 0) {
      return [{ id: `${item.id}:slots`, itemId: item.id, activityId: '', manual: false, description: '', ...recovery }]
    }
    return itemActivities(item).filter(a => types.includes(a.activation?.type) && a.canUse).map(a => ({
      id: `${item.id}:${a.id}`, itemId: item.id, activityId: a.id, manual: true, description: '',
    }))
  })
}

function takesClock(item: any, result: Set<RestPeriod>) {
  for (const use of [item.system.uses, ...itemActivities(item).map(a => a.uses)]) {
    if (!use?.max) continue
    for (const r of use.recovery ?? []) {
      if (clockPeriods.includes(r.period) && (r.type === 'loseAll' ? use.spent < use.max : use.spent > 0)) result.add(r.period)
    }
  }
}

function restMeta(actor: any) {
  const items: Record<string, string> = {}
  const activities: Record<string, string> = {}
  const effects: Record<string, unknown> = {}
  for (const fx of actor.effects ?? []) effects[`actor:${fx.id}`] = effectName(fx)
  for (const item of actor.items ?? []) {
    items[String(item.id)] = String(item.name ?? '')
    for (const a of itemActivities(item)) activities[`${item.id}:${a.id}`] = String(a.name ?? '')
    for (const fx of item.effects ?? []) effects[`${item.id}:${fx.id}`] = effectName(fx)
  }
  return { items, activities, effects, slots: spellSlots(actor) }
}

function restOptions(actor: any, kind: RestKind): RestOptions {
  const periods = new Set<RestPeriod>()
  for (const item of actor.items) if (!item.isHidden) takesClock(item, periods)
  const config = optionConfig(kind)
  return { duration: config.duration[g.game.settings.get('dnd5e', 'restVariant')] ?? config.duration.normal,
    pools: restPools(actor), periods: [...periods], actions: restActions(actor, kind), casters: kind === 'long' ? spellChoices(actor) : [],
    meta: restMeta(actor) as unknown as RestOptions['meta'] }
}

async function prepareSpells(actor: any, plan: RestPlan) {
  if (plan.kind !== 'long' || !Object.keys(plan.prepared).length) return
  const states = preparedStates()
  const updates: any[] = []
  const validated = new Set<string>()
  for (const caster of spellChoices(actor)) {
    const editable = caster.spells.filter(s => !s.always)
    const changes = editable.filter(s => Object.hasOwn(plan.prepared, s.id))
    if (!changes.length) continue
    const delta = changes.reduce((n, s) => n + Number(plan.prepared[s.id]) - Number(s.prepared), 0)
    if (caster.prepared + delta > caster.max && delta > 0) throw new Error('准备的法术超过职业上限')
    for (const spell of changes) {
      if (!validated.has(spell.id)) updates.push({ _id: spell.id, 'system.prepared': (plan.prepared[spell.id] ? states.prepared : states.unprepared).value })
      validated.add(spell.id)
    }
  }
  if (validated.size !== Object.keys(plan.prepared).length) throw new Error('有法术已无法准备，请重新选择')
  if (updates.length) await actor.updateEmbeddedDocuments('Item', updates)
}

async function applyActions(actor: any, plan: RestPlan, allowed: RestAction[]) {
  for (const [id, selection] of Object.entries(plan.actions)) {
    const action = allowed.find(a => a.id === id && !a.manual)
    if (!action || action.budget === undefined || action.ceiling === undefined) throw new Error('这项休息动作现在无法自动结算')
    const item = actor.items.get(action.itemId)
    if (!item?.system.uses.value) throw new Error('这项休息动作的次数已用完')
    const updates: Record<string, number> = {}
    let cost = 0
    for (const [id, n] of Object.entries(selection)) {
      const slot = actor.system.spells[id]
      if (!slot || slot.type !== 'spell' || slot.level > action.ceiling || !Number.isInteger(n) || n < 0 || n > slot.max - slot.value) throw new Error('恢复的法术位超出可选范围')
      if (!n) continue
      cost += n * slot.level
      updates[`system.spells.${id}.value`] = slot.value + n
    }
    if (cost > action.budget) throw new Error('恢复的环阶总和超出可用额度')
    if (!cost) continue
    await actor.update(updates)
    await item.update({ 'system.uses.spent': item.system.uses.spent + 1 })
  }
}

async function heal(actor: any, plan: RestPlan, random: RestRandom, result: RestReadout) {
  if (plan.health === 'dice') {
    const pools = restPools(actor)
    const ordered = [...pools].sort((a, b) => (plan.order?.indexOf(a.id) ?? 0) - (plan.order?.indexOf(b.id) ?? 0))
    let left = whole(plan.diceLimit, pools.reduce((n, row) => n + row.value, 0))
    for (const pool of ordered) {
      const count = Math.min(pool.value, whole(plan.spend?.[pool.id], pool.value))
      for (let i = 0; i < count && left > 0; i++, left--) {
        const hp = actorHp(actor)
        if (hp.value >= Math.min(hp.effectiveMax, whole(plan.goal, hp.effectiveMax))) return
        const key = `health:${pool.id}:${i}`
        const roll = await random.group(key, () => spendHitDie(actor, pool.id === 'body' ? null : pool.id))
        result.dice.push({ id: pool.id, die: pool.die, face: random.points[key]?.[0]?.value ?? 0,
          constitution: roll.constitution, total: roll.total, hp: roll.after.hp - roll.before.hp })
      }
    }
  } else if (['formula', 'fixed', 'percent'].includes(plan.health)) {
    const formula = plan.formula?.trim() ?? ''
    if (plan.health === 'formula' && (!formula || formula.length > 180)) throw new Error('请填写有效的回血骰式')
    const hp = actorHp(actor)
    const amount = plan.health === 'formula'
      ? (await random.group<{ total: number }>(`health:formula:${formula}`, () => new g.CONFIG.Dice.BasicRoll(formula, actor.getRollData()).evaluate())).total
      : plan.health === 'percent' ? hp.effectiveMax * Math.min(whole(plan.amount), 100) / 100 : plan.amount
    if (!Number.isFinite(amount)) throw new Error('回血骰式没有得到数值')
    if (whole(amount)) await actor.applyDamage(-whole(amount))
  }
}

function replaceMethod(target: any, key: string, replacement: (original: any) => any): () => void {
  const own = Object.getOwnPropertyDescriptor(target, key)
  Object.defineProperty(target, key, { value: replacement(target[key]), configurable: true, writable: true })
  return () => { if (own) Object.defineProperty(target, key, own); else delete target[key] }
}

async function resolveRest(actor: any, plan: RestPlan, random: RestRandom): Promise<RestReadout> {
  const before = actorHp(actor).value
  const review = restRows(actor, plan)
  const result: RestReadout = { hp: { before, after: before, max: 0 }, dice: [], restored: 0, rows: [], rolls: random.points, changed: false }
  const allowed = restActions(actor, plan.kind)
  const periods = clockPeriods.filter(p => plan.periods.includes(p))
  const bulk = replaceMethod(actor, 'performBulkUpdate', original => (updates: any, opts: any) =>
    original.call(actor, opts?.isRest ? review.select(updates) : updates, opts))
  const restore: Array<() => void> = [bulk]
  let formulaError: string | undefined
  const onError = g.Hooks.on('error', (where: string, error: Error) => {
    if (where === 'UsesField#recoverUses') formulaError = error.message
  })
  try {
    // 官方 recoverUses 在物品及其每个动作上复用这个入口。按实际计数器分配骰点，
    // 勾选黄昏或增加一个动作时，其余公式仍沿用之前的点数。
    restore.push(replaceMethod(g.dnd5e.dataModels.shared.UsesField, 'recoverUses', original => async function(this: any, events: Map<string, number>, data: any) {
      const item = this.item ?? this.parent
      if (item?.actor !== actor) return original.call(this, events, data)
      const combined = new Map([...periods.map(p => [p, 1] as const), ...events])
      const period = [...combined.keys()].find(p => this.uses?.recovery?.some((r: any) => r.period === p))
      if (!period) return original.call(this, combined, data)
      const activityId = this.item ? String(this.id) : null
      const path = activityId ? `system.activities.${activityId}.uses.spent` : 'system.uses.spent'
      review.reasons.set(`i:${item.id}:${path}`, period)
      return random.group(`recovery:${item.id}:${activityId ?? 'item'}:${period}`, () => original.call(this, combined, data))
    }))
    const beforeRestMax = actorHp(actor).tempmax
    const beforeTemp = actorHp(actor).temp
    if (plan.kind === 'long' && plan.health !== 'full' && !review.skipped('system.attributes.hp.tempmax') && beforeRestMax) {
      // 先恢复实际生命上限，才按该上限掷生命骰；才不会丢掉本可以恢复的点数。
      await actor.update({ 'system.attributes.hp.tempmax': 0 })
    }
    await heal(actor, plan, random, result)
    if (plan.kind === 'short') await applyActions(actor, plan, allowed)
    const out = await actor.initiateRest({
      type: plan.kind, dialog: false, chat: false, advanceTime: false, advanceBastionTurn: false,
      newDay: false, autoHD: false, ...(Number.isFinite(plan.duration) ? { duration: plan.duration } : {}),
      ...(review.skipped('system.attributes.hp.tempmax') ? { recoverTempMax: false } : {}),
      ...(review.skipped('system.attributes.hp.temp') ? { recoverTemp: false } : {}),
    })
    if (!out) throw new Error('规则引擎未能完成休息')
    if (formulaError) throw new Error(`无法结算物品恢复公式：${formulaError}`)
    if (plan.kind === 'long') await prepareSpells(actor, plan)
    const hp = actorHp(actor)
    const max = Math.max(0, hp.effectiveMax)
    if (hp.value > max) await actor.update({ 'system.attributes.hp.value': max })
    const tempmaxKey = 'system.attributes.hp.tempmax'
    if (plan.kind === 'long' && beforeRestMax && !review.rows.has(tempmaxKey)) {
      review.rows.set(tempmaxKey, { key: tempmaxKey, path: tempmaxKey, kind: 'health', before: beforeRestMax, suggested: 0, after: hp.tempmax })
    }
    const tempKey = 'system.attributes.hp.temp'
    if (plan.kind === 'long' && beforeTemp && !review.rows.has(tempKey)) {
      review.rows.set(tempKey, { key: tempKey, path: tempKey, kind: 'health', before: beforeTemp, suggested: 0, after: hp.temp })
    }
    result.rows = [...review.rows.values()].filter(row => row.path !== 'system.attributes.hp.value')
    result.restored = result.rows.filter(row => row.kind === 'dice').reduce((n, row) => n + Math.max(0, row.after - row.before), 0)
    result.hp = { before, after: actorHp(actor).value, max }
    return result
  } finally {
    for (const fn of restore.reverse()) fn()
    g.Hooks.off('error', onError)
  }
}

type RestOperate = (points: number[], run: () => Promise<any>, actors?: string[], opts?: {
  rest: { points: RestRolls; fresh: boolean; run: (random: RestRandom) => Promise<unknown> }
}) => Promise<any>

export function restCommands(operate: RestOperate, actor: ActorGetter) {
  return {
    restOptions: (id: string, kind: RestKind) => operate([], async () => restOptions(actor(id), kind)),
    restPreview: (id: string, plan: RestPlan, points: RestRolls, fresh: boolean) =>
      operate([], async () => null, [id], { rest: { points, fresh, run: random => resolveRest(actor(id), plan, random) } }),
  }
}
