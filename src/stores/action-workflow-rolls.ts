// P7-4 第二批 Store 拆分：攻击/豁免/检定/伤害/专注掷骰（支持 missing.dice 逐骰循环）与目标预览同步。
import type { ShallowRef, Ref, ComputedRef } from 'vue'
import type { CheckRollResult } from '../rules/kernel/checks'
import type {
  WorkflowAttackRollResult, WorkflowConcRollResult, WorkflowDamageRollResult, WorkflowPrepareResult,
  WorkflowSaveRollEntry, WorkflowTargetPreviewResult, WorkflowTargetSnapshot,
} from '../rules/kernel/workflow-types'
import { effectiveHitOf, multiplierForTarget, type AttackEntryState, type CheckEntryState, type ConcState, type SaveEntryState } from './action-workflow-helpers'

export interface WorkflowRollDeps {
  casterId: Ref<string>
  itemId: Ref<string>
  prep: ShallowRef<WorkflowPrepareResult | null>
  targetsMap: ComputedRef<Record<string, WorkflowTargetSnapshot>>
  selectedTargetIds: Ref<string[]>
  attacks: ShallowRef<AttackEntryState[]>
  saves: ShallowRef<SaveEntryState[]>
  saveAbility: Ref<string>
  saveBonus: Ref<string>
  checks: ShallowRef<CheckEntryState[]>
  utilityResult: ShallowRef<WorkflowDamageRollResult | null>
  utilityBonus: Ref<string>
  damageCritical: Ref<boolean>
  damageBonus: Ref<string>
  damageResult: ShallowRef<WorkflowDamageRollResult | null>
  previews: ShallowRef<WorkflowTargetPreviewResult[]>
  concStates: ShallowRef<Record<string, ConcState>>
  busy: Ref<boolean>
  error: Ref<string>
  callKernel: <T>(fn: string, args: unknown[], rollbackIds?: string[]) => Promise<T>
  callKernelWithDice: <T>(fn: string, makeArgs: (points: number[]) => unknown[], rollbackIds?: string[]) => Promise<T>
  resetDownstreamFrom: (stage: 'config' | 'targets' | 'check' | 'damage') => void
  syncEffectsWithTargets: () => void
}

