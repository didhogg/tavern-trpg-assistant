// P7-11 行动整机：按选择单从头跑官方流程——① 官方 activity.use 生成聊天卡 → ② 卡上按钮 → ③ 按道掷骰 → ④ 卡上应用 → ⑤ 回报。
// 预览和确认是同一次运行：预览跑完由调用方撤销，确认则把同一份变更写进存档（P7-11 执行文档 §2）。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方文档对象无 TypeScript 声明 */
import type { ActionRecipe, ActionReport, WorkflowUsageOverrides } from '../workflow-types'
import { cardInfo, checkButton } from './action-card'
import { applyEnchant, applyForm, applyToTarget, type ApplyCtx } from './action-apply'
import { rollAttackLane, rollCheckLanes, rollDamageLane, rollFormulaLane, rollSaveLanes, type RollCtx } from './action-rolls'
import type { LaneDice } from './dice-lanes'
import { settled } from './server'
import { itemText } from './sheet-texts'
import { asData, plugin } from '../shown'

const g = globalThis as any
const ON_SAVE_MULTIPLIER = { half: 0.5, none: 0, full: 1 } as const

/** 选择单里的用法 → 官方 ActivityUseConfiguration（与官方用法窗口提交的字段同名）。 */
export function usageConfig(usage: WorkflowUsageOverrides, activity: any): Record<string, unknown> {
  const cfg: Record<string, unknown> = { subsequentActions: false }
  if (usage.spellSlot) cfg.spell = { slot: usage.spellSlot }
  if (typeof usage.scalingValue === 'number' && Number.isFinite(usage.scalingValue)) cfg.scaling = Math.max(0, Math.trunc(usage.scalingValue) - 1)
  const consume: Record<string, unknown> = {}
  if (usage.consumeAction !== undefined) consume.action = usage.consumeAction
  if (usage.consumeSpellSlot !== undefined) consume.spellSlot = usage.consumeSpellSlot
  if (usage.consumeResources !== undefined) consume.resources = usage.consumeResources
  if (Object.keys(consume).length) cfg.consume = consume
  if (usage.causeResources !== undefined) cfg.cause = { resources: usage.causeResources }
  if (usage.concentrationBegin !== undefined || usage.concentrationEnd) {
    cfg.concentration = {
      ...(usage.concentrationBegin !== undefined ? { begin: usage.concentrationBegin } : {}),
      ...(usage.concentrationEnd ? { end: usage.concentrationEnd } : {}),
    }
  }
  if (usage.profile) {
    // dnd5e 6.1.0 SummonActivity#_prepareUsageConfig 读取 cfg.summons.profile（复数 summons）。
    // 按活动类型写入对应字段，避免切换活动时把无关方案参数带进去。
    if (activity.type === 'summon') cfg.summons = { profile: usage.profile }
    else if (activity.type === 'transform') cfg.transform = { profile: usage.profile }
    else if (activity.type === 'enchant') cfg.enchantmentProfile = usage.profile
    else { cfg.summons = { profile: usage.profile }; cfg.transform = { profile: usage.profile }; cfg.enchantmentProfile = usage.profile }
  }
  // 施法道具里的法术有多个活动时，官方 Item#use 会弹选择窗；按住 Shift 的官方快捷方式 = 取第一个（与官方一致）。
  if (activity.type === 'cast') cfg.event = { shiftKey: true }
  return cfg
}

/** 官方用通知报告「次数不足 / 法术位不够」这类原因：运行期间记下来，没生成卡时交回。 */
async function withNotes<T>(run: () => Promise<T>): Promise<{ value: T; notes: string[] }> {
  const n = g.ui?.notifications
  const notes: string[] = []
  const keep = n ? { warn: n.warn, error: n.error } : null
  if (n) {
    n.warn = function(msg: any, ...rest: any[]) { notes.push(String(g.game.i18n.localize(String(msg)))); return keep!.warn.call(this, msg, ...rest) }
    n.error = function(msg: any, ...rest: any[]) { notes.push(String(g.game.i18n.localize(String(msg)))); return keep!.error.call(this, msg, ...rest) }
  }
  try { return { value: await run(), notes } } finally { if (n && keep) { n.warn = keep.warn; n.error = keep.error } }
}

