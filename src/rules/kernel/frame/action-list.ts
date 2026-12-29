// 行动页候选物品 + 结构化元数据 + 标准列表控件（参照 Tidy5e actions.svelte.ts + Foundry dnd5e listControls）。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方文档对象没有类型声明。 */
import type { ActionCategoryKey, ActionItemMetaRaw, ActionOriginKind, ActionSpellBucket } from '../action-meta'
import { plugin, type FrameText } from '../shown'
import { featureSource } from './feature-source'
import { itemText } from './sheet-texts'
import { systemText } from './system-text'
import { linkedReady } from './activity-cost'

const g = globalThis as any
const ORDER = ['action', 'bonus', 'reaction', 'legendary', 'mythic', 'lair', 'crew', 'special'] as const
const COMBAT_SUBS = new Set(['potion', 'scroll', 'ammo', 'poison', 'wand', 'rod'])
const UTILITY_SUBS = new Set(['food', 'trinket'])
const CANDIDATE_TYPES = new Set(['weapon', 'equipment', 'consumable', 'spell', 'feat', 'tool', 'loot'])

const firstActivation = (item: any): string | undefined => item.system.activities?.contents?.[0]?.activation?.type
const isActive = (type: string | undefined): boolean => !!type && !['minute', 'hour', 'day', 'none'].includes(type)
const hasConfiguredUses = (item: any): boolean => !!(item.system.hasLimitedUses && item.system.uses?.recovery?.length)
const method = (item: any): string => String(item.system.method ?? item.system.preparation?.mode ?? '')
const states = (): any => g.CONFIG.DND5E.spellPreparationStates ?? {}

function castable(item: any): boolean {
  if (!(item.system.level > 0)) return false
  const prepared = item.system.prepared
  return (item.system.canPrepare && prepared === states().prepared?.value)
    || (item.system.canPrepare && prepared === states().always?.value)
    || (method(item) === 'atwill' && !hasConfiguredUses(item))
    || (method(item) === 'innate' && !hasConfiguredUses(item))
    || (hasConfiguredUses(item) && item.system.uses?.value > 0)
    || !!item.system.linkedActivity?.item
}

function deals(item: any): boolean {
  const acts = item.system.activities
  const a = acts?.getByType?.('attack')?.[0] ?? acts?.getByType?.('damage')?.[0] ?? acts?.getByType?.('save')?.[0]
  return !!a?.damage?.parts?.length
}

/** 兼容导出：默认 PC 行动列表判断。 */
export function inActionList(item: any): boolean {
  const linked = item.type === 'spell' ? item.system.linkedActivity?.item : null
  // 附带法术：没装备 / 没同调 / 不进法术书整组不出现，手动点过「显示到行动页」也一样（§4.3）
  if (linked && !linkedReady(item)) return false
  const override = item.flags?.['tavern-trpg']?.actionList
  if (override === true || override === false) return override
  switch (item.type) {
    case 'weapon': return !!item.system.equipped
    case 'equipment': return !!item.system.equipped && isActive(firstActivation(item))
    case 'consumable': return isActive(firstActivation(item))
    case 'spell': {
      const linkedOk = !!linked && linkedReady(item)
      const cantrip = item.system.level === 0
      if (!cantrip && !(castable(item) || linkedOk)) return false
      if (linked && cantrip && !linkedOk) return false
      const type = firstActivation(item)
      const d = item.system.duration ?? {}
      return type === 'reaction' || type === 'bonus' || deals(item)
        || (d.units === 'minute' && Number(d.value) === 1) || (d.units === 'round' && Number(d.value) === 1)
        || !!item.effects?.size
    }
    case 'feat': return !!firstActivation(item)
    default: return false
  }
}

function activationInfo(type: string | undefined): { key: string; label: FrameText; passive: boolean } {
  const activeType = type && type !== 'none' ? type : ''
  if (!activeType) return { key: 'passive', label: plugin('被动'), passive: true }
  const passive = ['minute', 'hour', 'day'].includes(activeType)
  if (passive) return { key: 'passive', label: plugin('被动'), passive: true }
  const key = (ORDER as readonly string[]).includes(activeType) ? activeType : 'other'
  const raw = g.CONFIG.DND5E.activityActivationTypes?.[key]?.label
  return { key, label: raw ? systemText(g.game.i18n.localize(raw)) : plugin('其他'), passive: false }
}

