// P7-4 第二批前端纯辅助：动态步骤计算、实时缺失/阻塞检测（驱动顶部横幅 + SVG 必填图标）、自动模式偏好与战报格式化。
import type { CheckAdvMode, CheckRollResult } from '../rules/kernel/checks'
import type {
  WorkflowAttackRollResult, WorkflowBlocker, WorkflowConcRollResult, WorkflowDamageRollResult,
  WorkflowPrepareResult, WorkflowSaveRollEntry, WorkflowStepId, WorkflowTargetPreviewResult,
  WorkflowTargetSnapshot,
} from '../rules/kernel/workflow-types'

export interface AttackEntryState {
  id: string
  targetId: string | null
  mode: CheckAdvMode
  bonus: string
  targetAcOverride: number | null
  result: WorkflowAttackRollResult | null
  manualHit: boolean | null
}

export interface SaveEntryState {
  actorId: string
  actorName: string
  mode: CheckAdvMode
  result: WorkflowSaveRollEntry | null
  manualPassed: boolean | null
}

export interface CheckEntryState {
  actorId: string
  actorName: string
  mode: CheckAdvMode
  result: CheckRollResult | null
}

export interface ConcState {
  mode: CheckAdvMode
  bonus: string
  result: WorkflowConcRollResult | null
  manualPassed: boolean | null
}

export interface WorkflowSnapshotForEval {
  prep: WorkflowPrepareResult | null
  steps: WorkflowStepId[]
  selectedTargetIds: string[]
  skipTargets: boolean
  applyToTargets: boolean
  attacks: AttackEntryState[]
  saves: SaveEntryState[]
  checks: CheckEntryState[]
  utilityResult: WorkflowDamageRollResult | null
  damageResult: WorkflowDamageRollResult | null
}

const PREFS_KEY = 'trpg-assistant:workflow-prefs'

export function loadWorkflowAutoMode(): boolean {
  if (typeof localStorage === 'undefined') return false
  try {
    const raw = localStorage.getItem(PREFS_KEY)
    if (!raw) return false
    const data = JSON.parse(raw) as { autoMode?: unknown }
    return data.autoMode === true
  } catch {
    return false
  }
}

export function saveWorkflowAutoMode(autoMode: boolean): void {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify({ autoMode }))
  } catch (err) {
    console.warn('[trpg-assistant] 保存行动向导偏好失败', err)
  }
}

export const STEP_LABELS: Record<WorkflowStepId, string> = {
  config: '准备',
  targets: '目标',
  check: '判定',
  damage: '数值',
  effects: '效果',
  summary: '汇总',
}

export function stepTitle(step: WorkflowStepId, prep: WorkflowPrepareResult | null): string {
  if (step === 'check' && prep) {
    if (prep.selected.hasAttack) return '命中'
    if (prep.selected.hasSave) return '豁免'
    if (prep.selected.hasCheck) return '检定'
    if (prep.selected.hasFormula) return '公式'
  }
  if (step === 'damage' && prep) {
    return prep.selected.isHeal ? '治疗' : '伤害'
  }
  return STEP_LABELS[step]
}

export function stepsForActivity(prep: WorkflowPrepareResult): WorkflowStepId[] {
  if (prep.selected.degraded) return ['config', 'summary']
  const steps: WorkflowStepId[] = ['config']
  const needsTargets = prep.selected.hasAttack || prep.selected.hasSave || prep.selected.hasDamage || prep.selected.hasCheck || prep.effects.length > 0
  if (needsTargets) steps.push('targets')
  if (prep.selected.hasAttack || prep.selected.hasSave || prep.selected.hasCheck || prep.selected.hasFormula) {
    steps.push('check')
  }
  if (prep.selected.hasDamage) steps.push('damage')
  if (prep.effects.length > 0) steps.push('effects')
  steps.push('summary')
  return steps
}

