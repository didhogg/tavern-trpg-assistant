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
import type { MapCommitInput } from '../core/saves/kernel-roster'
import { createEmptyMapDraft, missileCountFor, personTargetIdsOf, planActionChanges } from '../core/action-map/plan'
import type { ActionMapDraft, ActionPersonTarget, ActionTarget, ActionTokenTarget, MapPickMode, TokenSaveDraft } from '../core/action-map/types'
import type { ActionSummonData, ActionTemplateData } from '../rules/kernel/workflow-types'
import { findPersonToken, tokenAt, tokenFlags, type TokenDoc } from '../core/map/token-data'
import type { SheetEdit } from '../rules/kernel/frame/commands-sheet'
import { useAppStore } from './app'
import { useCampaignStore } from './campaign'
import { consumeCheckTestPoint } from './check-runner'
import { useDiceStore } from './dice'
import { useMapStore } from './map'
import { useMapLibraryStore } from './map-library'
import { usePersonStore } from './person'
import { categoryOf, useRosterStore } from './roster'
import { useToastStore } from './toast'
import { commitActorAction } from './action-actor-io'
import {
  attackRows, buildView, buildWorkflowSummaryLine, computeIncompleteRollBlockers, computeWorkflowBlockers,
  effectiveHitOf, loadWorkflowAutoMode, saveWorkflowAutoMode, stepsForView, type CheckRow, type SaveRow,
} from './action-workflow-helpers'
import * as R from './action-workflow-recipe'

export interface DraftContext {
  ownerKey: string
  contextVersion: number
  sceneId: string | null
  levelId: string | null
  profileId: string | null
  scaling: number
  expectedSummonCount: number | null
}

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