function spellBucketOf(item: any): ActionSpellBucket {
  if (item.type !== 'spell') return 'none'
  const linked = item.system.linkedActivity?.item
  const linkedOk = !!linked && linkedReady(item)
  if (linked && !linkedOk) return 'unprepared'
  const cantrip = Number(item.system.level ?? 0) === 0
  if (cantrip) return linked && !linkedOk ? 'unprepared' : 'cantrip'
  if (!castable(item) && !linkedOk) return 'unprepared'
  const type = firstActivation(item)
  const d = item.system.duration ?? {}
  const isCombat = type === 'reaction' || type === 'bonus' || deals(item)
    || (d.units === 'minute' && Number(d.value) === 1) || (d.units === 'round' && Number(d.value) === 1)
    || !!item.effects?.size
  return isCombat ? 'combat' : 'castable'
}

function categoryOf(item: any): ActionCategoryKey {
  if (item.type === 'weapon') return 'weapon'
  if (item.type === 'spell') return 'spell'
  if (item.type === 'feat') return 'feat'
  if (item.type === 'equipment' || item.type === 'consumable' || item.type === 'tool' || item.type === 'loot') return 'gear'
  return 'other'
}

function originOf(item: any, a: any): { kind: ActionOriginKind; key: string; label: FrameText } {
  const linked = item.system.linkedActivity?.item
  if (linked) return { kind: 'item', key: `item:${linked.id}`, label: itemText(linked, []).name }
  if (item.type === 'spell') {
    const classes = [...a.items].filter((x: any) => x.type === 'class')
    const sc = item.system.sourceClass
    const cls = (sc ? classes.find((x: any) => x.system?.identifier === sc || x.id === sc) : null) ?? (classes.length === 1 ? classes[0] : null)
    if (cls) return { kind: 'class', key: `class:${cls.id}`, label: itemText(cls, []).name }
    return { kind: 'other', key: 'other:spell', label: plugin('其他法术') }
  }
  if (item.type === 'feat') {
    const src = featureSource(item, a)
    const raw = String(item.flags?.dnd5e?.advancementOrigin ?? item.flags?.dnd5e?.advancementRoot ?? '')
    const owner = raw.split('.')[0] ? a.items.get(raw.split('.')[0]) : null
    if (owner) {
      if (owner.type === 'class' || owner.type === 'subclass') {
        const cls = owner.type === 'subclass' ? [...a.items].find((x: any) => x.type === 'class' && x.system?.identifier === owner.system?.classIdentifier) : owner
        const target = cls ?? owner
        return { kind: 'class', key: `class:${target.id}`, label: itemText(target, []).name }
      }
      if (owner.type === 'race') return { kind: 'race', key: `race:${owner.id}`, label: itemText(owner, []).name }
      if (owner.type === 'background') return { kind: 'background', key: `bg:${owner.id}`, label: itemText(owner, []).name }
    }
    if (src) return { kind: 'other', key: 'other:feat', label: src }
    return { kind: 'other', key: 'other:feat', label: plugin('专长与其他') }
  }
  return { kind: 'gear', key: 'gear', label: plugin('随身武器与装备') }
}

function itemMeta(item: any, a: any, isNpc: boolean): ActionItemMetaRaw {
  const ov = item.flags?.['tavern-trpg']?.actionList
  const override = ov === true ? true : ov === false ? false : null
  const consumableSub = item.type === 'consumable' ? String(item.system.type?.value ?? '') : ''
  const actsList = [...(item.system.activities?.contents ?? [])]
  const hasCombatAct = actsList.some((x: any) => ['attack', 'damage', 'heal', 'save'].includes(String(x.type)))
  const isCombatConsumable = item.type === 'consumable' && !UTILITY_SUBS.has(consumableSub) && (COMBAT_SUBS.has(consumableSub) || hasCombatAct)
  const act = activationInfo(firstActivation(item))
  const bucket = spellBucketOf(item)
  const origin = originOf(item, a)
  const atkAct = actsList.find((x: any) => x.type === 'attack') ?? null
  const dmgAct = (atkAct?.damage?.parts?.length ? atkAct : null)
    ?? actsList.find((x: any) => x.damage?.parts?.length)
    ?? actsList.find((x: any) => x.type === 'heal')
    ?? null
  const saveAct = actsList.find((x: any) => x.type === 'save') ?? null
  const saveAbility = saveAct?.save?.ability ? [...saveAct.save.ability][0] : ''
  const saveDc = Number(saveAct?.save?.dc?.value ?? 0)
  return {
    itemType: String(item.type ?? ''),
    category: categoryOf(item),
    consumableSub,
    isCombatConsumable,
    equipped: !!item.system.equipped,
    isNpcActor: isNpc,
    inContainer: !!(item.system.container && a.items.has(item.system.container)),
    activationType: item.type === 'weapon' && act.passive ? 'action' : act.key,
    activationLabel: item.type === 'weapon' && act.passive ? systemText(g.game.i18n.localize(g.CONFIG.DND5E.activityActivationTypes?.action?.label ?? 'DND5E.Action')) : act.label,
    isPassive: item.type === 'weapon' || bucket === 'combat' ? false : act.passive,
    spellBucket: bucket,
    spellLevel: item.type === 'spell' ? Number(item.system.level ?? 0) : null,
    spellMethod: item.type === 'spell' ? method(item) : '',
    originKind: origin.kind,
    originKey: origin.key,
    originLabel: origin.label,
    override,
    primaryAttackId: atkAct ? String(atkAct.id) : null,
    primaryDamageId: dmgAct ? String(dmgAct.id) : null,
    primarySave: saveAct && saveAbility && saveDc > 0 ? { activityId: String(saveAct.id), ability: String(saveAbility), dc: saveDc } : null,
    isHealing: dmgAct?.type === 'heal',
  }
}

