// P7-11 选择单的纯函数编辑：改了哪一项，就只清掉受它影响的骰道（其余骰点照旧，预览 = 最终结果）。
import type { CheckAdvMode } from '../rules/kernel/checks'
import type { ActionAttackPlan, ActionRecipe, WorkflowUsageOverrides } from '../rules/kernel/workflow-types'

export function newRecipe(casterId: string, itemId: string, activityId: string, usage: WorkflowUsageOverrides): ActionRecipe {
  return {
    casterId, itemId, activityId, usage, targets: [], apply: true, attacks: [],
    saveAbility: null, saveBonus: '', saves: {}, checks: {}, damageBonus: '', damageCritical: false, damageTypes: {},
    formulaBonus: '', conc: {}, effects: {}, enchant: null, lanes: {}, missileCounts: {},
  }
}

/** 调整多发/飞弹法术某个目标的发数（不清空已掷骰点）。 */
export function setMissileCount(r: ActionRecipe, targetId: string, count: number): ActionRecipe {
  const safe = Math.max(0, Math.trunc(Number.isFinite(count) ? count : 0))
  return { ...r, missileCounts: { ...(r.missileCounts ?? {}), [targetId]: safe } }
}

/** 严格判断是否真的改了用法字段；未变时保留全部已掷骰点。 */
function sameUsage(a: WorkflowUsageOverrides, b: WorkflowUsageOverrides): boolean {
  const keys = ['spellSlot', 'scalingValue', 'consumeAction', 'consumeSpellSlot', 'concentrationBegin', 'concentrationEnd', 'attackMode', 'ammunition', 'profile'] as const
  for (const k of keys) if ((a[k] ?? undefined) !== (b[k] ?? undefined)) return false
  if (JSON.stringify(a.consumeResources ?? null) !== JSON.stringify(b.consumeResources ?? null)) return false
  if (JSON.stringify(a.causeResources ?? null) !== JSON.stringify(b.causeResources ?? null)) return false
  return true
}

/** 一次运行会改到的人（与内核 workflow-commands.actionTouched 一致：撤销预览时要退回这些人）。 */
export function touchedOf(r: ActionRecipe): string[] {
  return [...new Set([r.casterId, ...r.targets, ...(r.enchant ? [r.enchant.actorId] : [])])]
}

function withoutLanes(r: ActionRecipe, drop: (lane: string) => boolean): Record<string, number[]> {
  return Object.fromEntries(Object.entries(r.lanes).filter(([k]) => !drop(k)))
}

export function blankAttack(targetId: string | null): ActionAttackPlan {
  return { targetId, mode: 'rule', bonus: '', acOverride: null, manualHit: null, manualCrit: null }
}

/** 用法（法术位、升环、消耗…）一变，卡就不同了：所有骰道作废；若未实际改变则保留已掷骰点。 */
export function setUsage(r: ActionRecipe, usage: WorkflowUsageOverrides, activityId: string): ActionRecipe {
  if (r.activityId === activityId && sameUsage(r.usage, usage)) return r
  return { ...r, usage, activityId, lanes: {} }
}

/** 目标变了：攻击一人一发（保留原有各发设置），豁免 / 检定 / 专注 / 效果只留在场的人，去掉离场人的骰道。 */
export function setTargets(r: ActionRecipe, targets: string[], hasAttack: boolean): ActionRecipe {
  const keep = new Set(targets)
  const pick = <T>(o: Record<string, T>) => Object.fromEntries(Object.entries(o).filter(([k]) => keep.has(k)))
  let attacks = r.attacks
  let lanes = withoutLanes(r, (k) => {
    const colon = k.indexOf(':')
    if (colon < 0) return false
    const prefix = k.slice(0, colon)
    const who = k.slice(colon + 1)
    return (prefix === 'save' || prefix === 'check' || prefix === 'conc') && !!who && !keep.has(who)
  })
  if (hasAttack) {
    const next = targets.length ? targets.map((t) => r.attacks.find((a) => a.targetId === t) ?? blankAttack(t)) : [r.attacks.find((a) => a.targetId === null) ?? blankAttack(null)]
    lanes = remapAttackLanes(lanes, r.attacks, next)
    attacks = next
  }
  return { ...r, targets, attacks, saves: pick(r.saves), checks: pick(r.checks), conc: pick(r.conc), effects: pick(r.effects), lanes }
}