export function effectiveHitOf(a: AttackEntryState): boolean {
  if (a.manualHit !== null) return a.manualHit
  if (a.result?.hit !== null && a.result?.hit !== undefined) return a.result.hit
  return true
}

export function effectiveSavePassedOf(s: SaveEntryState): boolean {
  if (s.manualPassed !== null) return s.manualPassed
  if (s.result) return s.result.passed
  return false
}

export function multiplierForTarget(
  actorId: string,
  prep: WorkflowPrepareResult,
  attacks: AttackEntryState[],
  saves: SaveEntryState[],
): number {
  if (prep.selected.hasAttack) {
    const rows = attacks.filter((a) => a.targetId === actorId)
    if (!rows.length) return 1
    const hits = rows.filter(effectiveHitOf).length
    return hits
  }
  if (prep.selected.hasSave) {
    const row = saves.find((s) => s.actorId === actorId)
    if (!row) return 1
    const passed = effectiveSavePassedOf(row)
    if (!passed) return 1
    const onSave = prep.saveSpec?.onSave ?? 'half'
    return onSave === 'none' ? 0 : onSave === 'full' ? 1 : 0.5
  }
  return 1
}

/** 计算当前阻塞自动推进/提交的全部缺失项（同时供顶部横幅、圆圈角标与字段 SVG 图标使用）。 */
export function computeWorkflowBlockers(state: WorkflowSnapshotForEval): WorkflowBlocker[] {
  const prep = state.prep
  if (!prep) return []
  const list: WorkflowBlocker[] = [...prep.blockers]
  if (state.steps.includes('targets') && !state.skipTargets && state.selectedTargetIds.length === 0) {
    list.push({
      step: 'targets',
      field: 'targetsList',
      label: '尚未选择目标',
      detail: '请勾选至少 1 个目标；如果只需在本地记一笔消耗与掷骰，请点「不选目标，仅扣资源与掷骰」。',
      severity: 'blocking',
    })
  }
  return list
}

/** 手动跳到汇总前检查：是否还有尚未掷出且非跳过的必要步骤（用于底部点击下一步/直达汇总引导）。 */
export function computeIncompleteRollBlockers(state: WorkflowSnapshotForEval): WorkflowBlocker[] {
  const prep = state.prep
  if (!prep) return []
  const list: WorkflowBlocker[] = []
  if (state.steps.includes('check')) {
    if (prep.selected.hasAttack && state.attacks.some((a) => !a.result && a.manualHit === null)) {
      list.push({ step: 'check', field: 'attackRolls', label: '尚未掷攻击命中', detail: '请掷出命中检定或手动标记命中/未中，也可使用全自动计算。', severity: 'warn' })
    }
    if (prep.selected.hasSave && state.selectedTargetIds.length > 0 && state.saves.some((s) => !s.result && s.manualPassed === null)) {
      list.push({ step: 'check', field: 'saveRolls', label: '尚未掷目标豁免', detail: '请掷出目标豁免检定或手动标记通过/失败。', severity: 'warn' })
    }
    if (prep.selected.hasCheck && state.checks.some((c) => !c.result)) {
      list.push({ step: 'check', field: 'checkRolls', label: '尚未掷检定', detail: '请先掷出本次属性/技能/工具检定。', severity: 'warn' })
    }
    if (prep.selected.hasFormula && !state.utilityResult) {
      list.push({ step: 'check', field: 'utilityRoll', label: '尚未掷公式', detail: '请先掷出本次活动附带的杂项公式。', severity: 'warn' })
    }
  }
  if (state.steps.includes('damage') && !state.damageResult) {
    const anyAttackAllMiss = prep.selected.hasAttack && state.attacks.length > 0 && state.attacks.every((a) => !effectiveHitOf(a))
    if (!anyAttackAllMiss) {
      list.push({
        step: 'damage',
        field: 'damageRoll',
        label: prep.selected.isHeal ? '尚未掷治疗量' : '尚未掷伤害',
        detail: `请先掷出${prep.selected.isHeal ? '治疗' : '伤害'}公式，或点右上/下方「全自动算到底」。`,
        severity: 'warn',
      })
    }
  }
  return list
}

