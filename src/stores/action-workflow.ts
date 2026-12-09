// P7-4 第二批前端状态机：步进微调、持久化自动模式、缺失横幅跳转、[回去改] 级联重算与多角色单次原子提交。
import { defineStore } from 'pinia'
import { computed, ref, shallowRef } from 'vue'
import type { KernelChange } from '../schemas/kernel'
import type {
  WorkflowBlocker, WorkflowCommitRequest, WorkflowCommitResult, WorkflowDamageRollResult,
  WorkflowPrepareResult, WorkflowStepId, WorkflowTargetPreviewResult, WorkflowTargetSnapshot, WorkflowUsageOverrides,
} from '../rules/kernel/workflow-types'
import { useAppStore } from './app'
import { useCampaignStore } from './campaign'
import { consumeCheckTestPoint } from './check-runner'
import { useDiceStore } from './dice'
import { usePersonStore } from './person'
import { categoryOf, useRosterStore } from './roster'
import { useToastStore } from './toast'
import {
  buildWorkflowSummaryLine, computeIncompleteRollBlockers, computeWorkflowBlockers,
  effectiveHitOf, loadWorkflowAutoMode, multiplierForTarget, saveWorkflowAutoMode,
  stepsForActivity, type AttackEntryState, type CheckEntryState, type ConcState, type SaveEntryState,
} from './action-workflow-helpers'
import { createWorkflowRollActions } from './action-workflow-rolls'