function casterSummary(caster: any, item: any, itemSnap: any, recipe: ActionRecipe, card: any): string[] {
  const out: string[] = []
  const slotKey = recipe.usage.spellSlot
  if (recipe.usage.consumeSpellSlot && slotKey) {
    const slot = caster.system?.spells?.[slotKey]
    if (slot) out.push(`消耗 ${slot.label ?? slotKey}（余 ${slot.value ?? 0}/${slot.max ?? 0}）`)
  }
  const now = caster.items?.get?.(item.id)
  const nameText = itemText(now ?? item, []).name
  if (!now) {
    if (itemSnap?.system?.uses?.autoDestroy || Number(itemSnap?.system?.quantity ?? 0) === 1) {
      out.push(plugin('{0} 已用完消耗', nameText) as unknown as string)
    }
  } else {
    const uses = now?.system?.uses
    const usesLine = (it: any): string => plugin('{0} 次数剩 {1} / {2}', itemText(it, []).name, asData(String(it.system?.uses?.value ?? 0)), asData(String(it.system?.uses?.max ?? 0))) as unknown as string
    if (uses?.max) out.push(usesLine(now))
    if (Number.isFinite(now?.system?.quantity) && now.system.quantity !== itemSnap?.system?.quantity) out.push(`${now.name} 数量余 ${now.system.quantity}`)
  }
  // 附带法术（§7）：来源物品变了的次数也报一句中文名
  const linkedSrc = item.system?.linkedActivity?.item
  const srcNow = linkedSrc ? caster.items?.get?.(linkedSrc.id) : null
  if (srcNow && srcNow.id !== now?.id && srcNow.system?.uses?.max) {
    out.push(plugin('{0} 次数剩 {1} / {2}', itemText(srcNow, []).name, asData(String(srcNow.system?.uses?.value ?? 0)), asData(String(srcNow.system?.uses?.max ?? 0))) as unknown as string)
  }
  if (card.system?.concentration) out.push(`已进入专注（${item.name}）`)
  return out
}

/** 消耗品（如最后 1 瓶治疗药水）在步骤①被 autoDestroy 删掉后，从使用前快照重建内存副本供掷骰与卡面读取。 */
export function resolveCardActivity(caster: any, card: any, itemId: string, itemSnap: any, sourceId: string): any {
  let fromCard: any
  try {
    fromCard = card.getAssociatedActivity?.({ scaled: true }) ?? card.getAssociatedActivity?.() ?? null
  } catch {
    fromCard = null
  }
  if (fromCard && (caster.items?.get?.(itemId) || fromCard.item)) return fromCard
  const ItemCls = g.CONFIG?.Item?.documentClass
  if (!ItemCls || !itemSnap) return fromCard
  let ghost = new ItemCls(structuredClone(itemSnap), { parent: caster })
  const scaling = card.system?.scaling
  if (scaling && typeof ghost.scaledClone === 'function') ghost = ghost.scaledClone(scaling)
  return ghost.system?.activities?.get?.(sourceId) ?? fromCard
}

function emptyReport(caster: any, item: any, activity: any, blocked: string[]): ActionReport {
  return {
    card: null, blocked, attacks: [], damages: {}, saves: [], checks: [], formula: null, targets: [], enchanted: null, formApplied: [],
    casterSummary: [], casterName: String(caster.name ?? ''), itemName: String(item.name ?? ''), activityName: String(activity?.name ?? ''),
    concentrationEffectId: null,
  }
}

