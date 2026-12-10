// P7-11 从官方聊天卡读出向导要的东西：按钮（官方 _usageChatButtons 登记 = 向导步骤）、效果、豁免 / 检定、伤害类型选择、地图留口。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方文档对象无 TypeScript 声明 */
import type { ActionCardInfo, ActionMapAction, WorkflowOnSave, WorkflowSelectOption } from '../workflow-types'
import { computeDamageFormulaHint, damageTypeLabel, loc } from './workflow-helpers'

const g = globalThis as any

/**
 * 官方按钮动作 → 向导哪一步。键是 dnd5e 6.1 各活动 metadata.usage.actions / _usageChatButtons 的官方动作名。
 * map = 要地图 / 画布（P8 接线，见 P7-11 执行文档 §3）；ignore = 卡上的补扣 / 退还资源（向导在第一步已处理消耗）。
 */
const BUTTON_STEP: Record<string, 'roll' | 'damage' | 'form' | 'map' | 'ignore'> = {
  rollAttack: 'roll', rollSave: 'roll', rollCheck: 'roll',
  rollDamage: 'damage', rollHealing: 'damage', rollFormula: 'damage',
  transformActor: 'form',
  placeSummons: 'map', planTeleport: 'map', placeTemplate: 'map',
  consumeResource: 'ignore', refundResource: 'ignore',
}

const ON_SAVE_LABELS: Record<WorkflowOnSave, string> = { half: '豁免通过半伤', none: '豁免通过免伤', full: '豁免通过仍受全伤' }

/** 官方「提货单」（{_id, uuid, level}）→ 效果本体。 */
export function effectOf(ref: any): any { return ref?.effect ?? null }
export function effectIdOf(ref: any): string { return String(effectOf(ref)?.id ?? ref?._id ?? '') }

function mapData(action: string, act: any, card: any): Record<string, unknown> {
  const base: Record<string, unknown> = { activityUuid: act.uuid, messageId: card.id, activityType: act.type }
  if (action === 'placeSummons') {
    const profileId = card.getFlag?.('dnd5e', 'summon.profile')
    const profile = act.profiles?.find?.((p: any) => p._id === profileId) ?? act.profiles?.[0]
    return { ...base, profile: profile?._id ?? null, actorUuid: profile?.uuid ?? null, count: profile?.count ?? null, name: profile?.name ?? null }
  }
  if (action === 'transformActor') {
    return { ...base, profile: card.getFlag?.('dnd5e', 'transform.profile') ?? null, actorUuid: card.getFlag?.('dnd5e', 'transform.uuid') ?? null, mode: act.transform?.mode ?? null }
  }
  if (action === 'planTeleport') return { ...base, range: act.range?.value ?? null, units: act.range?.units ?? null }
  if (action === 'placeTemplate') return { ...base, type: act.target?.template?.type ?? null, size: act.target?.template?.size ?? null }
  return base
}

function damageChoices(act: any): ActionCardInfo['damageChoices'] {
  const parts: any[] = act.type === 'heal' ? (act.healing ? [act.healing] : []) : [...(act.damage?.parts ?? [])]
  return parts.flatMap((p, index) => {
    const types = [...(p?.types ?? [])].map(String)
    if (types.length < 2) return []
    const options: WorkflowSelectOption[] = types.map((t) => ({ value: t, label: damageTypeLabel(t) ?? t }))
    return [{ index, label: String(p.formula ?? ''), options }]
  })
}

function enchantInfo(act: any, actors: any[]): ActionCardInfo['enchant'] {
  if (act.type !== 'enchant') return null
  const profiles = [...(act.availableEnchantments ?? [])].map((p: any) => ({ value: String(p._id), label: String(effectOf(p)?.name ?? p._id) }))
  const items = actors.flatMap((a) => [...a.items]
    .filter((it: any) => !(act.canEnchant?.(it) ?? []).length)
    .map((it: any) => ({ actorId: String(a.id), actorName: String(a.name ?? ''), itemId: String(it.id), name: String(it.name ?? '') })))
  return { profiles, items }
}

/** 卡上第一个「检定」按钮的数据（官方按钮 dataset：ability / dc / skill / tool）。 */
export function checkButton(act: any, card: any): Record<string, any> | null {
  const b = [...(act._usageChatButtons?.(card) ?? [])].find((x: any) => x.action === 'rollCheck')
  return b ? { ...(b.dataset ?? {}) } : null
}

