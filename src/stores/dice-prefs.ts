import { defineStore } from 'pinia'
import { ref } from 'vue'
import {
  DEFAULT_VISIBLE_ADVANCED_IDS,
  TARGET_PRESETS,
  defaultPresetValues,
  type AdvancedModId,
  type CompareDir,
  type OpposedCompare,
  type TargetEvalConfig,
  type TargetMode,
  type TargetPresetId,
  type TargetPresetValues,
} from '../rules/dice'

export type FreeAnimStyle = 'classic'
type PresetConfigMap = Record<TargetPresetId, TargetPresetValues>

const PREF_KEY = 'trpg-assistant:dice-free-prefs'

export interface FreePrefsState {
  targetOn: boolean
  targetMode: TargetMode
  targetPreset: TargetPresetId
  targetDir: CompareDir
  targetValue: number
  critMin: number
  critMax: number
  fumbleMin: number
  fumbleMax: number
  tiered: boolean
  strictSplit: number
  strictLowFumble: number
  strictHighFumble: number
  poolCritMargin: number
  poolBotchFumble: boolean
  presetConfigs: PresetConfigMap
  oppKind: 'roll' | 'fixed'
  oppNote: string
  oppFormula: string
  oppFixed: number
  oppKeepMode: 'normal' | 'kh' | 'kl'
  oppCompare: OpposedCompare
  oppTierTarget: number
  advancedOn: boolean
  visibleAdvancedIds: AdvancedModId[]
  explodeCap: number
  rerollCap: number
  animStyle: FreeAnimStyle
}

function defaultPresetMap(): PresetConfigMap {
  const out = {} as PresetConfigMap
  for (const p of TARGET_PRESETS) out[p.id] = defaultPresetValues(p.id)
  return out
}

function mergePresetValues(id: TargetPresetId, raw?: Partial<TargetPresetValues>): TargetPresetValues {
  const base = defaultPresetValues(id)
  if (!raw || typeof raw !== 'object') return base
  return {
    dir: raw.dir === 'lte' ? 'lte' : raw.dir === 'gte' ? 'gte' : base.dir,
    targetValue: typeof raw.targetValue === 'number' && Number.isFinite(raw.targetValue) ? raw.targetValue : base.targetValue,
    critMin: typeof raw.critMin === 'number' && Number.isFinite(raw.critMin) ? raw.critMin : base.critMin,
    critMax: typeof raw.critMax === 'number' && Number.isFinite(raw.critMax) ? raw.critMax : base.critMax,
    fumbleMin: typeof raw.fumbleMin === 'number' && Number.isFinite(raw.fumbleMin) ? raw.fumbleMin : base.fumbleMin,
    fumbleMax: typeof raw.fumbleMax === 'number' && Number.isFinite(raw.fumbleMax) ? raw.fumbleMax : base.fumbleMax,
    tiered: typeof raw.tiered === 'boolean' ? raw.tiered : base.tiered,
    strictSplit: typeof raw.strictSplit === 'number' && Number.isFinite(raw.strictSplit) ? raw.strictSplit : base.strictSplit,
    strictLowFumble: typeof raw.strictLowFumble === 'number' && Number.isFinite(raw.strictLowFumble) ? raw.strictLowFumble : base.strictLowFumble,
    strictHighFumble: typeof raw.strictHighFumble === 'number' && Number.isFinite(raw.strictHighFumble) ? raw.strictHighFumble : base.strictHighFumble,
    poolCritMargin: typeof raw.poolCritMargin === 'number' && Number.isFinite(raw.poolCritMargin) ? Math.max(0, raw.poolCritMargin) : base.poolCritMargin,
    poolBotchFumble: typeof raw.poolBotchFumble === 'boolean' ? raw.poolBotchFumble : base.poolBotchFumble,
  }
}