export function buildWorkflowSummaryLine(params: {
  prep: WorkflowPrepareResult
  targetsMap: Record<string, WorkflowTargetSnapshot>
  attacks: AttackEntryState[]
  saves: SaveEntryState[]
  checks: CheckEntryState[]
  utilityResult: WorkflowDamageRollResult | null
  damageResult: WorkflowDamageRollResult | null
  previews: WorkflowTargetPreviewResult[]
  concStates: Record<string, ConcState>
  appliedEffects: Record<string, string[]>
  applyToTargets: boolean
}): string {
  const { prep, targetsMap, attacks, saves, checks, utilityResult, damageResult, previews, concStates, appliedEffects, applyToTargets } = params
  const head = `【${prep.actorName} 使用「${prep.itemName}${prep.selected.name && prep.selected.name !== prep.itemName ? ` · ${prep.selected.name}` : ''}」】`
  const segs: string[] = [head]
  if (prep.usage.consumeSpellSlot && prep.usage.spellSlot) {
    const slot = prep.slotOptions.find((s) => s.value === prep.usage.spellSlot)
    if (slot) segs.push(`施放档位：${slot.label}`)
  }
  if (prep.selected.degraded && prep.selected.degradedReason) {
    segs.push(`说明：${prep.selected.degradedReason}`)
  }
  if (attacks.length) {
    const parts = attacks.map((a, i) => {
      const tName = a.targetId ? (targetsMap[a.targetId]?.name ?? '目标') : `第${i + 1}发`
      const hit = effectiveHitOf(a)
      const val = a.result ? `${a.result.total}` : '手判'
      return `${tName} 命中 ${val}${a.result?.isCritical ? '（暴击！）' : hit ? '（中）' : '（未中）'}`
    })
    segs.push(parts.join('；'))
  }
  if (saves.length) {
    const parts = saves.map((s) => {
      const passed = effectiveSavePassedOf(s)
      const val = s.result ? `${s.result.total}` : '手判'
      return `${s.actorName} 豁免 ${val}（DC ${prep.saveSpec?.dc ?? '-'}，${passed ? '通过' : '失败'}）`
    })
    segs.push(parts.join('；'))
  }
  if (checks.length) {
    segs.push(checks.map((c) => `${c.actorName} 检定 ${c.result ? c.result.total : '-'}`).join('；'))
  }
  if (utilityResult) {
    segs.push(`${prep.utilitySpec?.label ?? '公式'}：${utilityResult.total}（${utilityResult.formula}）`)
  }
  if (damageResult) {
    const kindWord = damageResult.isTempHp ? '临时生命' : damageResult.isHealing ? '治疗' : '伤害'
    segs.push(`${kindWord}总计 ${damageResult.total}（${damageResult.formula}）`)
  }
  if (applyToTargets && previews.length) {
    const lines = previews.map((p) => {
      const chunks = [`${p.actorName} HP ${p.hpBefore}→${p.hpAfter}`]
      if (p.tempAfter !== p.tempBefore) chunks.push(`临时 ${p.tempBefore}→${p.tempAfter}`)
      const cs = concStates[p.actorId]
      if (p.concentrationCheck && cs) {
        const maintained = cs.manualPassed !== null ? cs.manualPassed : cs.result ? cs.result.passed : true
        chunks.push(maintained ? '专注维持' : '专注打断')
      }
      const effIds = appliedEffects[p.actorId] ?? []
      if (effIds.length) {
        const names = effIds.map((id) => prep.effects.find((e) => e.id === id)?.name).filter(Boolean)
        if (names.length) chunks.push(`效果+${names.join('/')}`)
      }
      return chunks.join('·')
    })
    segs.push(`目标变化：${lines.join('；')}`)
  }
  return segs.join('\n')
}