/** 单次按选择单运行并处理异常/取消/确认边界（导出供单测验证回滚及 kernel × map 4 种组合）。 */
export async function executeRecipeAttempt(opts: {
  ownerKey: string
  commit: boolean
  start: ActionRecipe
  attempt: (k: string, casterId: string, fn: string, r: ActionRecipe) => Promise<{ outcome?: { status?: string; error?: string; result?: unknown; missing?: { dice?: { faces: number; lane: string } } }; changes?: unknown[] }>
  cancel: (k: string, touched: string[]) => Promise<void>
  confirm: (k: string, changes: KernelChange[], mapCommit?: MapCommitInput) => Promise<unknown>
  buildMapCommit?: (report: ActionReport, recipe: ActionRecipe) => MapCommitInput | undefined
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
    const report = tried.outcome?.result as ActionReport
    if (!opts.commit || bad || report?.blocked?.length) {
      await opts.cancel(opts.ownerKey, touched)
    } else {
      const changes = (tried.changes ?? []) as KernelChange[]
      const mapCommit = opts.buildMapCommit ? opts.buildMapCommit(report, r) : undefined
      const hasKernel = changes.length > 0
      const hasMap = !!(mapCommit?.ops.length)
      // 支持 kernel × map 全部 4 种组合：双有 / 仅内核 / 仅地图 / 双无（纯文字战报）
      if (hasKernel || hasMap) {
        try {
          await opts.confirm(opts.ownerKey, changes, mapCommit)
        } catch (err) {
          try { await opts.cancel(opts.ownerKey, touched) } catch { /* 保留原始提交异常 */ }
          throw err
        }
      } else {
        await opts.cancel(opts.ownerKey, touched)
      }
    }
    if (bad) throw new Error(tried.outcome?.error ?? `执行失败（${status}）`)
    if (opts.commit && report?.blocked?.length) throw new Error(report.blocked.join('、'))
    return { report, recipe: r }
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
  const committed = ref(false)
  const draftContext = shallowRef<DraftContext | null>(null)
  const error = ref('')
  const autoMode = ref(loadWorkflowAutoMode())
  const currentStep = ref<WorkflowStepId>('config')
  const returnStep = ref<WorkflowStepId | null>(null)
  const banner = shallowRef<{ title: string; items: WorkflowBlocker[] } | null>(null)
  const visitedSteps = ref<Set<WorkflowStepId>>(new Set(['config']))
  const skipTargets = ref(false)
  const draftMode = ref<'create' | 'openDraft' | 'resume'>('create')
  const actionTargets = shallowRef<ActionTarget[]>([])
  const mapDraft = shallowRef<ActionMapDraft>(createEmptyMapDraft())
  const pickingOnMap = ref<MapPickMode | null>(null)
  const invalidation = shallowRef<{ reason: string } | null>(null)
  const attackTargetMap = ref<Record<number, string>>({})
  const lastAutoFillFailed = ref(false)
  const lastRecordedId = ref<number | null>(null)
  const lastJointUndoAt = ref<number | null>(null)
  /** 每次打开换一个号：旧向导没跑完的运行回来时直接丢掉（根 3：上一次的结果不可能留下来）。 */
  let session = 0
  const monsterCache = new Map<string, Awaited<ReturnType<ReturnType<typeof be>['monsterStats']>>>()

  const be = () => app.svc().backend.people
  const ownerKey = () => campaign.owner?.ownerKey ?? null
  const mapStore = useMapStore()
  const mapLib = useMapLibraryStore()
  const casterId = computed(() => recipe.value?.casterId ?? '')
  const itemId = computed(() => recipe.value?.itemId ?? '')
  const hasDraft = computed(() => !!recipe.value && !!prepare.value)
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

  const tokenDocsMap = computed<Record<string, TokenDoc | null>>(() => {
    const out: Record<string, TokenDoc | null> = {}
    for (const t of actionTargets.value) {
      if (t.kind === 'token') out[`${t.sceneId}:${t.tokenId}`] = tokenAt(mapStore.wholeMap, t.sceneId, t.tokenId)
    }
    const tp = mapDraft.value.teleport
    if (tp) out[`${tp.sceneId}:${tp.tokenId}`] = tokenAt(mapStore.wholeMap, tp.sceneId, tp.tokenId)
    return out
  })

  const casterTokenInfo = computed(() => {
    if (!casterId.value) return null
    const spot = findPersonToken(mapStore.wholeMap, casterId.value)
    if (!spot || spot.folded) return null
    return { sceneId: spot.scene, tokenId: spot.token._id, token: spot.token }
  })

  const actionPlan = computed(() => {
    const v = prep.value
    const r = recipe.value
    if (!v || !r) return null
    return planActionChanges({
      casterId: r.casterId,
      casterName: v.actorName,
      itemId: r.itemId,
      itemName: v.itemName,
      activityId: r.activityId,
      activityName: v.selected.name,
      card: report.value?.card ?? null,
      report: report.value,
      targets: actionTargets.value,
      apply: r.apply,
      mapDraft: mapDraft.value,
      concentrationEffectId: null,
      tokenDocs: tokenDocsMap.value,
      casterToken: casterTokenInfo.value,
      attackTargetMap: attackTargetMap.value,
      manualAttackHits: Object.fromEntries(r.attacks.map((a, i) => [i, a.manualHit])),
    })
  })

  const blockers = computed(() => {
    const base = computeWorkflowBlockers(prep.value, report.value, steps.value, recipe.value, skipTargets.value)
    // 如果已经选了独立棋子或手填目标，不再报「targetsList 未选目标」
    const hasAnyTarget = actionTargets.value.length > 0 || (recipe.value?.targets.length ?? 0) > 0
    return hasAnyTarget ? base.filter((b) => b.field !== 'targetsList') : base
  })
  const blockersForStep = (step: WorkflowStepId): WorkflowBlocker[] => blockers.value.filter((b) => b.step === step)
  const hasBlocker = (f: string): boolean => blockers.value.some((b) => b.field === f)
  const summaryLine = computed(() => {
    if (!prep.value || !recipe.value) return ''
    const base = buildWorkflowSummaryLine(prep.value, report.value, recipe.value, names.value)
    const extra = actionPlan.value?.reportLines ?? []
    return extra.length ? `${base}\n${extra.join('\n')}` : base
  })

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

  async function open(
    actorId: string,
    targetItemId: string,
    initialActivityId?: string | null,
    displayItemName?: string,
    opts: { mode?: 'create' | 'openDraft' | 'resume'; initialTargets?: ActionTarget[] } = {},
  ): Promise<void> {
    const mode = opts.mode ?? 'create'
    const sameDraft = recipe.value?.casterId === actorId && recipe.value?.itemId === targetItemId
      && (!initialActivityId || recipe.value?.activityId === initialActivityId)
    // 从地图挑选返回或继续已有草稿：绝不清空 recipe、骰点、目标与地图草稿
    if ((mode === 'resume' || mode === 'openDraft') && sameDraft && prepare.value) {
      draftMode.value = mode
      pickingOnMap.value = null
      if (opts.initialTargets?.length) await setTargetsFromMap(opts.initialTargets)
      return
    }
    const key = ownerKey()
    if (!key) return
    session++
    draftMode.value = mode
    pickingOnMap.value = null
    invalidation.value = null
    committed.value = false
    draftContext.value = null
    lastAutoFillFailed.value = false
    lastRecordedId.value = null
    itemDisplayName.value = displayItemName ?? ''; prepare.value = null; report.value = null; recipe.value = null; candidates.value = []
    actionTargets.value = []; mapDraft.value = createEmptyMapDraft(); attackTargetMap.value = {}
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
      if (opts.initialTargets?.length) {
        await setTargetsFromMap(opts.initialTargets)
      } else if (p.targetHint.selfOnly && recipe.value) {
        const selfSnap = targetsMap.value[actorId]
        actionTargets.value = [{ id: `p:${actorId}`, kind: 'person', actorId, name: selfSnap?.name ?? p.actorName, category: selfSnap?.category, ac: selfSnap?.ac }]
        recipe.value = R.setTargets(recipe.value, [actorId], !!card?.hasAttack)
      } else if (card?.hasAttack && recipe.value) {
        recipe.value = R.setTargets(recipe.value, [], true)
      }
      if (recipe.value?.targets.length || card?.hasAttack) await rerun()
      if (autoMode.value && !pickingOnMap.value) await runAutoToSummary()
    } catch (e) { error.value = e instanceof Error ? e.message : String(e) } finally { loading.value = false }
  }

  /** 同步人物目标进 actionTargets 与内核 recipe.targets，并同步 attackTargetMap（严防 tokenId 泄漏进内核）。 */
  async function syncTargetsToRecipe(nextTargets: ActionTarget[]): Promise<void> {
    actionTargets.value = nextTargets
    skipTargets.value = false
    if (nextTargets.length && banner.value?.items.every((b) => b.step === 'targets')) banner.value = null
    const dist = prep.value?.damageDistribution ?? null
    if (dist) {
      const nextCounts: Record<string, number> = {}
      let used = 0
      for (const t of nextTargets) {
        const existing = mapDraft.value.missileCounts[t.id]
        const want = typeof existing === 'number' && Number.isInteger(existing) && existing >= 0 ? existing : 1
        const fit = Math.min(want, Math.max(0, dist.maxCount - used))
        nextCounts[t.id] = fit
        used += fit
      }
      mapDraft.value = { ...mapDraft.value, missileCounts: nextCounts }
    }
    const personIds = personTargetIdsOf(nextTargets)
    if (!recipe.value) return
    const prevMap = attackTargetMap.value
    const atk = hasAttack()
    const nextMap: Record<number, string> = {}
    await edit((r) => {
      const base = R.setTargets({ ...r, apply: true }, personIds, false)
      const pCounts = dist
        ? Object.fromEntries(nextTargets.filter((t) => t.kind === 'person').map((t) => [t.actorId, mapDraft.value.missileCounts[t.id] ?? 0]))
        : {}
      const withCounts = { ...base, missileCounts: pCounts }
      if (!atk) return withCounts
      const nextAttacks = nextTargets.length
        ? nextTargets.map((t, i) => {
          if (t.kind === 'person') {
            const j = r.attacks.findIndex((a, k) => a.targetId === t.actorId && !prevMap[k])
            return j >= 0 ? r.attacks[j]! : R.blankAttack(t.actorId)
          }
          const j = r.attacks.findIndex((_, k) => prevMap[k] === t.id)
          nextMap[i] = t.id
          return j >= 0 ? r.attacks[j]! : { ...R.blankAttack(null), acOverride: t.ac ?? null }
        })
        : [r.attacks.find((a, k) => a.targetId === null && !prevMap[k]) ?? R.blankAttack(null)]
      return { ...withCounts, attacks: nextAttacks, lanes: R.remapAttackLanes(base.lanes, r.attacks, nextAttacks) }
    })
    attackTargetMap.value = atk ? nextMap : {}
  }

  async function addPersonTarget(actorId: string): Promise<void> {
    if (actionTargets.value.some((t) => t.kind === 'person' && t.actorId === actorId)) return
    const snap = targetsMap.value[actorId]
    const next: ActionPersonTarget = {
      id: `p:${actorId}`, kind: 'person', actorId,
      name: snap?.name ?? roster.rows.find((r) => r.id === actorId)?.name ?? actorId,
      category: snap?.category, ac: snap?.ac,
    }
    await syncTargetsToRecipe([...actionTargets.value, next])
  }

  async function fetchMonsterTraits(token: TokenDoc): Promise<{ saveMods: Record<string, number | null>; traits?: { di: string[]; dr: string[]; dv: string[]; ci: string[] } }> {
    const key = ownerKey()
    const ref = tokenFlags(token).entryRef
    if (!key || !ref) return { saveMods: {} }
    const cacheKey = `${ref.set}:${ref.prop}:${ref.hash}`
    let stats = monsterCache.get(cacheKey)
    if (stats === undefined) {
      try {
        const lib = await app.svc().backend.kernelSave.libraryOf(key)
        const got = await app.svc().backend.library.scoped.detail(lib, ref, { browse: true })
        const rawEntry = got && !('hidden' in got) ? got.item as Record<string, unknown> : null
        stats = rawEntry ? await be().monsterStats(key, rawEntry) : null
      } catch {
        stats = null
      }
      monsterCache.set(cacheKey, stats)
    }
    if (!stats) return { saveMods: {} }
    const saveMods: Record<string, number | null> = {}
    for (const [k, ab] of Object.entries(stats.abilities)) {
      saveMods[k] = typeof ab.save === 'number' ? ab.save : (typeof ab.mod === 'number' ? ab.mod : null)
    }
    return { saveMods, traits: stats.traits }
  }

  async function addTokenTarget(sceneId: string, tokenId: string): Promise<void> {
    const doc = tokenAt(mapStore.wholeMap, sceneId, tokenId)
    if (!doc) return
    const flags = tokenFlags(doc)
    // 如果这枚棋子同步了本战役人物，自动升级为同步人物目标（1 身份不双记）
    if (flags.personId) {
      await addPersonTarget(flags.personId)
      return
    }
    const id = `t:${sceneId}:${tokenId}`
    if (actionTargets.value.some((t) => t.id === id)) return
    const runtime = flags.runtime ?? {}
    const fetched = await fetchMonsterTraits(doc)
    const next: ActionTokenTarget = {
      id, kind: 'token', sceneId, tokenId,
      name: String(doc.name ?? '棋子'),
      entryRef: flags.entryRef,
      ac: typeof runtime.ac === 'number' ? runtime.ac : null,
      hp: runtime.hp ? { value: runtime.hp.value, max: runtime.hp.max, temp: runtime.hp.temp ?? 0 } : null,
      saveMods: fetched.saveMods,
      traits: fetched.traits,
      runtime,
    }
    await syncTargetsToRecipe([...actionTargets.value, next])
  }

  async function addManualTarget(name: string, ac?: number | null): Promise<void> {
    const clean = name.trim()
    if (!clean) return
    const id = `m:${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
    await syncTargetsToRecipe([...actionTargets.value, { id, kind: 'manual', name: clean, ac: ac ?? null }])
  }

  async function removeActionTarget(targetId: string): Promise<void> {
    const next = actionTargets.value.filter((t) => t.id !== targetId)
    const nextSaves = { ...mapDraft.value.tokenSaves }; delete nextSaves[targetId]
    const nextEffects = { ...mapDraft.value.tokenEffects }; delete nextEffects[targetId]
    const nextMissiles = { ...mapDraft.value.missileCounts }; delete nextMissiles[targetId]
    mapDraft.value = { ...mapDraft.value, tokenSaves: nextSaves, tokenEffects: nextEffects, missileCounts: nextMissiles }
    await syncTargetsToRecipe(next)
  }

  async function setTargetsFromMap(targets: ActionTarget[]): Promise<void> {
    const hydrated: ActionTarget[] = []
    for (const t of targets) {
      if (t.kind === 'token' && !Object.keys(t.saveMods).length) {
        const doc = tokenAt(mapStore.wholeMap, t.sceneId, t.tokenId)
        if (doc) {
          const fetched = await fetchMonsterTraits(doc)
          hydrated.push({ ...t, saveMods: fetched.saveMods, traits: fetched.traits ?? t.traits })
          continue
        }
      }
      hydrated.push(t)
    }
    await syncTargetsToRecipe(hydrated)
  }

  function setMissileCountForTarget(targetId: string, count: number): void {
    const dist = prep.value?.damageDistribution
    if (!dist || busy.value || committing.value || !actionTargets.value.some(t => t.id === targetId)) return
    const otherSum = actionTargets.value.reduce((n, t) => n + (t.id === targetId ? 0 : missileCountFor(mapDraft.value, t.id)), 0)
    const maxForThis = Math.max(0, dist.maxCount - otherSum)
    const safe = Math.min(maxForThis, Math.max(0, Math.trunc(Number.isFinite(count) ? count : 0)))
    mapDraft.value = { ...mapDraft.value, missileCounts: { ...mapDraft.value.missileCounts, [targetId]: safe } }
    if (targetId.startsWith('p:') && recipe.value) {
      const aid = targetId.slice(2)
      recipe.value = R.setMissileCount(recipe.value, aid, safe)
      if (damageResult.value) void rerun()
    }
  }

  /** 给独立棋子掷豁免（只存草稿 mapDraft.tokenSaves，绝不进内核 save:<tokenId>）。 */
  async function rollTokenSave(targetId: string, ability?: string | null, manualPassed: boolean | null = null): Promise<void> {
    const target = actionTargets.value.find((t): t is ActionTokenTarget => t.kind === 'token' && t.id === targetId)
    const spec = prep.value?.saveSpec
    if (!target || !spec) return
    const ab = ability || saveAbility.value || spec.abilities[0]?.key || 'dex'
    const mod = target.saveMods[ab] ?? null
    const prev = mapDraft.value.tokenSaves[targetId]
    if (manualPassed !== null) {
      mapDraft.value = {
        ...mapDraft.value,
        tokenSaves: {
          ...mapDraft.value.tokenSaves,
          [targetId]: {
            mode: prev?.mode ?? 'rule', manualPassed, ability: ab, mod, dc: spec.dc,
            total: prev?.total ?? null, passed: prev?.passed ?? null, formula: prev?.formula ?? (mod !== null ? `1d20${mod >= 0 ? '+' : ''}${mod}` : '1d20'),
          },
        },
      }
      return
    }
    if (mod === null) {
      toast.info(`「${target.name}」没有记录 ${ab.toUpperCase()} 豁免调整值，可手动判定通过/失败`)
      return
    }
    const mode = prev?.mode ?? 'rule'
    const base = mode === 'adv' ? '2d20kh1' : mode === 'dis' ? '2d20kl1' : '1d20'
    const formula = `${base}${mod >= 0 ? '+' : ''}${mod}`
    const rolled = await dice.rollFormula(formula)
    if (rolled.status !== 'complete') return
    const draft: TokenSaveDraft = {
      mode, manualPassed: null, ability: ab, mod, dc: spec.dc,
      total: rolled.total, passed: rolled.total >= spec.dc, formula,
    }
    mapDraft.value = { ...mapDraft.value, tokenSaves: { ...mapDraft.value.tokenSaves, [targetId]: draft } }
  }

  function setTokenSaveMode(targetId: string, mode: CheckAdvMode): void {
    const prev = mapDraft.value.tokenSaves[targetId]
    const spec = prep.value?.saveSpec
    mapDraft.value = {
      ...mapDraft.value,
      tokenSaves: {
        ...mapDraft.value.tokenSaves,
        [targetId]: {
          mode, manualPassed: null, ability: prev?.ability ?? spec?.abilities[0]?.key ?? 'dex',
          mod: prev?.mod ?? null, dc: spec?.dc ?? 10, total: null, passed: null, formula: '',
        },
      },
    }
  }

  function toggleTokenEffect(targetId: string, edit: SheetEdit, on: boolean): void {
    const cur = [...(mapDraft.value.tokenEffects[targetId] ?? [])]
    const match = (x: SheetEdit) => (edit.kind === 'status' && x.kind === 'status' && x.statusId === edit.statusId)
      || (edit.kind === 'effectCreate' && x.kind === 'effectCreate' && (x.data as { name?: string })?.name === (edit.data as { name?: string })?.name)
    const next = on ? [...cur.filter((x) => !match(x)), edit] : cur.filter((x) => !match(x))
    mapDraft.value = { ...mapDraft.value, tokenEffects: { ...mapDraft.value.tokenEffects, [targetId]: next } }
  }

  function updateMapDraft(patch: Partial<ActionMapDraft>): void {
    mapDraft.value = { ...mapDraft.value, ...patch }
  }

  function clearInvalidationToText(): void {
    invalidation.value = null
    mapDraft.value = { ...mapDraft.value, teleport: null, summon: null, template: null }
    actionTargets.value = actionTargets.value.filter((t) => t.kind !== 'token')
  }

  function mapTargetCount(): number {
    return actionTargets.value.length
  }

  /** 第一步的用法选择单（准备结果给出的默认值 + 玩家改的）。 */
  function usageOf(p: WorkflowPrepareResult, o: WorkflowUsageOverrides): WorkflowUsageOverrides {
    return usageOfPrepare(p, o)
  }

  function setDraftContext(ctx: DraftContext | null): void {
    draftContext.value = ctx
  }

  function summonMetaOf(view = prep.value): ActionSummonData | null {
    const m = view?.mapActions.find((x) => x.action === 'placeSummons')
    return m ? (m.data as unknown as ActionSummonData) : null
  }
  function templateMetaOf(view = prep.value): ActionTemplateData | null {
    const m = view?.mapActions.find((x) => x.action === 'placeTemplate')
    return m ? (m.data as unknown as ActionTemplateData) : null
  }

  async function refreshPrepare(nextOverrides?: WorkflowUsageOverrides): Promise<void> {
    const r = recipe.value
    if (!r) return
    const prevAct = r.activityId
    const prevProfile = r.usage.profile ?? summonMetaOf()?.profile ?? null
    const prevScaling = prep.value?.usage.scaling ?? 0
    const prevSummonCount = summonMetaOf()?.count ?? null
    const prevTplSize = templateMetaOf()?.size ?? null
    busy.value = true; error.value = ''
    try {
      const o = nextOverrides ?? r.usage
      const p = await loadPrepare(r.casterId, r.itemId, o)
      prepare.value = p
      recipe.value = R.setUsage(r, usageOf(p, o), p.selected.id)
    } catch (e) { error.value = e instanceof Error ? e.message : String(e) } finally { busy.value = false }
    await rerun()
    const priorCounts = JSON.stringify(recipe.value?.missileCounts ?? {})
    // 多发上限随升环/换活动变化：不支持时清空，超上限时按序裁剪并同步 recipe.missileCounts
    const dist = prep.value?.damageDistribution ?? null
    if (!dist) {
      if (Object.keys(mapDraft.value.missileCounts).length) mapDraft.value = { ...mapDraft.value, missileCounts: {} }
      if (recipe.value && Object.keys(recipe.value.missileCounts ?? {}).length) recipe.value = { ...recipe.value, missileCounts: {} }
    } else if (actionTargets.value.length) {
      let used = 0
      const clamped: Record<string, number> = {}
      for (const t of actionTargets.value) {
        const fit = Math.min(missileCountFor(mapDraft.value, t.id), Math.max(0, dist.maxCount - used))
        clamped[t.id] = fit
        used += fit
      }
      mapDraft.value = { ...mapDraft.value, missileCounts: clamped }
      if (recipe.value) {
        const pCounts = Object.fromEntries(actionTargets.value.filter((t) => t.kind === 'person').map((t) => [t.actorId, clamped[t.id] ?? 0]))
        recipe.value = { ...recipe.value, missileCounts: pCounts }
      }
    }
    if (priorCounts !== JSON.stringify(recipe.value?.missileCounts ?? {})) await rerun()
    // §4.3 仅使受变更影响的地图落位失效，绝不静默复用旧方案或旧数量
    const nextAct = recipe.value?.activityId ?? prevAct
    const nextProfile = nextOverrides?.profile ?? recipe.value?.usage.profile ?? summonMetaOf()?.profile ?? null
    const nextScaling = prep.value?.usage.scaling ?? prevScaling
    const nextSummonCount = summonMetaOf()?.count ?? null
    const nextTplSize = templateMetaOf()?.size ?? null
    if (nextAct !== prevAct && (mapDraft.value.summon || mapDraft.value.template || mapDraft.value.teleport)) {
      mapDraft.value = { ...mapDraft.value, summon: null, template: null, teleport: null }
      invalidation.value = { reason: '已切换活动，原地图选位已失效，请回地图重选或改用纯文字继续' }
    } else if (mapDraft.value.summon && (nextProfile !== prevProfile || nextSummonCount !== prevSummonCount || (nextScaling !== prevScaling && nextProfile !== mapDraft.value.summon.profileId))) {
      mapDraft.value = { ...mapDraft.value, summon: null }
      invalidation.value = { reason: '召唤方案或数量已变更，原落点已失效，请回地图重选或改用纯文字继续' }
    } else if (mapDraft.value.template && (nextTplSize !== prevTplSize || nextScaling !== prevScaling)) {
      mapDraft.value = { ...mapDraft.value, template: null }
      invalidation.value = { reason: '施放环阶或模板参数已变更，原地图模板已失效，请回地图重选或改用纯文字继续' }
    }
  }

  const hasAttack = () => !!report.value?.card?.hasAttack
  const toggleTarget = (tid: string) => {
    const exists = actionTargets.value.some((t) => t.kind === 'person' && t.actorId === tid)
    if (exists) return removeActionTarget(`p:${tid}`)
    return addPersonTarget(tid)
  }
  const chooseSkipTargets = () => { skipTargets.value = true; banner.value = null; actionTargets.value = []; attackTargetMap.value = {}; return edit((r) => ({ ...R.setTargets(r, [], hasAttack()), apply: false })) }
  const addAttackRay = () => edit(R.addAttack)
  const removeAttackRay = (id: string) => {
    const idx = Number(id.replace('atk-', ''))
    const nextMap: Record<number, string> = {}
    for (const [k, v] of Object.entries(attackTargetMap.value)) {
      const n = Number(k)
      if (n < idx) nextMap[n] = v
      else if (n > idx) nextMap[n - 1] = v
    }
    attackTargetMap.value = nextMap
    return edit((r) => R.removeAttack(r, idx))
  }
  const updateAttack = (id: string, patch: Partial<ActionAttackPlan>) => edit((r) => R.updateAttack(r, Number(id.replace('atk-', '')), patch))
  const setAttackTarget = (id: string, targetKey: string) => {
    const idx = Number(id.replace('atk-', ''))
    const nextMap = { ...attackTargetMap.value }
    if (!targetKey) {
      delete nextMap[idx]
      attackTargetMap.value = nextMap
      return updateAttack(id, { targetId: null, acOverride: null })
    }
    if (targetKey.startsWith('p:')) {
      delete nextMap[idx]
      attackTargetMap.value = nextMap
      return updateAttack(id, { targetId: targetKey.slice(2), acOverride: null })
    }
    const found = actionTargets.value.find((t) => t.id === targetKey)
    nextMap[idx] = targetKey
    attackTargetMap.value = nextMap
    return updateAttack(id, { targetId: null, acOverride: found?.ac ?? null })
  }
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

  function undecidedTokenSaveBlockers(): WorkflowBlocker[] {
    if (!prep.value?.selected.hasSave || !recipe.value?.apply) return []
    const ab = saveAbility.value || prep.value.saveSpec?.abilities[0]?.key || 'dex'
    const out: WorkflowBlocker[] = []
    for (const t of actionTargets.value) {
      if (t.kind !== 'token') continue
      const sd = mapDraft.value.tokenSaves[t.id]
      if (!sd || (sd.total === null && sd.manualPassed === null)) {
        const missingMod = (t.saveMods[ab] ?? null) === null
        out.push({
          step: 'check', field: 'saveRolls',
          label: `独立棋子「${t.name}」待豁免`,
          detail: missingMod ? `缺少 ${ab.toUpperCase()} 豁免调整值，请手动判定通过或失败` : '请掷出豁免或手动判定通过/失败',
          severity: 'warn',
        })
      }
    }
    return out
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
    if (v.selected.hasSave) {
      const ab = saveAbility.value || v.saveSpec?.abilities[0]?.key || 'dex'
      for (const t of actionTargets.value) {
        if (t.kind !== 'token') continue
        const sd = mapDraft.value.tokenSaves[t.id]
        if ((!sd || (sd.total === null && sd.manualPassed === null)) && (t.saveMods[ab] ?? null) !== null) {
          await rollTokenSave(t.id, ab)
        }
      }
      const pend = undecidedTokenSaveBlockers()
      if (pend.length) { showBlockingBanner(pend); return }
    }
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
      const inc = [...computeIncompleteRollBlockers(prep.value, steps.value, attacks.value, saves.value, checks.value, report.value), ...undecidedTokenSaveBlockers()]
      if (inc.length) { showBlockingBanner(inc); return }
    }
    banner.value = null; goStep(next)
  }

  function prevStep(): void {
    const prev = steps.value[steps.value.indexOf(currentStep.value) - 1]
    if (prev) goStep(prev)
  }

  function editFromSummary(step: WorkflowStepId): void { returnStep.value = step; goStep(step) }

  /** 6 态提交前重校验：战役版本 / 场景 / 楼层 / 施法者棋子 / 召唤方案与数量 / 飞弹总数 / 独立豁免。 */
  function validateBeforeCommit(): string | null {
    const r = recipe.value
    if (!r) return '没有待提交的行动草稿'
    if (!roster.rows.some((row) => row.id === r.casterId)) return '施法者已不在当前战役名册中'
    const hasMapDraft = !!(mapDraft.value.teleport || mapDraft.value.summon || mapDraft.value.template)
    const ctx = draftContext.value
    if (hasMapDraft && ctx && (ctx.ownerKey !== ownerKey() || ctx.contextVersion !== campaign.contextVersion)) {
      return '战役状态已切换，原地图选位已失效，请回地图重选或改用纯文字继续'
    }
    const scenes = (mapStore.wholeMap as { scenes?: Array<{ _id: string; levels?: Array<{ _id: string }> }> } | null)?.scenes ?? []
    const sceneHasLevel = (sid: string, lid: string | null) => {
      const sc = scenes.find((x) => x._id === sid)
      if (!sc) return false
      return !lid || !sc.levels?.length || sc.levels.some((l) => l._id === lid)
    }
    for (const t of actionTargets.value) {
      if (t.kind === 'person' && !roster.rows.some((row) => row.id === t.actorId)) {
        return `目标人物「${t.name}」已不在当前战役名册中`
      }
      if (t.kind === 'token') {
        const doc = tokenAt(mapStore.wholeMap, t.sceneId, t.tokenId)
        if (!doc) return `目标棋子「${t.name}」已从地图移除`
        if (tokenFlags(doc).personId) return `目标棋子「${t.name}」已关联为同步人物，请重新确认目标`
      }
    }
    const tp = mapDraft.value.teleport
    if (tp && (!sceneHasLevel(tp.sceneId, tp.levelId) || !tokenAt(mapStore.wholeMap, tp.sceneId, tp.tokenId))) {
      return '传送场景、楼层或施法者棋子已变化，请回地图重选传送落点'
    }
    const tpl = mapDraft.value.template
    if (tpl && !sceneHasLevel(tpl.sceneId, tpl.levelId)) return '模板所在场景或楼层已不存在，请回地图重选'
    const sm = mapDraft.value.summon
    if (sm) {
      if (!sceneHasLevel(sm.sceneId, sm.levelId)) return '召唤所在场景或楼层已不存在，请回地图重选'
      const meta = summonMetaOf()
      const expectedProfile = r.usage.profile ?? meta?.profile ?? null
      if (sm.profileId !== expectedProfile || (sm.profileId && meta?.availableProfiles.length && !meta.availableProfiles.some((x) => x.id === sm.profileId))) {
        return '召唤方案已变更或当前环阶不可用，请回地图重选'
      }
      const expectedCount = Math.max(1, meta?.count ?? ctx?.expectedSummonCount ?? sm.positions.length)
      if (sm.positions.length !== expectedCount) {
        return `召唤落点数量（${sm.positions.length}）与应放数量（${expectedCount}）不一致，请补齐落点或改用纯文字继续`
      }
    }
    const dist = prep.value?.damageDistribution ?? null
    if (!dist) {
      const badDraft = Object.values(mapDraft.value.missileCounts).some((v) => v !== 1)
      const badRec = Object.values(r.missileCounts ?? {}).some((v) => v !== 1)
      if (badDraft || badRec) return '该活动不支持按发数重复分配，请取消非法发数'
    } else if (actionTargets.value.length) {
      for (const t of actionTargets.value) {
        const n = mapDraft.value.missileCounts[t.id] ?? 1
        if (!Number.isInteger(n) || n < 0 || (t.kind === 'person' && n !== (r.missileCounts?.[t.actorId] ?? 1))) return '发数与当前目标不符，请重新分配'
      }
      const assigned = actionTargets.value.reduce((n, t) => n + missileCountFor(mapDraft.value, t.id), 0)
      if (assigned <= 0 || assigned > dist.maxCount) return `已分配 ${assigned} 发，须在 1~${dist.maxCount} 发之间`
    }
    const pendSave = undecidedTokenSaveBlockers()
    if (pendSave.length) return `${pendSave[0]!.label}：${pendSave[0]!.detail}`
    return null
  }

  /** 单事务联合提交（突破 person.id 冷启动限制 + 防连点幂等锁 + 正式 concentrationEffectId 绑定）。 */
  async function confirmCommit(autoFill: boolean): Promise<boolean> {
    if (committing.value || committed.value) return false
    const v = prep.value
    const r = recipe.value
    const key = ownerKey()
    if (!v || !r || !key) return false
    if (blockers.value.length) { showBlockingBanner(blockers.value); return false }
    const invalidWhy = validateBeforeCommit()
    if (invalidWhy) {
      invalidation.value = { reason: invalidWhy }
      error.value = invalidWhy
      return false
    }
    invalidation.value = null
    committing.value = true; error.value = ''
    try {
      let done: ActionReport | null = null
      let mapChanged = false
      await commitActorAction({
        ctx: { ownerKey: key, contextVersion: campaign.contextVersion, actorId: r.casterId },
        label: `${v.actorName} 使用「${v.itemName}」`,
        run: async (k) => {
          let cur = r
          for (let step = 0; step < 64; step++) {
            const stepTouched = R.touchedOf(cur)
            await be().load(k, stepTouched)
            const tried = await be().attempt(k, cur.casterId, 'actionRun', cur)
            const status = tried.outcome?.status as string | undefined
            const need = tried.outcome?.missing?.dice as { faces: number; lane: string } | undefined
            if (status === 'missing' && need?.lane) {
              await be().cancel(k, stepTouched)
              cur = R.addPoint(cur, need.lane, await takeDie(Number(need.faces) || 20))
              continue
            }
            if (status && status !== 'complete' && status !== 'unsupported') {
              await be().cancel(k, stepTouched)
              throw new Error(tried.outcome?.error ?? `执行失败（${status}）`)
            }
            const rep = tried.outcome?.result as ActionReport
            if (rep.blocked?.length) {
              await be().cancel(k, stepTouched)
              throw new Error(rep.blocked.join('、'))
            }
            done = rep
            recipe.value = cur
            const formalPlan = planActionChanges({
              casterId: cur.casterId,
              casterName: v.actorName,
              itemId: cur.itemId,
              itemName: v.itemName,
              activityId: cur.activityId,
              activityName: v.selected.name,
              card: rep.card ?? null,
              report: rep,
              targets: actionTargets.value,
              apply: cur.apply,
              mapDraft: mapDraft.value,
              concentrationEffectId: rep.concentrationEffectId ?? null,
              tokenDocs: tokenDocsMap.value,
              casterToken: casterTokenInfo.value,
              attackTargetMap: attackTargetMap.value,
              manualAttackHits: Object.fromEntries(cur.attacks.map((a, i) => [i, a.manualHit])),
            })
            mapChanged = formalPlan.hasMapChanges
            return {
              changes: (tried.changes ?? []) as KernelChange[],
              mapCommit: formalPlan.hasMapChanges ? { ops: formalPlan.mapOps, baseLookup: mapLib.lookup } : undefined,
              touchedIds: stepTouched,
            }
          }
          throw new Error('所需掷骰次数过多，请检查公式')
        },
      })
      if (!done) return false
      const rep = done as ActionReport
      report.value = rep
      committed.value = true
      if (mapChanged) lastJointUndoAt.value = Date.now()
      const first = attacks.value[0]?.result
      const formula = rep.damages.damage?.formula || Object.values(rep.damages)[0]?.formula || first?.formula || v.itemName
      const dmgTotal = Object.values(rep.damages).reduce((n, d) => n + d.total, 0)
      const total = Object.keys(rep.damages).length ? dmgTotal : rep.formula?.total ?? first?.total ?? 0
      const rec = dice.record({
        source: 'workflow', title: `${v.actorName} · ${v.itemName}`, subtitle: v.selected.name !== v.itemName ? v.selected.name : '行动结算',
        note: `${v.actorName} 使用 ${v.itemName}`, expression: formula, formula, mode: 'normal', total,
        line: summaryLine.value, details: rep.casterSummary, applied: true,
      })
      lastRecordedId.value = rec.id
      if (autoFill) {
        const filled = dice.fill(rec)
        lastAutoFillFailed.value = !filled
        if (!filled) toast.info('已应用行动改动，但未找到酒馆输入框，可在汇总页点「重试填入输入框」或复制战报')
      } else {
        lastAutoFillFailed.value = false
      }
      return true
    } catch (e) { error.value = e instanceof Error ? e.message : String(e); return false } finally { committing.value = false }
  }

  function retryAutoFill(): boolean {
    if (!lastRecordedId.value) return false
    const rec = dice.history.find((h) => h.id === lastRecordedId.value)
    if (!rec) return false
    const ok = dice.fill(rec)
    lastAutoFillFailed.value = !ok
    if (ok) toast.info('已重新填入酒馆输入框')
    else toast.error('仍未找到酒馆输入框，请手动复制战报')
    return ok
  }

  /** 地图页 Ctrl+Z 联合撤销入口：同时还原内核人物与地图对象，遇冲突整步拒绝并提示。 */
  async function undoLastJoint(): Promise<boolean> {
    const key = ownerKey()
    if (!key) return false
    try {
      let restored = false
      await person.serial(() => campaign.backendWrite(async (k) => {
        const kernel = await be().undo(k, mapLib.lookup)
        restored = !!kernel
        return { outcome: { status: 'complete' } }
      }))
      if (restored) {
        lastJointUndoAt.value = null
        await roster.refresh()
        if (person.id) await person.reload()
        toast.info('已联合撤销上一次行动')
      }
      return restored
    } catch (e) {
      toast.error(`撤销失败：${e instanceof Error ? e.message : String(e)}`)
      return false
    }
  }

  return {
    casterId, itemId, prep, report, recipe, candidates, targetsMap, loading, busy, committing, committed, draftContext, error,
    draftMode, hasDraft, actionTargets, mapDraft, pickingOnMap, invalidation, attackTargetMap, actionPlan,
    lastAutoFillFailed, lastJointUndoAt,
    autoMode, setAutoMode, currentStep, returnStep, banner, visitedSteps, steps,
    selectedTargetIds, skipTargets, applyToTargets, attacks, saves, saveAbility, checks, utilityResult, utilityBonus,
    damageCritical, damageBonus, damageResult, previews, selectedEffectIds,
    blockers, blockersForStep, hasBlocker, summaryLine,
    open, refreshPrepare, toggleTarget, chooseSkipTargets,
    addPersonTarget, addTokenTarget, addManualTarget, removeActionTarget, setTargetsFromMap,
    setMissileCountForTarget, rollTokenSave, setTokenSaveMode, toggleTokenEffect, updateMapDraft, setDraftContext,
    clearInvalidationToText, mapTargetCount, missileCountFor,
    addAttackRay, removeAttackRay, updateAttack, setAttackTarget, updateSave, setConc,
    toggleEffect, setDamageType, setEnchant, setProfile,
    rollOneAttack, rollAllAttacks, rollAttackDamage, rollDamage, rollSaves, rollChecks, rollUtility, rollTargetConcentration,
    runAutoToSummary, goStep, nextStep, prevStep, editFromSummary, returnToSummary: runAutoToSummary, confirmCommit, retryAutoFill, undoLastJoint,
  }
})
