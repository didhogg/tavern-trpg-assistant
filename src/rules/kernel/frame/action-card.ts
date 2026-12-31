// P7-11 从官方聊天卡读出向导要的东西：按钮（官方 _usageChatButtons 登记 = 向导步骤）、效果、豁免 / 检定、伤害类型选择、地图留口。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方文档对象无 TypeScript 声明 */
import type { ActionCardInfo, ActionDamageDistribution, ActionMapAction, ActionSummonData, ActionSummonProfile, ActionTeleportData, ActionTemplateData, WorkflowOnSave, WorkflowSelectOption } from '../workflow-types'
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

function numOrNull(raw: unknown): number | null {
  if (raw === '' || raw === null || raw === undefined) return null
  const n = Number(raw)
  return Number.isFinite(n) ? n : null
}

function evalFormulaCount(raw: unknown, rollData: Record<string, unknown>): number | null {
  if (typeof raw === 'number' && Number.isFinite(raw)) return Math.max(0, Math.floor(raw))
  const s = String(raw ?? '').trim()
  if (!s) return null
  if (/^\d+$/.test(s)) return Math.max(0, Number(s))
  try {
    const simplified = g.dnd5e?.utils?.simplifyBonus?.(s, rollData)
    if (typeof simplified === 'number' && Number.isFinite(simplified)) return Math.max(0, Math.floor(simplified))
  } catch {
    // 忽略无法简化公式，返回 null 让上层如实提示
  }
  return null
}

function profileDisplayName(p: any): string {
  const explicit = String(p?.name ?? '').trim()
  if (explicit) return explicit
  const uuid = String(p?.uuid ?? '').trim()
  if (uuid) {
    const m = /^@creature\[([^|\]]+)/i.exec(uuid)
    if (m?.[1]) return m[1]
    return uuid
  }
  return String(p?._id ?? '召唤方案')
}

function effectiveDurationOf(act: any): any {
  return act.duration?.override ? act.duration : (act.item?.system?.duration ?? act.duration ?? {})
}

function durationTextOf(act: any): string {
  const label = String(act.labels?.duration ?? '').trim()
  if (label) return label
  const d = effectiveDurationOf(act)
  if (!d?.units || d.units === 'inst') return ''
  const val = d.value ? `${d.value} ` : ''
  return `${val}${d.units}`.trim()
}

function effectiveTargetOf(act: any): any {
  return act.target?.override ? act.target : (act.item?.system?.target ?? act.target)
}

function evalAffectsCount(act: any, card: any): { raw: string; value: number | null } {
  const tgt = effectiveTargetOf(act)
  if (tgt?.template?.type) return { raw: '', value: null }
  const rawVal = tgt?.affects?.count
  if (rawVal === undefined || rawVal === null || rawVal === '') return { raw: '', value: null }
  // Foundry dnd5e 6.1 prepareData 会把 affects.count 算成整数（如 3），原始公式保留在 _source 里
  const rawSource = act.target?.override
    ? (act._source?.target?.affects?.count ?? rawVal)
    : (act.item?._source?.system?.target?.affects?.count ?? act._source?.target?.affects?.count ?? rawVal)
  const rawRollData = act.getRollData?.({ deterministic: true })
  const rollData: Record<string, unknown> = rawRollData && typeof rawRollData === 'object' ? { ...rawRollData } : {}
  if (!rollData.item && act.item?.system?.level !== undefined) {
    rollData.item = { level: Number(act.item.system.level ?? 0) + Number(card?.system?.scaling ?? 0) }
  }
  return { raw: String(rawSource).trim(), value: evalFormulaCount(rawVal, rollData) }
}

/** 官方目标数量上限（如祝福术 2+@item.level、群体治疗真言 6、任意门 2）——仅供参考，绝不用于倍乘伤害。 */
function targetLimitOf(act: any, card: any): number | null {
  const { value } = evalAffectsCount(act, card)
  return value !== null && value > 1 ? value : null
}

const SIBLING_PRIMARY_TYPES = new Set(['attack', 'save', 'heal', 'utility', 'teleport', 'summon'])

