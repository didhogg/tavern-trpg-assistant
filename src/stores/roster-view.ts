import { computed, reactive, type WritableComputedRef } from 'vue'
import type { ListView } from './roster'

export type RosterDensity = 'compact' | 'normal' | 'detailed'
export const ROSTER_DENSITIES: ReadonlyArray<{ id: RosterDensity; label: string }> = [
  { id: 'compact', label: '紧凑' },
  { id: 'normal', label: '普通' },
  { id: 'detailed', label: '详细' },
]

const STORAGE_KEY = 'trpg-assistant:roster-density-v1'
const DEFAULT_MAP: Record<ListView, RosterDensity> = {
  party: 'normal',
  npc: 'normal',
  enemy: 'normal',
  all: 'normal',
  trash: 'normal',
}

const isDensity = (v: unknown): v is RosterDensity => v === 'compact' || v === 'normal' || v === 'detailed'

function loadState(): Record<ListView, RosterDensity> {
  if (typeof localStorage === 'undefined') return { ...DEFAULT_MAP }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...DEFAULT_MAP }
    const data = JSON.parse(raw) as Partial<Record<ListView, unknown>>
    return {
      party: isDensity(data.party) ? data.party : 'normal',
      npc: isDensity(data.npc) ? data.npc : 'normal',
      enemy: isDensity(data.enemy) ? data.enemy : 'normal',
      all: isDensity(data.all) ? data.all : 'normal',
      trash: isDensity(data.trash) ? data.trash : 'normal',
    }
  } catch (err) {
    console.warn('[trpg-assistant] 读取人物列表视图设置失败', err)
    return { ...DEFAULT_MAP }
  }
}

function saveState(next: Record<ListView, RosterDensity>): void {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch (err) {
    console.warn('[trpg-assistant] 保存人物列表视图设置失败', err)
  }
}

const state = reactive<Record<ListView, RosterDensity>>(loadState())

export function reloadRosterDensity(): void {
  Object.assign(state, loadState())
}

/** 按当前人物列表分类各自持久记住「紧凑 / 普通 / 详细」视图。 */
export function useRosterDensity(view: () => ListView): WritableComputedRef<RosterDensity> {
  return computed({
    get: () => state[view()] ?? 'normal',
    set: (value: RosterDensity) => {
      if (!isDensity(value)) return
      state[view()] = value
      saveState({ ...state })
    },
  })
}
