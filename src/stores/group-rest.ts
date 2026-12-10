import { computed, onUnmounted, reactive, ref, watch } from 'vue'
import type { KernelChange } from '../schemas/kernel'
import { executed } from '../rules/kernel/host'
import type { RestHealth, RestKind, RestPeriod, RestPlan, RestReadout, RestRollGroup, RestRolls } from '../rules/kernel/rest'
import { crText } from '../ui/person/view'
import { useAppStore } from './app'
import { useCampaignStore } from './campaign'
import { categoryOf, useRosterStore } from './roster'
import { effectiveRestPlan, formatGroupRestRecord, type GroupRestMemberState } from './group-rest-format'

export const REST_HEALTH_MODES = (kind: RestKind): Array<{ value: RestHealth; label: string }> => [
  ...(kind === 'long' ? [{ value: 'full' as const, label: '按规则回满' }] : []),
  { value: 'dice', label: '自动掷生命骰' },
  { value: 'fixed', label: '固定值' },
  ...(kind === 'long' ? [{ value: 'percent' as const, label: '按比例' }] : []),
  { value: 'formula', label: '自定义骰式' },
  { value: 'none', label: '本次不回血' },
]

export function useGroupRest(kind: RestKind, actorIds: string[]) {
  const app = useAppStore()
  const campaign = useCampaignStore()
  const roster = useRosterStore()
  const backend = () => app.svc().backend.people
  const ownerKey = () => campaign.owner?.ownerKey ?? null

  const globalPlan = reactive<RestPlan>({
    kind,
    health: kind === 'short' ? 'dice' : 'full',
    duration: 0,
    amount: 0,
    formula: '',
    periods: [],
    skip: [],
    targets: {},
    prepared: {},
    actions: {},
  })

  const members = reactive<GroupRestMemberState[]>(actorIds.map((id) => {
    const row = roster.rows.find((r) => r.id === id)
    const usesCr = row ? row.type === 'npc' || ['npc', 'enemy'].includes(categoryOf(row)) : false
    const rankText = !row ? '' : usesCr ? `CR ${crText(row.cr)}` : row.level ? `${row.level} 级` : ''
    return {
      id,
      name: row?.name ?? id,
      img: row?.img ?? null,
      rankText,
      included: true,
      expanded: false,
      healthOverride: 'inherit',
      amountOverride: 0,
      formulaOverride: '',
      spend: {},
      skip: [],
      targets: {},
      prepared: {},
      actions: {},
      options: null,
      points: {},
      result: null,
      changed: false,
      busy: true,
      error: '',
    }
  }))

  const loading = ref(true)
  const saving = ref(false)
  const error = ref('')
  const ready = ref(false)
  let disposed = false
  let queue: Promise<void> = Promise.resolve()
  const memberSeq = new Map<string, number>()
  const memberTimers = new Map<string, ReturnType<typeof setTimeout>>()
  let allTimer: ReturnType<typeof setTimeout> | undefined

  const enqueue = <T>(task: () => Promise<T>): Promise<T> => {
    const run = queue.then(task, task)
    queue = run.then(() => undefined, () => undefined)
    return run
  }

  const availablePeriods = computed<RestPeriod[]>(() => {
    const set = new Set<RestPeriod>()
    for (const m of members) if (m.included) for (const p of m.options?.periods ?? []) set.add(p)
    return [...set]
  })
  const includedMembers = computed(() => members.filter((m) => m.included))
  const includedCount = computed(() => includedMembers.value.length)
  const anyBusy = computed(() => loading.value || members.some((m) => m.included && m.busy))
  const anyRandom = computed(() => includedMembers.value.some((m) => Object.values(m.result?.rolls ?? {}).some((r) => r.length > 0)))
  const anyError = computed(() => !!error.value || includedMembers.value.some((m) => !!m.error))

  async function simulateOne(owner: string, m: GroupRestMemberState, points: RestRolls, fresh: boolean) {
    const plan = effectiveRestPlan(kind, globalPlan, m)
    try {
      const tried = await backend().attempt(owner, m.id, 'restPreview', m.id, plan, points, fresh)
      const result = tried.outcome.result as RestReadout | undefined
      if (!executed(tried.outcome.status) || !result) throw new Error(tried.outcome.error ?? '规则引擎没有算完本次休息')
      return { result: { ...result, changed: !!tried.changes.length }, changes: tried.changes as KernelChange[], plan }
    } finally {
      await backend().cancel(owner, [m.id]).catch(() => undefined)
    }
  }

  function validateMemberPlan(m: GroupRestMemberState): string | null {
    const health = m.healthOverride === 'inherit' ? globalPlan.health : m.healthOverride
    const formula = m.healthOverride === 'inherit' ? globalPlan.formula : m.formulaOverride
    if (health === 'formula' && !formula?.trim()) return '请输入回血骰式'
    return null
  }

  function nextPoints(prev: RestRolls, reroll?: 'all' | RestRollGroup): RestRolls {
    if (!reroll) return prev
    if (reroll === 'all') return {}
    return Object.fromEntries(Object.entries(prev).filter(([k]) => !k.startsWith(`${reroll}:`)))
  }

  function refreshMember(id: string, reroll?: 'all' | RestRollGroup, immediate = false): void {
    const m = members.find((x) => x.id === id)
    if (!m || !m.included || !m.options || disposed) return
    clearTimeout(memberTimers.get(id))
    const seq = (memberSeq.get(id) ?? 0) + 1
    memberSeq.set(id, seq)
    const missing = validateMemberPlan(m)
    if (missing) {
      m.error = missing
      m.busy = false
      return
    }
    m.busy = true
    m.error = ''
    const run = () => enqueue(async () => {
      const owner = ownerKey()
      if (disposed || !owner || memberSeq.get(id) !== seq) return
      try {
        await roster.prioritize(async () => {
          const basePoints = nextPoints(m.points, reroll)
          const got = await simulateOne(owner, m, basePoints, true)
          if (disposed || memberSeq.get(id) !== seq) return
          m.result = got.result
          m.changed = got.result.changed
          m.points = { ...basePoints, ...got.result.rolls }
        })
      } catch (e) {
        if (!disposed && memberSeq.get(id) === seq) m.error = e instanceof Error ? e.message : String(e)
      } finally {
        if (!disposed && memberSeq.get(id) === seq) m.busy = false
      }
    })
    if (immediate) void run()
    else memberTimers.set(id, setTimeout(() => void run(), 90))
  }

  function refreshAll(reroll?: 'all' | RestRollGroup, immediate = false): void {
    clearTimeout(allTimer)
    const run = () => { for (const m of members) if (m.included && m.options) refreshMember(m.id, reroll, true) }
    if (immediate) run()
    else allTimer = setTimeout(run, 90)
  }

  async function init(): Promise<void> {
    const owner = ownerKey()
    if (!owner || !actorIds.length) { error.value = '没有可休息的人物'; loading.value = false; return }
    try {
      await roster.waitForContext()
      await roster.prioritize(async () => {
        for (const m of members) {
          if (disposed) return
          try {
            await roster.loadActor(m.id)
            const opts = await backend().restOptions(owner, m.id, kind)
            if (disposed) return
            m.options = opts
            if (!globalPlan.duration && opts.duration) globalPlan.duration = opts.duration
          } catch (e) {
            m.error = e instanceof Error ? e.message : String(e)
            m.busy = false
          }
        }
      })
      if (disposed) return
      ready.value = true
      loading.value = false
      refreshAll(undefined, true)
    } catch (e) {
      if (!disposed) { error.value = e instanceof Error ? e.message : String(e); loading.value = false }
    }
  }

  watch(() => [globalPlan.health, globalPlan.amount, globalPlan.formula, globalPlan.duration, ...globalPlan.periods], () => {
    if (ready.value) refreshAll()
  })

  function setIncluded(id: string, on: boolean): void {
    const m = members.find((x) => x.id === id)
    if (!m) return
    m.included = on
    if (on && m.options && !m.result && !m.busy) refreshMember(id, undefined, true)
  }

  function setAllIncluded(on = true): void {
    for (const m of members) setIncluded(m.id, on)
  }

  function setAllExpanded(on: boolean): void {
    for (const m of members) if (m.included) m.expanded = on
  }

  async function confirmAll() {
    const targets = includedMembers.value
    if (!targets.length || anyBusy.value || anyError.value || saving.value) return null
    const owner = ownerKey()
    if (!owner) throw new Error('战役未就绪')
    saving.value = true
    try {
      const record = formatGroupRestRecord(kind, globalPlan, members)
      const needsWrite = targets.some((m) => m.changed)
      if (!needsWrite) return { ok: true, changedCount: 0, record }
      const title = `多人${kind === 'short' ? '短休' : '长休'}（${targets.length} 人）`
      const ok = await roster.commitGroup(title, async (k) => {
        const revision = await backend().rev(k)
        const allChanges: KernelChange[] = []
        try {
          for (const m of targets) {
            if (!m.result) throw new Error(`「${m.name}」的休息预览未就绪`)
            const plan = effectiveRestPlan(kind, globalPlan, m)
            const tried = await backend().attempt(k, m.id, 'restPreview', m.id, plan, m.result.rolls, false)
            const res = tried.outcome.result as RestReadout | undefined
            const normalized = res ? { ...res, changed: !!tried.changes.length } : null
            if (!executed(tried.outcome.status) || !normalized || JSON.stringify(normalized) !== JSON.stringify(m.result)) {
              throw new Error('人物或存档已变化，请重新打开休息并核对预览')
            }
            allChanges.push(...(tried.changes as KernelChange[]))
          }
          if (allChanges.length) await backend().confirm(k, allChanges, revision)
        } catch (err) {
          await backend().cancel(k, targets.map((m) => m.id)).catch(() => undefined)
          throw err
        }
      })
      return ok ? { ok: true, changedCount: targets.filter((m) => m.changed).length, record } : null
    } finally {
      saving.value = false
    }
  }

  onUnmounted(() => {
    disposed = true
    clearTimeout(allTimer)
    for (const t of memberTimers.values()) clearTimeout(t)
    memberTimers.clear()
  })

  void init()

  return {
    globalPlan, members, loading, saving, error, availablePeriods,
    includedMembers, includedCount, anyBusy, anyRandom, anyError,
    refreshMember, refreshAll, setIncluded, setAllIncluded, setAllExpanded, confirmAll,
  }
}