export function createWorkflowRollActions(d: WorkflowRollDeps) {
  async function refreshTargetPreviews(): Promise<void> {
    const p = d.prep.value
    const dmg = d.damageResult.value
    if (!p || !d.selectedTargetIds.value.length) { d.previews.value = []; return }
    const damages = dmg ? dmg.parts.map((x) => ({ value: x.total, type: x.type || undefined })) : []
    const inputs = d.selectedTargetIds.value.map((tid) => ({
      actorId: tid,
      multiplier: multiplierForTarget(tid, p, d.attacks.value, d.saves.value),
    }))
    try {
      const res = await d.callKernel<WorkflowTargetPreviewResult[]>('workflowPreviewTargets', [damages, inputs])
      d.previews.value = res
      const nextConc: Record<string, ConcState> = { ...d.concStates.value }
      for (const r of res) {
        if (r.concentrationCheck) nextConc[r.actorId] = nextConc[r.actorId] ?? { mode: 'rule', bonus: '', result: null, manualPassed: null }
        else delete nextConc[r.actorId]
      }
      d.concStates.value = nextConc
    } catch (e) {
      d.error.value = e instanceof Error ? e.message : String(e)
    }
  }

  async function rollOneAttack(id: string): Promise<void> {
    const p = d.prep.value
    const row = d.attacks.value.find((a) => a.id === id)
    if (!p || !row) return
    const targetAc = row.targetAcOverride ?? (row.targetId ? d.targetsMap.value[row.targetId]?.ac ?? null : null)
    d.busy.value = true
    d.error.value = ''
    try {
      const req = {
        actorId: d.casterId.value, itemId: d.itemId.value, activityId: p.selected.id,
        scaling: p.usage.scaling, mode: row.mode, bonus: row.bonus, attackMode: p.usage.attackMode, targetAc,
      }
      const res = await d.callKernelWithDice<WorkflowAttackRollResult>(
        'workflowRollAttack',
        (points) => [d.casterId.value, req, points],
        [d.casterId.value],
      )
      d.attacks.value = d.attacks.value.map((a) => (a.id === id ? { ...a, result: res, manualHit: null } : a))
      if (d.attacks.value.some((a) => effectiveHitOf(a) && a.result?.isCritical)) d.damageCritical.value = true
      d.resetDownstreamFrom('check')
      d.syncEffectsWithTargets()
    } catch (e) {
      d.error.value = e instanceof Error ? e.message : String(e)
    } finally {
      d.busy.value = false
    }
  }

  async function rollAllAttacks(): Promise<void> {
    for (const a of d.attacks.value) await rollOneAttack(a.id)
  }

  async function rollSaves(targetActorId?: string): Promise<void> {
    const p = d.prep.value
    if (!p?.saveSpec) return
    const list = targetActorId ? d.saves.value.filter((s) => s.actorId === targetActorId) : d.saves.value
    if (!list.length) return
    d.busy.value = true
    d.error.value = ''
    try {
      const req = {
        casterId: d.casterId.value, itemId: d.itemId.value, activityId: p.selected.id, scaling: p.usage.scaling,
        ability: d.saveAbility.value || p.saveSpec.abilities[0]?.key || 'dex', dc: p.saveSpec.dc,
        bonus: d.saveBonus.value, targets: list.map((s) => ({ actorId: s.actorId, mode: s.mode })),
      }
      const res = await d.callKernelWithDice<WorkflowSaveRollEntry[]>(
        'workflowRollSaves',
        (points) => [d.casterId.value, req, points],
        list.map((s) => s.actorId),
      )
      const byId = Object.fromEntries(res.map((r) => [r.actorId, r]))
      d.saves.value = d.saves.value.map((s) => (byId[s.actorId] ? { ...s, result: byId[s.actorId]!, manualPassed: null } : s))
      d.resetDownstreamFrom('check')
    } catch (e) {
      d.error.value = e instanceof Error ? e.message : String(e)
    } finally {
      d.busy.value = false
    }
  }

  async function rollChecks(targetActorId?: string): Promise<void> {
    const p = d.prep.value
    if (!p?.checkSpec) return
    const list = targetActorId ? d.checks.value.filter((c) => c.actorId === targetActorId) : d.checks.value
    d.busy.value = true
    d.error.value = ''
    try {
      for (const c of list) {
        const req = {
          kind: p.checkSpec.kind, key: p.checkSpec.key, ability: p.checkSpec.ability, mode: c.mode, target: p.checkSpec.dc,
        }
        const res = await d.callKernelWithDice<CheckRollResult>(
          'checkRoll',
          (points) => [c.actorId, req, points],
          [c.actorId],
        )
        d.checks.value = d.checks.value.map((row) => (row.actorId === c.actorId ? { ...row, result: res } : row))
      }
    } catch (e) {
      d.error.value = e instanceof Error ? e.message : String(e)
    } finally {
      d.busy.value = false
    }
  }

  async function rollUtility(): Promise<void> {
    const p = d.prep.value
    if (!p?.utilitySpec) return
    d.busy.value = true
    d.error.value = ''
    try {
      const req = {
        actorId: d.casterId.value, itemId: d.itemId.value, activityId: p.selected.id, scaling: p.usage.scaling, bonus: d.utilityBonus.value,
      }
      d.utilityResult.value = await d.callKernelWithDice<WorkflowDamageRollResult>(
        'workflowRollDamage',
        (points) => [d.casterId.value, req, points],
        [d.casterId.value],
      )
    } catch (e) {
      d.error.value = e instanceof Error ? e.message : String(e)
    } finally {
      d.busy.value = false
    }
  }

  async function rollDamage(): Promise<void> {
    const p = d.prep.value
    if (!p?.selected.hasDamage) return
    d.busy.value = true
    d.error.value = ''
    try {
      const req = {
        actorId: d.casterId.value, itemId: d.itemId.value, activityId: p.selected.id,
        scaling: p.usage.scaling, critical: d.damageCritical.value, bonus: d.damageBonus.value,
      }
      d.damageResult.value = await d.callKernelWithDice<WorkflowDamageRollResult>(
        'workflowRollDamage',
        (points) => [d.casterId.value, req, points],
        [d.casterId.value],
      )
      await refreshTargetPreviews()
    } catch (e) {
      d.error.value = e instanceof Error ? e.message : String(e)
    } finally {
      d.busy.value = false
    }
  }

  async function rollTargetConcentration(tid: string): Promise<void> {
    const preview = d.previews.value.find((p) => p.actorId === tid)
    if (!preview?.concentrationCheck) return
    const cur = d.concStates.value[tid] ?? { mode: 'rule', bonus: '', result: null, manualPassed: null }
    d.busy.value = true
    try {
      const req = { targetId: tid, dc: preview.concentrationCheck.dc, mode: cur.mode, bonus: cur.bonus }
      const res = await d.callKernelWithDice<WorkflowConcRollResult>(
        'workflowRollConcentration',
        (points) => [req, points],
        [tid],
      )
      d.concStates.value = { ...d.concStates.value, [tid]: { ...cur, result: res, manualPassed: null } }
    } finally {
      d.busy.value = false
    }
  }

  return { refreshTargetPreviews, rollOneAttack, rollAllAttacks, rollSaves, rollChecks, rollUtility, rollDamage, rollTargetConcentration }
}