function defaults(): FreePrefsState {
  const presetConfigs = defaultPresetMap()
  const active = presetConfigs.dnd20
  return {
    targetOn: false,
    targetMode: 'single',
    targetPreset: 'dnd20',
    targetDir: active.dir,
    targetValue: active.targetValue,
    critMin: active.critMin,
    critMax: active.critMax,
    fumbleMin: active.fumbleMin,
    fumbleMax: active.fumbleMax,
    tiered: active.tiered,
    strictSplit: active.strictSplit,
    strictLowFumble: active.strictLowFumble,
    strictHighFumble: active.strictHighFumble,
    poolCritMargin: active.poolCritMargin,
    poolBotchFumble: active.poolBotchFumble,
    presetConfigs,
    oppKind: 'roll',
    oppNote: '',
    oppFormula: '1d20',
    oppFixed: 12,
    oppKeepMode: 'normal',
    oppCompare: 'high',
    oppTierTarget: 50,
    advancedOn: false,
    visibleAdvancedIds: [...DEFAULT_VISIBLE_ADVANCED_IDS],
    explodeCap: 20,
    rerollCap: 10,
    animStyle: 'classic',
  }
}

function loadPrefs(): FreePrefsState {
  const base = defaults()
  try {
    const raw = localStorage.getItem(PREF_KEY)
    if (!raw) return base
    const parsed = JSON.parse(raw) as Partial<FreePrefsState>
    const preset: TargetPresetId = typeof parsed.targetPreset === 'string' && TARGET_PRESETS.some((p) => p.id === parsed.targetPreset)
      ? parsed.targetPreset as TargetPresetId
      : base.targetPreset
    const presetConfigs = defaultPresetMap()
    const savedMap = parsed.presetConfigs
    for (const p of TARGET_PRESETS) {
      if (savedMap && savedMap[p.id]) presetConfigs[p.id] = mergePresetValues(p.id, savedMap[p.id])
    }
    const active = mergePresetValues(preset, {
      ...presetConfigs[preset],
      ...(parsed.targetDir ? { dir: parsed.targetDir } : {}),
      ...(typeof parsed.targetValue === 'number' ? { targetValue: parsed.targetValue } : {}),
      ...(typeof parsed.critMin === 'number' ? { critMin: parsed.critMin } : {}),
      ...(typeof parsed.critMax === 'number' ? { critMax: parsed.critMax } : {}),
      ...(typeof parsed.fumbleMin === 'number' ? { fumbleMin: parsed.fumbleMin } : {}),
      ...(typeof parsed.fumbleMax === 'number' ? { fumbleMax: parsed.fumbleMax } : {}),
      ...(typeof parsed.tiered === 'boolean' ? { tiered: parsed.tiered } : {}),
      ...(typeof parsed.strictSplit === 'number' ? { strictSplit: parsed.strictSplit } : {}),
      ...(typeof parsed.strictLowFumble === 'number' ? { strictLowFumble: parsed.strictLowFumble } : {}),
      ...(typeof parsed.strictHighFumble === 'number' ? { strictHighFumble: parsed.strictHighFumble } : {}),
      ...(typeof parsed.poolCritMargin === 'number' ? { poolCritMargin: parsed.poolCritMargin } : {}),
      ...(typeof parsed.poolBotchFumble === 'boolean' ? { poolBotchFumble: parsed.poolBotchFumble } : {}),
    })
    presetConfigs[preset] = { ...active }
    return {
      ...base,
      targetOn: typeof parsed.targetOn === 'boolean' ? parsed.targetOn : base.targetOn,
      targetMode: parsed.targetMode === 'opposed' ? 'opposed' : 'single',
      targetPreset: preset,
      targetDir: active.dir,
      targetValue: active.targetValue,
      critMin: active.critMin,
      critMax: active.critMax,
      fumbleMin: active.fumbleMin,
      fumbleMax: active.fumbleMax,
      tiered: active.tiered,
      strictSplit: active.strictSplit,
      strictLowFumble: active.strictLowFumble,
      strictHighFumble: active.strictHighFumble,
      poolCritMargin: active.poolCritMargin,
      poolBotchFumble: active.poolBotchFumble,
      presetConfigs,
      oppKind: parsed.oppKind === 'fixed' ? 'fixed' : 'roll',
      oppNote: typeof parsed.oppNote === 'string' ? parsed.oppNote : base.oppNote,
      oppFormula: typeof parsed.oppFormula === 'string' && parsed.oppFormula ? parsed.oppFormula : base.oppFormula,
      oppFixed: typeof parsed.oppFixed === 'number' && Number.isFinite(parsed.oppFixed) ? parsed.oppFixed : base.oppFixed,
      oppKeepMode: parsed.oppKeepMode === 'kh' || parsed.oppKeepMode === 'kl' ? parsed.oppKeepMode : 'normal',
      oppCompare: parsed.oppCompare === 'low' || parsed.oppCompare === 'tier' ? parsed.oppCompare : 'high',
      oppTierTarget: typeof parsed.oppTierTarget === 'number' && Number.isFinite(parsed.oppTierTarget) ? parsed.oppTierTarget : base.oppTierTarget,
      advancedOn: typeof parsed.advancedOn === 'boolean' ? parsed.advancedOn : base.advancedOn,
      visibleAdvancedIds: Array.isArray(parsed.visibleAdvancedIds) && parsed.visibleAdvancedIds.length ? parsed.visibleAdvancedIds : base.visibleAdvancedIds,
      explodeCap: typeof parsed.explodeCap === 'number' && parsed.explodeCap >= 1 ? Math.min(100, parsed.explodeCap) : base.explodeCap,
      rerollCap: typeof parsed.rerollCap === 'number' && parsed.rerollCap >= 1 ? Math.min(50, parsed.rerollCap) : base.rerollCap,
      animStyle: 'classic',
    }
  } catch (err) {
    console.warn('[trpg-assistant] 读取自由骰设置失败', err)
    return base
  }
}

