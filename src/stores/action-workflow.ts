// 行动向导状态（P7-11 重写）：向导只记一张「选择单」+ 最近一次整机回报。
// 每改一项 → 内核按选择单从头跑官方流程（预览，跑完撤销）；确认 → 同一张单再跑一次写进存档（一步撤销能整体还原）。
import { defineStore } from 'pinia'
import { computed, ref, shallowRef } from 'vue'
import type { CheckAdvMode } from '../rules/kernel/checks'
import type { KernelChange } from '../schemas/kernel'
import type {
  ActionAttackPlan, ActionRecipe, ActionReport, WorkflowBlocker, WorkflowPrepareResult, WorkflowStepId,
  WorkflowTargetSnapshot, WorkflowUsageOverrides,
} from '../rules/kernel/workflow-types'
import { useAppStore } from './app'
import { useCampaignStore } from './campaign'
import { consumeCheckTestPoint } from './check-runner'
import { useDiceStore } from './dice'
import { usePersonStore } from './person'
import { categoryOf, useRosterStore } from './roster'
import { useToastStore } from './toast'
import {
  attackRows, buildView, buildWorkflowSummaryLine, computeIncompleteRollBlockers, computeWorkflowBlockers,
  effectiveHitOf, loadWorkflowAutoMode, saveWorkflowAutoMode, stepsForView, type CheckRow, type SaveRow,
} from './action-workflow-helpers'
import * as R from './action-workflow-recipe'

/** 第一步的用法选择单（准备结果给出的默认值 + 玩家改的）：清单里有 cause.resources 这类项时照实交数组（空数组也交），官方才知道玩家取消勾选。 */
export function usageOf(p: WorkflowPrepareResult, o: WorkflowUsageOverrides): WorkflowUsageOverrides {
  const u = p.usage
  return {
    ...o, activityId: p.selected.id, spellSlot: u.spellSlot ?? undefined, scalingValue: u.scalingValue, consumeAction: u.consumeAction,
    consumeSpellSlot: u.consumeSpellSlot, consumeResources: u.consumeResources,
    causeResources: p.resources.some((r) => r.keyPath === 'cause.resources') ? u.causeResources : undefined,
    concentrationBegin: u.concentrationBegin, concentrationEnd: u.concentrationEnd, attackMode: u.attackMode || undefined, ammunition: u.ammunition || undefined,
  }
}
const usageOfPrepare = usageOf

/** 单次按选择单运行并处理异常/取消/确认边界（导出供单测验证回滚）。 */
export async function executeRecipeAttempt(opts: {
  ownerKey: string
  commit: boolean
  start: ActionRecipe
  attempt: (k: string, casterId: string, fn: string, r: ActionRecipe) => Promise<{ outcome?: { status?: string; error?: string; result?: unknown; missing?: { dice?: { faces: number; lane: string } } }; changes?: unknown[] }>
  cancel: (k: string, touched: string[]) => Promise<void>
  confirm: (k: string, changes: KernelChange[]) => Promise<unknown>
  takeDie: (faces: number) => Promise<number>
}): Promise<{ report: ActionReport; recipe: ActionRecipe }> {
  let r = opts.start
  for (let step = 0; step < 64; step++) {
    const touched = R.touchedOf(r)
    let tried: Awaited<ReturnType<typeof opts.attempt>>
    try {
      tried = await opts.attempt(opts.ownerKey, r.casterId, 'actionRun', r)
    } catch (err) {
      try { await opts.cancel(opts.ownerKey, touched) } catch { /* 保留原始异常 */ }
      throw err
    }
    const status = tried.outcome?.status as string | undefined
    const need = tried.outcome?.missing?.dice as { faces: number; lane: string } | undefined
    if (status === 'missing' && need?.lane) {
      await opts.cancel(opts.ownerKey, touched)
      r = R.addPoint(r, need.lane, await opts.takeDie(Number(need.faces) || 20))
      continue
    }
    const bad = !!status && status !== 'complete' && status !== 'unsupported'
    if (!opts.commit || bad) await opts.cancel(opts.ownerKey, touched)
    else if (tried.changes?.length) await opts.confirm(opts.ownerKey, tried.changes as KernelChange[])
    if (bad) throw new Error(tried.outcome?.error ?? `执行失败（${status}）`)
    return { report: tried.outcome?.result as ActionReport, recipe: r }
  }
  throw new Error('所需掷骰次数过多，请检查公式')
}