export const useActionWorkflowStore = defineStore('actionWorkflow', () => {
  const app = useAppStore()
  const campaign = useCampaignStore()
  const person = usePersonStore()
  const roster = useRosterStore()
  const dice = useDiceStore()
  const toast = useToastStore()

  const casterId = ref('')
  const itemId = ref('')
  const itemDisplayName = ref('')
  const prep = shallowRef<WorkflowPrepareResult | null>(null)
  const candidates = shallowRef<WorkflowTargetSnapshot[]>([])
  const loading = ref(false)
  const busy = ref(false)
  const committing = ref(false)
  const error = ref('')

  const autoMode = ref(loadWorkflowAutoMode())
  const currentStep = ref<WorkflowStepId>('config')
  const returnStep = ref<WorkflowStepId | null>(null)
  const banner = shallowRef<{ title: string; items: WorkflowBlocker[] } | null>(null)
  const visitedSteps = ref<Set<WorkflowStepId>>(new Set(['config']))

  const overrides = shallowRef<WorkflowUsageOverrides>({})
  const selectedTargetIds = ref<string[]>([])
  const skipTargets = ref(false)
  const applyToTargets = ref(true)
  const attacks = shallowRef<AttackEntryState[]>([])
  const saves = shallowRef<SaveEntryState[]>([])
  const saveAbility = ref('')
  const saveBonus = ref('')
  const checks = shallowRef<CheckEntryState[]>([])
  const utilityResult = shallowRef<WorkflowDamageRollResult | null>(null)
  const utilityBonus = ref('')
  const damageCritical = ref(false)
  const damageBonus = ref('')
  const damageResult = shallowRef<WorkflowDamageRollResult | null>(null)
  const previews = shallowRef<WorkflowTargetPreviewResult[]>([])
  const concStates = shallowRef<Record<string, ConcState>>({})
  const selectedEffectIds = ref<Record<string, string[]>>({})

  const be = () => app.svc().backend.people
  const ownerKey = () => campaign.owner?.ownerKey ?? null
  const targetsMap = computed<Record<string, WorkflowTargetSnapshot>>(() =>
    Object.fromEntries(candidates.value.map((c) => [c.actorId, c])),
  )
  const steps = computed<WorkflowStepId[]>(() => (prep.value ? stepsForActivity(prep.value) : ['config', 'summary']))
  const snapshotState = computed(() => ({
    prep: prep.value, steps: steps.value, selectedTargetIds: selectedTargetIds.value,
    skipTargets: skipTargets.value, applyToTargets: applyToTargets.value,
    attacks: attacks.value, saves: saves.value, checks: checks.value,
    utilityResult: utilityResult.value, damageResult: damageResult.value,
  }))
  const blockers = computed(() => computeWorkflowBlockers(snapshotState.value))
  const blockersForStep = (step: WorkflowStepId): WorkflowBlocker[] => blockers.value.filter((b) => b.step === step)
  const hasBlocker = (field: string): boolean => blockers.value.some((b) => b.field === field)
  const summaryLine = computed(() => {
    if (!prep.value) return ''
    return buildWorkflowSummaryLine({
      prep: prep.value, targetsMap: targetsMap.value, attacks: attacks.value, saves: saves.value,
      checks: checks.value, utilityResult: utilityResult.value, damageResult: damageResult.value,
      previews: previews.value, concStates: concStates.value, appliedEffects: selectedEffectIds.value,
      applyToTargets: applyToTargets.value,
    })
  })

  function setAutoMode(next: boolean): void { autoMode.value = next; saveWorkflowAutoMode(next) }

  function syncRowsWithTargets(): void {
    const p = prep.value
    if (!p) return
    const tids = selectedTargetIds.value
    if (p.selected.hasAttack) {
      attacks.value = tids.length
        ? tids.map((tid, idx) => attacks.value.find((a) => a.targetId === tid) ?? { id: `atk-${tid}-${idx}`, targetId: tid, mode: 'rule', bonus: '', targetAcOverride: null, result: null, manualHit: null })
        : [{ id: 'atk-untargeted-0', targetId: null, mode: 'rule', bonus: '', targetAcOverride: null, result: null, manualHit: null }]
    } else attacks.value = []
    saves.value = p.selected.hasSave
      ? tids.map((tid) => saves.value.find((s) => s.actorId === tid) ?? { actorId: tid, actorName: targetsMap.value[tid]?.name ?? '目标', mode: 'rule', result: null, manualPassed: null })
      : []
    checks.value = p.selected.hasCheck
      ? (tids.length ? tids : [casterId.value]).map((tid) => checks.value.find((c) => c.actorId === tid) ?? { actorId: tid, actorName: targetsMap.value[tid]?.name ?? p.actorName, mode: 'rule', result: null })
      : []
  }

  function syncEffectsWithTargets(): void {
    const p = prep.value
    if (!p || !p.effects.length) { selectedEffectIds.value = {}; return }
    const validIds = selectedTargetIds.value.filter((tid) => !p.selected.hasAttack || attacks.value.some((a) => a.targetId === tid && effectiveHitOf(a)))
    const next: Record<string, string[]> = {}
    for (const tid of validIds) next[tid] = selectedEffectIds.value[tid] ?? p.effects.map((e) => e.id)
    selectedEffectIds.value = next
  }

  function resetDownstreamFrom(stage: 'config' | 'targets' | 'check' | 'damage'): void {
    if (stage === 'config' || stage === 'targets') {
      syncRowsWithTargets(); utilityResult.value = null; damageResult.value = null; previews.value = []; concStates.value = {}; syncEffectsWithTargets()
    } else if (stage === 'check') {
      previews.value = []; concStates.value = {}
      const anyCrit = attacks.value.some((a) => effectiveHitOf(a) && a.result?.isCritical)
      if (anyCrit !== damageCritical.value) { damageCritical.value = anyCrit; damageResult.value = null }
    } else { previews.value = []; concStates.value = {} }
  }

  async function takeDie(faces: number): Promise<number> {
    const preset = consumeCheckTestPoint(faces)
    if (preset !== null) return preset
    const r = await dice.rollFormula(`1d${faces}`)
    if (r.status !== 'complete' || !r.used?.length) throw new Error('骰子程序未能掷出所需骰点')
    return r.used[0]!.value
  }

  async function callKernel<T>(fn: string, args: unknown[], rollbackIds?: string[]): Promise<T> {
    const key = ownerKey()
    if (!key) throw new Error('当前没有激活战役')
    const out = await person.serial(() => be().attempt(key, casterId.value, fn, ...args))
    if (out.changes?.length) await person.serial(() => be().cancel(key, rollbackIds ?? [casterId.value]))
    const status = out.outcome?.status as string | undefined
    if (status && status !== 'complete' && status !== 'unsupported') throw new Error(out.outcome?.error ?? `执行失败（${status}）`)
    return out.outcome?.result as T
  }

  async function callKernelWithDice<T>(fn: string, makeArgs: (points: number[]) => unknown[], rollbackIds?: string[]): Promise<T> {
    const key = ownerKey()
    if (!key) throw new Error('当前没有激活战役')
    const ids = rollbackIds ?? [casterId.value]
    const consumed: number[] = []
    for (let step = 0; step < 32; step++) {
      const tried = await person.serial(() => be().attempt(key, casterId.value, fn, ...makeArgs(consumed)))
      const status = tried.outcome?.status as string | undefined
      if (status === 'missing' && tried.outcome?.missing?.dice) {
        if (tried.changes?.length) await person.serial(() => be().cancel(key, ids))
        consumed.push(await takeDie(Number(tried.outcome.missing.dice.faces) || 20))
        continue
      }
      if (tried.changes?.length) await person.serial(() => be().cancel(key, ids))
      if (status && status !== 'complete' && status !== 'unsupported') {
        throw new Error(tried.outcome?.error ?? `执行失败（${status}）`)
      }
      return tried.outcome?.result as T
    }
    throw new Error('所需掷骰次数过多，请检查公式')
  }

  const rollActions = createWorkflowRollActions({
    casterId, itemId, prep, targetsMap, selectedTargetIds, attacks, saves, saveAbility, saveBonus,
    checks, utilityResult, utilityBonus, damageCritical, damageBonus, damageResult, previews, concStates,
    busy, error, callKernel, callKernelWithDice, resetDownstreamFrom, syncEffectsWithTargets,
  })

  async function refreshPrepare(nextOverrides?: WorkflowUsageOverrides): Promise<void> {
    if (nextOverrides) overrides.value = nextOverrides
    busy.value = true; error.value = ''
    try {
      const p = await callKernel<WorkflowPrepareResult>('workflowPrepare', [casterId.value, {
        itemId: itemId.value, activityId: overrides.value.activityId, overrides: overrides.value,
      }])
      if (itemDisplayName.value) p.itemName = itemDisplayName.value
      prep.value = p
      saveAbility.value = p.saveSpec?.abilities[0]?.key ?? ''
      if (p.targetHint.selfOnly && !selectedTargetIds.value.length && !skipTargets.value) selectedTargetIds.value = [casterId.value]
      resetDownstreamFrom('config')
    } catch (e) { error.value = e instanceof Error ? e.message : String(e) } finally { busy.value = false }
  }

  async function open(actorId: string, targetItemId: string, initialActivityId?: string | null, displayItemName?: string): Promise<void> {
    const key = ownerKey()
    if (!key) return
    casterId.value = actorId; itemId.value = targetItemId; itemDisplayName.value = displayItemName ?? ''; prep.value = null; candidates.value = []
    error.value = ''; banner.value = null; currentStep.value = 'config'; returnStep.value = null
    visitedSteps.value = new Set(['config']); selectedTargetIds.value = []; skipTargets.value = false; applyToTargets.value = true
    utilityBonus.value = ''; damageBonus.value = ''; damageCritical.value = false; saveBonus.value = ''
    overrides.value = initialActivityId ? { activityId: initialActivityId } : {}
    loading.value = true
    try {
      const allIds = [...new Set([actorId, ...roster.rows.map((r) => r.id)])]
      await person.serial(() => be().load(key, allIds))
      const [p, targets] = await Promise.all([
        callKernel<WorkflowPrepareResult>('workflowPrepare', [actorId, { itemId: targetItemId, activityId: initialActivityId ?? undefined, overrides: overrides.value }]),
        callKernel<WorkflowTargetSnapshot[]>('workflowTargetsInfo', [allIds], allIds),
      ])
      const catMap = Object.fromEntries(roster.rows.map((r) => [r.id, categoryOf(r)]))
      if (displayItemName) p.itemName = displayItemName
      prep.value = p; candidates.value = targets.map((t) => ({ ...t, category: catMap[t.actorId] ?? t.category })); saveAbility.value = p.saveSpec?.abilities[0]?.key ?? ''
      if (p.targetHint.selfOnly) selectedTargetIds.value = [actorId]
      syncRowsWithTargets(); syncEffectsWithTargets()
      if (autoMode.value) await runAutoToSummary()
    } catch (e) { error.value = e instanceof Error ? e.message : String(e) } finally { loading.value = false }
  }

  function toggleTarget(tid: string): void {
    skipTargets.value = false
    const set = new Set(selectedTargetIds.value)
    if (set.has(tid)) set.delete(tid); else set.add(tid)
    selectedTargetIds.value = [...set]
    resetDownstreamFrom('targets')
    if (blockers.value.every((b) => b.step !== 'targets')) banner.value = null
  }

  function chooseSkipTargets(): void {
    skipTargets.value = true; selectedTargetIds.value = []; applyToTargets.value = false
    resetDownstreamFrom('targets'); banner.value = null
  }

  function addAttackRay(): void {
    attacks.value = [...attacks.value, { id: `atk-${Date.now()}-${attacks.value.length}`, targetId: selectedTargetIds.value[0] ?? null, mode: 'rule', bonus: '', targetAcOverride: null, result: null, manualHit: null }]
  }

  function removeAttackRay(id: string): void {
    if (attacks.value.length <= 1) return
    attacks.value = attacks.value.filter((a) => a.id !== id)
    resetDownstreamFrom('check')
  }

  function showBlockingBanner(items: WorkflowBlocker[]): void {
    const first = items[0]
    if (!first) return
    banner.value = { title: `还需要完成「${first.label}」才能继续自动计算`, items }
    currentStep.value = first.step
    visitedSteps.value = new Set([...visitedSteps.value, first.step])
  }

  async function runAutoToSummary(): Promise<void> {
    const p = prep.value
    if (!p) return
    if (blockers.value.length) { showBlockingBanner(blockers.value); return }
    banner.value = null
    if (p.selected.hasAttack) for (const a of attacks.value.filter((x) => !x.result && x.manualHit === null)) { await rollActions.rollOneAttack(a.id); if (error.value) return }
    if (p.selected.hasSave && selectedTargetIds.value.length && saves.value.some((s) => !s.result && s.manualPassed === null)) { await rollActions.rollSaves(); if (error.value) return }
    if (p.selected.hasCheck && checks.value.some((c) => !c.result)) { await rollActions.rollChecks(); if (error.value) return }
    if (p.selected.hasFormula && !utilityResult.value) { await rollActions.rollUtility(); if (error.value) return }
    if (p.selected.hasDamage && !damageResult.value) {
      const allMissed = p.selected.hasAttack && attacks.value.length > 0 && attacks.value.every((a) => !effectiveHitOf(a))
      if (!allMissed) { await rollActions.rollDamage(); if (error.value) return }
    }
    await rollActions.refreshTargetPreviews()
    for (const prev of previews.value) {
      const cs = concStates.value[prev.actorId]
      if (prev.concentrationCheck && cs && !cs.result && cs.manualPassed === null) await rollActions.rollTargetConcentration(prev.actorId)
    }
    syncEffectsWithTargets(); returnStep.value = null; currentStep.value = 'summary'; visitedSteps.value = new Set(steps.value)
  }

  function goStep(step: WorkflowStepId): void {
    currentStep.value = step; visitedSteps.value = new Set([...visitedSteps.value, step])
    if (step === 'damage' && damageResult.value) void rollActions.refreshTargetPreviews()
    if (step === 'summary') { void rollActions.refreshTargetPreviews(); returnStep.value = null }
  }

  function nextStep(): void {
    const cur = currentStep.value
    const curBlockers = blockersForStep(cur)
    if (curBlockers.length) { showBlockingBanner(curBlockers); return }
    const list = steps.value
    const next = list[list.indexOf(cur) + 1]
    if (!next) return
    if (next === 'summary') {
      const inc = computeIncompleteRollBlockers(snapshotState.value)
      if (inc.length) { showBlockingBanner(inc); return }
    }
    banner.value = null; goStep(next)
  }

  function prevStep(): void {
    const prev = steps.value[steps.value.indexOf(currentStep.value) - 1]
    if (prev) goStep(prev)
  }

  function editFromSummary(step: WorkflowStepId): void { returnStep.value = step; goStep(step) }

  async function confirmCommit(autoFill: boolean): Promise<boolean> {
    const p = prep.value
    if (!p) return false
    if (blockers.value.length) { showBlockingBanner(blockers.value); return false }
    committing.value = true; error.value = ''
    try {
      const damages = damageResult.value ? damageResult.value.parts.map((x) => ({ value: x.total, type: x.type || undefined })) : []
      const targetList = applyToTargets.value
        ? selectedTargetIds.value.map((tid) => {
            const prev = previews.value.find((x) => x.actorId === tid)
            const cs = concStates.value[tid]
            const endConc = !!(prev?.concentrationCheck && cs && !(cs.manualPassed !== null ? cs.manualPassed : cs.result ? cs.result.passed : true))
            return { actorId: tid, damages, multiplier: multiplierForTarget(tid, p, attacks.value, saves.value), endConcentration: endConc, concentrationEffectIds: prev?.concentrationCheck?.effectIds ?? [], effectIds: selectedEffectIds.value[tid] ?? [] }
          })
        : []
      const cleanUsage: WorkflowUsageOverrides = {
        activityId: overrides.value.activityId,
        spellSlot: p.usage.spellSlot ?? undefined,
        scalingValue: p.usage.scalingValue,
        consumeAction: p.usage.consumeAction,
        consumeSpellSlot: p.usage.consumeSpellSlot,
        consumeResources: p.usage.consumeResources,
        causeResources: p.usage.causeResources.length ? p.usage.causeResources : undefined,
        concentrationBegin: p.usage.concentrationBegin,
        concentrationEnd: p.usage.concentrationEnd,
        attackMode: p.usage.attackMode,
        ammunition: p.usage.ammunition,
      }
      const req: WorkflowCommitRequest = {
        casterId: casterId.value, itemId: itemId.value, activityId: p.selected.id, usage: cleanUsage,
        ammoSpent: p.selected.hasAttack ? Math.max(1, attacks.value.length) : 1,
        applyToTargets: applyToTargets.value && targetList.length > 0, targets: targetList,
      }
      const touched = [...new Set([casterId.value, ...targetList.map((t) => t.actorId)])]
      let commitRes: WorkflowCommitResult | null = null
      const ok = await person.write(`${p.actorName} 使用「${p.itemName}」`, async (k) => {
        await be().load(k, touched)
        const consumed: number[] = []
        for (let step = 0; step < 32; step++) {
          const tried = await be().attempt(k, casterId.value, 'workflowCommit', req, consumed)
          const status = tried.outcome?.status
          if (status === 'missing' && tried.outcome?.missing?.dice) {
            if (tried.changes?.length) await be().cancel(k, touched)
            consumed.push(await takeDie(Number(tried.outcome.missing.dice.faces) || 20))
            continue
          }
          if (status && status !== 'complete' && status !== 'unsupported') { await be().cancel(k, touched); return tried }
          commitRes = tried.outcome?.result as WorkflowCommitResult
          const changes = (tried.changes ?? []) as KernelChange[]
          if (changes.length) await be().confirm(k, changes)
          return tried
        }
        throw new Error('提交确认时所需掷骰次数过多')
      })
      if (!ok) return false
      if (targetList.some((t) => t.actorId !== casterId.value)) await roster.refresh()
      const totalVal = damageResult.value?.total ?? utilityResult.value?.total ?? attacks.value[0]?.result?.total ?? 0
      const rec = dice.record({
        source: 'workflow', title: `${p.actorName} · ${p.itemName}`, subtitle: p.selected.name !== p.itemName ? p.selected.name : '行动结算',
        note: `${p.actorName} 使用 ${p.itemName}`, expression: damageResult.value?.formula || attacks.value[0]?.result?.formula || p.itemName,
        formula: damageResult.value?.formula || attacks.value[0]?.result?.formula || p.itemName, mode: 'normal', total: totalVal,
        line: summaryLine.value, details: commitRes ? (commitRes as WorkflowCommitResult).casterSummary : [], applied: true,
      })
      if (autoFill && !dice.fill(rec)) toast.info('已应用行动改动，但未找到酒馆输入框，可在骰盘「最近」里手动复制或填入')
      return true
    } catch (e) { error.value = e instanceof Error ? e.message : String(e); return false } finally { committing.value = false }
  }

  return {
    casterId, itemId, prep, candidates, targetsMap, loading, busy, committing, error,
    autoMode, setAutoMode, currentStep, returnStep, banner, visitedSteps, steps,
    overrides, selectedTargetIds, skipTargets, applyToTargets,
    attacks, saves, saveAbility, saveBonus, checks, utilityResult, utilityBonus,
    damageCritical, damageBonus, damageResult, previews, concStates, selectedEffectIds,
    blockers, blockersForStep, hasBlocker, summaryLine, resetDownstreamFrom, syncEffectsWithTargets,
    open, refreshPrepare, toggleTarget, chooseSkipTargets, addAttackRay, removeAttackRay,
    ...rollActions, runAutoToSummary, goStep, nextStep, prevStep, editFromSummary, returnToSummary: runAutoToSummary, confirmCommit,
  }
})