function validateRequestedProfile(caster: any, item: any, source: any, recipe: ActionRecipe): string | null {
  const wanted = recipe.usage.profile
  if (!wanted || source.type !== 'summon') return null
  let scaling = typeof recipe.usage.scalingValue === 'number' && Number.isFinite(recipe.usage.scalingValue)
    ? Math.max(0, Math.trunc(recipe.usage.scalingValue) - 1)
    : 0
  if (source.isSpell && recipe.usage.spellSlot) {
    const slotLvl = Number(caster.system?.spells?.[recipe.usage.spellSlot]?.level ?? 0)
    const baseLvl = Number(item.system?.level ?? 0)
    if (slotLvl > 0) scaling = Math.max(0, slotLvl - baseLvl)
  }
  let scaled = source
  if (scaling > 0 && typeof source.item?.scaledClone === 'function') {
    const cloned = source.item.scaledClone(scaling)
    scaled = cloned?.system?.activities?.get?.(source.id) ?? source
  }
  const available: any[] = [...(scaled.availableProfiles ?? source.availableProfiles ?? [])]
  if (!available.length) return null
  if (!available.some((p: any) => String(p._id) === wanted)) {
    return '所选召唤方案在当前环阶不可用，请重新选择方案后再施放。'
  }
  return null
}

function concIdSet(caster: any): Set<string> {
  return new Set([...(caster.concentration?.effects ?? [])].map((e: any) => String(e.id ?? e._id ?? '')).filter(Boolean))
}

