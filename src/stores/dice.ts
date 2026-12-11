import { defineStore } from 'pinia'
import { computed, ref, shallowRef } from 'vue'
import { copyText } from '../host/clipboard'
import { appendToInput } from '../host/input'
import { authorDice, type DiceBackend, type DiceRollResult } from '../library/runtime/dice'
import type { DiceSuccess } from '../library/runtime/frame/dice-commands'
import {
  EMPTY_BUILDER, addDie, addFateDieInFormula, applyAdvancedModInFormula, applyKeepToFormula, builderText, commentFromLine,
  evalFreeRoll, evaluateTarget, freeLineText, inspectKeepTarget, parseFreeFormula, presetById,
  removeDie, type AdvancedModId, type AdvancedModParams, type FreeRollResult, type KeepMode, type OpposedEvaluation,
  type RollMode, type SimpleBuilder, type TargetEvaluation,
} from '../rules/dice'
import type { CheckAdvMode, CheckKind } from '../rules/kernel/checks'
import type { ContestHistorySnapshot, GroupHistorySnapshot } from './check-multi-helpers'
import { runFreeOpposed } from './dice-opposed'
import { useDicePrefsStore, type FreePrefsState } from './dice-prefs'

export interface RollPreset {
  id: string
  name: string
  formula: string
  mode: RollMode
  note?: string
  target?: Partial<FreePrefsState>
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

export interface FreeHistorySnapshot {
  formula: string
  note?: string
  targetOn?: boolean
  targetMode?: 'single' | 'opposed'
  target?: Partial<FreePrefsState>
}

export interface RollRecord {
  id: number
  at: number
  note: string
  expression: string
  formula: string
  mode: RollMode
  total: number
  line: string
  natural?: 20 | 1
  source?: 'free' | 'check' | 'group' | 'contest' | 'hitDie' | 'rest' | 'tempHp' | 'inspiration' | 'attack' | 'damage' | 'workflow' | 'experience' | 'level'
  title?: string
  subtitle?: string
  details?: string[]
  applied?: boolean
  free?: FreeHistorySnapshot
  check?: CheckHistorySnapshot
  group?: GroupHistorySnapshot
  contest?: ContestHistorySnapshot
}

export interface FreeRollView {
  kind: 'single' | 'opposed'
  recordId: number
  note: string
  self: FreeRollResult
  target?: TargetEvaluation | null
  opposed?: {
    oppName: string
    oppFormula: string
    oppTotal: number
    oppRoll: FreeRollResult | null
    outcome: OpposedEvaluation
  }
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

export const useDiceStore = defineStore('dice', () => {
  const prefs = useDicePrefsStore()
  let owner: string | null = null
  let backend: DiceBackend = authorDice
  let points: number[] | null = null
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
  const lastFree = shallowRef<FreeRollView | null>(null)
  const settingsOpen = ref(false)
  const settingsTab = ref<'advanced' | 'target' | 'anim'>('advanced')
  const singleExpandedKeep = ref(false)

  const fillState = ref<'idle' | 'done' | 'failed'>('idle')
  const copied = ref(false)
  const rowFill = ref<{ id: number; state: 'done' | 'failed' } | null>(null)
  const rowCopiedId = ref<number | null>(null)
  const rollError = ref('')
  const pending = ref(false)
  /** 资料骰子带来的成败门槛（作者 chance / recharge / coinflip）：只对填进来的那条骰式有效，用户改了骰式就作废。 */
  const outcome = shallowRef<{ formula: string; success: DiceSuccess } | null>(null)

  const parsed = computed(() => parseFreeFormula(text.value))
  const error = computed(() => (parsed.value.ok ? rollError.value : parsed.value.error))
  const builder = computed<SimpleBuilder>(() => (parsed.value.ok && parsed.value.simple) || EMPTY_BUILDER)
  const canRoll = computed(() => parsed.value.ok && parsed.value.diceCount > 0)
  const keepTarget = computed(() => inspectKeepTarget(text.value))
  const keepMode = computed<KeepMode>(() => keepTarget.value?.mode ?? 'normal')
  const recentFree = computed(() => history.value.filter((h) => !h.source || h.source === 'free').slice(0, 8))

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
    history.value = s.history; text.value = s.text; mode.value = s.mode; note.value = s.note; presets.value = s.presets
    last.value = null; lastFree.value = null; rollError.value = ''
  }

  const setPoints = (next: number[] | null): void => { points = next }
  const setBackend = (next: DiceBackend | null): void => { backend = next ?? authorDice }
  function edit(next: string): void { text.value = next; rollError.value = ''; outcome.value = null; persist() }
  function setOutcome(formula: string, success: DiceSuccess | null): void { outcome.value = success ? { formula: formula.trim(), success } : null }
  /** 作者的成败判定（render-dice.js：结果 > 上限 − 门槛 = 成功）；没有作者文字时写「成功 / 失败」。 */
  function outcomeOf(total: number): string | null {
    const o = outcome.value
    if (!o || o.formula !== text.value.trim()) return null
    const ok = total >= o.success.atLeast
    return `${ok ? (o.success.successText ?? '成功') : (o.success.failureText ?? '失败')}（掷出 ${o.success.atLeast} 或以上算成功）`
  }

  function addOne(sides: number): void {
    singleExpandedKeep.value = false
    if (parsed.value.ok && parsed.value.simple) edit(builderText(addDie(parsed.value.simple, sides)))
    else edit(`${text.value.trim() ? `${text.value.trim()} + ` : ''}1d${sides}`)
  }

  function removeOne(sides: number): void {
    singleExpandedKeep.value = false
    if (parsed.value.ok && parsed.value.simple) edit(builderText(removeDie(parsed.value.simple, sides)))
  }

  function addFate(): void { edit(addFateDieInFormula(text.value)) }
  function step(delta: number): void {
    if (parsed.value.ok && parsed.value.simple) {
      const m = Math.min(99, Math.max(-99, parsed.value.simple.mod + delta))
      edit(builderText({ ...parsed.value.simple, mod: m }))
    }
  }

  function clear(): void { text.value = ''; mode.value = 'normal'; singleExpandedKeep.value = false; rollError.value = ''; persist() }
  function setText(value: string): void { singleExpandedKeep.value = false; edit(value) }
  function setMode(value: RollMode): void { mode.value = value; persist() }
  function setNote(value: string): void { note.value = value; persist() }

  function setKeepMode(nextMode: KeepMode): void {
    const info = keepTarget.value
    const k = info && info.count > 1 ? Math.min(info.count, Math.max(1, info.keepCount || info.count - 1)) : 1
    const res = applyKeepToFormula(text.value, nextMode, k, { collapsePair: singleExpandedKeep.value })
    singleExpandedKeep.value = res.expandedFromSingle
    mode.value = nextMode === 'kh' ? 'adv' : nextMode === 'kl' ? 'dis' : 'normal'
    edit(res.next)
  }

  function setKeepCount(count: number): void {
    const info = keepTarget.value
    if (!info || info.count <= 1) return
    const targetMode: KeepMode = info.mode === 'normal' ? 'kh' : info.mode
    const res = applyKeepToFormula(text.value, targetMode, count, { collapsePair: false })
    singleExpandedKeep.value = false
    edit(res.next)
  }

  function applyAdvanced(modId: AdvancedModId, params: AdvancedModParams = {}, replaceOnly = false): void {
    singleExpandedKeep.value = false
    edit(applyAdvancedModInFormula(text.value, modId, params, replaceOnly))
  }

  function openSettings(sub: 'advanced' | 'target' | 'anim' = 'advanced'): void {
    settingsTab.value = sub
    settingsOpen.value = true
  }

  function record(entry: Omit<RollRecord, 'id' | 'at'>): RollRecord {
    const rec: RollRecord = { ...entry, id: nextId++, at: Date.now() }
    history.value = [rec, ...history.value].slice(0, HISTORY_MAX)
    persist()
    return rec
  }

  function targetSnap(): Partial<FreePrefsState> {
    return {
      targetOn: prefs.targetOn, targetMode: prefs.targetMode, targetPreset: prefs.targetPreset,
      targetDir: prefs.targetDir, targetValue: prefs.targetValue, critMin: prefs.critMin, critMax: prefs.critMax,
      fumbleMin: prefs.fumbleMin, fumbleMax: prefs.fumbleMax, tiered: prefs.tiered,
      oppKind: prefs.oppKind, oppNote: prefs.oppNote, oppFormula: prefs.oppFormula, oppFixed: prefs.oppFixed,
      oppKeepMode: prefs.oppKeepMode, oppCompare: prefs.oppCompare, oppTierTarget: prefs.oppTierTarget,
    }
  }

  async function roll(): Promise<RollRecord | null> {
    if (!canRoll.value) return null
    const snap = targetSnap()
    const pointQueue = points ? [...points] : null
    let selfRes: FreeRollResult
    try {
      selfRes = evalFreeRoll(text.value, { explodeCap: prefs.explodeCap, rerollCap: prefs.rerollCap, pointQueue })
    } catch (err) {
      rollError.value = `掷骰失败：${err instanceof Error ? err.message : String(err)}`
      return null
    }
    rollError.value = ''
    const noteText = note.value.trim() || selfRes.inlineNote

    if (prefs.targetOn && prefs.targetMode === 'opposed') {
      return recordOpposed(selfRes, noteText, snap, pointQueue)
    }

    const evalRes = prefs.targetOn ? evaluateTarget(selfRes, prefs.evalConfig()) : null
    const verdict = outcomeOf(selfRes.total)
    const line = `${freeLineText(selfRes, { target: evalRes })}${verdict ? ` · ${verdict}` : ''}`
    const rec = record({
      source: 'free',
      note: noteText,
      expression: selfRes.expression,
      formula: text.value.trim(),
      mode: keepMode.value === 'kh' ? 'adv' : keepMode.value === 'kl' ? 'dis' : 'normal',
      total: selfRes.total,
      line,
      ...(selfRes.natural ? { natural: selfRes.natural } : {}),
      subtitle: [evalRes ? `${evalRes.label} · ${evalRes.summary}` : '', verdict ?? ''].filter(Boolean).join(' · ') || undefined,
      details: [selfRes.detail, ...(evalRes ? [`${evalRes.label}：${evalRes.summary}`] : []), ...(verdict ? [verdict] : [])].filter(Boolean),
      free: { formula: text.value.trim(), note: noteText, targetOn: prefs.targetOn, targetMode: 'single', target: snap },
    })
    last.value = rec
    lastFree.value = { kind: 'single', recordId: rec.id, note: noteText, self: selfRes, target: evalRes }
    fillState.value = 'idle'; copied.value = false
    return rec
  }

  function recordOpposed(selfRes: FreeRollResult, noteText: string, snap: Partial<FreePrefsState>, pointQueue: number[] | null): RollRecord | null {
    let out
    try {
      out = runFreeOpposed({
        selfRes,
        selfName: noteText,
        formulaText: text.value.trim(),
        prefs: prefs.snapshot(),
        evalConfig: prefs.evalConfig,
        pointQueue,
      })
    } catch (err) {
      rollError.value = `对方骰式出错：${err instanceof Error ? err.message : String(err)}`
      return null
    }
    const selfLabel = noteText || '我方'
    const rec = record({
      source: 'free',
      note: noteText,
      title: `${selfLabel} vs ${out.oppName}`,
      subtitle: `${out.outcome.label}（${out.outcome.diffText}）`,
      expression: selfRes.expression,
      formula: text.value.trim(),
      mode: keepMode.value === 'kh' ? 'adv' : keepMode.value === 'kl' ? 'dis' : 'normal',
      total: selfRes.total,
      line: out.line,
      ...(selfRes.natural ? { natural: selfRes.natural } : {}),
      details: out.details,
      free: { formula: text.value.trim(), note: noteText, targetOn: true, targetMode: 'opposed', target: snap },
    })
    last.value = rec
    lastFree.value = { kind: 'opposed', recordId: rec.id, note: noteText, self: selfRes, opposed: out }
    fillState.value = 'idle'; copied.value = false
    return rec
  }

  async function rollFormula(formula: string): Promise<DiceRollResult> { return backend.roll(formula, points ?? undefined) }
  async function peekFormula(formula: string): Promise<DiceRollResult> { return backend.roll(formula, []) }

  function loadRecord(rec: RollRecord): void {
    text.value = rec.free?.formula ?? rec.formula
    mode.value = rec.mode
    if (rec.free?.note !== undefined) note.value = rec.free.note
    else if (rec.note) note.value = rec.note
    if (rec.free?.target) prefs.applySnapshot(rec.free.target)
    singleExpandedKeep.value = false
    rollError.value = ''
    persist()
  }

  async function repeatRecord(rec: RollRecord): Promise<RollRecord | null> {
    loadRecord(rec)
    return roll()
  }

  function savePreset(rawName: string): RollPreset | null {
    const formula = text.value.trim()
    const name = rawName.trim() || note.value.trim() || formula
    if (!formula || !name) return null
    const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
    const preset: RollPreset = { id, name, formula, mode: mode.value, ...(note.value.trim() ? { note: note.value.trim() } : {}), target: targetSnap() }
    presets.value = [preset, ...presets.value.filter((p) => p.name !== name)].slice(0, 20)
    persist()
    return preset
  }

  function loadPreset(id: string): boolean {
    const preset = presets.value.find((p) => p.id === id)
    if (!preset) return false
    text.value = preset.formula
    mode.value = preset.mode
    if (preset.note !== undefined) note.value = preset.note
    if (preset.target) prefs.applySnapshot(preset.target)
    singleExpandedKeep.value = false
    rollError.value = ''
    persist()
    return true
  }

  function removePreset(id: string): void { presets.value = presets.value.filter((p) => p.id !== id); persist() }
  function clearHistory(): void { history.value = []; persist() }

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
    text, mode, note, presets, history, last, lastFree, settingsOpen, settingsTab, recentFree, outcome, setOutcome,
    fillState, copied, rowFill, rowCopiedId, error, rollError, builder, canRoll, keepTarget, keepMode, pending,
    setOwner, setPoints, setBackend, addOne, removeOne, addFate, step, clear, setText, setMode, setNote,
    setKeepMode, setKeepCount, applyAdvanced, openSettings, record, roll, repeatRecord,
    rollFormula, peekFormula, loadRecord, savePreset, loadPreset, removePreset, clearHistory, fill, copy, commentOf, presetById,
  }
})
