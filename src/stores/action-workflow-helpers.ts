// 行动向导前端纯辅助（P7-11 改为读整机回报）：界面视图拼装、步骤、缺项（横幅 + 角标）、自动模式偏好、战报。
import type { CheckAdvMode } from '../rules/kernel/checks'
import type {
  ActionAttackOut, ActionCardInfo, ActionCheckOut, ActionRecipe, ActionReport, ActionSaveOut, ActionTargetOut,
  WorkflowActivitySummary, WorkflowBlocker, WorkflowDamageRollResult, WorkflowPrepareResult, WorkflowStepId,
} from '../rules/kernel/workflow-types'

/** 界面用的「准备 + 卡片」合并视图（步骤里的豁免 / 检定 / 效果都来自官方聊天卡）。 */
export type WorkflowSelected = WorkflowActivitySummary & {
  hasAttack: boolean; hasSave: boolean; hasCheck: boolean; hasDamage: boolean; hasFormula: boolean; isHeal: boolean
  degraded: boolean; degradedReason: string | null
}
export type WorkflowView = Omit<WorkflowPrepareResult, 'selected'> & Omit<ActionCardInfo, 'hasAttack' | 'hasSave' | 'hasCheck' | 'hasDamage' | 'hasFormula' | 'isHeal'> & { selected: WorkflowSelected }

export interface AttackRow { id: string; index: number; targetId: string | null; mode: CheckAdvMode; bonus: string; targetAcOverride: number | null; manualHit: boolean | null; manualCrit: boolean | null; result: ActionAttackOut | null; damage: WorkflowDamageRollResult | null }
export interface SaveRow { actorId: string; actorName: string; mode: CheckAdvMode; manualPassed: boolean | null; result: ActionSaveOut | null }
export interface CheckRow { actorId: string; actorName: string; mode: CheckAdvMode; result: ActionCheckOut | null }

const EMPTY_CARD: Omit<ActionCardInfo, 'activityId' | 'activityType' | 'activityName' | 'itemName'> = {
  buttons: [], hasAttack: false, hasSave: false, hasCheck: false, hasDamage: false, hasFormula: false, isHeal: false,
  saveSpec: null, checkSpec: null, utilitySpec: null, healSpec: null, damageHint: '', damageChoices: [], effects: [],
  enchant: null, form: false, mapActions: [], unsupported: [], scaling: 0, spellLevel: null, targetLimit: null, damageDistribution: null,
}

