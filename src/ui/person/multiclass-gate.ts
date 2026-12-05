// 兼职门槛的界面小件（驾驶员 12-05）：三档（严格 / 提示 / 不检查）记在本机，门槛的话术按后端交回的结构拼。判断在后端（frame/multiclass-gate.ts），这里不算。
import { ref } from 'vue'
import type { MulticlassGate } from '../../rules/kernel/person-views'
import type { PersonSheet } from '../../stores/person'
import { named } from './view'
import { classBuilds } from './view-tabs'

export type GateMode = 'strict' | 'warn' | 'off'
export const GATE_MODES: Array<{ value: GateMode; label: string; tip: string }> = [
  { value: 'strict', label: '严格', tip: '不满足兼职要求的职业不能选' },
  { value: 'warn', label: '提示', tip: '不满足的写出差在哪，仍可选（默认）' },
  { value: 'off', label: '不检查', tip: '不看兼职要求' },
]
const KEY = 'trpg-assistant:multiclass-gate'
const read = (): GateMode => { try { const v = localStorage.getItem(KEY); return v === 'strict' || v === 'off' ? v : 'warn' } catch { return 'warn' } }
const mode = ref<GateMode>(read())
export function useGateMode(): { mode: typeof mode; set: (v: GateMode) => void } {
  return { mode, set: (v) => { mode.value = v; try { localStorage.setItem(KEY, v) } catch { /* 本机存不了就只在这次生效 */ } } }
}

/** 一句话：「魅力 13（现在 10）；德鲁伊要求 感知 13（现在 11）」；几组任选一组写「力量 13 或 敏捷 13」，一组里多项写「且」。 */
export function gateText(gate: MulticlassGate, sheet: PersonSheet | null, glossary: Parameters<typeof named>[0]): string {
  const className = (id: string): string => (sheet ? classBuilds(sheet).find((c) => c.id === id)?.name : null) ?? '现有职业'
  return gate.lacks.map((l) => {
    const need = l.groups.map((grp) => grp.map((n) => `${named(glossary, 'abilities', n.key)} ${n.min}（现在 ${n.have}）`).join(' 且 ')).join(' 或 ')
    return l.who === 'new' ? need : `${className(l.who)}要求 ${need}`
  }).join('；')
}
