import { computed, reactive, type WritableComputedRef } from 'vue'

export type AutoFillKind = 'shortRest' | 'longRest' | 'inspiration' | 'hitDice' | 'actionWorkflow'

const STORAGE_KEY = 'trpg-assistant:auto-fill-input'
const EMPTY: Record<AutoFillKind, boolean> = { shortRest: false, longRest: false, inspiration: false, hitDice: false, actionWorkflow: false }

function loadState(): Record<AutoFillKind, boolean> {
  if (typeof localStorage === 'undefined') return { ...EMPTY }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...EMPTY }
    const data = JSON.parse(raw) as Partial<Record<AutoFillKind, unknown>>
    return {
      shortRest: data.shortRest === true,
      longRest: data.longRest === true,
      inspiration: data.inspiration === true,
      hitDice: data.hitDice === true,
      actionWorkflow: data.actionWorkflow === true,
    }
  } catch (err) {
    console.warn('[trpg-assistant] 读取自动填入酒馆设置失败', err)
    return { ...EMPTY }
  }
}

function saveState(next: Record<AutoFillKind, boolean>): void {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch (err) {
    console.warn('[trpg-assistant] 保存自动填入酒馆设置失败', err)
  }
}

const state = reactive<Record<AutoFillKind, boolean>>(loadState())

export function reloadAutoFill(): void {
  Object.assign(state, loadState())
}

export function useAutoFill(kind: AutoFillKind): WritableComputedRef<boolean> {
  return computed({
    get: () => state[kind],
    set: (value: boolean) => {
      state[kind] = Boolean(value)
      saveState({ ...state })
    },
  })
}