export function actionSections(a: any): Array<{ id: string; label: unknown; items: any[] }> {
  const groups = new Map<string, any[]>(ORDER.map((t) => [t, []]))
  for (const item of a.items) {
    if (!inActionList(item)) continue
    const type = firstActivation(item)
    const key = type && (ORDER as readonly string[]).includes(type) ? type : 'other'
    groups.set(key, [...(groups.get(key) ?? []), item])
  }
  const label = (type: string) => {
    const raw = g.CONFIG.DND5E.activityActivationTypes?.[type]?.label
    return systemText(raw ? g.game.i18n.localize(raw) : type === 'other' ? 'Other' : type)
  }
  return [...groups.entries()].filter(([, items]) => items.length).map(([type, items]) => ({ id: type, label: label(type), items }))
}

function actionFilters(isNpc: boolean): Array<{ key: string; label: FrameText }> {
  const act = (k: string, fb: string) => systemText(g.game.i18n.localize(g.CONFIG.DND5E.activityActivationTypes?.[k]?.label ?? fb))
  if (isNpc) {
    return [
      { key: 'action', label: act('action', 'DND5E.Action') },
      { key: 'bonus', label: act('bonus', 'DND5E.BonusAction') },
      { key: 'reaction', label: act('reaction', 'DND5E.Reaction') },
      { key: 'legendary', label: act('legendary', 'DND5E.LegendaryAction.Label') },
      { key: 'lair', label: act('lair', 'DND5E.LairAction.Label') },
    ]
  }
  return [
    { key: 'action', label: act('action', 'DND5E.Action') },
    { key: 'bonus', label: act('bonus', 'DND5E.BonusAction') },
    { key: 'reaction', label: act('reaction', 'DND5E.Reaction') },
    { key: 'concentration', label: systemText(g.game.i18n.localize('DND5E.Concentration')) },
    { key: 'ritual', label: systemText(g.game.i18n.localize('DND5E.Ritual')) },
    { key: 'mgc', label: systemText(g.game.i18n.localize('DND5E.ITEM.Property.Magical')) },
    { key: 'sr', label: systemText(g.game.i18n.localize('DND5E.REST.Short.Label')) },
    { key: 'lr', label: systemText(g.game.i18n.localize('DND5E.REST.Long.Label')) },
  ]
}

export function actionsPayload(a: any, app: any, out: Record<string, any>): { sections: unknown; meta: Record<string, ActionItemMetaRaw>; listControls: unknown } {
  const isNpc = app instanceof g.dnd5e.applications.actor.NPCActorSheet
  const byId = new Map<string, any>()
  if (isNpc) {
    for (const sec of out.features?.sections ?? []) {
      for (const it of sec.items ?? []) if (it?.id) byId.set(String(it.id), a.items.get(it.id) ?? it)
    }
  }
  for (const it of a.items) {
    if (CANDIDATE_TYPES.has(it.type) || it.flags?.['tavern-trpg']?.actionList === true) byId.set(String(it.id), it)
  }
  const candidates = [...byId.values()]
  const meta = Object.fromEntries(candidates.map((it) => [String(it.id), itemMeta(it, a, isNpc)]))
  return {
    sections: [{ id: 'all', label: plugin('行动'), items: candidates }],
    meta,
    listControls: {
      label: plugin('搜行动'),
      sorting: [{ key: 'm', label: plugin('手动排序') }, { key: 'a', label: plugin('按名字排序') }],
      grouping: [
        { key: 'category', label: plugin('按类别（含来源）') },
        { key: 'origin', label: plugin('按来源') },
        { key: 'economy', label: plugin('按动作经济') },
      ],
      filters: actionFilters(isNpc),
    },
  }
}