function checkSpecOf(act: any, card: any): ActionCardInfo['checkSpec'] {
  const d = checkButton(act, card)
  if (!d) return null
  const C = g.CONFIG?.DND5E
  const dcRaw = d.dc ?? act.check?.dc?.value
  const dc = dcRaw === '' || dcRaw === undefined || dcRaw === null || !Number.isFinite(Number(dcRaw)) ? null : Number(dcRaw)
  const ability = d.ability ? String(d.ability) : null
  if (d.skill) return { kind: 'skill', key: String(d.skill), ability, dc, label: loc(C?.skills?.[d.skill]?.label || d.skill) }
  if (d.tool) return { kind: 'tool', key: String(d.tool), ability, dc, label: C?.tools?.[d.tool]?.label ? loc(C.tools[d.tool].label) : String(act.item?.name ?? d.tool) }
  return { kind: 'ability', key: ability ?? 'str', ability, dc, label: loc(C?.abilities?.[ability ?? '']?.label || ability || '属性检定') }
}

export function cardInfo(card: any, act: any, actors: any[]): ActionCardInfo {
  const buttons = [...(act._usageChatButtons?.(card) ?? [])].filter((b: any) => !act.shouldHideChatButton?.(b, card))
  const actions = buttons.map((b: any) => String(b.action))
  const has = (a: string) => actions.includes(a)
  const form = has('transformActor') && act.transform?.mode === 'form'
  const mapActions: ActionMapAction[] = buttons
    .filter((b: any) => BUTTON_STEP[b.action] === 'map' || (b.action === 'transformActor' && !form))
    .map((b: any) => ({ action: String(b.action), label: loc(b.label?.value ?? b.label ?? b.action), data: mapData(String(b.action), act, card) }))
  const onSaveRaw = String(act.damage?.onSave ?? 'half')
  const onSave: WorkflowOnSave = onSaveRaw === 'none' || onSaveRaw === 'full' ? onSaveRaw : 'half'
  const saveAbilities = [...(act.save?.ability ?? [])].map((k: string) => ({ key: k, label: loc(g.CONFIG?.DND5E?.abilities?.[k]?.label || k) }))
  const rollFormula = String(act.roll?.formula ?? '').trim()
  // 附魔与形态变形的「效果」是形态档案，不是挂给目标的效果。
  const effects = act.type === 'enchant' || form ? [] : [...(act.applicableEffects ?? [])].filter(effectOf).map((ref: any) => {
    const e = effectOf(ref)
    return { id: effectIdOf(ref), name: String(e.name ?? '状态效果'), img: e.img ? String(e.img) : null, durationLabel: String(e.duration?.label ?? '') }
  })
  return {
    activityId: String(act.id), activityType: String(act.type), activityName: String(act.name ?? ''), itemName: String(act.item?.name ?? ''),
    buttons: actions,
    hasAttack: has('rollAttack'), hasSave: has('rollSave'), hasCheck: has('rollCheck'),
    hasDamage: has('rollDamage') || has('rollHealing'), hasFormula: has('rollFormula'), isHeal: has('rollHealing'),
    saveSpec: has('rollSave')
      ? { abilities: saveAbilities, dc: Number(act.save?.dc?.value ?? 10), onSave, onSaveLabel: ON_SAVE_LABELS[onSave] }
      : null,
    checkSpec: has('rollCheck') ? checkSpecOf(act, card) : null,
    utilitySpec: has('rollFormula') && rollFormula ? { formula: rollFormula, label: String(act.roll?.name || act.roll?.label || '公式') } : null,
    healSpec: has('rollHealing') ? { isTempHp: !!act.healing?.types?.has?.('temphp'), formula: String(act.healing?.formula ?? '') } : null,
    damageHint: computeDamageFormulaHint(act),
    damageChoices: damageChoices(act),
    effects,
    enchant: enchantInfo(act, actors),
    form,
    mapActions,
    unsupported: actions.filter((a) => !(a in BUTTON_STEP)),
    scaling: Number(card.system?.scaling ?? 0),
    spellLevel: act.item?.type === 'spell' ? Number(act.item.system?.level ?? 0) : null,
  }
}
