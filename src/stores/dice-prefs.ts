import { defineStore } from 'pinia'
import { ref } from 'vue'
import {
  DEFAULT_VISIBLE_ADVANCED_IDS,
  presetById,
  type AdvancedModId,
  type CompareDir,
  type OpposedCompare,
  type TargetEvalConfig,
  type TargetMode,
  type TargetPresetId,
} from '../rules/dice'

export type FreeAnimStyle = 'classic'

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

function defaults(): FreePrefsState {
  const p = presetById('dnd20')
  return {
    targetOn: false,
    targetMode: 'single',
    targetPreset: p.id,
    targetDir: p.dir,
    targetValue: p.defaultTarget,
    critMin: p.critMin,
    critMax: p.critMax,
    fumbleMin: p.fumbleMin,
    fumbleMax: p.fumbleMax,
    tiered: p.tiered,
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
    return {
      ...base,
      targetOn: typeof parsed.targetOn === 'boolean' ? parsed.targetOn : base.targetOn,
      targetMode: parsed.targetMode === 'opposed' ? 'opposed' : 'single',
      targetPreset: typeof parsed.targetPreset === 'string' ? parsed.targetPreset as TargetPresetId : base.targetPreset,
      targetDir: parsed.targetDir === 'lte' ? 'lte' : 'gte',
      targetValue: typeof parsed.targetValue === 'number' && Number.isFinite(parsed.targetValue) ? parsed.targetValue : base.targetValue,
      critMin: typeof parsed.critMin === 'number' ? parsed.critMin : base.critMin,
      critMax: typeof parsed.critMax === 'number' ? parsed.critMax : base.critMax,
      fumbleMin: typeof parsed.fumbleMin === 'number' ? parsed.fumbleMin : base.fumbleMin,
      fumbleMax: typeof parsed.fumbleMax === 'number' ? parsed.fumbleMax : base.fumbleMax,
      tiered: typeof parsed.tiered === 'boolean' ? parsed.tiered : base.tiered,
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

/** 自由骰界面设置与规则预设偏好（持久化在本机，与人物和战役解耦）。 */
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

  function snapshot(): FreePrefsState {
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
    try {
      localStorage.setItem(PREF_KEY, JSON.stringify(snapshot()))
    } catch (err) {
      console.warn('[trpg-assistant] 保存自由骰设置失败', err)
    }
  }

  function applyPreset(id: TargetPresetId): void {
    const def = presetById(id)
    targetPreset.value = def.id
    targetDir.value = def.dir
    targetValue.value = def.defaultTarget
    critMin.value = def.critMin
    critMax.value = def.critMax
    fumbleMin.value = def.fumbleMin
    fumbleMax.value = def.fumbleMax
    tiered.value = def.tiered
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
    }
  }

  function applySnapshot(snap: Partial<FreePrefsState>): void {
    if (snap.targetOn !== undefined) targetOn.value = snap.targetOn
    if (snap.targetMode) targetMode.value = snap.targetMode
    if (snap.targetPreset) targetPreset.value = snap.targetPreset
    if (snap.targetDir) targetDir.value = snap.targetDir
    if (snap.targetValue !== undefined) targetValue.value = snap.targetValue
    if (snap.critMin !== undefined) critMin.value = snap.critMin
    if (snap.critMax !== undefined) critMax.value = snap.critMax
    if (snap.fumbleMin !== undefined) fumbleMin.value = snap.fumbleMin
    if (snap.fumbleMax !== undefined) fumbleMax.value = snap.fumbleMax
    if (snap.tiered !== undefined) tiered.value = snap.tiered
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
    targetDir.value = d.targetDir
    targetValue.value = d.targetValue
    critMin.value = d.critMin
    critMax.value = d.critMax
    fumbleMin.value = d.fumbleMin
    fumbleMax.value = d.fumbleMax
    tiered.value = d.tiered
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
    oppKind, oppNote, oppFormula, oppFixed, oppKeepMode, oppCompare, oppTierTarget,
    advancedOn, visibleAdvancedIds, explodeCap, rerollCap, animStyle,
    persist, snapshot, applyPreset, toggleVisibleAdvanced, evalConfig, applySnapshot, resetDefaults,
  }
})