/** 仅支持单段、非范围、无其它主动作的直接伤害。总伤式必须能无歧义拆出单发和升环次数。 */
function damageDistributionOf(act: any, card: any, hasAttack: boolean, hasSave: boolean, isHeal: boolean): ActionDamageDistribution | null {
  if (act.type !== 'damage' || hasAttack || hasSave || isHeal) return null
  if (String(act.activation?.type ?? '').toLowerCase() === 'special') return null
  const tgt = effectiveTargetOf(act)
  if (tgt?.template?.type || tgt?.affects?.type !== 'creature') return null
  const parts: any[] = [...(act.damage?.parts ?? [])]
  if (parts.length !== 1 || parts[0]?.scaling?.mode || act.item?.type !== 'spell') return null
  const siblings: any[] = [...(act.item?.system?.activities?.contents ?? [])]
  const hasOtherPrimary = siblings.some((s: any) => String(s?.id ?? s?._id ?? '') !== String(act.id ?? act._id ?? '') && !s?.isHidden && s?.canUse !== false && SIBLING_PRIMARY_TYPES.has(String(s?.type ?? '')))
  if (hasOtherPrimary) return null
  const part = parts[0]
  const { raw, value } = evalAffectsCount(act, card)
  if (part.custom?.enabled) {
    // 5etools PHB 的总伤已乘发数。只接受单个骰式 × 显式升环次数，沿用内核计算次数。
    const match = /^\(\s*(\d+d\d+\s*\+\s*\d+)\s*\)\s*\*\s*\(\s*(\d+\s*\+\s*@item\.level)\s*\)$/i.exec(String(part.custom.formula ?? '').trim())
    if (!match || value !== 1) return null
    const data = act.getRollData?.({ deterministic: true }) ?? {}
    const level = data.item?.level ?? (Number(act.item.system.level) + Number(card.system?.scaling ?? 0))
    const count = evalFormulaCount(match[2], { item: { level } })
    return count && count > 1 ? { maxCount: count, damageScope: 'per-hit', unitFormula: match[1] } : null
  }
  if (!/@(?:item\.level|scaling)\b/.test(raw) || !value || value <= 1) return null
  return { maxCount: value, damageScope: 'per-hit' }
}

function summonProfilesOf(act: any, rollData: Record<string, unknown>): ActionSummonProfile[] {
  const list: any[] = [...(act.availableProfiles ?? act.profiles ?? [])]
  return list.map((p: any) => ({
    id: String(p._id ?? ''),
    name: profileDisplayName(p),
    uuid: p.uuid ? String(p.uuid) : null,
    count: evalFormulaCount(p.count, rollData),
    rawCount: p.count === undefined || p.count === null || p.count === '' ? null : String(p.count),
    types: [...(p.types ?? [])].map(String),
    level: { min: numOrNull(p.level?.min), max: numOrNull(p.level?.max) },
  }))
}

export function extractTemplateData(act: any): ActionTemplateData | null {
  const tpl = act.target?.template
  const type = String(tpl?.type ?? '').trim()
  if (!type) return null
  const rangeUnits = act.range?.units ? String(act.range.units) : null
  const rangeValue = numOrNull(act.range?.value)
  const isEmanation = type === 'radius' || (rangeUnits === 'self' && (type === 'sphere' || type === 'circle' || type === 'cylinder'))
    || String(act.item?.system?.range?.type ?? '').toLowerCase() === 'emanation'
  const behaviors = Array.isArray(act.applicableBehaviors)
    ? act.applicableBehaviors.map((b: any) => String(b?.type ?? b?._id ?? b))
    : []
  const d = effectiveDurationOf(act)
  const durationUnits = d?.units ? String(d.units).toLowerCase() : null
  const isInstantaneous = !durationUnits || durationUnits === 'inst' || durationUnits === 'instantaneous'
  return {
    type,
    size: numOrNull(tpl.size),
    width: numOrNull(tpl.width),
    height: numOrNull(tpl.height),
    count: numOrNull(tpl.count),
    units: tpl.units ? String(tpl.units) : null,
    rangeValue,
    rangeUnits,
    durationLabel: durationTextOf(act),
    durationUnits,
    isInstantaneous,
    concentration: !!(act.requiresConcentration || act.item?.system?.properties?.has?.('concentration')),
    isEmanation,
    applicableBehaviors: behaviors,
  }
}

export function extractTeleportData(act: any): ActionTeleportData {
  const override = !!act.teleport?.override
  const distObj = override ? act.teleport : act.range
  const units = distObj?.units ? String(distObj.units) : null
  const rawVal = override ? act.teleport?.value : act.range?.value
  const distance = units === 'any' ? null : numOrNull(rawVal)
  return {
    distance,
    units,
    override,
    rangeValue: numOrNull(act.range?.value),
    rangeUnits: act.range?.units ? String(act.range.units) : null,
    isSelfRange: String(act.range?.units ?? '') === 'self',
  }
}

export function extractSummonData(act: any, card: any): ActionSummonData {
  const rollData = act.getRollData?.({ deterministic: true }) ?? {}
  const availableProfiles = summonProfilesOf(act, rollData)
  const rawFlag = card?.getFlag?.('dnd5e', 'summon.profile') ?? card?.getFlag?.('dnd5e', 'summons.profile')
  const profileId = rawFlag ? String(rawFlag) : null
  const matched = profileId ? availableProfiles.find((p) => p.id === profileId) ?? null : null
  return {
    mode: String(act.summon?.mode ?? ''),
    profile: matched?.id ?? profileId,
    actorUuid: matched?.uuid ?? null,
    count: matched?.count ?? (matched ? 1 : null),
    name: matched?.name ?? null,
    availableProfiles,
    rangeValue: numOrNull(act.range?.value),
    rangeUnits: act.range?.units ? String(act.range.units) : null,
    durationLabel: durationTextOf(act),
    concentration: !!(act.requiresConcentration || act.item?.system?.properties?.has?.('concentration')),
  }
}