export function buildView(prep: WorkflowPrepareResult, card: ActionCardInfo | null): WorkflowView {
  const c = card ?? { ...EMPTY_CARD, activityId: prep.selected.id, activityType: prep.selected.type, activityName: prep.selected.name, itemName: prep.itemName }
  const nothingToRoll = !c.hasAttack && !c.hasSave && !c.hasCheck && !c.hasDamage && !c.hasFormula && !c.effects.length && !c.enchant && !c.form
  const map = c.mapActions.map((m) => m.label).filter(Boolean)
  const degradedReason = map.length ? `需要地图：${map.join('、')}（等地图功能接上后自动；本次照常完成消耗、专注与战报）` : null
  return {
    ...prep, ...c,
    selected: {
      ...prep.selected, hasAttack: c.hasAttack, hasSave: c.hasSave, hasCheck: c.hasCheck, hasDamage: c.hasDamage, hasFormula: c.hasFormula, isHeal: c.isHeal,
      degraded: nothingToRoll && !!map.length, degradedReason,
    },
  }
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

export const STEP_LABELS: Record<WorkflowStepId, string> = { config: '准备', targets: '目标', check: '判定', damage: '数值', effects: '效果', summary: '汇总' }

export function stepTitle(step: WorkflowStepId, view: WorkflowView | null): string {
  if (step === 'check' && view) {
    if (view.selected.hasAttack) return '命中'
    if (view.selected.hasSave) return '豁免'
    if (view.selected.hasCheck) return '检定'
    if (view.selected.hasFormula) return '公式'
  }
  if (step === 'damage' && view) return view.selected.isHeal ? '治疗' : '伤害'
  return STEP_LABELS[step]
}

/** 步骤 = 官方卡上的按钮（action-card 已按官方登记分好类）。 */
export function stepsForView(v: WorkflowView): WorkflowStepId[] {
  const s = v.selected
  const effects = v.effects.length > 0 || !!v.enchant || v.form
  const steps: WorkflowStepId[] = ['config']
  if (s.hasAttack || s.hasSave || s.hasDamage || s.hasCheck || v.effects.length > 0) steps.push('targets')
  if (s.hasAttack || s.hasSave || s.hasCheck || s.hasFormula) steps.push('check')
  if (s.hasDamage) steps.push('damage')
  if (effects) steps.push('effects')
  steps.push('summary')
  return steps
}

export function attackRows(r: ActionRecipe, rep: ActionReport | null): AttackRow[] {
  return r.attacks.map((a, i) => ({
    id: `atk-${i}`, index: i, targetId: a.targetId, mode: a.mode, bonus: a.bonus, targetAcOverride: a.acOverride,
    manualHit: a.manualHit, manualCrit: a.manualCrit, result: rep?.attacks.find((x) => x.index === i) ?? null, damage: rep?.damages[`damage:${i}`] ?? null,
  }))
}

export function effectiveHitOf(a: AttackRow): boolean {
  if (a.manualHit !== null) return a.manualHit
  return a.result?.effectiveHit ?? false
}

export function effectiveSavePassedOf(s: SaveRow): boolean {
  if (s.manualPassed !== null) return s.manualPassed
  return s.result?.passed ?? false
}

export function concPassedOf(t: ActionTargetOut, r: ActionRecipe): boolean {
  const plan = r.conc[t.actorId]
  if (plan?.manualPassed !== null && plan?.manualPassed !== undefined) return plan.manualPassed
  return t.conc ? t.conc.passed : true
}

/** 挡住自动推进 / 确认的缺项。 */
export function computeWorkflowBlockers(v: WorkflowView | null, rep: ActionReport | null, steps: WorkflowStepId[], r: ActionRecipe | null, skipTargets: boolean): WorkflowBlocker[] {
  if (!v || !r) return []
  const list: WorkflowBlocker[] = [...v.blockers]
  for (const note of rep?.blocked ?? []) list.push({ step: 'config', field: 'use', label: '官方没让这次使用', detail: note, severity: 'blocking' })
  if (steps.includes('targets') && !skipTargets && r.targets.length === 0) {
    list.push({ step: 'targets', field: 'targetsList', label: '尚未选择目标', detail: '请勾选至少 1 个目标；如果只需在本地记一笔消耗与掷骰，请点「不选目标，仅扣资源与掷骰」。', severity: 'blocking' })
  }
  return list
}

/** 跳到汇总前：还有没掷的必要骰。 */
export function computeIncompleteRollBlockers(v: WorkflowView | null, steps: WorkflowStepId[], attacks: AttackRow[], saves: SaveRow[], checks: CheckRow[], rep: ActionReport | null): WorkflowBlocker[] {
  if (!v) return []
  const s = v.selected
  const list: WorkflowBlocker[] = []
  if (steps.includes('check')) {
    if (s.hasAttack && attacks.some((a) => !a.result && a.manualHit === null)) list.push({ step: 'check', field: 'attackRolls', label: '尚未掷攻击命中', detail: '请掷出命中检定或手动标记命中/未中，也可使用全自动计算。', severity: 'warn' })
    if (s.hasSave && saves.some((x) => !x.result && x.manualPassed === null)) list.push({ step: 'check', field: 'saveRolls', label: '尚未掷目标豁免', detail: '请掷出目标豁免检定或手动标记通过/失败。', severity: 'warn' })
    if (s.hasCheck && checks.some((c) => !c.result)) list.push({ step: 'check', field: 'checkRolls', label: '尚未掷检定', detail: '请先掷出本次属性/技能/工具检定。', severity: 'warn' })
    if (s.hasFormula && !rep?.formula) list.push({ step: 'check', field: 'utilityRoll', label: '尚未掷公式', detail: '请先掷出本次活动附带的公式。', severity: 'warn' })
  }
  if (steps.includes('damage')) {
    const missing = s.hasAttack ? attacks.some((a) => effectiveHitOf(a) && !a.damage) : !rep?.damages.damage
    if (missing) list.push({ step: 'damage', field: 'damageRoll', label: s.isHeal ? '尚未掷治疗量' : '尚未掷伤害', detail: `请先掷出${s.isHeal ? '治疗' : '伤害'}，或点「全自动算到底」。`, severity: 'warn' })
  }
  return list
}

const GENERIC_ACTIVITY_NAMES = new Set(['效用', '功能', 'utility', '使用'])

/** 过滤没有意义的通用占位名（如「效用」「功能」「Utility」）。 */
export function isGenericActivityName(name: string | null | undefined): boolean {
  const t = String(name ?? '').trim().toLowerCase()
  return !t || GENERIC_ACTIVITY_NAMES.has(t)
}

/** 该目标是否真的有数值或状态变化（避免输出「HP 7→7」废话）。 */
export function hasTargetDelta(t: ActionTargetOut): boolean {
  return t.hpAfter !== t.hpBefore
    || t.appliedAmount !== 0
    || t.tempAfter !== t.tempBefore
    || t.acAfter !== t.acBefore
    || !!t.concentrationCheck
    || t.effectsApplied.length > 0
}

/** 战报：全部取自整机回报（与写进存档的是同一次运行）。 */
export function buildWorkflowSummaryLine(v: WorkflowView, rep: ActionReport | null, r: ActionRecipe, names: Record<string, string>): string {
  const showAct = !!v.selected.name && v.selected.name !== v.itemName && !isGenericActivityName(v.selected.name)
  const head = `【${v.actorName} 使用「${v.itemName}${showAct ? ` · ${v.selected.name}` : ''}」】`
  const segs: string[] = [head]
  if (v.usage.consumeSpellSlot && v.usage.spellSlot) {
    const slot = v.slotOptions.find((s) => s.value === v.usage.spellSlot)
    if (slot) segs.push(`施放档位：${slot.label}`)
  }
  if (v.selected.degradedReason) segs.push(`说明：${v.selected.degradedReason}`)
  if (!rep) return segs.join('\n')
  const rows = attackRows(r, rep)
  if (rows.length) {
    segs.push(rows.map((a, i) => {
      const who = a.targetId ? (names[a.targetId] ?? '目标') : `第${i + 1}发`
      const hit = effectiveHitOf(a)
      const dmg = hit && a.damage ? ` 伤害 ${a.damage.total}（${a.damage.formula}）` : ''
      return `${who} 命中 ${a.result ? a.result.total : '手判'}${a.result?.critical ? '（暴击！）' : hit ? '（中）' : '（未中）'}${dmg}`
    }).join('；'))
  }
  if (rep.saves.length) segs.push(rep.saves.map((s) => `${s.actorName} 豁免 ${s.total}（DC ${s.dc}，${s.effectivePassed ? '通过' : '失败'}）`).join('；'))
  if (rep.checks.length) segs.push(rep.checks.map((c) => `${c.actorName} 检定 ${c.total}${c.passed === null ? '' : c.passed ? '（成功）' : '（失败）'}`).join('；'))
  if (rep.formula) segs.push(`${v.utilitySpec?.label ?? '公式'}：${rep.formula.total}（${rep.formula.formula}）`)
  const shared = rep.damages.damage
  if (shared && v.damageDistribution) segs.push(`每发伤害 ${shared.total}（${shared.formula}）`)
  else if (shared) segs.push(`${shared.isTempHp ? '临时生命' : shared.isHealing ? '治疗' : '伤害'}总计 ${shared.total}（${shared.formula}）`)
  const changed = rep.targets.map((t) => {
    const chunks: string[] = []
    if (t.hpAfter !== t.hpBefore || t.appliedAmount !== 0) chunks.push(`HP ${t.hpBefore}→${t.hpAfter}`)
    const mc = v.damageDistribution ? r.missileCounts?.[t.actorId] : undefined
    if (typeof mc === 'number' && mc > 1) chunks.unshift(`${mc}发`)
    if (t.tempAfter !== t.tempBefore) chunks.push(`临时 ${t.tempBefore}→${t.tempAfter}`)
    if (t.acAfter !== t.acBefore) chunks.push(`AC ${t.acBefore}→${t.acAfter}`)
    if (t.concentrationCheck) chunks.push(t.concentrationEnded ? '专注打断' : '专注维持')
    if (t.effectsApplied.length) chunks.push(`效果+${t.effectsApplied.map((e) => e.name).join('/')}`)
    return chunks.length ? `${t.actorName} ${chunks.join('·')}` : ''
  }).filter(Boolean)
  if (changed.length) segs.push(`目标变化：${changed.join('；')}`)
  if (rep.enchanted) segs.push(`附魔：${rep.enchanted}`)
  if (rep.formApplied.length) segs.push(`形态：${rep.formApplied.join('/')}`)
  return segs.join('\n')
}