/** 自由骰界面设置与规则预设偏好（持久化在本机，各预设独立保存参数）。 */
export const useDicePrefsStore = defineStore('dice-prefs', () => {
  const init = loadPrefs()
  const targetOn = ref(init.targetOn)
  const targetMode = ref<TargetMode>(init.targetMode)
  const targetPreset = ref<TargetPresetId>(init.targetPreset)
  const targetDir = ref<CompareDir>(init.targetDir)
  const targetValue = ref(init.targetValue)
  const critMin = ref(init.critMin)
  const critMax = ref(init.critMax)
  const fumbleMin = ref(init.fumbleMin)
  const fumbleMax = ref(init.fumbleMax)
  const tiered = ref(init.tiered)
  const strictSplit = ref(init.strictSplit)
  const strictLowFumble = ref(init.strictLowFumble)
  const strictHighFumble = ref(init.strictHighFumble)
  const poolCritMargin = ref(init.poolCritMargin)
  const poolBotchFumble = ref(init.poolBotchFumble)
  const presetConfigs = ref<PresetConfigMap>(init.presetConfigs)

  const oppKind = ref<'roll' | 'fixed'>(init.oppKind)
  const oppNote = ref(init.oppNote)
  const oppFormula = ref(init.oppFormula)
  const oppFixed = ref(init.oppFixed)
  const oppKeepMode = ref<'normal' | 'kh' | 'kl'>(init.oppKeepMode)
  const oppCompare = ref<OpposedCompare>(init.oppCompare)
  const oppTierTarget = ref(init.oppTierTarget)

  const advancedOn = ref(init.advancedOn)
  const visibleAdvancedIds = ref<AdvancedModId[]>(init.visibleAdvancedIds)
  const explodeCap = ref(init.explodeCap)
  const rerollCap = ref(init.rerollCap)
  const animStyle = ref<FreeAnimStyle>(init.animStyle)

  function activeValues(): TargetPresetValues {
    return {
      dir: targetDir.value,
      targetValue: targetValue.value,
      critMin: critMin.value,
      critMax: critMax.value,
      fumbleMin: fumbleMin.value,
      fumbleMax: fumbleMax.value,
      tiered: tiered.value,
      strictSplit: strictSplit.value,
      strictLowFumble: strictLowFumble.value,
      strictHighFumble: strictHighFumble.value,
      poolCritMargin: poolCritMargin.value,
      poolBotchFumble: poolBotchFumble.value,
    }
  }

  function syncActiveToMap(): void {
    presetConfigs.value[targetPreset.value] = activeValues()
  }

  function loadFromMap(id: TargetPresetId): void {
    const val = mergePresetValues(id, presetConfigs.value[id])
    targetDir.value = val.dir
    targetValue.value = val.targetValue
    critMin.value = val.critMin
    critMax.value = val.critMax
    fumbleMin.value = val.fumbleMin
    fumbleMax.value = val.fumbleMax
    tiered.value = val.tiered
    strictSplit.value = val.strictSplit
    strictLowFumble.value = val.strictLowFumble
    strictHighFumble.value = val.strictHighFumble
    poolCritMargin.value = val.poolCritMargin
    poolBotchFumble.value = val.poolBotchFumble
  }

  function snapshot(): FreePrefsState {
    syncActiveToMap()
    const cloned = {} as PresetConfigMap
    for (const p of TARGET_PRESETS) cloned[p.id] = { ...presetConfigs.value[p.id] }
    return {
      targetOn: targetOn.value,
      targetMode: targetMode.value,
      targetPreset: targetPreset.value,
      targetDir: targetDir.value,
      targetValue: targetValue.value,
      critMin: critMin.value,
      critMax: critMax.value,
      fumbleMin: fumbleMin.value,
      fumbleMax: fumbleMax.value,
      tiered: tiered.value,
      strictSplit: strictSplit.value,
      strictLowFumble: strictLowFumble.value,
      strictHighFumble: strictHighFumble.value,
      poolCritMargin: poolCritMargin.value,
      poolBotchFumble: poolBotchFumble.value,
      presetConfigs: cloned,
      oppKind: oppKind.value,
      oppNote: oppNote.value,
      oppFormula: oppFormula.value,
      oppFixed: oppFixed.value,
      oppKeepMode: oppKeepMode.value,
      oppCompare: oppCompare.value,
      oppTierTarget: oppTierTarget.value,
      advancedOn: advancedOn.value,
      visibleAdvancedIds: [...visibleAdvancedIds.value],
      explodeCap: explodeCap.value,
      rerollCap: rerollCap.value,
      animStyle: animStyle.value,
    }
  }

  function persist(): void {
    syncActiveToMap()
    try {
      localStorage.setItem(PREF_KEY, JSON.stringify(snapshot()))
    } catch (err) {
      console.warn('[trpg-assistant] 保存自由骰设置失败', err)
    }
  }

  function applyPreset(id: TargetPresetId): void {
    if (id !== targetPreset.value) syncActiveToMap()
    targetPreset.value = id
    loadFromMap(id)
    persist()
  }

  function resetPreset(id: TargetPresetId = targetPreset.value): void {
    presetConfigs.value[id] = defaultPresetValues(id)
    if (id === targetPreset.value) loadFromMap(id)
    persist()
  }

  function toggleVisibleAdvanced(id: AdvancedModId): void {
    const has = visibleAdvancedIds.value.includes(id)
    if (has && visibleAdvancedIds.value.length <= 1) return
    visibleAdvancedIds.value = has
      ? visibleAdvancedIds.value.filter((x) => x !== id)
      : [...visibleAdvancedIds.value, id]
    persist()
  }

  function evalConfig(): TargetEvalConfig {
    return {
      preset: targetPreset.value,
      dir: targetDir.value,
      targetValue: targetValue.value,
      critMin: critMin.value,
      critMax: critMax.value,
      fumbleMin: fumbleMin.value,
      fumbleMax: fumbleMax.value,
      tiered: tiered.value,
      strictSplit: strictSplit.value,
      strictLowFumble: strictLowFumble.value,
      strictHighFumble: strictHighFumble.value,
      poolCritMargin: poolCritMargin.value,
      poolBotchFumble: poolBotchFumble.value,
    }
  }

  function applySnapshot(snap: Partial<FreePrefsState>): void {
    if (snap.targetOn !== undefined) targetOn.value = snap.targetOn
    if (snap.targetMode) targetMode.value = snap.targetMode
    if (snap.targetPreset && snap.targetPreset !== targetPreset.value) {
      syncActiveToMap()
      targetPreset.value = snap.targetPreset
      loadFromMap(snap.targetPreset)
    }
    if (snap.targetDir) targetDir.value = snap.targetDir
    if (snap.targetValue !== undefined) targetValue.value = snap.targetValue
    if (snap.critMin !== undefined) critMin.value = snap.critMin
    if (snap.critMax !== undefined) critMax.value = snap.critMax
    if (snap.fumbleMin !== undefined) fumbleMin.value = snap.fumbleMin
    if (snap.fumbleMax !== undefined) fumbleMax.value = snap.fumbleMax
    if (snap.tiered !== undefined) tiered.value = snap.tiered
    if (snap.strictSplit !== undefined) strictSplit.value = snap.strictSplit
    if (snap.strictLowFumble !== undefined) strictLowFumble.value = snap.strictLowFumble
    if (snap.strictHighFumble !== undefined) strictHighFumble.value = snap.strictHighFumble
    if (snap.poolCritMargin !== undefined) poolCritMargin.value = snap.poolCritMargin
    if (snap.poolBotchFumble !== undefined) poolBotchFumble.value = snap.poolBotchFumble
    if (snap.oppKind) oppKind.value = snap.oppKind
    if (snap.oppNote !== undefined) oppNote.value = snap.oppNote
    if (snap.oppFormula) oppFormula.value = snap.oppFormula
    if (snap.oppFixed !== undefined) oppFixed.value = snap.oppFixed
    if (snap.oppKeepMode) oppKeepMode.value = snap.oppKeepMode
    if (snap.oppCompare) oppCompare.value = snap.oppCompare
    if (snap.oppTierTarget !== undefined) oppTierTarget.value = snap.oppTierTarget
    persist()
  }

  function resetDefaults(): void {
    const d = defaults()
    targetOn.value = d.targetOn
    targetMode.value = d.targetMode
    targetPreset.value = d.targetPreset
    presetConfigs.value = d.presetConfigs
    loadFromMap(d.targetPreset)
    oppKind.value = d.oppKind
    oppNote.value = d.oppNote
    oppFormula.value = d.oppFormula
    oppFixed.value = d.oppFixed
    oppKeepMode.value = d.oppKeepMode
    oppCompare.value = d.oppCompare
    oppTierTarget.value = d.oppTierTarget
    advancedOn.value = d.advancedOn
    visibleAdvancedIds.value = d.visibleAdvancedIds
    explodeCap.value = d.explodeCap
    rerollCap.value = d.rerollCap
    animStyle.value = d.animStyle
    persist()
  }

  return {
    targetOn, targetMode, targetPreset, targetDir, targetValue, critMin, critMax, fumbleMin, fumbleMax, tiered,
    strictSplit, strictLowFumble, strictHighFumble, poolCritMargin, poolBotchFumble, presetConfigs,
    oppKind, oppNote, oppFormula, oppFixed, oppKeepMode, oppCompare, oppTierTarget,
    advancedOn, visibleAdvancedIds, explodeCap, rerollCap, animStyle,
    persist, snapshot, applyPreset, resetPreset, toggleVisibleAdvanced, evalConfig, applySnapshot, resetDefaults,
  }
})