export const useActionWorkflowStore = defineStore('actionWorkflow', () => {
  const app = useAppStore()
  const campaign = useCampaignStore()
  const person = usePersonStore()
  const roster = useRosterStore()
  const dice = useDiceStore()
  const toast = useToastStore()

  const itemDisplayName = ref('')
  const prepare = shallowRef<WorkflowPrepareResult | null>(null)
  const recipe = shallowRef<ActionRecipe | null>(null)
  const report = shallowRef<ActionReport | null>(null)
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
  const skipTargets = ref(false)
  /** 每次打开换一个号：旧向导没跑完的运行回来时直接丢掉（根 3：上一次的结果不可能留下来）。 */
  let session = 0

  const be = () => app.svc().backend.people
  const ownerKey = () => campaign.owner?.ownerKey ?? null
  const casterId = computed(() => recipe.value?.casterId ?? '')
  const itemId = computed(() => recipe.value?.itemId ?? '')
  const prep = computed(() => {
    if (!prepare.value) return null
    const v = buildView(prepare.value, report.value?.card ?? null)
    return itemDisplayName.value ? { ...v, itemName: itemDisplayName.value } : v
  })
  const targetsMap = computed<Record<string, WorkflowTargetSnapshot>>(() => Object.fromEntries(candidates.value.map((c) => [c.actorId, c])))
  const names = computed(() => Object.fromEntries(candidates.value.map((c) => [c.actorId, c.name])))
  const steps = computed<WorkflowStepId[]>(() => (prep.value ? stepsForView(prep.value) : ['config', 'summary']))
  const selectedTargetIds = computed(() => recipe.value?.targets ?? [])
  const attacks = computed(() => (recipe.value ? attackRows(recipe.value, report.value) : []))
  const saves = computed<SaveRow[]>(() => (prep.value?.selected.hasSave && recipe.value ? recipe.value.targets.map((tid) => ({
    actorId: tid, actorName: names.value[tid] ?? '目标', mode: recipe.value!.saves[tid]?.mode ?? 'rule',
    manualPassed: recipe.value!.saves[tid]?.manualPassed ?? null, result: report.value?.saves.find((s) => s.actorId === tid) ?? null,
  })) : []))
  const checks = computed<CheckRow[]>(() => {
    const r = recipe.value
    if (!prep.value?.selected.hasCheck || !r) return []
    return (r.targets.length ? r.targets : [r.casterId]).map((tid) => ({
      actorId: tid, actorName: names.value[tid] ?? prep.value!.actorName, mode: r.checks[tid]?.mode ?? 'rule',
      result: report.value?.checks.find((c) => c.actorId === tid) ?? null,
    }))
  })
  const utilityResult = computed(() => report.value?.formula ?? null)
  const damageResult = computed(() => report.value?.damages.damage ?? null)
  const previews = computed(() => report.value?.targets ?? [])
  const selectedEffectIds = computed(() => recipe.value?.effects ?? {})
  const field = <K extends keyof ActionRecipe>(k: K, opt?: (r: ActionRecipe, v: ActionRecipe[K]) => ActionRecipe) => computed({
    get: () => recipe.value?.[k] as ActionRecipe[K],
    set: (v: ActionRecipe[K]) => { if (recipe.value) void edit((r) => (opt ? opt(r, v) : { ...r, [k]: v })) },
  })
  const applyToTargets = field('apply')
  const saveAbility = computed({ get: () => recipe.value?.saveAbility ?? '', set: (v: string) => void edit((r) => R.setDamageOption(r, { saveAbility: v || null })) })
  const damageBonus = computed({ get: () => recipe.value?.damageBonus ?? '', set: (v: string) => void edit((r) => R.setDamageOption(r, { damageBonus: v })) })
  const utilityBonus = computed({ get: () => recipe.value?.formulaBonus ?? '', set: (v: string) => void edit((r) => R.setDamageOption(r, { formulaBonus: v })) })
  const damageCritical = computed({ get: () => recipe.value?.damageCritical ?? false, set: (v: boolean) => void edit((r) => R.setDamageOption(r, { damageCritical: v })) })

  const blockers = computed(() => computeWorkflowBlockers(prep.value, report.value, steps.value, recipe.value, skipTargets.value))
  const blockersForStep = (step: WorkflowStepId): WorkflowBlocker[] => blockers.value.filter((b) => b.step === step)
  const hasBlocker = (f: string): boolean => blockers.value.some((b) => b.field === f)
  const summaryLine = computed(() => (prep.value && recipe.value ? buildWorkflowSummaryLine(prep.value, report.value, recipe.value, names.value) : ''))

  function setAutoMode(next: boolean): void { autoMode.value = next; saveWorkflowAutoMode(next) }

  async function takeDie(faces: number): Promise<number> {
    const preset = consumeCheckTestPoint(faces)
    if (preset !== null) return preset
    const r = await dice.rollFormula(`1d${faces}`)
    if (r.status !== 'complete' || !r.used?.length) throw new Error('骰子程序未能掷出所需骰点')
    return r.used[0]!.value
  }

  /** 按选择单跑一次整机。缺骰点就向骰盘要一颗补进那一道再跑。commit = 把这次的变更写进存档（用传入那一份单，重做时不受之后改动影响）。 */
  function runRecipe(k: string, commit: boolean, start: ActionRecipe): Promise<{ report: ActionReport; recipe: ActionRecipe }> {
    return executeRecipeAttempt({
      ownerKey: k,
      commit,
      start,
      attempt: (ok, cid, fn, rec) => be().attempt(ok, cid, fn, rec),
      cancel: (ok, touched) => be().cancel(ok, touched),
      confirm: (ok, changes) => be().confirm(ok, changes),
      takeDie,
    })
  }

  /** 预览：按当前选择单跑一次，刷新回报；顺带按官方卡给命中目标默认勾上效果。旧向导的运行回来时丢掉。 */
  async function rerun(): Promise<void> {
    const k = ownerKey()
    if (!k || !recipe.value) return
    const mine = session
    busy.value = true; error.value = ''
    try {
      for (let pass = 0; pass < 2; pass++) {
        const out = await person.serial(() => runRecipe(k, false, recipe.value!))
        if (mine !== session) return
        recipe.value = out.recipe; report.value = out.report
        if (!syncDefaultEffects()) break
      }
    } catch (e) { if (mine === session) error.value = e instanceof Error ? e.message : String(e) } finally { if (mine === session) busy.value = false }
  }

  /** 默认效果：攻击类给被命中的目标、其它类给所有目标勾上卡上全部效果；不该挂的去掉。改了返回 true。 */
  function syncDefaultEffects(): boolean {
    const r = recipe.value
    const card = report.value?.card
    if (!r || !card) return false
    const all = card.effects.map((e) => e.id)
    const eligible = r.targets.filter((tid) => !card.hasAttack || attacks.value.some((a) => a.targetId === tid && effectiveHitOf(a)))
    const next: Record<string, string[]> = {}
    for (const tid of eligible) next[tid] = r.effects[tid] ?? all
    if (!all.length) for (const tid of Object.keys(next)) next[tid] = []
    if (JSON.stringify(next) === JSON.stringify(r.effects)) return false
    recipe.value = { ...r, effects: next }
    return true
  }

  async function edit(fn: (r: ActionRecipe) => ActionRecipe): Promise<void> {
    if (!recipe.value) return
    recipe.value = fn(recipe.value)
    await rerun()
  }

  async function loadPrepare(actorId: string, item: string, usage: WorkflowUsageOverrides): Promise<WorkflowPrepareResult> {
    const k = ownerKey()!
    const out = await person.serial(() => be().attempt(k, actorId, 'workflowPrepare', actorId, { itemId: item, activityId: usage.activityId, overrides: usage }))
    if (out.changes?.length) await person.serial(() => be().cancel(k, [actorId]))
    if (out.outcome?.status && !['complete', 'unsupported'].includes(out.outcome.status)) throw new Error(out.outcome?.error ?? '读取行动准备失败')
    return out.outcome?.result as WorkflowPrepareResult
  }

  async function open(actorId: string, targetItemId: string, initialActivityId?: string | null, displayItemName?: string): Promise<void> {
    const key = ownerKey()
    if (!key) return
    session++
    itemDisplayName.value = displayItemName ?? ''; prepare.value = null; report.value = null; recipe.value = null; candidates.value = []
    error.value = ''; banner.value = null; currentStep.value = 'config'; returnStep.value = null; visitedSteps.value = new Set(['config']); skipTargets.value = false
    loading.value = true
    try {
      const allIds = [...new Set([actorId, ...roster.rows.map((r) => r.id)])]
      await person.serial(() => be().load(key, allIds))
      const usage: WorkflowUsageOverrides = initialActivityId ? { activityId: initialActivityId } : {}
      const p = await loadPrepare(actorId, targetItemId, usage)
      const snaps = await person.serial(() => be().attempt(key, actorId, 'workflowTargetsInfo', allIds))
      const catMap = Object.fromEntries(roster.rows.map((r) => [r.id, categoryOf(r)]))
      candidates.value = ((snaps.outcome?.result ?? []) as WorkflowTargetSnapshot[]).map((t) => ({ ...t, category: catMap[t.actorId] ?? t.category }))
      prepare.value = p
      recipe.value = R.newRecipe(actorId, targetItemId, p.selected.id, usageOf(p, usage))
      await rerun()
      const card = (report.value as ActionReport | null)?.card
      if (p.targetHint.selfOnly && recipe.value) recipe.value = R.setTargets(recipe.value, [actorId], !!card?.hasAttack)
      else if (card?.hasAttack && recipe.value) recipe.value = R.setTargets(recipe.value, [], true)
      if (recipe.value?.targets.length || card?.hasAttack) await rerun()
      if (autoMode.value) await runAutoToSummary()
    } catch (e) { error.value = e instanceof Error ? e.message : String(e) } finally { loading.value = false }
  }

  /** 第一步的用法选择单（准备结果给出的默认值 + 玩家改的）。 */
  function usageOf(p: WorkflowPrepareResult, o: WorkflowUsageOverrides): WorkflowUsageOverrides {
    return usageOfPrepare(p, o)
  }

  async function refreshPrepare(nextOverrides?: WorkflowUsageOverrides): Promise<void> {
    const r = recipe.value
    if (!r) return
    busy.value = true; error.value = ''
    try {
      const o = nextOverrides ?? r.usage
      const p = await loadPrepare(r.casterId, r.itemId, o)
      prepare.value = p
      recipe.value = R.setUsage(r, usageOf(p, o), p.selected.id)
    } catch (e) { error.value = e instanceof Error ? e.message : String(e) } finally { busy.value = false }
    await rerun()
  }

  const hasAttack = () => !!report.value?.card?.hasAttack
  const toggleTarget = (tid: string) => {
    skipTargets.value = false
    const cur = recipe.value?.targets ?? []
    const next = cur.includes(tid) ? cur.filter((x) => x !== tid) : [...cur, tid]
    if (next.length && banner.value?.items.every((b) => b.step === 'targets')) banner.value = null
    return edit((r) => R.setTargets({ ...r, apply: true }, next, hasAttack()))
  }
  const chooseSkipTargets = () => { skipTargets.value = true; banner.value = null; return edit((r) => ({ ...R.setTargets(r, [], hasAttack()), apply: false })) }
  const addAttackRay = () => edit(R.addAttack)
  const removeAttackRay = (id: string) => edit((r) => R.removeAttack(r, Number(id.replace('atk-', ''))))
  const updateAttack = (id: string, patch: Partial<ActionAttackPlan>) => edit((r) => R.updateAttack(r, Number(id.replace('atk-', '')), patch))
  const updateSave = (tid: string, patch: { mode?: CheckAdvMode; manualPassed?: boolean | null }) => edit((r) => R.setRollPlan(r, 'saves', tid, patch))
  const setConc = (tid: string, patch: { mode?: CheckAdvMode; bonus?: string; manualPassed?: boolean | null }) => edit((r) => R.setConcPlan(r, tid, patch))
  const toggleEffect = (tid: string, eid: string, on: boolean) => {
    const cur = recipe.value?.effects[tid] ?? []
    return edit((r) => R.setEffects(r, tid, on ? [...new Set([...cur, eid])] : cur.filter((x) => x !== eid)))
  }
  const setDamageType = (index: number, type: string) => edit((r) => ({ ...r, damageTypes: { ...r.damageTypes, [String(index)]: type } }))
  const setEnchant = (pick: { actorId: string; itemId: string } | null) => edit((r) => ({ ...r, enchant: pick }))
  const setProfile = (profile: string) => refreshPrepare({ ...(recipe.value?.usage ?? {}), profile })

  const roll = (lanes: string[]) => (lanes.length ? edit((r) => R.requestLanes(r, lanes)) : Promise.resolve())
  const rollOneAttack = (id: string) => roll([`attack:${id.replace('atk-', '')}`])
  const rollAllAttacks = () => roll(attacks.value.map((a) => `attack:${a.index}`))
  const hitDamageLanes = () => attacks.value.filter(effectiveHitOf).map((a) => `damage:${a.index}`)
  const rollAttackDamage = (id: string) => roll([`damage:${id.replace('atk-', '')}`])
  const rollDamage = () => roll(hasAttack() ? hitDamageLanes() : ['damage'])
  const rollSaves = (tid?: string) => roll(saves.value.filter((s) => !tid || s.actorId === tid).map((s) => `save:${s.actorId}`))
  const rollChecks = (tid?: string) => roll(checks.value.filter((c) => !tid || c.actorId === tid).map((c) => `check:${c.actorId}`))
  const rollUtility = () => roll(['formula'])
  const rollTargetConcentration = (tid: string) => roll([`conc:${tid}`])

  function showBlockingBanner(items: WorkflowBlocker[]): void {
    const first = items[0]
    if (!first) return
    banner.value = { title: `还需要完成「${first.label}」才能继续自动计算`, items }
    currentStep.value = first.step
    visitedSteps.value = new Set([...visitedSteps.value, first.step])
  }

  /** 全自动：把所有还没掷的道一次要齐（一次整机运行里逐道向骰盘要点）。 */
  async function runAutoToSummary(): Promise<void> {
    const v = prep.value
    if (!v || !recipe.value) return
    if (blockers.value.length) { showBlockingBanner(blockers.value); return }
    banner.value = null
    const lanes = new Set(Object.keys(recipe.value.lanes))
    const want: string[] = []
    if (v.selected.hasAttack) attacks.value.filter((a) => !a.result && a.manualHit === null).forEach((a) => want.push(`attack:${a.index}`))
    if (v.selected.hasSave) saves.value.filter((s) => !s.result && s.manualPassed === null).forEach((s) => want.push(`save:${s.actorId}`))
    if (v.selected.hasCheck) checks.value.filter((c) => !c.result).forEach((c) => want.push(`check:${c.actorId}`))
    if (v.selected.hasFormula && !utilityResult.value) want.push('formula')
    await roll(want.filter((l) => !lanes.has(l)))
    if (error.value) return
    if (v.selected.hasDamage) {
      const dmg = hasAttack() ? hitDamageLanes() : ['damage']
      await roll(dmg.filter((l) => !(l in (recipe.value?.lanes ?? {}))))
      if (error.value) return
    }
    const conc = previews.value.filter((t) => t.concentrationCheck && !t.conc && recipe.value?.conc[t.actorId]?.manualPassed == null).map((t) => `conc:${t.actorId}`)
    await roll(conc)
    returnStep.value = null; currentStep.value = 'summary'; visitedSteps.value = new Set(steps.value)
  }

  function goStep(step: WorkflowStepId): void {
    currentStep.value = step; visitedSteps.value = new Set([...visitedSteps.value, step])
    if (step === 'summary') returnStep.value = null
  }

  function nextStep(): void {
    const cur = currentStep.value
    const curBlockers = blockersForStep(cur)
    if (curBlockers.length) { showBlockingBanner(curBlockers); return }
    const next = steps.value[steps.value.indexOf(cur) + 1]
    if (!next) return
    if (next === 'summary') {
      const inc = computeIncompleteRollBlockers(prep.value, steps.value, attacks.value, saves.value, checks.value, report.value)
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
    const v = prep.value
    const r = recipe.value
    if (!v || !r) return false
    if (blockers.value.length) { showBlockingBanner(blockers.value); return false }
    committing.value = true; error.value = ''
    try {
      let done: ActionReport | null = null
      const ok = await person.write(`${v.actorName} 使用「${v.itemName}」`, async (k) => {
        await be().load(k, R.touchedOf(r))
        done = (await runRecipe(k, true, r)).report
        return { outcome: { status: 'complete' } }
      })
      if (!ok || !done) return false
      const rep = done as ActionReport
      report.value = rep
      if (r.targets.some((t) => t !== r.casterId)) await roster.refresh()
      const first = attacks.value[0]?.result
      const formula = rep.damages.damage?.formula || Object.values(rep.damages)[0]?.formula || first?.formula || v.itemName
      const dmgTotal = Object.values(rep.damages).reduce((n, d) => n + d.total, 0)
      const total = Object.keys(rep.damages).length ? dmgTotal : rep.formula?.total ?? first?.total ?? 0
      const rec = dice.record({
        source: 'workflow', title: `${v.actorName} · ${v.itemName}`, subtitle: v.selected.name !== v.itemName ? v.selected.name : '行动结算',
        note: `${v.actorName} 使用 ${v.itemName}`, expression: formula, formula, mode: 'normal', total,
        line: summaryLine.value, details: rep.casterSummary, applied: true,
      })
      if (autoFill && !dice.fill(rec)) toast.info('已应用行动改动，但未找到酒馆输入框，可在骰盘「最近」里手动复制或填入')
      return true
    } catch (e) { error.value = e instanceof Error ? e.message : String(e); return false } finally { committing.value = false }
  }

  return {
    casterId, itemId, prep, report, recipe, candidates, targetsMap, loading, busy, committing, error,
    autoMode, setAutoMode, currentStep, returnStep, banner, visitedSteps, steps,
    selectedTargetIds, skipTargets, applyToTargets, attacks, saves, saveAbility, checks, utilityResult, utilityBonus,
    damageCritical, damageBonus, damageResult, previews, selectedEffectIds,
    blockers, blockersForStep, hasBlocker, summaryLine,
    open, refreshPrepare, toggleTarget, chooseSkipTargets, addAttackRay, removeAttackRay, updateAttack, updateSave, setConc,
    toggleEffect, setDamageType, setEnchant, setProfile,
    rollOneAttack, rollAllAttacks, rollAttackDamage, rollDamage, rollSaves, rollChecks, rollUtility, rollTargetConcentration,
    runAutoToSummary, goStep, nextStep, prevStep, editFromSummary, returnToSummary: runAutoToSummary, confirmCommit,
  }
})
