import { useMapTokensStore } from './map-tokens'
import { useRelPeopleStore } from './rel-people'
import { defineStore } from 'pinia'
import { computed, ref, shallowRef } from 'vue'
import type { EntryRef } from '../library/scopes'
import type { LoadedActor, RosterCategory, RosterDifficulty, RosterRow } from '../rules/kernel/people'
import { savedRoster } from '../rules/kernel/people-roster'
import { askConfirm } from '../ui/kit/confirm'
import { useAppStore } from './app'
import { useCampaignStore } from './campaign'
import { useToastStore } from './toast'
import { useUiStore } from './ui'
import { leaveLibraryFirst } from './library-first'

/** 人物分类的标签名（分类本身在后端 people-roster.ts ROSTER_CATEGORIES 登记；这里只给每类一个名字）。 */
export const CATEGORIES: ReadonlyArray<{ id: RosterCategory; label: string }> = [
  { id: 'party', label: '队伍' },
  { id: 'npc', label: 'NPC' },
  { id: 'enemy', label: '敌人' },
]
export type CategoryId = RosterCategory
export type ListView = CategoryId | 'all' | 'trash'
export type SortId = 'manual' | 'name'
export const SORTS: Array<{ id: SortId; label: string }> = [{ id: 'manual', label: '手动' }, { id: 'name', label: '名字' }]

/** 这个人在哪个标签：后端定好的（个人调整里的分类，没分类按默认），界面不再自己判断。 */
export const categoryOf = (r: RosterRow): CategoryId => r.category
export const isTrashed = (r: RosterRow): boolean => r.adjustments.trashed === true
export const isPinned = (r: RosterRow): boolean => r.adjustments.pinned === true
const tagsOf = (r: RosterRow): string[] => Array.isArray(r.adjustments.tags) ? r.adjustments.tags.map(String) : []

