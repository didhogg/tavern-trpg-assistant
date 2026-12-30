import { useRelPeopleStore, itemLinkCounts } from './rel-people'
import { personRest } from './person-rest'
import { defineStore } from 'pinia'
import { computed, ref, shallowRef, watch } from 'vue'
import type { Glossary, ShownFieldInfo } from '../rules/kernel/people'
import type { TraitState } from '../rules/kernel/person-views'
import type { MulticlassGate } from '../rules/kernel/person-views'
import type { ShownAttributePanel } from '../rules/kernel/person-views'
import type { EntryRef } from '../library/scopes'
import type { SheetEdit } from '../rules/kernel/frame/commands-sheet'
import type { CoinPreview, CoinRequest } from '../rules/kernel/frame/coins'
import type { GivePreview, GiveRequest, GiveResult } from '../rules/kernel/frame/commands-give'
import type { OffRow } from '../rules/kernel/frame/off'
import type { KernelChange } from '../schemas/kernel'
import type { AskAnswer } from '../rules/kernel/author-ask-types'
import type { ClassPlan, ImportHow, ImportStep } from '../rules/kernel/import-flow'
import { useAppStore } from './app'
import { useCampaignStore } from './campaign'
import { useRosterStore } from './roster'
import { personReads } from './person-reads'
import { personCache } from './person-cache'
import { personHitDice } from './person-hit-dice'
import { useDiceStore } from './dice'
import { useToastStore } from './toast'
import { plainData } from '../core/plain'
/* eslint-disable @typescript-eslint/no-explicit-any -- 读数是结算小窗交回的官方数据（dnd5e 数据模型 + 官方角色表显示数据），界面只取字段显示 */
/** 人物读数：原始数值 / 编号（改字段用）+ view（dnd5e 官方角色表的显示数据，已过唯一中文出口）。 */
export type PersonSheet = Record<string, any> & { system: any; view: { sheet: string; base: any; parts: Record<string, any> } }
export const CORE_PARTS = ['header', 'sidebar', 'details', 'biography'] // biography：页头名字块要显示身份信息（官方传记页给的特征清单）,所以每次都读 // biography：页头名字块要显示身份信息（官方传记页给的特征清单）,所以每次都读
export const DEFAULT_PARTS = ['actions']
const message = (e: unknown): string => e instanceof Error ? e.message : String(e)
/**
 * P6 单元 1 人物详情：现在打开的是谁、它的读数、名字表、改动记录。
 * 界面只经这里调 `backend.people`；所有写入都经存档层 backendWrite（写完读回当前数据），写完重读这个人和名单。界面不算数。
 */
