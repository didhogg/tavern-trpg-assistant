import { computed, reactive, type WritableComputedRef } from 'vue'
import { useDiceStore, type RollRecord } from '../../stores/dice'
import { useToastStore } from '../../stores/toast'

/**
 * 一次性结果的出口（驾驶员 12-11：两类信息之「出了结果的」）：短休 / 长休、掷骰、加经验、升级……这些结果不进 AI 开关树，
 * 结果出来那一刻进掷骰记录；窗口左下角勾了「结果一并填入输入框」就同时追加进酒馆输入框（不发送，跟玩家下一条消息一起发出）。
 * 有这个勾选的功能在这里登记一行（每种各记各的勾选状态）；新功能登记一行就有。
 */
export const RESULT_KINDS = [
  { id: 'shortRest', label: '短休' },
  { id: 'longRest', label: '长休' },
  { id: 'inspiration', label: '英雄灵感' },
  { id: 'hitDice', label: '生命骰' },
  { id: 'actionWorkflow', label: '行动流程' },
  { id: 'experience', label: '经验' },
  { id: 'level', label: '升级' },
] as const

export type AutoFillKind = (typeof RESULT_KINDS)[number]['id']

const STORAGE_KEY = 'trpg-assistant:auto-fill-input'
const empty = (): Record<AutoFillKind, boolean> => Object.fromEntries(RESULT_KINDS.map((k) => [k.id, false])) as Record<AutoFillKind, boolean>

function loadState(): Record<AutoFillKind, boolean> {
  const out = empty()
  if (typeof localStorage === 'undefined') return out
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return out
    const data = JSON.parse(raw) as Partial<Record<string, unknown>>
    for (const k of RESULT_KINDS) out[k.id] = data[k.id] === true
    return out
  } catch (err) {
    console.warn('[trpg-assistant] 读取自动填入酒馆设置失败', err)
    return out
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

/** 一个功能的结果出口：勾选状态 + 「记下结果，勾了就填入输入框」。没找到输入框时提示去骰盘「最近」里手动填。 */
export function useResultFill(kind: AutoFillKind) {
  const autoFill = useAutoFill(kind)
  const dice = useDiceStore()
  const toast = useToastStore()
  function report(entry: Omit<RollRecord, 'id' | 'at'>): RollRecord {
    const rec = dice.record(entry)
    if (autoFill.value && !dice.fill(rec)) toast.info(`${RESULT_KINDS.find((k) => k.id === kind)?.label ?? ''}已记下，但未找到酒馆输入框，可在骰盘「最近」里手动复制或填入`)
    return rec
  }
  return { autoFill, report }
}