export async function actionRun(actor: (id: string) => any, recipe: ActionRecipe, dice: LaneDice, summary: (r: any) => any): Promise<ActionReport> {
  const caster = actor(recipe.casterId)
  const item = caster.items.get(recipe.itemId, { strict: true })
  const itemSnap = typeof item.toObject === 'function' ? item.toObject() : null
  const usable = [...(item.system.activities?.contents ?? [])].filter((a: any) => !a.isHidden && a.canUse !== false)
  const source = item.system.activities?.get(recipe.activityId) ?? usable[0]
  if (!source) throw Error('这项物品没有可用的动作')
  const sourceId = String(source.id ?? recipe.activityId ?? '')
  // 校验召唤方案：若指定了在当前环阶失效的 profile，禁止静默回退到第一项。
  const profileBlocked = validateRequestedProfile(caster, item, source, recipe)
  if (profileBlocked) return emptyReport(caster, item, source, [profileBlocked])
  const concBefore = concIdSet(caster)
  const messagesBefore = new Set(g.game.messages.keys())
  // 「变成另一生物」用之前官方会弹窗让玩家挑生物（queryActor）——那是地图部分（P7-11 执行文档 §3），这里先不挑，卡上留给地图接线。
  // 官方 use 在物品副本上跑、「施法」还会转给法术自己的活动，所以按官方登记的全部活动类（这一次运行期间）换掉，跑完还原；
  // 整条命令在小窗队列里串行，不会串到别的运行。
  const asks = Object.values<any>(g.CONFIG.DND5E.activityTypes ?? {})
    .map((t) => t?.documentClass?.prototype)
    .filter((proto) => proto && Object.prototype.hasOwnProperty.call(proto, 'queryActor') && typeof proto.queryActor === 'function')
    .map((proto) => ({ proto, ask: proto.queryActor }))
  for (const a of asks) a.proto.queryActor = async () => null
  try {
    // ① 官方「用」：消耗、升环、专注、施法道具缓存法术、转发，全由官方处理，并生成聊天卡。
    const used = await withNotes(() => dice.lane('use', () => source.use(usageConfig(recipe.usage, source), { configure: false }, { create: true })))
    const card = used.value?.message
    if (!card?.getAssociatedActivity) return emptyReport(caster, item, source, used.notes.length ? used.notes : ['官方没有生成使用结果（资源不足或条件不满足）'])
    // ② 卡上的活动（按卡上记的升环缩放）与按钮；若物品在步骤①已自毁消耗，则从使用前快照重建内存副本
    const act = resolveCardActivity(caster, card, recipe.itemId, itemSnap, sourceId)
    if (!act) throw Error('无法读取这次使用对应的动作数据')
    const targets = recipe.targets.map(actor)
    const info = cardInfo(card, act, [caster, ...targets])
    const dist = info.damageDistribution ?? null
    const distEntries = Object.entries(recipe.missileCounts ?? {})
    if (!dist && distEntries.some(([, v]) => v !== 1)) {
      return { ...emptyReport(caster, item, source, ['该活动不支持按发数重复分配，已拒绝越权倍乘']), card: info }
    }
    if (dist) {
      // 未在分配表中列出的实际人物仍默认占一发，计入上限。
      let sum = targets.filter((a) => recipe.missileCounts?.[a.id] === undefined).length
      for (const [, v] of distEntries) {
        if (!Number.isInteger(v) || v < 0) return { ...emptyReport(caster, item, source, ['分配发数必须为非负整数']), card: info }
        sum += v
      }
      if (sum > dist.maxCount) return { ...emptyReport(caster, item, source, [`分配总发数（${sum}）超出上限（最多 ${dist.maxCount} 发）`]), card: info }
    }
    const rc: RollCtx = { recipe, act, actor, dice, summary }
    // ③ 按道掷骰
    const attacks: ActionReport['attacks'] = []
    const attackRolls: Array<{ targetId: string | null; rolls: any[] }> = []
    const damages: ActionReport['damages'] = {}
    let sharedRolls: any[] = []
    if (info.hasAttack) {
      for (let i = 0; i < recipe.attacks.length; i++) {
        const r = await rollAttackLane(rc, i)
        const plan = recipe.attacks[i]!
        const hit = r ? r.out.effectiveHit : plan.manualHit
        if (r) attacks.push(r.out)
        if (!info.hasDamage || hit !== true) continue
        const d = await rollDamageLane(rc, `damage:${i}`, r ? r.out.critical : !!plan.manualCrit)
        if (d) { damages[`damage:${i}`] = d.out; attackRolls.push({ targetId: plan.targetId, rolls: d.rolls }) }
      }
    } else if (info.hasDamage) {
      const d = await rollDamageLane(rc, 'damage', recipe.damageCritical, dist?.unitFormula)
      if (d) { damages.damage = d.out; sharedRolls = d.rolls }
    }
    const formula = info.hasFormula ? await rollFormulaLane(rc) : null
    const saves = info.hasSave ? await rollSaveLanes(rc) : []
    const checks = info.hasCheck ? await rollCheckLanes(rc, checkButton(act, card)) : []
    // ④ 卡上应用
    const ac: ApplyCtx = { ...rc, card, caster }
    const out: ActionReport['targets'] = []
    if (recipe.apply) {
      for (const a of targets) {
        const save = saves.find((s) => s.actorId === a.id)
        const multiplier = save?.effectivePassed && info.saveSpec ? ON_SAVE_MULTIPLIER[info.saveSpec.onSave] : 1
        const missileCountRaw = dist ? recipe.missileCounts?.[a.id] : 1
        const missileCount = dist && typeof missileCountRaw === 'number' && Number.isInteger(missileCountRaw) && missileCountRaw >= 0
          ? missileCountRaw
          : 1
        const baseRolls = info.hasAttack ? attackRolls.filter((x) => x.targetId === a.id).flatMap((x) => x.rolls) : sharedRolls
        const rolls = dist && !info.hasAttack && missileCount !== 1
          ? (missileCount <= 0 ? [] : Array.from({ length: missileCount }, () => baseRolls).flat())
          : baseRolls
        out.push(await applyToTarget(ac, a, rolls, multiplier))
      }
    }
    const enchanted = await applyEnchant(ac)
    const formApplied = info.form && recipe.apply ? await applyForm(ac) : []
    const newConcId = [...(caster.concentration?.effects ?? [])]
      .map((e: any) => String(e.id ?? e._id ?? ''))
      .find((id: string) => id && !concBefore.has(id))
      ?? (card.system?.concentration ? String(card.system.concentration) : null)
    return {
      card: info, blocked: [], attacks, damages, saves, checks, formula, targets: out, enchanted, formApplied,
      casterSummary: casterSummary(caster, item, itemSnap, recipe, card),
      casterName: String(caster.name ?? ''), itemName: String(itemSnap?.name ?? item.name ?? ''), activityName: String(source.name ?? act.name ?? ''),
      concentrationEffectId: newConcId || null,
    }
  } finally {
    for (const a of asks) a.proto.queryActor = a.ask
    // 卡只是运行中的媒介，不留在小窗里（存档本来就不收聊天卡）。
    await settled()
    const extra = [...g.game.messages.keys()].filter((id: string) => !messagesBefore.has(id))
    if (extra.length) await g.CONFIG.ChatMessage.documentClass.deleteDocuments(extra)
  }
}