export const usePersonStore = defineStore('person', () => {
  const app = useAppStore()
  const campaign = useCampaignStore()
  const roster = useRosterStore()
  const toast = useToastStore()
  const id = ref<string | null>(null)
  const sheet = shallowRef<PersonSheet | null>(null)
  const glossary = shallowRef<Glossary | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)
  const partsError = ref<string | null>(null)
  const levelsError = ref<string | null>(null)
  const attrPanel = shallowRef<ShownAttributePanel | null>(null)
  const attrLoading = ref(false)
  const attrError = ref<string | null>(null)
  /** 撤销 / 重做栈（只在打开这个人物期间；不落存档、刷新后清空）：每次成功的写入进撤销栈；撤销 = 那一步挪到重做栈，重做 = 按同一动作再写一次；
   *  做了新的改动就清空重做栈。撤销掉的步不留在存档里，所以「最终的改动」才在改动记录里。 */
  interface Step { label: string; replay: () => Promise<boolean> }
  const undoSteps = shallowRef<Step[]>([])
  const redoSteps = shallowRef<Step[]>([])
  const canRedo = computed(() => redoSteps.value.length > 0)
  /** 弹窗里的撤销 / 重做只管「这次进入弹窗之后」的操作，最多 10 步（每次进入弹窗重新记）；弹窗关掉后这些步仍在上面的栈里，页头 ↺ ↪ 接着用。 */
  const SESSION_MAX = 10
  const session = shallowRef<{ undoBase: number; redoBase: number } | null>(null)
  const beginSession = (): void => { session.value = { undoBase: undoSteps.value.length, redoBase: redoSteps.value.length } }
  const sessionUndoCount = computed(() => session.value ? Math.max(0, undoSteps.value.length - session.value.undoBase) : 0)
  const sessionRedoCount = computed(() => session.value ? Math.max(0, redoSteps.value.length - session.value.redoBase) : 0)
  let replaying = false
  let attrSeq = 0
  const activeParts = shallowRef<string[]>(DEFAULT_PARTS)
  const missingParts = (parts: string[]) => parts.filter(part => sheet.value?.view?.parts?.[part] === undefined)
  const partsReady = computed(() => !missingParts(activeParts.value).length)
  let seq = 0
  /**
   * 这一页对后端的操作排成一队，一个做完再做下一个：预览后取消会让后端在结算小窗里把这个人删掉再按存档建回，
   * 建回之前又发下一个操作，人就找不到了（2026-11-23 e2e 复现）。
   */
  // P7-8 ③：这一队是玩家在人物页上的操作（读页、改、从库加的一问一答…），一律算前台：名单后台装人、预热都先让路（roster.prioritize）。
  // background = 预热自己借这条队排练读人物页，不算前台。
  interface QueuedTask { task: () => Promise<unknown>; background: boolean; resolve: (v: unknown) => void; reject: (e: unknown) => void }
  const tasks: QueuedTask[] = []
  let running = false
  // 一次只跑一件（同一时间只碰一个小窗）；前台任务（玩家点击 / 读写人物）优先跳到还在排队的后台任务前面，
  // 后台（例如加物品窗口的大类分批计算）只在前台没排队时继续，不会让「加进背包」等全部算完。
  const drain = (): void => {
    if (running) return
    const idx = tasks.findIndex((t) => !t.background)
    const next = idx >= 0 ? tasks.splice(idx, 1)[0] : tasks.shift()
    if (!next) return
    running = true
    const job = next.background ? next.task : () => roster.prioritize(next.task)
    Promise.resolve().then(job).then(
      (v) => { running = false; next.resolve(v); drain() },
      (e) => { running = false; next.reject(e); drain() },
    )
  }
  const serial = <T>(task: () => Promise<T>, opts: { background?: boolean } = {}): Promise<T> => new Promise<T>((resolve, reject) => {
    tasks.push({ task, background: !!opts.background, resolve: resolve as (v: unknown) => void, reject })
    drain()
  })
  const backend = () => app.svc().backend.people
  const cache = personCache({ views: () => app.svc().backend.views, ownerKey: () => campaign.owner?.ownerKey ?? null })
  const ownerKey = (): string | null => campaign.owner?.ownerKey ?? null
  const row = computed(() => roster.rows.find((r) => r.id === id.value) ?? null)
  const readOnly = computed(() => campaign.readOnly)
  const reload = (): Promise<void> => serial(() => roster.prioritize(readNow))
  async function readNow(): Promise<void> {
    const key = ownerKey()
    const who = id.value
    if (!key || !who) return
    const n = ++seq
    loading.value = true
    error.value = null
    partsError.value = null
    levelsError.value = null
    const parts = [...new Set([...CORE_PARTS, ...activeParts.value])]
    try {
      await roster.waitForContext()
      if (n !== seq) return
      const actorReady = roster.loadActor(who)
      const [got, names] = await Promise.all([
        cache.read(key, who, { kind: 'page', parts }, actorReady),
        glossary.value ?? actorReady.then(() => backend().glossary(key)),
      ])
      if (n !== seq) return
      glossary.value = names
      if (got.status === 'complete') {
        sheet.value = got.result as PersonSheet
        await readParts(activeParts.value, key, who, n)
        if (n === seq && sheet.value) cache.remember(who, Object.keys(sheet.value.view.parts), sheet.value)
      }
      else { sheet.value = null; error.value = got.error ?? `读取人物失败（${got.status}）` }
    } catch (e) {
      if (n === seq) error.value = message(e)
    } finally {
      if (n === seq) loading.value = false
    }
  }

  function open(who: string): void {
    seq++
    activeParts.value = DEFAULT_PARTS
    id.value = who; sheet.value = null; partsError.value = null; attrPanel.value = null; attrError.value = null; attrSeq++; undoSteps.value = []; redoSteps.value = []; session.value = null
    // 上次读数（指纹对得上才有，P7-6）先显示；现读回来后替换
    void cache.cached(who).then((hit) => { if (hit && id.value === who && !sheet.value) sheet.value = hit.result as PersonSheet })
    void reload()
  }
  function close(): void {
    seq++; id.value = null; sheet.value = null; error.value = null; loading.value = false; attrPanel.value = null; attrError.value = null; attrSeq++; undoSteps.value = []; redoSteps.value = []; session.value = null
    activeParts.value = DEFAULT_PARTS
  }
  watch(() => campaign.contextVersion, () => { close(); glossary.value = null })

  function selectParts(parts: string[]): Promise<void> {
    activeParts.value = parts
    partsError.value = null
    return serial(() => readParts(parts))
  }

  // 重读时已经在队列里，直接补一次；切页时则由队列调度。
  async function readParts(parts: string[], key = ownerKey(), who = id.value, n = seq): Promise<void> {
    const missing = missingParts(parts)
    if (!key || !who || parts !== activeParts.value || partsError.value || !sheet.value || !missing.length) return
    try {
      const out = await backend().sheet(key, who, { kind: 'parts', parts: missing })
      if (n !== seq || !sheet.value) return
      if (out.status !== 'complete') throw new Error(out.error ?? '读取分页失败')
      // 分部准备函数写进共用 itemContext 的东西（容器容量等）按物品编号并进已有的显示数据
      const known: Record<string, Record<string, unknown>> = sheet.value.view.base?.itemContext ?? {}
      const added: Record<string, Record<string, unknown>> = (out.result as { itemContext?: Record<string, Record<string, unknown>> }).itemContext ?? {}
      const itemContext = Object.fromEntries([...new Set([...Object.keys(known), ...Object.keys(added)])].map((id) => [id, { ...known[id], ...added[id] }]))
      const view = { ...sheet.value.view, base: sheet.value.view.base ? { ...sheet.value.view.base, itemContext } : sheet.value.view.base, parts: { ...sheet.value.view.parts, ...out.result.parts } }
      sheet.value = { ...sheet.value, view }
      if (parts === activeParts.value && !partsReady.value) throw Error('未读到当前分页的数据')
      if (!loading.value) cache.remember(who, Object.keys(view.parts), sheet.value)
    } catch (e) {
      if (n === seq && parts === activeParts.value) partsError.value = message(e)
    }
  }

  function loadLevels(): Promise<void> {
    levelsError.value = null
    return serial(async () => {
      const key = ownerKey(), who = id.value, n = seq
      if (!key || !who || !sheet.value || (sheet.value.levels !== undefined && sheet.value.originGrowth !== undefined && sheet.value.originGrants !== undefined)) return
      try {
        const out = await backend().sheet(key, who, { kind: 'levels' })
        if (n !== seq || !sheet.value) return
        if (out.status !== 'complete') throw new Error(out.error ?? '读取成长记录失败')
        sheet.value = { ...sheet.value, levels: out.result.levels, originGrowth: out.result.originGrowth, originGrants: out.result.originGrants }
      } catch (e) { if (n === seq) levelsError.value = message(e) }
    })
  }

  /**
   * 写一步：经存档层写；成功提示条带撤销（撤销 = 存档退一步），失败写原因、不留半截改动（后端已按存档退回）。
   * soon = 写进存档就算完成（关窗口、出提示条），人物页在后台重读——大改动（从库里加一整条）后重读整张人物要大半秒，不让玩家干等。
   * quiet = 不出「撤销」提示条（文字框自动存太吵）；照样进撤销栈，页头 ↺ 能撤回。 */
  async function write(label: string, action: (ownerKey: string) => Promise<{ outcome?: { status: string; error?: string } } | unknown>, soon = false, quiet = false, gone: { withNotes?: boolean } | null = null, after: ((done: any) => void) | null = null): Promise<boolean> {
    if (!ownerKey() || !id.value) return false
    if (campaign.readOnly) { toast.error('插件在另一个窗口里已打开，这个窗口只能查看'); return false }
    // 这一步要删东西：删成了，地图里和它的关联断开；撤销会接回去
    const cut = gone && useRelPeopleStore().before([id.value], gone)
    let done: { outcome?: { status: string; error?: string } } | undefined
    try {
      done = await serial(() => campaign.backendWrite(action)) as typeof done
      const status = done?.outcome?.status
      if (status && status !== 'complete' && status !== 'unsupported') { toast.error(`${label}没有完成：${done?.outcome?.error ?? status}`); await reload(); return false }
    } catch (e) {
      toast.error(`${label}失败：${message(e)}`)
      await reload()
      return false
    }
    cut?.()
    after?.(done)
    const tr = performance.now()
    // 只重读眼前这个人（玩家等的是它）。人物列表回到列表时再刷（PeopleView）：在人物页里连着改，后台刷列表会和下一步抢同一个小窗
    const refreshed = reload().then(() => { console.debug('[trpg-assistant] 写完重读用时', label, Math.round(performance.now() - tr)) })
    if (!soon) await refreshed
    else void refreshed.catch((e: unknown) => toast.error(`${label}已保存，但人物页没刷新出来：${message(e)}`))
    undoSteps.value = [...undoSteps.value, { label, replay: () => write(label, action, soon, quiet, gone, after) }]
    if (!replaying) { redoSteps.value = []; if (session.value) session.value = { ...session.value, redoBase: 0 } }
    if (session.value) session.value = { ...session.value, undoBase: Math.max(session.value.undoBase, undoSteps.value.length - SESSION_MAX) }
    if (!quiet) toast.undoable(label, () => undo())
    return true
  }

  function edit(label: string, edits: SheetEdit[], quiet = false, gone: { withNotes?: boolean } = {}): Promise<boolean> {
    const actorId = id.value
    if (!actorId) return Promise.resolve(false)
    return write(label, (owner) => backend().edit(owner, actorId, edits), false, quiet, edits.some((e) => e.kind === 'itemDelete') ? gone : null)
  }
  /** 用回自动：把这些字段改回「自动给的原样」（手改时后端记下的；一条可撤销改动）。 */
  function revert(label: string, paths: string[]): Promise<boolean> {
    const actorId = id.value
    if (!actorId || !paths.length) return Promise.resolve(false)
    return write(label, (owner) => backend().revert(owner, actorId, paths))
  }
  function awardExperience(amount: number): Promise<boolean> {
    const who = id.value
    if (!who) return Promise.resolve(false)
    return write(`已加 ${amount.toLocaleString('zh-CN')} XP`, (k) => backend().act(k, who, 'awardExperience', who, amount))
  }
  /** 经验一次发给勾选的几个人（官方发放；平分或每人各得），存档一条撤销；发给的是别人，这个人物页只是重读。 */
  function awardExperienceTo(ids: string[], amount: number, each: boolean): Promise<boolean> {
    if (!id.value || !ids.length) return Promise.resolve(false)
    const n = amount.toLocaleString('zh-CN')
    return write(each ? `已发放每人 ${n} XP（${ids.length} 人）` : `已发放 ${n} XP，平分给 ${ids.length} 人`, (k) => backend().awardExperience(k, ids, amount, each))
  }
  const rest = personRest({ ownerKey, id: () => id.value, contextVersion: () => campaign.contextVersion, backend, serial, write })
  /** 某个职业改几级（官方 forLevelChange，和官方 / Tidy5e 等级下拉同一条路）；要玩家做选择的成长会报“没有完成”。 */
  const level = (label: string, classId: string, delta: number) => write(label, (k) => backend().act(k, id.value!, 'levelUpApply', id.value!, classId, delta))
  /**
   * 取下 / 装回自动项目：off = 这个人新的完整取下安排（取下 = 加一行，装回 = 去掉那一行；行的写法由读数给，sheet.traits / sheet.off）。
   * 后端先在小窗按新安排准备，成功才连人物一起写进存档（一条撤销）；不成写原因、人物按存档退回。
   */
  const setOff = (label: string, off: OffRow[]) => write(label, async (k) => {
    const r = await backend().setOff(k, id.value!, off)
    if ('ms' in r && r.ms) console.debug('[trpg-assistant] 取下/装回用时', JSON.stringify(r.ms))
    return { outcome: r.ok ? { status: 'complete' } : { status: 'error', error: r.problems?.[0]?.reason ?? r.error } }
  })
  /** 按一份物品数据新建条目（复制 / 新建空白条目，照 Tidy5e item.clone、createItem）：小窗现成的加条目命令收数据，走官方成长；一条撤销。quiet = 自己弹提示条（不弹默认撤销条）。 */
  const create = (label: string, data: Array<Record<string, unknown>>, opts: { quiet?: boolean } = {}) => write(label, (k) => backend().act(k, id.value!, 'addToActor', id.value!, data.map((d) => ({ prop: String(d.type ?? 'item'), entry: null, data: d }))), false, opts.quiet === true)
  /** 官方物品小操作（拆分堆叠 / 法术做成卷轴 / 钱币换算）：小窗现成命令，一条撤销。 */
  const splitStack = (label: string, itemId: string, n: number) => write(label, (k) => backend().act(k, id.value!, 'splitStack', id.value!, itemId, n))
  const createScroll = (label: string, itemId: string, name: string) => write(label, (k) => backend().act(k, id.value!, 'createScroll', id.value!, itemId, name))
  const duplicate = (label: string, itemId: string, name: string) => write(label, (k) => backend().act(k, id.value!, 'duplicateItem', id.value!, itemId, name))
  const coinWriteError = ref('')
  let coinPreviewSeq = 0
  const coinContext = () => [ownerKey(), id.value, campaign.contextVersion] as const
  const stillHere = (context: ReturnType<typeof coinContext>) => coinContext().every((v, i) => v === context[i])
  async function coinPurses(ids: string[]) {
    const context = coinContext(), [key, who] = context, targets = [...new Set(ids)]
    if (!key || !who) return null
    const info = await serial(async () => stillHere(context) ? backend().coinPurses(key, targets, who) : null)
    return stillHere(context) ? info : null
  }
  async function previewCoins(request: CoinRequest | null): Promise<CoinPreview | null> {
    const context = coinContext(), [key, who] = context, n = ++coinPreviewSeq
    if (!key || !who || !request) return null
    const plain = plainData(request)
    const current = () => n === coinPreviewSeq && stillHere(context)
    await new Promise(resolve => setTimeout(resolve, 150))
    if (!current()) return null
    try {
      const result = await serial(async () => current() ? backend().previewCoins(key, plain) : null)
      return current() ? result : null
    } catch (error) { if (current()) throw error; return null }
  }
  function applyCoins(request: CoinRequest, label: string) {
    const context = coinContext(), plain = plainData(request)
    coinWriteError.value = ''
    return write(label, async (key) => {
      try {
        if (!stillHere(context)) throw Error('战役或人物已切换，请重试')
        const done = await backend().applyCoins(key, plain)
        if (!done.kernel && done.outcome?.status === 'complete') throw Error('钱币没有变化')
        coinWriteError.value = done.outcome?.error ?? ''
        return done
      } catch (error) { coinWriteError.value = message(error); throw error }
    })
  }
  const convertCurrency = () => id.value ? applyCoins({ op: 'convert', purse: { actorId: id.value } }, '钱币换算成最少枚数') : Promise.resolve(false)
  const giveWriteError = ref('')
  let givePreviewSeq = 0
  /** 交给…：只读预览（停手等一拍不防抖，数量点一下就重算；旧的回来晚了丢掉），附带整件交出的笔记 / 关联数。 */
  async function previewGive(request: GiveRequest | null): Promise<(GivePreview & { notes: number; links: number }) | null> {
    const context = coinContext(), [key, who] = context, n = ++givePreviewSeq
    if (!key || !who || !request) return null
    const plain = plainData(request)
    const current = () => n === givePreviewSeq && stillHere(context)
    try {
      const result = await serial(async () => current() ? backend().previewGive(key, plain) : null)
      if (!result || !current()) return null
      return { ...result, ...itemLinkCounts(campaign.workspace?.data.map, plain.from, result.wholeIds) }
    } catch (error) { if (current()) throw error; return null }
  }
  /** 交给…：真写（actMany 一步撤销）；写成了才把整件物品的笔记 / 关联改挂到新主人那件，撤销 / 重做由 rel-people 接。 */
  function giveItems(request: GiveRequest, label: string) {
    const context = coinContext(), plain = plainData(request)
    const from = String(plain.from), to = String(plain.to)
    giveWriteError.value = ''
    return write(label, async (key) => {
      try {
        if (!stillHere(context)) throw Error('战役或人物已切换，请重试')
        const done = await backend().giveItems(key, plain)
        if (!done.kernel && done.outcome?.status === 'complete') throw Error('物品没有变化')
        giveWriteError.value = done.outcome?.error ?? ''
        return done
      } catch (error) { giveWriteError.value = message(error); throw error }
    }, false, false, null, (done: any) => {
      const result = done?.outcome?.result as GiveResult | undefined
      if (!result?.mapping || !result.wholeIds?.length) return
      const pairs = result.wholeIds.flatMap((id) => {
        const next = result.mapping[id]
        return next ? [[{ kind: 'item' as const, actor: from, item: id }, { kind: 'item' as const, actor: to, item: String(next) }] as const] : []
      })
      if (pairs.length) useRelPeopleStore().moved(pairs)
    })
  }
  /** 拿掉一件条目（官方退回它带来的成长再删）。 */
  const remove = (label: string, itemId: string, opts: { withNotes?: boolean } = {}) => write(label, (k) => backend().remove(k, id.value!, itemId), false, false, opts)
  /**
   * 空白卡建人 / 从库里加（作者「导入到人物」+ 问答桥）：带着玩家已答的题目问一步；
   * 交回下一题（作者停在题上，已写的一部分留在小窗）或「会加上什么」（改动留在小窗等 importConfirm / importCancel）。
   */
  async function importStep(ref: EntryRef, answers: AskAnswer[], replaceItemId?: string, how?: ImportHow): Promise<ImportStep | null> {
    const key = ownerKey(); const who = id.value
    if (!key || !who) return null
    // 界面给的是响应式对象，跨窗口传不过去：回答和条目编号都是纯数据，先转成普通对象
    const plain = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T
    cache.hold(who, true) // 问答导入进行中：小窗里有没确认的改动，期间读到的人物页不存缓存（确认 / 取消后放开）
    try { return await serial(() => app.svc().backend.importFlow.step(key, who, plain(ref), plain(answers), replaceItemId, how && plain(how))) } catch (e) { return { status: 'error', error: message(e), ms: 0 } }
  }
  /** 加 / 升职业、补选子职业之前：作者那边几级选子职业、人物现在几级（只读）；读不出 = 带原因。 */
  async function importPlan(ref: EntryRef): Promise<ClassPlan | { error: string }> {
    const key = ownerKey(); const who = id.value
    if (!key || !who) return { error: '没有当前人物' }
    try { return await serial(() => app.svc().backend.importFlow.plan(key, who, JSON.parse(JSON.stringify(ref)) as EntryRef)) } catch (e) { return { error: message(e) } }
  }
  /** 兼职候选职业的门槛对照（只读）：和 refs 一一对应，读不出的那行是 null。 */
  async function multiclassGate(refs: EntryRef[]): Promise<Array<MulticlassGate | null>> {
    const key = ownerKey(); const who = id.value
    if (!key || !who || !refs.length) return refs.map(() => null)
    try { return await serial(() => app.svc().backend.importFlow.gate(key, who, JSON.parse(JSON.stringify(refs)) as EntryRef[])) } catch { return refs.map(() => null) }
  }
  /** 库里这些物品导入后各是哪一类官方物品（背包「＋ 从库添加」按组过滤用）：和 refs 一一对应，读不出的那行是 null。 */
  async function pickKinds(refs: EntryRef[]): Promise<Array<string | null>> {
    const key = ownerKey()
    if (!refs.length) return []
    if (!key) throw new Error('战役还没打开，物品大类没算出来')
    // 整批出错照实抛给调用方（item-kinds.ts 写原因、下次再算）；吞成 null 会被当成「算好了」，按大类一筛就一条都没有
    return await serial(() => app.svc().backend.importFlow.kinds(key, JSON.parse(JSON.stringify(refs)) as EntryRef[]), { background: true })
  }
  /** 降级预览：会收回的物品（已过显示出口）、生命上限 / 总等级前后；只算不存（后端算完按存档退回），没算成 = null。 */
  async function levelPreview(classId: string, delta: number): Promise<{ removed: Array<{ id: string; type: string; name: string }>; hp: { from: number; to: number }; level: { from: number; to: number } } | null> {
    const key = ownerKey(); const who = id.value
    if (!key || !who) return null
    try {
      const out = await serial(() => backend().levelPreview(key, who, classId, delta))
      return out.status === 'complete' ? out.result as never : null
    } catch (e) { console.warn('[trpg-assistant] 降级预览没算出来', e); return null }
  }
  /** 删除预览：会收回的官方成长 / 作者导入记录 / 生命 / 总等级 / 子职业；只算不存。 */
  async function removePreview(itemId: string): Promise<{ item: { id: string; name: string; type: string }; removed: Array<{ id: string; type: string; name: string }>; removedGrants: Array<{ id: string; type: string; name: string }>; hp: { from: number; to: number }; level: { from: number; to: number }; subclassRemoved: { id: string; name: string } | null } | null> {
    const key = ownerKey(); const who = id.value
    if (!key || !who) return null
    try {
      const out = await serial(() => backend().removePreview(key, who, itemId))
      return out.status === 'complete' ? out.result as never : null
    } catch (e) { console.warn('[trpg-assistant] 删除预览没算出来', e); return null }
  }
  /** 确认：留在小窗里的改动写进存档（一条撤销，提示条可撤）。 */
  const importConfirm = (label: string, changes: KernelChange[]) => { const who = id.value; return write(label, (k) => app.svc().backend.importFlow.confirm(k, changes), true).finally(() => { if (who) cache.hold(who, false) }) }
  /** 取消：这个人按存档退回（小窗里没确认的改动丢掉）。 */
  async function importCancel(): Promise<void> {
    const key = ownerKey(); const who = id.value
    if (key && who) await serial(() => app.svc().backend.importFlow.cancel(key, who)).finally(() => cache.hold(who, false))
  }
  /** 个人调整（英文名、分类……）。 */
  const adjust = (label: string, patch: Record<string, unknown>, quiet = false) => { const who = id.value!
    return write(label, async (k) => { // 写完名单那一行同步改（人物页写完只重读这个人，不刷名单）
      const done = await backend().adjust(k, [who], patch)
      if ([undefined, 'complete', 'unsupported'].includes((done as { outcome?: { status: string } } | undefined)?.outcome?.status)) roster.patchAdjustments([who], patch)
      return done
    }, false, quiet)
  }

  const hitDice = personHitDice({ ownerKey, id: () => id.value, contextVersion: () => campaign.contextVersion, backend, serial, write,
    roll: async (formula) => { const roll = await useDiceStore().rollFormula(formula); if (roll.status !== 'complete') throw new Error('没有掷出生命骰点数'); return roll.total } })
  /**
   * 加减血量的结果预览（只算不写，算完马上把小窗退回）：amount 正 = 扣血（官方先扣临时生命），负 = 加血（不超实际上限）。
   * 交回算完的生命 / 临时生命 / 实际上限，弹窗据此给「应用前」的预览；真正写入由弹窗点「应用」时一次 edit 写。
   */
  async function hpAfter(amount: number): Promise<{ value: number; temp: number; max: number } | null> {
    const key = ownerKey()
    if (!key || !id.value) return null
    const who = id.value
    const tried = await serial(() => backend().attempt(key, who, 'damage', who, amount, [], {}))
    const after = (tried.outcome as { result?: { hp?: { value?: number; temp?: number; max?: number; effectiveMax?: number } } }).result?.hp
    await serial(() => backend().cancel(key, [who]))
    if (!after || typeof after.value !== 'number') return null
    return { value: after.value, temp: Number(after.temp ?? 0), max: Number(after.effectiveMax ?? after.max ?? 0) }
  }

  async function undo(): Promise<void> {
    const step = undoSteps.value.at(-1) ?? null
    try { await serial(() => campaign.backendWrite((k) => backend().undo(k))) } catch (e) { toast.error(`撤销失败：${message(e)}`); return }
    if (step) { undoSteps.value = undoSteps.value.slice(0, -1); redoSteps.value = [...redoSteps.value, step] }
    await afterUndo()
  }
  /** 重做：把最近撤销的那一步按同一入口再写一次（会重新进撤销栈，不清掉后面还能重做的步）。 */
  async function redo(): Promise<void> {
    const step = redoSteps.value.at(-1)
    if (!step) return
    redoSteps.value = redoSteps.value.slice(0, -1)
    replaying = true
    let ok: boolean
    try { ok = await step.replay() } finally { replaying = false }
    if (!ok) redoSteps.value = [...redoSteps.value, step]
    if (attrPanel.value) await loadAttributePanel()
  }
  async function undoTo(revision: number): Promise<void> {
    undoSteps.value = []; redoSteps.value = []
    try { await serial(() => campaign.backendWrite((k) => backend().undoTo(k, revision))) } catch (e) { toast.error(`撤销失败：${message(e)}`) }
    await afterUndo()
  }
  /** 撤销后：撤到加人之前，这个人已不在存档名单里 → 关掉详情回列表；否则只重读这个人（名单回列表时再刷，P7-6）。 */
  async function afterUndo(): Promise<void> {
    const key = ownerKey()
    if (id.value && key && !(await backend().rosterSnapshot(key)).some((r) => r.id === id.value)) { close(); await roster.refresh(); return }
    await reload()
    if (attrPanel.value) await loadAttributePanel()
  }
  const history = async () => { const key = ownerKey(); return key ? serial(() => backend().history(key)) : [] }
  /** 编辑窗口：一块字段的官方定义 + 改到它的效果（P6-R）；读不出来交回 null 并提示原因。 */
  /** 属性值面板：六属性账本（只读）；打开面板 / 每次写完后重读。 */
  async function loadAttributePanel(): Promise<void> {
    const key = ownerKey(); const who = id.value; const n = ++attrSeq
    if (!key || !who) return
    attrLoading.value = true; attrError.value = null
    try {
      const out = await serial(() => backend().attributePanel(key, who)) as { status: string; error?: string; result?: ShownAttributePanel }
      if (n !== attrSeq) return
      if (out.status !== 'complete' || !out.result) throw new Error(out.error ?? '读取属性账本失败')
      attrPanel.value = out.result
    } catch (e) { if (n === attrSeq) attrError.value = message(e) }
    finally { if (n === attrSeq) attrLoading.value = false }
  }

  /** 单项原始值：后端按当前固定进阶反算底值；一条撤销。 */
  const setAbilityOriginal = (label: string, key: string, value: number) => write(label, (k) => backend().setAbilityOriginal(k, id.value!, key, value))
  /** 属性生成：六项原始值一次写；一条撤销。 */
  const applyAbilityOriginals = (label: string, values: Record<string, number>) => write(label, (k) => backend().applyAbilityOriginals(k, id.value!, values))

  /** 官方筛选：哪些物品通过这组筛选条件（只读）；读不出 = null（界面就不筛）。 */
  async function filterIds(filters: string[]): Promise<Set<string> | null> {
    const key = ownerKey(); const who = id.value
    if (!key || !who || !filters.length) return null
    const ids = await serial(() => backend().filterItems(key, who, [...filters].map(String)))
    return ids ? new Set(ids) : null
  }
  /** 特质勾选页保存：一次写人物字段 + 这一类新的取下安排（一条撤销）。 */
  const traitSave = (label: string, trait: string, state: TraitState, off: OffRow[]) => write(label, async (k) => {
    const r = await backend().traitSave(k, id.value!, trait, state, off)
    return { outcome: r.ok ? { status: 'complete' } : { status: 'error', error: r.error ?? r.problems?.[0]?.reason } }
  })
  /** 总览里删掉手动加的一项（自动项仍走 setOff）。 */
  const traitRemove = (label: string, trait: string, valueId: string) => write(label, async (k) => {
    const r = await backend().traitRemove(k, id.value!, trait, valueId)
    return { outcome: r.ok ? { status: 'complete' } : { status: 'error', error: r.error } }
  })
  const { specialTraits, traitChoices, previewChallenge, evalFormula, prepareInfo, spellSetup, spellOptions } = personReads({ ownerKey, id: () => id.value, serial, backend, off: () => (sheet.value?.off ?? []) as OffRow[] })
  async function fields(target: { itemId?: string; path: string; draftInfo?: ShownFieldInfo }): Promise<ShownFieldInfo | null> {
    if (target.draftInfo) return structuredClone(target.draftInfo)
    const key = ownerKey()
    if (!key || !id.value) return null
    const who = id.value
    const out = await serial(() => backend().fields(key, who, target))
    if (out.status !== 'complete') { toast.error(`读不出这一块：${out.error ?? out.status}`); return null }
    return out.result as ShownFieldInfo
  }
  async function activityDraftFields(itemId: string, type: string): Promise<ShownFieldInfo | null> {
    const key = ownerKey(), who = id.value
    if (!key || !who) return null
    try {
      const info = await serial(() => backend().activityDraftFields(key, who, itemId, type))
      if (id.value !== who || ownerKey() !== key) return null
      if (!info?.tree) toast.error('没有读到新动作的字段')
      return info
    } catch (e) { toast.error(`读不出新动作：${message(e)}`); return null }
  }
  /** 物品的只读字段表（第 2 批，物品卡详情 / 自定义物品小窗）：不写存档；响应式值先转普通数据再进小窗。失败抛出原因，由调用方显示或保留旧字段。 */
  async function itemDraftFields(target: { itemId: string } | { type: string }, system: Record<string, unknown>): Promise<ShownFieldInfo | null> {
    const key = ownerKey(), who = id.value
    if (!key || !who) return null
    const info = await serial(() => backend().itemDraftFields(key, who, plainData(target), plainData(system)))
    if (id.value !== who || ownerKey() !== key) return null
    if (!info?.tree) throw new Error('没有读到物品的字段')
    return info
  }

  return { pickKinds, evalFormula, prepareInfo, spellSetup, spellOptions, id, sheet, glossary, loading, error, partsReady, partsError, levelsError, attrPanel, attrLoading, attrError, loadAttributePanel, setAbilityOriginal, applyAbilityOriginals, selectParts, loadLevels, row, readOnly, open, close, reload, edit, revert, awardExperience, awardExperienceTo, importStep, importPlan, multiclassGate, importConfirm, importCancel, create, splitStack, createScroll, coinPurses, previewCoins, applyCoins, coinWriteError, convertCurrency, previewGive, giveItems, giveWriteError, duplicate, remove, removePreview, adjust, fields, activityDraftFields, itemDraftFields, traitChoices, traitSave, traitRemove, specialTraits, filterIds, ...rest, level, levelPreview, previewChallenge, setOff, hpAfter, ...hitDice, undo, redo, canRedo, undoTo, history, beginSession, sessionUndoCount, sessionRedoCount, serial, write }
})
