import { defineStore } from 'pinia'
import { computed, ref, shallowRef } from 'vue'
import { appendToInput } from '../host/input'
import { copyText } from '../host/clipboard'
import { authorDice, type DiceBackend, type DiceRollResult } from '../library/runtime/dice'
import {
  EMPTY_BUILDER, addDie, authorFormula, builderText, canUseMode, commentFromLine, diceTotal, lineText, mergeGroups, removeDie, resultOf, stepMod,
  type Builder, type RollMode, type RollResult,
} from '../rules/dice'
import type { CheckAdvMode, CheckKind } from '../rules/kernel/checks'
import type { ContestHistorySnapshot, GroupHistorySnapshot } from './check-multi-helpers'

export interface RollPreset {
  id: string
  name: string
  formula: string
  mode: RollMode
}

export interface CheckHistorySnapshot {
  actorId: string
  kind: CheckKind
  key?: string
  ability?: string | null
  mode: CheckAdvMode
  bonus?: string
  target?: number | null
  damage?: number | null
  dcFrom?: 'default' | 'damage' | 'manual'
}

export interface RollRecord {
  id: number
  at: number
  note: string
  /** 规范写法（`1d20+5`）。 */
  expression: string
  /** 掷骰窗里的骰式文字（`1d20 + 5`），点「最近」里的一行时载入它。 */
  formula: string
  mode: RollMode
  total: number
  line: string
  natural?: 20 | 1
  source?: 'free' | 'check' | 'group' | 'contest' | 'hitDie' | 'rest' | 'tempHp'
  title?: string
  subtitle?: string
  details?: string[]
  applied?: boolean
  check?: CheckHistorySnapshot
  group?: GroupHistorySnapshot
  contest?: ContestHistorySnapshot
}

export const HISTORY_MAX = 20
const KEY = 'trpg-assistant:dice'

interface Saved { history: RollRecord[]; text: string; mode: RollMode; note: string; presets: RollPreset[] }

const storageKey = (owner: string | null): string => (owner ? `${KEY}:${owner}` : KEY)

function load(owner: string | null): Saved {
  const empty: Saved = { history: [], text: '', mode: 'normal', note: '', presets: [] }
  try {
    const raw = localStorage.getItem(storageKey(owner))
    if (!raw) return empty
    const data = JSON.parse(raw) as Partial<Saved>
    return {
      history: Array.isArray(data.history) ? data.history.filter((h) => typeof h?.formula === 'string').slice(0, HISTORY_MAX) : [],
      text: typeof data.text === 'string' ? data.text : '',
      mode: data.mode === 'adv' || data.mode === 'dis' ? data.mode : 'normal',
      note: typeof data.note === 'string' ? data.note : '',
      presets: Array.isArray(data.presets) ? data.presets.filter((p) => typeof p?.id === 'string' && typeof p?.name === 'string' && typeof p?.formula === 'string') : [],
    }
  } catch (error) {
    console.warn('[trpg-assistant] 读取掷骰记录失败', error)
    return empty
  }
}

type Read = { ok: true; builder: Builder | null } | { ok: false; error: string }

/**
 * 自由掷骰 + 统一历史记录（最多 20 条，按聊天归属隔离）。
 */