/** 攻击各发重排后，把 attack:i / damage:i 的骰点跟着那一发走。 */
export function remapAttackLanes(lanes: Record<string, number[]>, before: ActionAttackPlan[], after: ActionAttackPlan[]): Record<string, number[]> {
  const out = Object.fromEntries(Object.entries(lanes).filter(([k]) => !/^(attack|damage):\d+$/.test(k)))
  after.forEach((plan, i) => {
    const j = before.indexOf(plan)
    if (j < 0) return
    if (lanes[`attack:${j}`]) out[`attack:${i}`] = lanes[`attack:${j}`]!
    if (lanes[`damage:${j}`]) out[`damage:${i}`] = lanes[`damage:${j}`]!
  })
  return out
}

export function addAttack(r: ActionRecipe): ActionRecipe {
  return { ...r, attacks: [...r.attacks, blankAttack(r.targets[0] ?? null)] }
}

export function removeAttack(r: ActionRecipe, index: number): ActionRecipe {
  if (r.attacks.length <= 1) return r
  const next = r.attacks.filter((_, i) => i !== index)
  return { ...r, attacks: next, lanes: remapAttackLanes(r.lanes, r.attacks, next) }
}

/** 改一发：换目标 / 优劣势 / 加值 / AC 要重掷这一发；只改手判不动骰点。 */
export function updateAttack(r: ActionRecipe, index: number, patch: Partial<ActionAttackPlan>): ActionRecipe {
  const cur = r.attacks[index]
  if (!cur) return r
  const reroll = ['targetId', 'mode', 'bonus', 'acOverride'].some((k) => k in patch && (patch as Record<string, unknown>)[k] !== (cur as unknown as Record<string, unknown>)[k])
  const attacks = r.attacks.map((a, i) => (i === index ? { ...a, ...patch, ...(reroll ? { manualHit: null, manualCrit: null } : {}) } : a))
  return { ...r, attacks, lanes: reroll ? withoutLanes(r, (k) => k === `attack:${index}`) : r.lanes }
}

/** 要掷（或重掷）某几道：清掉旧点数，留一个空道等骰盘补点。 */
export function requestLanes(r: ActionRecipe, lanes: string[]): ActionRecipe {
  return { ...r, lanes: { ...r.lanes, ...Object.fromEntries(lanes.map((l) => [l, []])) } }
}

export function addPoint(r: ActionRecipe, lane: string, point: number): ActionRecipe {
  return { ...r, lanes: { ...r.lanes, [lane]: [...(r.lanes[lane] ?? []), point] } }
}

export function setRollPlan(r: ActionRecipe, kind: 'saves' | 'checks', actorId: string, patch: { mode?: CheckAdvMode; manualPassed?: boolean | null }): ActionRecipe {
  const cur = r[kind][actorId] ?? { mode: 'rule' as CheckAdvMode, manualPassed: null }
  const lane = `${kind === 'saves' ? 'save' : 'check'}:${actorId}`
  const reroll = patch.mode !== undefined && patch.mode !== cur.mode
  return { ...r, [kind]: { ...r[kind], [actorId]: { ...cur, ...patch } }, lanes: reroll ? withoutLanes(r, (k) => k === lane) : r.lanes }
}

export function setConcPlan(r: ActionRecipe, actorId: string, patch: { mode?: CheckAdvMode; bonus?: string; manualPassed?: boolean | null }): ActionRecipe {
  const cur = r.conc[actorId] ?? { mode: 'rule' as CheckAdvMode, bonus: '', manualPassed: null }
  const reroll = (patch.mode !== undefined && patch.mode !== cur.mode) || (patch.bonus !== undefined && patch.bonus !== cur.bonus)
  return { ...r, conc: { ...r.conc, [actorId]: { ...cur, ...patch } }, lanes: reroll ? withoutLanes(r, (k) => k === `conc:${actorId}`) : r.lanes }
}

export function setEffects(r: ActionRecipe, actorId: string, ids: string[]): ActionRecipe {
  return { ...r, effects: { ...r.effects, [actorId]: ids } }
}

/** 伤害加值 / 重击改了：伤害各道重掷。 */
export function setDamageOption(r: ActionRecipe, patch: Partial<Pick<ActionRecipe, 'damageBonus' | 'damageCritical' | 'formulaBonus' | 'saveBonus' | 'saveAbility'>>): ActionRecipe {
  const damage = 'damageBonus' in patch || 'damageCritical' in patch
  const formula = 'formulaBonus' in patch
  const save = 'saveBonus' in patch || 'saveAbility' in patch
  return {
    ...r, ...patch,
    lanes: withoutLanes(r, (k) => (damage && /^damage(:\d+)?$/.test(k)) || (formula && k === 'formula') || (save && k.startsWith('save:'))),
  }
}