/** 人物列表页的状态与操作：界面只经这里调 `backend.people`（读 / 写 / 撤销），数值全由结算内核给。 */
export const useRosterStore = defineStore('people', () => {
  const app = useAppStore()
  const campaign = useCampaignStore()
  const toast = useToastStore()
  const ui = useUiStore()

  const rows = shallowRef<RosterRow[]>([])
  /** 敌人栏的难度目标（官方遭遇难度；敌人栏没人 = null）。 */
  const difficulty = shallowRef<RosterDifficulty | null>(null)
  const loaded = shallowRef<Record<string, LoadedActor>>({})
  const loading = ref(false)
  const error = ref<string | null>(null)
  const view = ref<ListView>('party')
  const sort = ref<SortId>('manual')
  const query = ref('')
  const selecting = ref(false)
  const selected = ref<string[]>([])
  let scope = 0
  let refreshSeq = 0
  let listedWorkspace: typeof campaign.workspace | undefined
  let ready: Promise<void> = Promise.resolve()
  let engine: Promise<void> = ready
  let inflight: Promise<void> | null = null
  let batch: Promise<LoadedActor[]> | null = null
  let writing: Promise<unknown> | null = null
  const foreground = new Set<Promise<unknown>>()

  const ownerKey = (): string | null => campaign.owner?.ownerKey ?? null
  const backend = () => app.svc().backend.people
  const views = () => app.svc().backend.views
  const messageOf = (e: unknown): string => e instanceof Error ? e.message : String(e)

  function start(transition: Promise<void>, canLoad: boolean, warm = transition): void {
    scope++
    ready = transition
    engine = warm
    rows.value = []; loaded.value = {}; difficulty.value = null; error.value = null; loading.value = false
    selected.value = []
    inflight = null; batch = null; writing = null
    foreground.clear()
    listedWorkspace = undefined
    if (canLoad && ui.windowOpen && ui.page === 'people') void load()
  }

  function accept(results: LoadedActor[]): void {
    loaded.value = { ...loaded.value, ...Object.fromEntries(results.map(r => [r.id, r])) }
  }

  /** 先画存档名单，后台分批装载。点中的人物可以在两个批次之间优先进入小窗。 */
  function load(): Promise<void> {
    if (inflight) return inflight
    const key = ownerKey()
    if (!key || !campaign.workspace?.data?.kernel) return Promise.resolve()
    const current = scope
    loading.value = true
    inflight = (async () => {
      try {
        if (!rows.value.length) {
          // 存档名单 + 上次算好的卡片读数（指纹对得上的人，P7-6 view-cache.ts）：不等小窗，卡片立刻有数
          const [snapshot, cached] = await Promise.all([backend().rosterSnapshot(key), views().cachedRoster(key).catch(() => null)])
          if (current !== scope) return
          if (!rows.value.length) {
            rows.value = snapshot.map((r) => cached?.rows.get(r.id) ?? r)
            if (cached?.difficulty !== undefined) difficulty.value = cached.difficulty
          }
        }
        await engine
        if (current !== scope) return
        const snapshot = await backend().rosterSnapshot(key)
        // 名单先出现，留一个短窗口让玩家选人。后台一次只装一人，前台最多等一个已经开始的装载。
        if (snapshot.length) await new Promise<void>(resolve => setTimeout(resolve, 250))
        // 先装眼前这一栏的人，装完先刷一次卡片；其余接着装，全装完再刷
        const shown = new Set(visible.value.map((r) => r.id))
        const order = [...snapshot.filter((r) => shown.has(r.id)), ...snapshot.filter((r) => !shown.has(r.id))]
        const firstBatch = order.filter((r) => shown.has(r.id)).length
        for (const [n, { id }] of order.entries()) {
          if (n === firstBatch && firstBatch > 0 && firstBatch < order.length && current === scope) await refresh()
          await new Promise<void>(resolve => setTimeout(resolve, 0))
          while (current === scope && (writing || foreground.size)) {
            await Promise.allSettled(writing ? [writing, ...foreground] : [...foreground])
          }
          if (current !== scope) return
          // P7-8 ⑤：停在库页时不往小窗装人（装一个人会整块占住页面），离开库页再接着装
          await leaveLibraryFirst()
          if (current !== scope) return
          if (loaded.value[id]?.status === 'complete') continue
          const task = backend().load(key, [id])
          batch = task
          try {
            const results = await task
            if (current === scope) accept(results)
          } finally {
            if (batch === task) batch = null
          }
        }
        if (current === scope) await refresh()
      } catch (e) {
        if (current === scope) error.value = messageOf(e)
      } finally {
        if (current === scope) { loading.value = false; inflight = null }
      }
    })()
    return inflight
  }

  async function ensure(): Promise<void> {
    if (inflight) return inflight
    if (!rows.value.length) return load()
    await refresh()
  }

  async function prioritize<T>(task: () => Promise<T>): Promise<T> {
    const pending = task()
    foreground.add(pending)
    try { return await pending } finally { foreground.delete(pending) }
  }

  /** 等到没有前台操作、没有写入（P7-6 预热每一步之前调：玩家一操作就让路）。 */
  async function whenIdle(): Promise<void> {
    while (writing || foreground.size) await Promise.allSettled(writing ? [writing, ...foreground] : [...foreground])
  }

  async function waitForContext(): Promise<void> {
    const current = scope
    await ready
    if (current !== scope) throw new Error('战役已切换，请重试')
  }

  async function loadActor(id: string): Promise<void> {
    const key = ownerKey()
    const current = scope
    await ready
    if (!key || current !== scope) throw new Error('战役已切换，请重新打开人物')
    if (loaded.value[id]?.status === 'complete') return
    const results = await backend().load(key, [id])
    if (current !== scope) throw new Error('战役已切换，请重新打开人物')
    accept(results)
    if (results[0]?.status !== 'complete') throw new Error(results[0]?.error ?? '人物资料尚未就绪')
  }

  async function refresh(): Promise<void> {
    const key = ownerKey()
    if (!key) return
    const current = scope
    const seq = ++refreshSeq
    const workspace = campaign.workspace
    try {
      await ready
      if (current !== scope) return
      const got = await views().roster(key)
      if (current === scope && seq === refreshSeq) {
        rows.value = got.rows; difficulty.value = got.difficulty; error.value = null
        listedWorkspace = workspace
      }
    } catch (e) {
      if (current === scope && seq === refreshSeq) error.value = messageOf(e)
    }
  }

  async function backToList(): Promise<void> {
    if (inflight) return inflight
    if (listedWorkspace !== campaign.workspace) await refresh()
  }

  // ---- 显示：分类 / 搜索 / 排序只改显示 ----
  const live = computed(() => rows.value.filter((r) => !isTrashed(r)))
  const trash = computed(() => rows.value.filter(isTrashed))
  const counts = computed(() => ({
    all: live.value.length, trash: trash.value.length,
    ...Object.fromEntries(CATEGORIES.map((c) => [c.id, live.value.filter((r) => categoryOf(r) === c.id).length])),
  }) as Record<ListView, number>)
  const matches = (r: RosterRow, q: string): boolean =>
    !q || [r.name, r.race ?? '', r.background ?? '', ...r.classes.map((c) => c.name), ...tagsOf(r)].some((t) => t.toLowerCase().includes(q))
  const ordered = (list: RosterRow[]): RosterRow[] => {
    const base = sort.value === 'name' ? [...list].sort((a, b) => a.name.localeCompare(b.name, 'zh')) : list
    return [...base.filter(isPinned), ...base.filter((r) => !isPinned(r))]
  }
  /** 某一类里的所有人物（不受搜索影响），排法和列表一样（置顶在前，再按手动 / 名字）：详情页顶栏的人物切换列表用。 */
  const peersOf = (category: CategoryId): RosterRow[] => ordered(live.value.filter((r) => categoryOf(r) === category))
  const visible = computed<RosterRow[]>(() => {
    const q = query.value.trim().toLowerCase()
    if (view.value === 'trash') return ordered(trash.value.filter((r) => matches(r, q)))
    const pool = live.value.filter((r) => matches(r, q))
    return ordered(view.value === 'all' ? pool : pool.filter((r) => categoryOf(r) === view.value))
  })
  /** 搜不到时：别的分类里有几个（提示「在 NPC 里有，去看」）。 */
  const elsewhere = computed(() => {
    const q = query.value.trim().toLowerCase()
    if (!q || view.value === 'all' || view.value === 'trash' || visible.value.length) return null
    const hit = CATEGORIES.map((c) => ({ ...c, n: live.value.filter((r) => categoryOf(r) === c.id && matches(r, q)).length })).find((c) => c.id !== view.value && c.n > 0)
    return hit ?? null
  })

  function setView(next: ListView): void { view.value = next; selected.value = [] }
  function toggleSelecting(on = !selecting.value): void { selecting.value = on; selected.value = [] }
  function toggle(id: string): void { selected.value = selected.value.includes(id) ? selected.value.filter((x) => x !== id) : [...selected.value, id] }
  const selectAllVisible = (): void => { selected.value = visible.value.map((r) => r.id) }

  // ---- 写：每一步都经存档层 backendWrite（先写掉未写入的改动，后端写完读回当前数据），再刷新列表，提示条带 [撤销] ----
  const readOnlyReason = '插件在另一个窗口里已打开，这个窗口只能查看'
  async function undoSteps(n: number): Promise<void> {
    const key = ownerKey()
    if (!key) return
    try { await write(async (k) => { for (let i = 0; i < n; i++) await backend().undo(k) }) } catch (e) { toast.error(`撤销失败：${e instanceof Error ? e.message : String(e)}`) }
    await refresh()
  }
  async function write<T>(action: (key: string) => Promise<T>): Promise<T> {
    const current = scope
    const previous = writing
    const pending = (async () => {
      await ready
      if (previous) await previous.catch(() => undefined)
      if (batch) await batch
      if (current !== scope) throw new Error('战役已切换，请重试')
      return campaign.backendWrite(action)
    })()
    writing = pending
    try { return await pending } finally { if (writing === pending) writing = null }
  }

  /** then = 写成之后顺手做的一步；它交回的函数在撤销时一起调。 */
  async function run(message: string, steps: number, action: (key: string) => Promise<void>, refreshList = true, then?: () => () => void): Promise<boolean> {
    const key = ownerKey()
    if (!key) return false
    if (campaign.readOnly) { toast.error(readOnlyReason); return false }
    try {
      await write(action)
    } catch (e) {
      toast.error(`${message}失败：${e instanceof Error ? e.message : String(e)}`)
      await refresh()
      return false
    }
    const back = then?.()
    if (refreshList) await refresh()
    toast.undoable(message, async () => { await undoSteps(steps); back?.() })
    return true
  }
  const nameOf = (ids: string[]): string => ids.length === 1 ? `「${rows.value.find((r) => r.id === ids[0])?.name ?? ''}」` : `${ids.length} 个人物`

  const move = (ids: string[], category: CategoryId) => run(`已把${nameOf(ids)}移到${CATEGORIES.find((c) => c.id === category)?.label}`, 1, async (k) => { await backend().adjust(k, ids, { category }) })
  const pin = (ids: string[], on: boolean) => run(`${on ? '已置顶' : '已取消置顶'}${nameOf(ids)}`, 1, async (k) => { await backend().adjust(k, ids, { pinned: on ? true : null }) })
  async function trashed(ids: string[], on: boolean): Promise<boolean> {
    const loosen = on ? await tokensOfRemoved(ids) : null
    if (on && !loosen) return false
    const ok = await run(`${on ? '已删除' : '已恢复'}${nameOf(ids)}${on ? '（可在回收站找回）' : ''}`, 1, async (k) => { await backend().adjust(k, ids, { trashed: on ? true : null }) })
    if (ok) await loosen?.()
    return ok
  }
  /** 人要没了：先记下他棋子该留的状态；读不出来就先不删。 */
  async function tokensOfRemoved(ids: string[]): Promise<(() => Promise<void>) | null> {
    try { return await useMapTokensStore().beforeRemovePeople(ids) } catch (e) { toast.error(`没读出棋子要留的状态，这次没有删：${e instanceof Error ? e.message : String(e)}`); return null }
  }
  const commitGroup = (message: string, action: (key: string) => Promise<void>) => run(message, 1, action)

  /** 复制：一人一次（每次都是存档里的一步，撤销就退几步）；名字由后端按取名规则给（「盖尔 2」「地精 4」…）。 */
  async function copy(ids: string[]): Promise<boolean> {
    let failed = ''
    let made = 0
    const pairs: Array<[string, string]> = []
    const ok = await run(`已复制${nameOf(ids)}`, ids.length, async (k) => {
      for (const id of ids) {
        const out = await backend().copy(k, id)
        const fresh = (out.result as { id?: string } | undefined)?.id
        if (out.kernel) { made++; if (fresh) pairs.push([id, fresh]) }
        else failed = (out.result as { error?: string }).error ?? '资料不全，建不出这个人物'
      }
      if (!made) throw new Error(failed)
    }, true, () => useRelPeopleStore().carry(pairs))
    if (ok && failed) toast.error(`有人物没复制成功：${failed}`)
    return ok
  }

  /** 从模板（库里的怪物 / NPC）加入 count 个，放进 category；一次加人是存档里的一步。成功后记在 lastAdded，模板窗里显示「本次已加入 + 撤销」。 */
  const lastAdded = shallowRef<{ label: string; count: number } | null>(null)
  async function addFromTemplate(ref: EntryRef, label: string, count: number, category: CategoryId): Promise<boolean> {
    const ok = await run(`已加入 ${label} ×${count}`, 1, async (k) => {
      const out = await backend().fromTemplate(k, ref, count, { category })
      if (!out.kernel) throw new Error((out.made as { error?: string }).error ?? '资料不全，建不出这个人物')
    })
    if (ok) lastAdded.value = { label, count }
    return ok
  }
  /** 从一条资料建一个人物（棋子「转成人物」用）；交回新人物编号。 */
  async function addOneFromTemplate(ref: EntryRef, name: string, category: CategoryId): Promise<string | null> {
    let id: string | null = null
    const ok = await run(`已加入 ${name}`, 1, async (k) => {
      const out = await backend().fromTemplate(k, ref, 1, { category })
      if (!out.kernel) throw new Error((out.made as { error?: string }).error ?? '资料不全，建不出这个人物')
      id = (out.made as { actors?: Array<{ id: string }> }).actors?.[0]?.id ?? null
    })
    return ok ? id : null
  }
  async function undoAdded(): Promise<void> { lastAdded.value = null; await undoSteps(1) }
  /** 空白人物（P6-R，照 DiceCloud）：一份默认的玩家角色，之后在详情页里填；返回新人物编号。 */
  async function addBlank(name: string, category: CategoryId): Promise<string | null> {
    let id: string | null = null
    const current = scope
    const ok = await run(`已新建 ${name}`, 1, async (k) => {
      const out = await backend().build(k, { name, items: [] }, { category })
      if (!out.kernel || !out.built.id) throw new Error(out.built.error ?? '空白人物没建出来')
      if (current !== scope) return
      id = out.built.id
      const actor = out.kernel.actors.find(row => row.id === id)
      if (actor) {
        refreshSeq++
        rows.value = [...rows.value.filter(row => row.id !== id), ...savedRoster([actor])]
        accept([{ id, name: actor.name, status: 'complete' }])
      }
    }, false)
    return ok ? id : null
  }


  /** 彻底删除（只在回收站里）：先问，可撤销。 */
  async function purge(ids: string[], opts: { withNotes?: boolean } = {}): Promise<boolean> {
    const yes = await askConfirm({ title: '彻底删除', message: `彻底删除${nameOf(ids)}？删除后不在回收站里，只能用提示条的「撤销」马上找回。`, confirmLabel: '彻底删除', danger: true })
    if (!yes) return false
    const loosen = await tokensOfRemoved(ids)
    if (!loosen) return false
    const cut = useRelPeopleStore().before(ids, opts), ok = await run(`已彻底删除${nameOf(ids)}`, 1, async (k) => { await backend().purge(k, ids); selected.value = [] })
    if (ok) { await loosen(); cut() }
    return ok
  }

  /**
   * 个人调整写进存档之后，名单里这几个人的那一行也跟着改（和后端「改个人调整」同一个规矩：值 null = 删掉这个键）。
   * 人物页写完只重读这个人的页面、不刷名单；笔记、英文名这些存在个人调整里的东西要立刻读得回来，不能等回到列表。
   */
  function patchAdjustments(ids: string[], patch: Record<string, unknown>): void {
    rows.value = rows.value.map((r) => {
      if (!ids.includes(r.id)) return r
      const adjustments = { ...r.adjustments }
      for (const [k, v] of Object.entries(patch)) { if (v === null) delete adjustments[k]; else adjustments[k] = v }
      return { ...r, adjustments }
    })
  }

  return {
    patchAdjustments, rows, difficulty, loaded, loading, error, view, sort, query, selecting, selected, visible, peersOf, counts, elsewhere, trash,
    lastAdded, addFromTemplate, addOneFromTemplate, addBlank, undoAdded, start, load, loadActor, prioritize, whenIdle, waitForContext, ensure, refresh, backToList, setView, toggleSelecting, toggle, selectAllVisible, move, pin, trashed, copy, purge, commitGroup,
  }
})
