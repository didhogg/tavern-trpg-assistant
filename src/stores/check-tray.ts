import { defineStore } from 'pinia'
import { computed, reactive, ref, shallowRef, watch } from 'vue'
import type { CheckKind, CheckRequest, CheckRollResult, ShownCheckOptions } from '../rules/kernel/checks'
import { executed } from '../rules/kernel/host'
import { CHECK_SPECS } from '../ui/dice/check-spec'
import { useAppStore } from './app'
import { useCampaignStore } from './campaign'
import {
  buildCheckRequest, buildConcPreview, buildDeathPreview, defaultKeyFor, makeCheckView, toCheckHistoryEntry,
  type ActorFilter, type CheckEntryRequest, type CheckResultView, type DraftState, type PendingCheckWrite, type TrayTab,
} from './check-tray-helpers'
import { useDiceStore, type RollRecord } from './dice'
import { usePersonStore } from './person'
import { isTrashed, useRosterStore } from './roster'
import { useToastStore } from './toast'
import { useUiStore } from './ui'

export type { ActorFilter, CheckEntryRequest, CheckResultView, PendingCheckWrite, PreviewLine, TrayTab } from './check-tray-helpers'

export const useCheckTrayStore = defineStore('check-tray', () => {
  const app = useAppStore()
  const campaign = useCampaignStore()
  const dice = useDiceStore()
  const person = usePersonStore()
  const roster = useRosterStore()
  const toast = useToastStore()
  const ui = useUiStore()

  const tab = ref<TrayTab>('free')
  const collapsed = ref(false)
  const target = reactive<{ category: ActorFilter; actorId: string | null; kind: CheckKind; key: string }>({
    category: 'all', actorId: null, kind: 'skill', key: '',
  })
  const draft = reactive<DraftState>({
    mode: 'rule', bonus: '', dc: '', damage: '', dcFrom: 'default', ability: null,
  })
  const options = shallowRef<ShownCheckOptions | null>(null)
  const optionsLoading = ref(false)
  const optionsError = ref('')
  const rolling = ref(false)
  const confirming = ref(false)
  const rollError = ref('')
  const result = shallowRef<CheckResultView | null>(null)
  const pending = shallowRef<PendingCheckWrite | null>(null)
  const queued = shallowRef<{ label: string; apply: () => Promise<void> } | null>(null)
  const menu = shallowRef<{ x: number; y: number; req: CheckEntryRequest } | null>(null)
  const fillState = ref<'idle' | 'done' | 'failed'>('idle')
  const copied = ref(false)

  let seq = 0
  let testPoints: number[] | null = null
  let fillTimer: ReturnType<typeof setTimeout> | undefined
  let copyTimer: ReturnType<typeof setTimeout> | undefined

  const backend = () => app.svc().backend.people
  const ownerKey = () => campaign.owner?.ownerKey ?? null
  const isCurrent = (owner: string | null, ctxVer: number, actorId: string | null, mySeq?: number) =>
    owner === ownerKey() && ctxVer === campaign.contextVersion && actorId === target.actorId && (mySeq === undefined || mySeq === seq)
  const setPoints = (pts: number[] | null): void => { testPoints = pts ? [...pts] : null }
  const visibleActors = computed(() => roster.rows.filter((r) => !isTrashed(r) && (target.category === 'all' || r.category === target.category)))

  function clearResult(): void {
    result.value = null
    rollError.value = ''
    fillState.value = 'idle'
    copied.value = false
  }

  function resetDraft(kind: CheckKind): void {
    draft.mode = 'rule'; draft.bonus = ''; draft.dc = ''; draft.damage = ''
    draft.dcFrom = kind === 'concentration' ? 'damage' : 'manual'
    draft.ability = null
  }

  async function ensureRoster(): Promise<void> {
    if (campaign.workspace?.data?.kernel && !roster.rows.length) await roster.load()
  }

  async function loadOptions(actorId: string | null): Promise<ShownCheckOptions | null> {
    const owner = ownerKey(), ctxVer = campaign.contextVersion, mySeq = ++seq
    optionsError.value = ''
    if (!owner || !actorId || !campaign.workspace?.data?.kernel) { options.value = null; return null }
    optionsLoading.value = true
    try {
      await roster.waitForContext()
      await roster.loadActor(actorId)
      if (!isCurrent(owner, ctxVer, actorId, mySeq)) return null
      const got = await person.serial(() => backend().shown<ShownCheckOptions>(owner, 'checkOptions', actorId))
      if (!isCurrent(owner, ctxVer, actorId, mySeq)) return null
      if (!got) throw new Error('未能读取人物检定选项')
      options.value = got
      target.key = defaultKeyFor(target.kind, got, target.key)
      return got
    } catch (e) {
      if (isCurrent(owner, ctxVer, actorId, mySeq)) { options.value = null; optionsError.value = e instanceof Error ? e.message : String(e) }
      return null
    } finally {
      if (isCurrent(owner, ctxVer, actorId, mySeq)) optionsLoading.value = false
    }
  }

  watch(() => campaign.contextVersion, () => {
    seq++; target.actorId = null; target.key = ''; options.value = null; optionsError.value = ''
    pending.value = null; queued.value = null; menu.value = null; rolling.value = false; confirming.value = false
    clearResult()
  })
  watch(() => person.sheet, () => {
    if (ui.diceOpen && tab.value === 'check' && target.actorId && target.actorId === person.id && !rolling.value && !confirming.value && !pending.value) {
      void loadOptions(target.actorId)
    }
  })

  function pickFallbackActor(): string | null {
    if (person.id && roster.rows.some((r) => r.id === person.id && !isTrashed(r))) return person.id
    return visibleActors.value[0]?.id ?? roster.rows.find((r) => !isTrashed(r))?.id ?? null
  }

  async function ensureCheckTabReady(): Promise<void> {
    await ensureRoster()
    if (!target.actorId || !roster.rows.some((r) => r.id === target.actorId && !isTrashed(r))) {
      const nextId = pickFallbackActor()
      target.actorId = nextId
      const row = roster.rows.find((r) => r.id === nextId)
      if (row && target.category !== 'all' && row.category !== target.category) target.category = row.category
      await loadOptions(nextId)
    } else if (!options.value && !optionsLoading.value) await loadOptions(target.actorId)
  }

  function guardSwitch(label: string, run: () => Promise<void>): boolean {
    if (!rolling.value && !pending.value) return true
    queued.value = { label, apply: run }
    ui.diceOpen = true; collapsed.value = false; tab.value = 'check'
    return false
  }

  async function applyEntry(req: CheckEntryRequest): Promise<void> {
    await ensureRoster()
    const actorId = req.actorId ?? person.id ?? pickFallbackActor()
    const row = roster.rows.find((r) => r.id === actorId)
    tab.value = 'check'; collapsed.value = false; ui.diceOpen = true; queued.value = null
    clearResult()
    target.category = row?.category ?? 'all'
    target.actorId = actorId
    target.kind = req.kind
    target.key = req.key ?? ''
    resetDraft(req.kind)
    await loadOptions(actorId)
  }

  async function openEntry(req: CheckEntryRequest): Promise<void> {
    menu.value = null
    const row = roster.rows.find((r) => r.id === (req.actorId ?? person.id))
    const label = [row?.name, CHECK_SPECS[req.kind].label].filter(Boolean).join(' · ')
    if (guardSwitch(label, () => applyEntry(req))) await applyEntry(req)
  }

  async function quickEntry(req: CheckEntryRequest): Promise<void> {
    menu.value = null
    if (!CHECK_SPECS[req.kind].canQuickRoll) { await openEntry(req); return }
    const row = roster.rows.find((r) => r.id === (req.actorId ?? person.id))
    const label = [row?.name, CHECK_SPECS[req.kind].label].filter(Boolean).join(' · ')
    const run = async () => { await applyEntry(req); await roll() }
    if (guardSwitch(label, run)) await run()
  }

  async function setCategory(cat: ActorFilter): Promise<void> {
    if (!guardSwitch('切换对象类别', () => setCategory(cat))) return
    target.category = cat
    if (!target.actorId || !visibleActors.value.some((r) => r.id === target.actorId)) await setActor(visibleActors.value[0]?.id ?? null)
  }

  async function setActor(actorId: string | null): Promise<void> {
    if (actorId === target.actorId && options.value) return
    if (!guardSwitch('切换掷骰人物', () => setActor(actorId))) return
    clearResult(); target.actorId = actorId; await loadOptions(actorId)
  }

  function setKind(kind: CheckKind): void {
    if (kind === target.kind || !guardSwitch(CHECK_SPECS[kind].label, async () => setKind(kind))) return
    clearResult(); target.kind = kind; resetDraft(kind); target.key = defaultKeyFor(kind, options.value)
  }

  function setKey(key: string): void {
    if (key === target.key || !guardSwitch('切换检定项', async () => setKey(key))) return
    clearResult(); target.key = key; draft.ability = null
  }

  function openFromNav(): void {
    collapsed.value = false
    if (tab.value === 'check') void ensureCheckTabReady()
  }

  const keepCurrent = (): void => { queued.value = null }
  async function discardAndApply(): Promise<void> {
    const q = queued.value; queued.value = null; pending.value = null
    if (q) await q.apply()
  }

  const buildRequest = () => buildCheckRequest(target.kind, target.key, draft)

  async function runCheckWithPoints(owner: string, actorId: string, req: CheckRequest, fixed?: number[]) {
    const consumed: number[] = fixed ? [...fixed] : []
    const takeDie = async (faces: number): Promise<number> => {
      if (testPoints !== null) {
        if (!testPoints.length) throw new Error(`测试骰点不够，还要一颗 d${faces}`)
        const pt = testPoints.shift()!
        if (!Number.isInteger(pt) || pt < 1 || pt > faces) throw new Error(`测试骰点 ${pt} 超出 d${faces} 范围`)
        return pt
      }
      const r = await dice.rollFormula(`1d${faces}`)
      if (r.status !== 'complete' || !r.used?.length) throw new Error('骰子程序未能掷出所需骰点')
      return r.used[0].value
    }
    for (let step = 0; step < 16; step++) {
      const tried = await backend().attempt(owner, actorId, 'checkRoll', actorId, req, consumed)
      const status = tried.outcome.status
      if (status === 'missing' && tried.outcome.missing?.dice) {
        if (tried.changes.length) await backend().cancel(owner, [actorId])
        if (fixed) throw new Error(`已记录的骰点不够，还要一颗 d${tried.outcome.missing.dice.faces}`)
        consumed.push(await takeDie(Number(tried.outcome.missing.dice.faces) || 20))
        continue
      }
      const res = tried.outcome.result as CheckRollResult | undefined
      if (!executed(status) || !res) {
        if (tried.changes.length) await backend().cancel(owner, [actorId])
        throw new Error(tried.outcome.error ?? `检定未能完成（${status}）`)
      }
      return { tried, result: res, points: consumed.slice(0, Number(tried.outcome.diceUsed ?? consumed.length)), revision: tried.preview?.revision ?? await backend().rev(owner) }
    }
    throw new Error('掷骰步骤过多，已中止')
  }

  const pushHistory = (view: CheckResultView, req: CheckRequest, extra: string[] = []) => dice.record(toCheckHistoryEntry(view, req, extra)).id

  async function roll(): Promise<CheckResultView | null> {
    if (rolling.value || confirming.value || pending.value) return null
    const owner = ownerKey(), ctxVer = campaign.contextVersion, actorId = target.actorId
    if (!owner || !actorId) { rollError.value = '请先选择一位人物'; return null }
    const req = buildRequest(), mySeq = seq
    rolling.value = true; rollError.value = ''; fillState.value = 'idle'; copied.value = false
    try {
      await roster.loadActor(actorId)
      if (!isCurrent(owner, ctxVer, actorId, mySeq)) return null
      const { tried, result: res, points, revision } = await person.serial(async () => {
        try { return await runCheckWithPoints(owner, actorId, req) }
        finally { await backend().cancel(owner, [actorId]).catch((e) => console.warn('[trpg-assistant] 预览恢复失败', e)) }
      })
      if (!isCurrent(owner, ctxVer, actorId, mySeq)) return null
      const hasChanges = tried.changes.length > 0
      const view = makeCheckView(actorId, options.value, res, req, !hasChanges)
      if (hasChanges) {
        const previewLines = res.kind === 'death' ? buildDeathPreview(res, person.glossary) : buildConcPreview(res, options.value)
        pending.value = { owner, contextVersion: ctxVer, actorId, actorName: options.value?.name ?? '', title: view.title, request: req, points, revision, result: res, view, previewLines, changes: tried.changes }
        result.value = view
        return view
      }
      view.recordId = pushHistory(view, req)
      result.value = view
      return view
    } catch (e) {
      if (isCurrent(owner, ctxVer, actorId, mySeq)) rollError.value = e instanceof Error ? e.message : String(e)
      return null
    } finally {
      if (isCurrent(owner, ctxVer, actorId, mySeq)) rolling.value = false
    }
  }

  async function repreviewWithSamePoints(p: PendingCheckWrite): Promise<void> {
    if (!isCurrent(p.owner, p.contextVersion, p.actorId)) { pending.value = null; return }
    try {
      const fresh = await person.serial(async () => {
        try { return await runCheckWithPoints(p.owner, p.actorId, p.request, p.points) }
        finally { await backend().cancel(p.owner, [p.actorId]).catch((er) => console.warn('[trpg-assistant] 重算预览恢复失败', er)) }
      })
      if (fresh.tried.changes.length) {
        const previewLines = fresh.result.kind === 'death' ? buildDeathPreview(fresh.result, person.glossary) : buildConcPreview(fresh.result, options.value)
        const view = makeCheckView(p.actorId, options.value, fresh.result, p.request, false)
        pending.value = { ...p, revision: fresh.revision, result: fresh.result, view, previewLines, changes: fresh.tried.changes }
        result.value = view
        rollError.value = '人物或存档已变化，已用原骰点更新预览，请再次确认'
        return
      }
      pending.value = null
      rollError.value = '人物或存档已变化，该结果已无需写入'
      await loadOptions(p.actorId)
    } catch (reErr) {
      pending.value = null
      rollError.value = `人物或存档已变化：${reErr instanceof Error ? reErr.message : String(reErr)}`
      await loadOptions(p.actorId)
    }
  }

  async function applyCommit(p: PendingCheckWrite, onStale: () => void): Promise<boolean> {
    let applied = false
    const action = async (writeOwner: string) => {
      if (writeOwner !== p.owner || campaign.contextVersion !== p.contextVersion) throw new Error('战役或人物已变化，请重新检定')
      try {
        if (!applied && await backend().rev(writeOwner) !== p.revision) { onStale(); throw new Error('人物或存档已变化，正在重新核对预览') }
        const replay = await runCheckWithPoints(writeOwner, p.actorId, p.request, p.points)
        if (!applied && replay.revision !== p.revision) { onStale(); throw new Error('人物或存档已变化，正在重新核对预览') }
        if (JSON.stringify(replay.result) !== JSON.stringify(p.result)) { onStale(); throw new Error('人物或存档已变化，正在重新核对预览') }
        const kernel = await backend().confirm(writeOwner, replay.tried.changes, replay.revision)
        applied = true
        return kernel
      } catch (err) {
        await backend().cancel(writeOwner, [p.actorId]).catch((e) => console.warn('[trpg-assistant] 确认失败后恢复人物失败', e))
        throw err
      }
    }
    if (p.actorId === person.id) return person.write(p.title, action)
    await person.serial(() => campaign.backendWrite(action))
    await roster.refresh()
    toast.undoable(p.title, async () => { await person.serial(() => campaign.backendWrite((k) => backend().undo(k))); await roster.refresh() })
    return true
  }

  async function confirm(): Promise<boolean> {
    const p = pending.value
    if (!p || confirming.value || campaign.readOnly) return false
    confirming.value = true; rollError.value = ''
    let staleDetected = false
    try {
      if (await backend().rev(p.owner) !== p.revision) {
        await repreviewWithSamePoints(p)
        return false
      }
      if (!await applyCommit(p, () => { staleDetected = true })) {
        if (staleDetected) await repreviewWithSamePoints(p)
        return false
      }
      const doneView = { ...p.view, applied: true }
      doneView.recordId = pushHistory(doneView, p.request, p.previewLines.map((l) => `已应用：${l.label} ${l.from} → ${l.to}`))
      pending.value = null; result.value = doneView
      await loadOptions(p.actorId)
      return true
    } catch (e) {
      if (staleDetected) { await repreviewWithSamePoints(p); return false }
      rollError.value = e instanceof Error ? e.message : String(e)
      return false
    } finally { confirming.value = false }
  }

  function cancelPending(): void {
    const p = pending.value
    if (!p) return
    pending.value = null
    const cancelled: CheckResultView = { ...p.view, applied: false }
    cancelled.recordId = pushHistory(cancelled, p.request, ['已取消，未写入人物存档'])
    result.value = cancelled
  }

  function loadFromHistory(rec: RollRecord): void {
    if (rec.source === 'free' || !rec.check) { dice.loadRecord(rec); tab.value = 'free'; collapsed.value = false; return }
    const c = rec.check
    if (!guardSwitch(rec.title ?? '历史检定', async () => loadFromHistory(rec))) return
    const row = roster.rows.find((r) => r.id === c.actorId)
    tab.value = 'check'; collapsed.value = false; clearResult()
    target.category = row?.category ?? 'all'; target.actorId = c.actorId; target.kind = c.kind; target.key = c.key ?? ''
    draft.mode = c.mode; draft.bonus = c.bonus ?? ''; draft.dc = c.target !== null && c.target !== undefined ? String(c.target) : ''
    draft.damage = c.damage !== null && c.damage !== undefined ? String(c.damage) : ''; draft.dcFrom = c.dcFrom ?? 'default'; draft.ability = c.ability ?? null
    void loadOptions(c.actorId)
  }

  function fillResult(): boolean {
    if (!result.value) return false
    const rec = result.value.recordId ? dice.history.find((h) => h.id === result.value!.recordId) : undefined
    const ok = rec ? dice.fill(rec) : dice.fill({
      id: -1, at: Date.now(), source: 'check', title: result.value.title, note: result.value.title,
      expression: result.value.roll.formula, formula: result.value.roll.formula, mode: result.value.roll.mode, total: result.value.roll.total, line: result.value.line,
    })
    fillState.value = ok ? 'done' : 'failed'
    if (fillTimer !== undefined) clearTimeout(fillTimer)
    if (ok) fillTimer = setTimeout(() => (fillState.value = 'idle'), 2000)
    return ok
  }
  async function copyResult(): Promise<boolean> {
    if (!result.value) return false
    const rec = result.value.recordId ? dice.history.find((h) => h.id === result.value!.recordId) : undefined
    const ok = await dice.copy(rec ?? {
      id: -1, at: Date.now(), source: 'check', title: result.value.title, note: result.value.title,
      expression: result.value.roll.formula, formula: result.value.roll.formula, mode: result.value.roll.mode,
      total: result.value.roll.total, line: result.value.applied ? result.value.line : `${result.value.line}（未应用）`,
    })
    copied.value = ok
    if (copyTimer !== undefined) clearTimeout(copyTimer)
    if (ok) copyTimer = setTimeout(() => (copied.value = false), 2000)
    return ok
  }

  return {
    tab, collapsed, target, draft, options, optionsLoading, optionsError, rolling, confirming, rollError, result, pending, queued, menu, fillState, copied, visibleActors,
    setPoints, openFromNav, openEntry, quickEntry, setCategory, setActor, setKind, setKey, ensureCheckTabReady, keepCurrent, discardAndApply,
    roll, confirm, cancelPending, loadFromHistory, fillResult, copyResult, loadOptions,
  }
})
