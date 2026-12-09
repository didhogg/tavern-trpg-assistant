import { defineStore } from 'pinia'
import { reactive } from 'vue'
import type { ActionInclusionMode, ActionSpellScope, ActionViewKind } from '../rules/kernel/action-meta'
import type { RosterCategory } from '../rules/kernel/people'

export interface ActionsBucketPrefs {
  view: ActionViewKind
  showSubOrigins: boolean
  foldZeroDice: boolean
  inclusion: ActionInclusionMode
  includeCombatConsumables: boolean
  includeUtilityConsumables: boolean
  hideContainerItems: boolean
  includePassive: boolean
  spellScope: ActionSpellScope
}

export type ActionsPrefsMap = Record<RosterCategory, ActionsBucketPrefs>

const STORAGE_KEY = 'trpg-assistant:actions-prefs'

export function defaultActionsBucket(cat: RosterCategory): ActionsBucketPrefs {
  return {
    view: cat === 'party' ? 'category' : 'economy',
    showSubOrigins: true,
    foldZeroDice: true,
    inclusion: 'auto',
    includeCombatConsumables: true,
    includeUtilityConsumables: false,
    hideContainerItems: true,
    includePassive: true,
    spellScope: 'combat',
  }
}

function normalizeBucket(raw: unknown, cat: RosterCategory): ActionsBucketPrefs {
  const base = defaultActionsBucket(cat)
  if (!raw || typeof raw !== 'object') return base
  const r = raw as Partial<Record<keyof ActionsBucketPrefs, unknown>>
  return {
    view: r.view === 'category' || r.view === 'origin' || r.view === 'economy' ? r.view : base.view,
    showSubOrigins: typeof r.showSubOrigins === 'boolean' ? r.showSubOrigins : base.showSubOrigins,
    foldZeroDice: typeof r.foldZeroDice === 'boolean' ? r.foldZeroDice : base.foldZeroDice,
    inclusion: r.inclusion === 'auto' || r.inclusion === 'manual' ? r.inclusion : base.inclusion,
    includeCombatConsumables: typeof r.includeCombatConsumables === 'boolean' ? r.includeCombatConsumables : base.includeCombatConsumables,
    includeUtilityConsumables: typeof r.includeUtilityConsumables === 'boolean' ? r.includeUtilityConsumables : base.includeUtilityConsumables,
    hideContainerItems: typeof r.hideContainerItems === 'boolean' ? r.hideContainerItems : base.hideContainerItems,
    includePassive: typeof r.includePassive === 'boolean' ? r.includePassive : base.includePassive,
    spellScope: r.spellScope === 'combat' || r.spellScope === 'cantrip' || r.spellScope === 'all' ? r.spellScope : base.spellScope,
  }
}

function loadAll(): ActionsPrefsMap {
  const empty: ActionsPrefsMap = {
    party: defaultActionsBucket('party'),
    npc: defaultActionsBucket('npc'),
    enemy: defaultActionsBucket('enemy'),
  }
  if (typeof localStorage === 'undefined') return empty
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return empty
    const parsed = JSON.parse(raw) as Partial<Record<RosterCategory, unknown>>
    return {
      party: normalizeBucket(parsed.party, 'party'),
      npc: normalizeBucket(parsed.npc, 'npc'),
      enemy: normalizeBucket(parsed.enemy, 'enemy'),
    }
  } catch (err) {
    console.warn('[trpg-assistant] 读取行动页偏好设置失败', err)
    return empty
  }
}

function saveAll(data: ActionsPrefsMap): void {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch (err) {
    console.warn('[trpg-assistant] 保存行动页偏好设置失败', err)
  }
}

export const useActionsPrefsStore = defineStore('actions-prefs', () => {
  const buckets = reactive<ActionsPrefsMap>(loadAll())

  function persist(): void {
    saveAll({ party: { ...buckets.party }, npc: { ...buckets.npc }, enemy: { ...buckets.enemy } })
  }

  function reload(): void {
    const loaded = loadAll()
    buckets.party = loaded.party
    buckets.npc = loaded.npc
    buckets.enemy = loaded.enemy
  }

  const prefsFor = (cat: RosterCategory): ActionsBucketPrefs => buckets[cat]

  function setView(cat: RosterCategory, view: ActionViewKind): void {
    buckets[cat].view = view
    persist()
  }

  function patch(cat: RosterCategory, partial: Partial<ActionsBucketPrefs>): void {
    Object.assign(buckets[cat], partial)
    persist()
  }

  function reset(cat: RosterCategory): void {
    buckets[cat] = defaultActionsBucket(cat)
    persist()
  }

  return { buckets, prefsFor, setView, patch, reset, reload }
})