function mapData(action: string, act: any, card: any): Record<string, unknown> {
  const base: Record<string, unknown> = { activityUuid: act.uuid, messageId: card?.id ?? null, activityType: act.type }
  if (action === 'placeSummons') return { ...base, ...extractSummonData(act, card) }
  if (action === 'transformActor') {
    return { ...base, profile: card?.getFlag?.('dnd5e', 'transform.profile') ?? null, actorUuid: card?.getFlag?.('dnd5e', 'transform.uuid') ?? null, mode: act.transform?.mode ?? null }
  }
  if (action === 'planTeleport') {
    const tp = extractTeleportData(act)
    return { ...base, ...tp, range: tp.distance }
  }
  if (action === 'placeTemplate') {
    const tpl = extractTemplateData(act)
    return { ...base, ...(tpl ?? {}), type: tpl?.type ?? null, size: tpl?.size ?? null }
  }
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
  const rawButtons = [...(act._usageChatButtons?.(card) ?? [])]
  // 常规按钮仍遵循官方 shouldHideChatButton；地图动作（尤其 placeTemplate 在无 game.canvas.scene 时会被官方隐藏）独立提取，不伪造 canvas。
  const buttons = rawButtons.filter((b: any) => !act.shouldHideChatButton?.(b, card))
  const actions = buttons.map((b: any) => String(b.action))
  const has = (a: string) => actions.includes(a)
  const form = has('transformActor') && act.transform?.mode === 'form'
  const mapButtons = rawButtons.filter((b: any) => {
    const key = String(b.action)
    if (key === 'transformActor') return !form
    return BUTTON_STEP[key] === 'map'
  })
  const seenMap = new Set<string>()
  const mapActions: ActionMapAction[] = []
  for (const b of mapButtons) {
    const key = String(b.action)
    if (seenMap.has(key)) continue
    seenMap.add(key)
    mapActions.push({ action: key, label: loc(b.label?.value ?? b.label ?? key), data: mapData(key, act, card) })
  }
  // 兜底：若活动本身带官方 template.type / teleport / availableProfiles 但 _usageChatButtons 没吐出（如被子类覆写），按活动真实字段补齐地图动作。
  if (!seenMap.has('placeTemplate') && act.target?.template?.type) {
    mapActions.push({ action: 'placeTemplate', label: loc('DND5E.TARGET.Action.PlaceTemplate') || '放置模板', data: mapData('placeTemplate', act, card) })
    seenMap.add('placeTemplate')
  }
  if (!seenMap.has('planTeleport') && act.type === 'teleport') {
    mapActions.push({ action: 'planTeleport', label: loc('DND5E.TELEPORT.Action.PlanTeleport') || '规划传送', data: mapData('planTeleport', act, card) })
    seenMap.add('planTeleport')
  }
  if (!seenMap.has('placeSummons') && act.type === 'summon' && (act.availableProfiles?.length ?? act.profiles?.length ?? 0) > 0) {
    mapActions.push({ action: 'placeSummons', label: loc('DND5E.SUMMON.Action.Summon') || '放置召唤物', data: mapData('placeSummons', act, card) })
    seenMap.add('placeSummons')
  }
  const onSaveRaw = String(act.damage?.onSave ?? 'half')
  const onSave: WorkflowOnSave = onSaveRaw === 'none' || onSaveRaw === 'full' ? onSaveRaw : 'half'
  const saveAbilities = [...(act.save?.ability ?? [])].map((k: string) => ({ key: k, label: loc(g.CONFIG?.DND5E?.abilities?.[k]?.label || k) }))
  const rollFormula = String(act.roll?.formula ?? '').trim()
  // 附魔与形态变形的「效果」是形态档案，不是挂给目标的效果。
  const effects = act.type === 'enchant' || form ? [] : [...(act.applicableEffects ?? [])].filter(effectOf).map((ref: any) => {
    const e = effectOf(ref)
    return { id: effectIdOf(ref), name: String(e.name ?? '状态效果'), img: e.img ? String(e.img) : null, durationLabel: String(e.duration?.label ?? '') }
  })
  const distribution = damageDistributionOf(act, card, has('rollAttack'), has('rollSave'), has('rollHealing'))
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
    damageHint: distribution?.unitFormula ? '每发 ' + distribution.unitFormula : computeDamageFormulaHint(act),
    damageChoices: damageChoices(act),
    effects,
    enchant: enchantInfo(act, actors),
    form,
    mapActions,
    unsupported: actions.filter((a) => !(a in BUTTON_STEP)),
    scaling: Number(card.system?.scaling ?? 0),
    spellLevel: act.item?.type === 'spell' ? Number(act.item.system?.level ?? 0) : null,
    targetLimit: targetLimitOf(act, card),
    damageDistribution: distribution,
  }
}
