import { defineStore } from 'pinia'
import { reactive, ref, shallowRef, watch } from 'vue'
import type { CheckAdvMode, CheckKind, ShownCheckOptions } from '../rules/kernel/checks'
import { CHECK_SPECS, CONTEST_CHECK_KINDS, GROUP_CHECK_KINDS } from '../ui/dice/check-spec'
import { useAppStore } from './app'
import { useCampaignStore } from './campaign'
import { runActorCheck } from './check-runner'
import { defaultKeyFor } from './check-tray-helpers'
import { useCheckTrayStore } from './check-tray'
import {
  actorDcChoices, buildContestDefEntry, buildContestRecordText, buildGroupRecordText,
  buildMultiCheckRequest, diceDetailsOf, formatRollBrief, itemTitleOf, resolveAutoDc, sortGroupResults,
  type AutoDcState, type CheckScope, type ContestDefenderEntry, type ContestResultView,
  type ContestSideConfig, type GroupDamageRef, type GroupMemberResult, type GroupResultView,
} from './check-multi-helpers'
import { useDiceStore, type RollRecord } from './dice'
import { usePersonStore } from './person'
import { isTrashed, useRosterStore } from './roster'
import { useUiStore } from './ui'

export const useCheckMultiStore = defineStore('check-multi', () => {
  const app = useAppStore()
  const campaign = useCampaignStore()
  const dice = useDiceStore()
  const person = usePersonStore()
  const roster = useRosterStore()
  const ui = useUiStore()

  const scope = ref<CheckScope>('single')
  const optsCache = shallowRef<Record<string, ShownCheckOptions>>({})
  const singleDc = reactive<AutoDcState>({ source: 'manual', actorId: null, dcKey: '', skillKey: 'prc' })
  const groupDc = reactive<AutoDcState>({ source: 'manual', actorId: null, dcKey: '', skillKey: 'prc' })

  const groupIds = ref<string[]>([])
  const groupKind = ref<CheckKind>('initiative')
  const groupKey = ref('dex')
  const groupDraft = reactive<{ mode: CheckAdvMode; bonus: string; dc: string; ability: string | null }>({
    mode: 'rule', bonus: '', dc: '', ability: null,
  })
  const groupDamage = reactive<GroupDamageRef>({ amount: '', onSave: 'half' })
  const groupRolling = ref(false)
  const groupError = ref('')
  const groupResult = shallowRef<GroupResultView | null>(null)

  const initiator = reactive<ContestSideConfig>({
    actorId: '', kind: 'skill', key: 'ath', mode: 'rule', bonus: '', ability: null,
  })
  const defenderIds = ref<string[]>([])
  const defenderKind = ref<CheckKind>('skill')
  const defenderKey = ref('acr')
  const defenderMode = ref<CheckAdvMode>('rule')
  const defenderBonus = ref('')
  const defenderAbility = ref<string | null>(null)
  const usePassiveDefender = ref(false)
  const contestRolling = ref(false)
  const contestError = ref('')
  const contestResult = shallowRef<ContestResultView | null>(null)

  const fillState = ref<'idle' | 'done' | 'failed'>('idle')
  const copied = ref(false)
  let fillTimer: ReturnType<typeof setTimeout> | undefined
  let copyTimer: ReturnType<typeof setTimeout> | undefined

  const backend = () => app.svc().backend.people
  const ownerKey = () => campaign.owner?.ownerKey ?? null
  const rosterOf = (id: string) => roster.rows.find((r) => r.id === id && !isTrashed(r))

  async function ensureActorOptions(actorId: string | null, force = false): Promise<ShownCheckOptions | null> {
    const owner = ownerKey(), ctxVer = campaign.contextVersion
    if (!owner || !actorId || !campaign.workspace?.data?.kernel) return null
    if (!force && optsCache.value[actorId]) return optsCache.value[actorId]
    await roster.waitForContext()
    await roster.loadActor(actorId)
    if (owner !== ownerKey() || ctxVer !== campaign.contextVersion) return null
    const got = await person.serial(() => backend().shown<ShownCheckOptions>(owner, 'checkOptions', actorId))
    if (owner !== ownerKey() || ctxVer !== campaign.contextVersion || !got) return null
    optsCache.value = { ...optsCache.value, [actorId]: got }
    return got
  }

  async function syncDcSource(dcState: AutoDcState, draftTarget: { dc: string }): Promise<void> {
    if (dcState.source === 'manual') return
    if (!dcState.actorId) {
      const alive = roster.rows.filter((r) => !isTrashed(r))
      dcState.actorId = person.id && alive.some((r) => r.id === person.id) ? person.id : alive[0]?.id ?? null
    }
    const opts = await ensureActorOptions(dcState.actorId)
    if (!opts) return
    if (dcState.source === 'actorDc') {
      const list = actorDcChoices(opts)
      if (!list.some((c) => c.key === dcState.dcKey)) dcState.dcKey = list[0]?.key ?? ''
    } else if (!opts.skills.some((s) => s.key === dcState.skillKey)) {
      dcState.skillKey = opts.skills.some((s) => s.key === 'prc') ? 'prc' : (opts.skills[0]?.key ?? 'prc')
    }
    const { dc } = resolveAutoDc(dcState, opts)
    if (dc !== null) draftTarget.dc = String(dc)
  }

  function applyQuickList(list: typeof groupIds, preset: 'all' | 'party' | 'enemy' | 'npc' | 'combat' | 'clear', filterCat = 'all'): void {
    const alive = roster.rows.filter((r) => !isTrashed(r))
    if (preset === 'clear') { list.value = []; return }
    const picks = alive.filter((r) => {
      if (preset === 'party') return r.category === 'party'
      if (preset === 'enemy') return r.category === 'enemy'
      if (preset === 'npc') return r.category === 'npc'
      if (preset === 'combat') return r.category === 'party' || r.category === 'enemy'
      return filterCat === 'all' || r.category === filterCat
    }).map((r) => r.id)
    list.value = [...new Set([...list.value.filter((id) => alive.some((r) => r.id === id)), ...picks])]
  }

  function toggleInList(list: typeof groupIds, actorId: string): void {
    list.value = list.value.includes(actorId) ? list.value.filter((id) => id !== actorId) : [...list.value, actorId]
  }

  async function setScope(next: CheckScope): Promise<void> {
    if (scope.value === next) return
    const checkTray = useCheckTrayStore()
    if (scope.value === 'single' && !checkTray.guardSwitch(next === 'group' ? '多人检定' : '对抗检定', async () => { scope.value = next })) return
    scope.value = next
    fillState.value = 'idle'; copied.value = false
    if (!roster.rows.length && campaign.workspace?.data?.kernel) await roster.load()
    const alive = roster.rows.filter((r) => !isTrashed(r))
    if (next === 'group') {
      if (!groupIds.value.length) groupIds.value = alive.filter((r) => r.category === 'party').map((r) => r.id)
      const seedId = groupIds.value[0] ?? alive[0]?.id ?? null
      const opts = await ensureActorOptions(seedId)
      groupKey.value = defaultKeyFor(groupKind.value, opts, groupKey.value)
    } else if (next === 'contest') {
      if (!initiator.actorId || !rosterOf(initiator.actorId)) initiator.actorId = person.id ?? alive.find((r) => r.category === 'party')?.id ?? alive[0]?.id ?? ''
      if (!defenderIds.value.length) {
        const def = alive.find((r) => r.id !== initiator.actorId)
        if (def) defenderIds.value = [def.id]
      }
      const [iOpts, dOpts] = await Promise.all([ensureActorOptions(initiator.actorId), ensureActorOptions(defenderIds.value[0] ?? null)])
      initiator.key = defaultKeyFor(initiator.kind, iOpts, initiator.key)
      defenderKey.value = defaultKeyFor(defenderKind.value, dOpts, defenderKey.value)
    }
  }

  async function openGroupFromRoster(ids: string[], kind: CheckKind = 'initiative'): Promise<void> {
    const checkTray = useCheckTrayStore()
    ui.diceOpen = true; checkTray.collapsed = false; checkTray.tab = 'check'
    const validKind = GROUP_CHECK_KINDS.includes(kind) ? kind : 'initiative'
    const run = async () => {
      scope.value = 'group'
      groupKind.value = validKind
      groupIds.value = ids.filter((id) => !!rosterOf(id))
      groupResult.value = null; groupError.value = ''
      const opts = await ensureActorOptions(groupIds.value[0] ?? null)
      groupKey.value = defaultKeyFor(validKind, opts)
    }
    if (checkTray.guardSwitch(`群体${CHECK_SPECS[validKind].label}`, run)) await run()
  }

  async function setGroupKind(kind: CheckKind): Promise<void> {
    if (!GROUP_CHECK_KINDS.includes(kind) || kind === groupKind.value) return
    groupKind.value = kind; groupError.value = ''; groupDraft.ability = null
    if (kind !== 'save') groupDamage.amount = ''
    const opts = await ensureActorOptions(groupIds.value[0] ?? roster.rows.find((r) => !isTrashed(r))?.id ?? null)
    groupKey.value = defaultKeyFor(kind, opts)
  }

  async function rollOneGroupActor(owner: string, actorId: string, kind: CheckKind, key: string, dcNum: number | null): Promise<GroupMemberResult> {
    const row = rosterOf(actorId), opts = await ensureActorOptions(actorId)
    const name = opts?.name ?? row?.name ?? actorId, category = row?.category ?? 'party'
    const initMod = opts?.init?.fixed ?? opts?.init?.total ?? 0
    try {
      const req = buildMultiCheckRequest(kind, key, groupDraft.mode, groupDraft.bonus, groupDraft.ability, dcNum)
      const { result } = await person.serial(async () => {
        try { return await runActorCheck({ backend: backend(), rollFormula: dice.rollFormula, owner, actorId, request: req }) }
        finally { await backend().cancel(owner, [actorId]).catch(() => undefined) }
      })
      return { actorId, name, category, initMod, roll: result, line: formatRollBrief(result), details: diceDetailsOf(result) }
    } catch (e) {
      return { actorId, name, category, initMod, roll: null, line: '', details: [], error: e instanceof Error ? e.message : String(e) }
    }
  }

  function makeGroupRecord(view: GroupResultView): Omit<RollRecord, 'id' | 'at'> {
    const txt = buildGroupRecordText(view, groupDamage)
    return {
      source: 'group', title: txt.title, subtitle: txt.subtitle, note: txt.title,
      expression: CHECK_SPECS[view.kind].label, formula: CHECK_SPECS[view.kind].label,
      mode: 'normal', total: view.items.find((x) => x.roll)?.roll?.total ?? 0, line: txt.line,
      details: txt.details, applied: true,
      group: { actorIds: groupIds.value, kind: groupKind.value, key: groupKey.value, mode: groupDraft.mode, ...(groupDraft.bonus.trim() ? { bonus: groupDraft.bonus.trim() } : {}), ...(groupDraft.ability ? { ability: groupDraft.ability } : {}), target: view.target, ...(view.dcNote ? { dcNote: view.dcNote } : {}) },
    }
  }

  async function rollGroup(): Promise<GroupResultView | null> {
    if (groupRolling.value) return null
    const owner = ownerKey(), ctxVer = campaign.contextVersion
    if (!owner || !groupIds.value.length) { groupError.value = '请先选择至少 1 位人物'; return null }
    groupRolling.value = true; groupError.value = ''; fillState.value = 'idle'; copied.value = false
    try {
      await syncDcSource(groupDc, groupDraft)
      const rawDc = String(groupDraft.dc ?? '').trim()
      const dcNum = CHECK_SPECS[groupKind.value].supportsDc && rawDc !== '' && Number.isFinite(Number(rawDc)) ? Number(rawDc) : null
      const auto = resolveAutoDc(groupDc, groupDc.actorId ? optsCache.value[groupDc.actorId] ?? null : null)
      const dcNote = groupDc.source === 'manual' ? '' : auto.note
      const list: GroupMemberResult[] = []
      for (const id of groupIds.value) {
        if (owner !== ownerKey() || ctxVer !== campaign.contextVersion) return null
        list.push(await rollOneGroupActor(owner, id, groupKind.value, groupKey.value, dcNum))
      }
      const firstOpts = optsCache.value[groupIds.value[0]!] ?? null
      const view: GroupResultView = {
        kind: groupKind.value, key: groupKey.value, label: itemTitleOf(firstOpts, groupKind.value, groupKey.value),
        target: dcNum, dcNote, items: sortGroupResults(list, groupKind.value), recordId: null,
      }
      view.recordId = dice.record(makeGroupRecord(view)).id
      groupResult.value = view
      return view
    } catch (e) { groupError.value = e instanceof Error ? e.message : String(e); return null }
    finally { groupRolling.value = false }
  }

  async function rerollGroupMember(actorId: string): Promise<void> {
    const cur = groupResult.value
    const owner = ownerKey()
    if (!cur || !owner || groupRolling.value) return
    groupRolling.value = true
    try {
      const updated = await rollOneGroupActor(owner, actorId, cur.kind, cur.key, cur.target)
      const nextItems = sortGroupResults(cur.items.map((x) => (x.actorId === actorId ? updated : x)), cur.kind)
      const view: GroupResultView = { ...cur, items: nextItems }
      view.recordId = dice.record(makeGroupRecord(view)).id
      groupResult.value = view
    } finally { groupRolling.value = false }
  }

  function setGroupLiveDc(raw: string): void {
    const trimmed = String(raw ?? '').trim()
    const num = trimmed === '' ? null : Number(trimmed)
    if (!groupResult.value) return
    groupResult.value = { ...groupResult.value, target: num !== null && Number.isFinite(num) ? num : null, dcNote: num !== null ? '手调难度' : '' }
  }

  async function rollSide(owner: string, actorId: string, kind: CheckKind, key: string, mode: CheckAdvMode, bonus: string, ability: string | null) {
    const row = rosterOf(actorId), opts = await ensureActorOptions(actorId)
    const req = buildMultiCheckRequest(kind, key, mode, bonus, ability, null)
    const { result } = await person.serial(async () => {
      try { return await runActorCheck({ backend: backend(), rollFormula: dice.rollFormula, owner, actorId, request: req }) }
      finally { await backend().cancel(owner, [actorId]).catch(() => undefined) }
    })
    return { opts, category: row?.category ?? 'party', result, line: formatRollBrief(result), details: diceDetailsOf(result) }
  }

  function defEntryFromRoll(dOpts: ShownCheckOptions | null, did: string, initTotal: number, dr?: Awaited<ReturnType<typeof rollSide>>, error?: string, passiveVal?: number | null): ContestDefenderEntry {
    const row = rosterOf(did)
    return buildContestDefEntry({
      opts: dr?.opts ?? dOpts, actorId: did, fallbackName: row?.name ?? did, category: dr?.category ?? row?.category ?? 'enemy',
      kind: defenderKind.value, key: defenderKey.value, initTotal, roll: dr?.result ?? null, line: dr?.line, details: dr?.details, passiveVal, error,
    })
  }

  function makeContestRecord(view: ContestResultView): Omit<RollRecord, 'id' | 'at'> {
    const txt = buildContestRecordText(view)
    return {
      source: 'contest', title: txt.title, subtitle: txt.subtitle, note: txt.title,
      expression: '对抗检定', formula: '对抗检定', mode: view.initiator.roll.mode,
      total: view.initiator.roll.total, line: txt.line, details: txt.details, applied: true,
      contest: {
        initiator: { ...initiator }, defenderIds: [...defenderIds.value], defenderKind: defenderKind.value,
        defenderKey: defenderKey.value, defenderMode: defenderMode.value, defenderBonus: defenderBonus.value,
        defenderAbility: defenderAbility.value, usePassive: usePassiveDefender.value,
      },
    }
  }

  async function rollOneDefender(owner: string, did: string, initTotal: number): Promise<ContestDefenderEntry> {
    const dOpts = await ensureActorOptions(did)
    if (usePassiveDefender.value && defenderKind.value === 'skill') {
      const passiveVal = dOpts?.skills.find((s) => s.key === defenderKey.value)?.passive ?? null
      return passiveVal === null ? defEntryFromRoll(dOpts, did, initTotal, undefined, '没有这项被动技能') : defEntryFromRoll(dOpts, did, initTotal, undefined, undefined, passiveVal)
    }
    try {
      const dr = await rollSide(owner, did, defenderKind.value, defenderKey.value, defenderMode.value, defenderBonus.value, defenderAbility.value)
      return defEntryFromRoll(dOpts, did, initTotal, dr)
    } catch (e) {
      return defEntryFromRoll(dOpts, did, initTotal, undefined, e instanceof Error ? e.message : String(e))
    }
  }

  async function rollContest(): Promise<ContestResultView | null> {
    if (contestRolling.value) return null
    const owner = ownerKey(), ctxVer = campaign.contextVersion
    if (!owner || !initiator.actorId || !defenderIds.value.length) { contestError.value = '请先选择发起方与至少 1 名应对方'; return null }
    contestRolling.value = true; contestError.value = ''; fillState.value = 'idle'; copied.value = false
    try {
      const initSide = await rollSide(owner, initiator.actorId, initiator.kind, initiator.key, initiator.mode, initiator.bonus, initiator.ability)
      if (owner !== ownerKey() || ctxVer !== campaign.contextVersion) return null
      const initLabel = itemTitleOf(initSide.opts, initiator.kind, initiator.key)
      const defenders: ContestDefenderEntry[] = []
      for (const did of defenderIds.value) {
        if (owner !== ownerKey() || ctxVer !== campaign.contextVersion) return null
        defenders.push(await rollOneDefender(owner, did, initSide.result.total))
      }
      const initName = initSide.opts?.name ?? rosterOf(initiator.actorId)?.name ?? ''
      const view: ContestResultView = {
        title: `对抗 · ${initName} ${initLabel}`, usePassive: usePassiveDefender.value, defenders, recordId: null,
        initiator: { actorId: initiator.actorId, name: initName, category: initSide.category, kind: initiator.kind, key: initiator.key, itemLabel: initLabel, roll: initSide.result, line: initSide.line, details: initSide.details },
      }
      view.recordId = dice.record(makeContestRecord(view)).id
      contestResult.value = view
      return view
    } catch (e) { contestError.value = e instanceof Error ? e.message : String(e); return null }
    finally { contestRolling.value = false }
  }

  async function rerollContestInitiator(): Promise<void> {
    const cur = contestResult.value, owner = ownerKey()
    if (!cur || !owner || contestRolling.value) return
    contestRolling.value = true
    try {
      const initSide = await rollSide(owner, cur.initiator.actorId, cur.initiator.kind, cur.initiator.key, initiator.mode, initiator.bonus, initiator.ability)
      const defenders = cur.defenders.map((d) => (d.total === null ? d : buildContestDefEntry({
        opts: optsCache.value[d.actorId] ?? null, actorId: d.actorId, fallbackName: d.name, category: d.category,
        kind: d.kind, key: d.key, initTotal: initSide.result.total, roll: d.roll, line: d.line, details: d.details, passiveVal: d.passive, error: d.error,
      })))
      const view: ContestResultView = { ...cur, initiator: { ...cur.initiator, roll: initSide.result, line: initSide.line, details: initSide.details }, defenders }
      view.recordId = dice.record(makeContestRecord(view)).id
      contestResult.value = view
    } finally { contestRolling.value = false }
  }

  async function rerollContestDefender(actorId: string): Promise<void> {
    const cur = contestResult.value, owner = ownerKey()
    if (!cur || !owner || contestRolling.value || cur.usePassive) return
    contestRolling.value = true
    try {
      const entry = await rollOneDefender(owner, actorId, cur.initiator.roll.total)
      const view: ContestResultView = { ...cur, defenders: cur.defenders.map((d) => (d.actorId === actorId ? entry : d)) }
      view.recordId = dice.record(makeContestRecord(view)).id
      contestResult.value = view
    } finally { contestRolling.value = false }
  }

  function exportResult(kind: 'group' | 'contest', action: 'copy' | 'fill'): boolean | Promise<boolean> {
    const rec = kind === 'group' ? (groupResult.value ? { id: -1, at: Date.now(), ...makeGroupRecord(groupResult.value) } : null)
      : (contestResult.value ? { id: -1, at: Date.now(), ...makeContestRecord(contestResult.value) } : null)
    if (!rec) return action === 'copy' ? Promise.resolve(false) : false
    if (action === 'fill') {
      const ok = dice.fill(rec)
      fillState.value = ok ? 'done' : 'failed'
      if (fillTimer !== undefined) clearTimeout(fillTimer)
      if (ok) fillTimer = setTimeout(() => (fillState.value = 'idle'), 2000)
      return ok
    }
    return dice.copy(rec).then((ok) => {
      copied.value = ok
      if (copyTimer !== undefined) clearTimeout(copyTimer)
      if (ok) copyTimer = setTimeout(() => (copied.value = false), 2000)
      return ok
    })
  }

  async function loadMultiFromHistory(rec: RollRecord): Promise<void> {
    if (rec.source === 'group' && rec.group) {
      await setScope('group')
      groupIds.value = rec.group.actorIds.filter((id) => !!rosterOf(id))
      groupKind.value = rec.group.kind; groupKey.value = rec.group.key
      groupDraft.mode = rec.group.mode; groupDraft.bonus = rec.group.bonus ?? ''
      groupDraft.dc = rec.group.target !== null && rec.group.target !== undefined ? String(rec.group.target) : ''
      groupDraft.ability = rec.group.ability ?? null; groupDc.source = 'manual'; groupResult.value = null
      await ensureActorOptions(groupIds.value[0] ?? null)
    } else if (rec.source === 'contest' && rec.contest) {
      await setScope('contest')
      Object.assign(initiator, rec.contest.initiator)
      defenderIds.value = rec.contest.defenderIds.filter((id) => !!rosterOf(id))
      defenderKind.value = CONTEST_CHECK_KINDS.includes(rec.contest.defenderKind) ? rec.contest.defenderKind : 'skill'
      defenderKey.value = rec.contest.defenderKey; defenderMode.value = rec.contest.defenderMode
      defenderBonus.value = rec.contest.defenderBonus; defenderAbility.value = rec.contest.defenderAbility
      usePassiveDefender.value = rec.contest.usePassive; contestResult.value = null
      await Promise.all([ensureActorOptions(initiator.actorId), ensureActorOptions(defenderIds.value[0] ?? null)])
    }
  }

  watch(() => campaign.contextVersion, () => {
    optsCache.value = {}; groupIds.value = []; groupResult.value = null; groupError.value = ''
    defenderIds.value = []; contestResult.value = null; contestError.value = ''
    singleDc.source = 'manual'; singleDc.actorId = null; groupDc.source = 'manual'; groupDc.actorId = null
  })

  return {
    scope, optsCache, singleDc, groupDc, groupIds, groupKind, groupKey, groupDraft, groupDamage, groupRolling, groupError, groupResult,
    initiator, defenderIds, defenderKind, defenderKey, defenderMode, defenderBonus, defenderAbility, usePassiveDefender, contestRolling, contestError, contestResult,
    fillState, copied, ensureActorOptions, syncDcSource, setScope, openGroupFromRoster, setGroupKind, setGroupLiveDc,
    quickSelectGroup: (p: 'all' | 'party' | 'enemy' | 'npc' | 'combat' | 'clear', cat = 'all') => applyQuickList(groupIds, p, cat),
    toggleGroupActor: (id: string) => toggleInList(groupIds, id),
    quickSelectDefender: (p: 'all' | 'party' | 'enemy' | 'npc' | 'combat' | 'clear', cat = 'all') => applyQuickList(defenderIds, p, cat),
    toggleDefenderActor: (id: string) => toggleInList(defenderIds, id),
    rollGroup, rerollGroupMember, rollContest, rerollContestInitiator, rerollContestDefender, exportResult, loadMultiFromHistory,
  }
})