export const useDiceStore = defineStore('dice', () => {
  let owner: string | null = null
  let backend: DiceBackend = authorDice
  let points: number[] | null = null
  let readSeq = 0
  let reading: Promise<void> = Promise.resolve()
  let fillTimer: ReturnType<typeof setTimeout> | undefined
  let rowFillTimer: ReturnType<typeof setTimeout> | undefined
  let rowCopyTimer: ReturnType<typeof setTimeout> | undefined

  const saved = load(null)
  let nextId = Math.max(1, ...saved.history.map((h) => Number(h.id) + 1 || 1))
  const text = ref(saved.text)
  const mode = ref<RollMode>(saved.mode)
  const note = ref(saved.note)
  const presets = ref<RollPreset[]>(saved.presets)
  const history = ref<RollRecord[]>(saved.history)
  const last = ref<RollRecord | null>(null)
  const lastResult = shallowRef<RollResult | null>(null)
  const fillState = ref<'idle' | 'done' | 'failed'>('idle')
  const copied = ref(false)
  const rowFill = ref<{ id: number; state: 'done' | 'failed' } | null>(null)
  const rowCopiedId = ref<number | null>(null)
  const read = shallowRef<Read>({ ok: true, builder: EMPTY_BUILDER })
  const pending = ref(false)
  const rollError = ref('')
  const error = computed(() => (read.value.ok ? rollError.value : read.value.error))
  const builder = computed<Builder>(() => (read.value.ok && read.value.builder) || EMPTY_BUILDER)
  const canMode = computed(() => read.value.ok && !!read.value.builder && canUseMode(read.value.builder))
  const canRoll = computed(() => read.value.ok && (read.value.builder ? diceTotal(read.value.builder) > 0 : true))

  function refresh(): void {
    const seq = ++readSeq
    const value = text.value
    pending.value = true
    rollError.value = ''
    reading = backend.read(value).then(
      (r) => {
        if (seq !== readSeq) return
        read.value = !r.ok ? { ok: false, error: `骰式看不懂：${r.error}` } : r.simple ? { ok: true, builder: mergeGroups(r.dice, r.mod) } : { ok: true, builder: null }
      },
      (err: unknown) => {
        if (seq !== readSeq) return
        console.error('[trpg-assistant] 作者骰子程序读骰式失败', err)
        read.value = { ok: false, error: `骰子程序没有响应：${err instanceof Error ? err.message : String(err)}` }
      },
    ).finally(() => {
      if (seq === readSeq) pending.value = false
    })
  }

  function persist(): void {
    try {
      localStorage.setItem(storageKey(owner), JSON.stringify({
        history: history.value, text: text.value, mode: mode.value, note: note.value, presets: presets.value,
      }))
    } catch (err) {
      console.warn('[trpg-assistant] 保存掷骰记录失败', err)
    }
  }

  function setOwner(key: string | null): void {
    owner = key
    const s = load(key)
    nextId = Math.max(nextId, ...s.history.map((h) => Number(h.id) + 1 || 1))
    history.value = s.history
    text.value = s.text
    mode.value = s.mode
    note.value = s.note
    presets.value = s.presets
    last.value = null
    lastResult.value = null
    refresh()
  }

  const setPoints = (next: number[] | null): void => { points = next }
  const setBackend = (next: DiceBackend | null): void => { backend = next ?? authorDice; refresh() }

  function edit(next: string, known?: Builder): void {
    text.value = next
    persist()
    refresh()
    if (known) read.value = { ok: true, builder: known }
  }

  const byButton = (change: (b: Builder) => Builder, other?: () => string): void => {
    const base = read.value.ok ? read.value.builder : EMPTY_BUILDER
    if (base) {
      const next = change(base)
      edit(builderText(next), next)
    } else if (other) edit(other())
  }
  const addOne = (sides: number): void => byButton((b) => addDie(b, sides), () => `${text.value.trim()} + 1d${sides}`)
  const removeOne = (sides: number): void => byButton((b) => removeDie(b, sides))
  const step = (delta: number): void => byButton((b) => stepMod(b, delta))
  const clear = (): void => {
    text.value = ''
    mode.value = 'normal'
    persist()
    refresh()
    read.value = { ok: true, builder: EMPTY_BUILDER }
  }
  const setText = (value: string): void => edit(value)
  function setMode(value: RollMode): void { mode.value = value; persist() }
  function setNote(value: string): void { note.value = value; persist() }

  function record(entry: Omit<RollRecord, 'id' | 'at'>): RollRecord {
    const rec: RollRecord = { ...entry, id: nextId++, at: Date.now() }
    history.value = [rec, ...history.value].slice(0, HISTORY_MAX)
    persist()
    return rec
  }

  async function roll(): Promise<RollRecord | null> {
    await reading
    if (!canRoll.value || !read.value.ok) return null
    const effective: RollMode = canMode.value ? mode.value : 'normal'
    const b = read.value.builder
    const plan = b ? authorFormula(b, effective) : { formula: text.value, groups: null }
    const formulaText = b ? builderText(b) : text.value.trim()
    let rolled
    try {
      rolled = await backend.roll(plan.formula, points ?? undefined)
    } catch (err) {
      console.error('[trpg-assistant] 作者骰子程序掷骰失败', err)
      rollError.value = `骰子程序没有响应：${err instanceof Error ? err.message : String(err)}`
      return null
    }
    if (rolled.status !== 'complete') {
      rollError.value = rolled.status === 'missing' ? `已给的骰点不够，还要一颗 d${rolled.missing.dice.max}` : rolled.status === 'unsupported' ? rolled.reason : `掷骰出错：${rolled.error}`
      return null
    }
    rollError.value = ''
    const result: RollResult = resultOf({ formula: plan.formula, groups: plan.groups, mod: b?.mod ?? 0, mode: effective }, rolled)
    const rec = record({
      source: 'free',
      note: note.value.trim(),
      expression: result.expression,
      formula: formulaText,
      mode: effective,
      total: result.total,
      line: lineText(result),
      ...(result.natural ? { natural: result.natural } : {}),
      details: result.detail ? [result.detail] : undefined,
    })
    last.value = rec
    lastResult.value = result
    fillState.value = 'idle'
    copied.value = false
    return rec
  }

  async function rollFormula(formula: string): Promise<DiceRollResult> {
    return backend.roll(formula, points ?? undefined)
  }

  async function peekFormula(formula: string): Promise<DiceRollResult> {
    return backend.roll(formula, [])
  }

  function loadRecord(rec: RollRecord): void {
    text.value = rec.formula
    mode.value = rec.mode
    persist()
    refresh()
  }

  function savePreset(rawName: string): RollPreset | null {
    const formula = text.value.trim()
    const name = rawName.trim() || formula
    if (!formula || !name) return null
    const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
    const preset: RollPreset = { id, name, formula, mode: mode.value }
    presets.value = [preset, ...presets.value.filter((p) => p.name !== name)].slice(0, 20)
    persist()
    return preset
  }

  function loadPreset(id: string): boolean {
    const preset = presets.value.find((p) => p.id === id)
    if (!preset) return false
    text.value = preset.formula
    mode.value = preset.mode
    persist()
    refresh()
    return true
  }

  function removePreset(id: string): void {
    presets.value = presets.value.filter((p) => p.id !== id)
    persist()
  }

  function clearHistory(): void {
    history.value = []
    persist()
  }

  const commentOf = (rec: RollRecord): string => {
    if (rec.source && rec.source !== 'free' && rec.title) return commentFromLine(rec.line, rec.title)
    return commentFromLine(rec.line, (rec.id === last.value?.id ? note.value.trim() : '') || rec.note)
  }

  function fill(rec?: RollRecord): boolean {
    const target = rec ?? last.value
    if (!target) return false
    const ok = appendToInput(commentOf(target))
    if (!rec || rec.id === last.value?.id) {
      fillState.value = ok ? 'done' : 'failed'
      if (fillTimer !== undefined) clearTimeout(fillTimer)
      if (ok) fillTimer = setTimeout(() => (fillState.value = 'idle'), 2000)
    }
    rowFill.value = { id: target.id, state: ok ? 'done' : 'failed' }
    if (rowFillTimer !== undefined) clearTimeout(rowFillTimer)
    if (ok) rowFillTimer = setTimeout(() => (rowFill.value = null), 2000)
    return ok
  }

  async function copy(rec?: RollRecord): Promise<boolean> {
    const target = rec ?? last.value
    if (!target) return false
    const ok = await copyText(commentOf(target))
    if (!rec || rec.id === last.value?.id) copied.value = ok
    if (ok) {
      rowCopiedId.value = target.id
      if (rowCopyTimer !== undefined) clearTimeout(rowCopyTimer)
      rowCopyTimer = setTimeout(() => (rowCopiedId.value = null), 2000)
    }
    return ok
  }

  return {
    text, mode, note, presets, history, last, lastResult, fillState, copied, rowFill, rowCopiedId, error, builder, canMode, canRoll, pending,
    setOwner, setPoints, setBackend, addOne, removeOne, step, clear, setText, setMode, setNote, record, roll, rollFormula, peekFormula,
    loadRecord, savePreset, loadPreset, removePreset, clearHistory, fill, copy, commentOf,
  }
})
