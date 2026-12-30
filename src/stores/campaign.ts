import { defineStore } from 'pinia'
import { useMapTokensStore } from './map-tokens'
import { computed, ref, shallowRef } from 'vue'
import { isQuotaError, QUOTA_MESSAGE, TrpgError } from '../core/errors'
import type { OwnerInfo } from '../core/ids'
import type { Services } from '../core/services'
import { isDirty } from '../core/saves/helpers'
import type { SaveSlot, Workspace, WorkspaceData } from '../schemas/campaign'
import { useBannerStore } from './banners'
import { plainData } from './plain-data'
import { dropLastWords, keepLastWords, recoverLastWords } from '../core/saves/last-words'

const PERSIST_DELAY = 500
/** 停手这么久才核对「有没有没存的改动」：要把整份战役读出来算一遍，连着走棋子时别每格都算。这期间先当作有。 */
const DIRTY_DELAY = 2500
/** 写不进磁盘时，隔多久自己再试一次。 */
const RETRY_DELAY = 10_000

/** 当前战役的状态入口：界面只读这里的状态、只调这里的 action（U2 §3）。 */
type KernelPerson = { id: string; adjustments?: Record<string, unknown> }
const actorsOf = (ws: Workspace | null): KernelPerson[] => (ws?.data.kernel as { actors?: KernelPerson[] } | undefined)?.actors ?? []
const standing = (a: KernelPerson): boolean => a.adjustments?.trashed !== true

export const useCampaignStore = defineStore('campaign', () => {
  let services: Services | null = null
  let timer: ReturnType<typeof setTimeout> | undefined
  let pendingFlush: Promise<void> | undefined
  let pendingData: Workspace | null = null
  let writes: Promise<unknown> = Promise.resolve()

  const owner = shallowRef<OwnerInfo | null>(null)
  const workspace = shallowRef<Workspace | null>(null)
  const readOnly = ref(false)
  const ready = ref(false)
  const contextVersion = ref(0)
  const dirty = ref(false)
  /**
   * 改动写没写进磁盘（稿 §9.2 第 37 条）：saved = 都写进去了；pending = 刚改，还没写；failed = 写不进，只在内存里。
   * 界面写「已保存」以前要看它：内存里有不算存上。
   */
  const diskState = ref<'saved' | 'pending' | 'failed'>('saved')
  const banners = useBannerStore()
  const diskBanner = banners.add()
  let retryTimer: ReturnType<typeof setTimeout> | undefined
  /** 用户点 × 收起了红条：自己再试没成功不再弹，等他又改了东西（稿 §5.4.12）。 */
  let bannerHidden = false

  const hasCampaign = computed(() => workspace.value !== null)
  const currentSave = shallowRef<SaveSlot | null>(null)
  let adoptSeq = 0
  let ownerSeq = 0

  function svc(): Services {
    if (!services) throw new Error('存档服务尚未初始化')
    return services
  }

  function guardWrite(): void {
    if (readOnly.value) throw new TrpgError('E_READ_ONLY', '插件在另一个窗口里已打开，这个窗口只能查看，不能新建或修改。')
  }

  /**
   * 「有没有没存的改动」要把整个当前数据算一遍摘要：人物存完整数据后很大，真机上一次几百毫秒。
   * 每次改人物后都要算，以前跟着改动一起等，人物页要晚这么久才刷新；现在放到刷新之后（半秒内连续写只算最后一次）。
   */
  let dirtyTimer: ReturnType<typeof setTimeout> | null = null
  function adopt(ws: Workspace | null, knownDirty?: boolean): void {
    if (ws !== pendingData) disk = ws // 不是刚改的那份，就是从磁盘上读出来（或后端刚写进去）的
    const prev = workspace.value
    workspace.value = ws
    if (dirtyTimer) { clearTimeout(dirtyTimer); dirtyTimer = null }
    if (!ws || knownDirty !== undefined) { dirty.value = knownDirty ?? false; return }
    const changedContext = !prev || prev.ownerKey !== ws.ownerKey || prev.savedHash !== ws.savedHash
    if (changedContext && !services?.backgroundSave) { dirty.value = isDirty(ws); return }
    if (prev?.data === ws.data && !changedContext) return
    // 先保留未保存提醒。持久数据的摘要在后台核对，旧结果不覆盖新改动。
    dirty.value = true
    dirtyTimer = setTimeout(async () => {
      dirtyTimer = null
      try {
        if (pendingData === ws && services?.backgroundSave && !(await tryFlush())) return // 没写进去：核对磁盘上那份没有意义，红条已经在说
        if (workspace.value !== ws) return
        const confirmed = await services?.backgroundSave?.(ws.ownerKey, { kind: 'dirty' })
        if (workspace.value === ws) dirty.value = confirmed ?? isDirty(ws)
      } catch (error) {
        console.warn('[trpg-assistant] 未能核对存档摘要', error)
      }
    }, changedContext ? 0 : DIRTY_DELAY)
  }

  /** 打开战役、读档、切分支之后：图上有写着人物的棋子才去核一遍。 */
  function settleOnOpen(): void {
    const map = workspace.value?.data.map
    if (!readOnly.value && map && JSON.stringify(map).includes('"personId"')) void useMapTokensStore().settleGonePeople()
  }

  /** 当前存档的名称等信息（页头芯片与存档抽屉显示）。 */
  async function refreshCurrentSave(): Promise<void> {
    const seq = ++adoptSeq
    const id = workspace.value?.currentSaveId
    const save = id && services ? await services.campaign.getSave(id) : null
    if (seq === adoptSeq) currentSave.value = save
  }

  /** 载入指定归属（角色卡或群组）的当前数据；owner 为 null 表示没有打开聊天。 */
  async function init(s: Services, who: OwnerInfo | null): Promise<void> {
    services = s
    owner.value = who
    s.lock.onChange((value) => {
      readOnly.value = value
    })
    s.lock.start()
    readOnly.value = s.lock.readOnly
    adoptDisk(who ? await s.campaign.getWorkspace(who.ownerKey) : null)
    ready.value = true
    settleOnOpen()
  }

  /** 切换聊天后换成另一个归属的当前数据（先把未写入的改动写掉）。 */
  async function switchOwner(who: OwnerInfo | null): Promise<void> {
    const seq = ++ownerSeq
    if (owner.value?.ownerKey === who?.ownerKey) { owner.value = who; return }
    await flush()
    const next = who && services ? await services.campaign.getWorkspace(who.ownerKey) : null
    if (seq !== ownerSeq) return
    owner.value = who
    adoptDisk(next)
    contextVersion.value++
    settleOnOpen()
  }

  /** 写盘前要先等好的事（探索图编码落文件，好让引用赶上同一次写）。 */
  const waiting = new Set<() => Promise<void>>()
  function beforeFlush(fn: () => Promise<void>): () => void { waiting.add(fn); return () => waiting.delete(fn) }
  async function flush(): Promise<void> {
    for (const fn of waiting) await fn().catch((error: unknown) => console.error('[trpg-assistant] 写盘前的准备没做成', error))
    if (timer !== undefined) {
      clearTimeout(timer)
      timer = undefined
    }
    while (pendingFlush) await pendingFlush
    const snapshot = pendingData
    if (!snapshot || readOnly.value) return
    const pending = put(snapshot).then(() => {
      if (pendingData === snapshot) pendingData = null
      onDisk()
    }, (error: unknown) => { notOnDisk(error); throw error })
    pendingFlush = pending
    try { await pending } finally { if (pendingFlush === pending) pendingFlush = undefined }
  }

  /** 页面被藏起来或者要关了（手机切到别的应用、锁屏，系统随时会收掉它）：不等那半秒，当场写；这期间再改的也当场写。 */
  let away = false
  function setAway(on: boolean): void { away = on; if (on) writeNow() }
  /** 先把和磁盘上差在哪当场记下来（发给数据库的写入，页面走了多半写不成），再照样发一次写入：没关成的话它会写完，记的那份就删掉。 */
  function writeNow(): void {
    if (timer !== undefined) { clearTimeout(timer); timer = undefined }
    const snapshot = pendingData
    if (!snapshot || readOnly.value) return
    if (disk) kept = keepLastWords(snapshot, [disk, ...flying]) || kept
    // 不等前一次写完：同一张表里后发的一定后写，留下的是最新的
    void put(snapshot).then(() => { if (pendingData === snapshot) pendingData = null; onDisk() }, notOnDisk)
  }
  /** 磁盘上现在是哪一份，和已经发出去还没写完的几份（各带着自己写进去的时间）。 */
  let disk: Workspace | null = null
  let flying: Workspace[] = []
  let stamp = 0
  let kept = false
  async function put(snapshot: Workspace): Promise<void> {
    const ws: Workspace = { ...snapshot, updatedAt: stamp = Math.max(Date.now(), stamp + 1) }
    const last = flying.at(-1) ?? disk, same = !!last && last.ownerKey === ws.ownerKey && last.data.kernel === ws.data.kernel && last.data.library === ws.data.library && last.campaignId === ws.campaignId && last.ownerLabel === ws.ownerLabel
    flying = [...flying, ws]
    try { await svc().campaign.putWorkspace(ws, ws.updatedAt, same); disk = ws } finally { flying = flying.filter((x) => x !== ws) }
  }
  /** 从磁盘打开一份：上次关页面时没写完的几处先补上，再写进磁盘。 */
  function adoptDisk(ws: Workspace | null): void {
    const full = ws && !readOnly.value ? recoverLastWords(ws) : null
    adopt(ws)
    if (!full) return
    kept = true; pendingData = full; diskState.value = 'pending'
    adopt(full)
    timer = setTimeout(() => void tryFlush(), 0)
  }

  /** 后台自己写的那几次用：失败由红条说（notOnDisk），交回写没写进去。 */
  const tryFlush = (): Promise<boolean> => flush().then(() => true, () => false)

  function onDisk(): void {
    clearTimeout(retryTimer)
    diskState.value = pendingData ? 'pending' : 'saved'
    if (kept && !pendingData && owner.value) { dropLastWords(owner.value.ownerKey); kept = false }
    bannerHidden = false
    banners.remove(diskBanner)
  }
  /** 没写进磁盘：红条留到写进去为止，用户可以先收起；内容还在内存里，隔一会儿自己再试，下一次改动也会再试。 */
  function notOnDisk(error: unknown): void {
    console.error('[trpg-assistant] 写入工作副本失败', error)
    diskState.value = 'failed'
    clearTimeout(retryTimer)
    retryTimer = setTimeout(() => { void tryFlush() }, RETRY_DELAY)
    if (bannerHidden) return
    const why = isQuotaError(error) ? QUOTA_MESSAGE : (error as { name?: string } | null)?.name === 'DataCloneError' ? '有一处内容浏览器存不了' : '浏览器没让写'
    banners.set({
      id: diskBanner, testid: 'disk-error-banner', what: '战役没存进磁盘', first: true,
      text: `没存进磁盘，改的还在，先别刷新或关掉页面。${why}：${String(error)}`,
      actions: [{ label: '再试', testid: 'disk-error-retry', run: () => { void tryFlush() } }],
      dismiss: () => { bannerHidden = true; banners.remove(diskBanner) },
    })
  }

  /** 修改游戏数据：先更新内存状态，再延迟写入存储。界面改存档只有这一个口子，存进去的一律先洗成普通数据（plain-data.ts）。 */
  function updateData(updater: (data: WorkspaceData) => WorkspaceData): void {
    guardWrite()
    if (!workspace.value) throw new TrpgError('E_NO_WORKSPACE', '还没有当前战役')
    const now = workspace.value.data
    pendingData = { ...workspace.value, data: plainData(updater(now), now) }
    if (diskState.value === 'saved') diskState.value = 'pending'
    bannerHidden = false
    adopt(pendingData)
    if (away) { writeNow(); return }
    if (timer !== undefined) clearTimeout(timer)
    timer = setTimeout(() => void tryFlush(), PERSIST_DELAY)
  }

  async function startNew(input: { ruleId: string; name: string; note?: string }): Promise<SaveSlot> {
    guardWrite()
    if (!owner.value) throw new TrpgError('E_NO_WORKSPACE', '请先在酒馆中打开一个聊天')
    await flush()
    const result = await svc().campaign.startNewCampaign({ ...owner.value, ...input })
    adopt(result.workspace, false)
    contextVersion.value++
    return result.save
  }

  /** 经开局向导的后端入口建战役：先把未写入的改动写掉，建好后结果直接成为当前状态（不能再 flush 旧数据覆盖它）。 */
  async function startWith(run: (s: Services) => Promise<{ workspace: Workspace; save: SaveSlot; finished: Promise<{ errors: string[] }> }>): Promise<{ save: SaveSlot; finished: Promise<{ errors: string[] }> }> {
    guardWrite()
    if (!owner.value) throw new TrpgError('E_NO_WORKSPACE', '请先在酒馆中打开一个聊天')
    await flush()
    const result = await run(svc())
    adopt(result.workspace, false)
    contextVersion.value++
    return { save: result.save, finished: result.finished }
  }

  async function save(): Promise<boolean> {
    guardWrite()
    if (!owner.value) return Promise.resolve(false)
    return backendWrite(async (key) => {
      const s = svc()
      const result = workspace.value?.data.kernel ? await s.backend.kernelSave.save(key) : await s.campaign.saveCurrent(key)
      return { ...result, clean: true as const }
    }).then(result => result.changed)
  }

  async function branch(name?: string): Promise<SaveSlot> {
    guardWrite()
    if (!owner.value) throw new TrpgError('E_NO_WORKSPACE', '还没有当前战役')
    await flush()
    const result = await svc().campaign.branch(owner.value.ownerKey, name)
    adopt(result.workspace)
    settleOnOpen()
    return result.save
  }

  async function load(saveId: string, opts: { allowRuleSwitch?: boolean; precheck?: (save: SaveSlot) => Promise<void>; skipAutoSave?: boolean } = {}): Promise<void> {
    guardWrite()
    if (!owner.value) throw new TrpgError('E_NO_WORKSPACE', '请先在酒馆中打开一个聊天')
    await flush()
    adopt(await svc().campaign.loadSave(owner.value, saveId, opts))
    contextVersion.value++
    settleOnOpen()
  }

  /** 只读地查看（预览启用或停用的结果）：先把未写入的改动写掉，保证看到的是最新数据。 */
  async function inspect<T>(action: (s: Services, ownerKey: string) => Promise<T>): Promise<T> {
    if (!owner.value) throw new TrpgError('E_NO_WORKSPACE', '请先在酒馆中打开一个聊天')
    await flush()
    return action(svc(), owner.value.ownerKey)
  }

  /**
   * 后端直接写当前数据（人物名单、结算内核存档……）都经这里：存档层是当前数据唯一的内存持有者。
   * 先把未写入的改动写掉；后端有提交结果就直接用，旧入口和失败仍从存储读回——
   * 否则之后的保存 / 延迟写入会拿内存里的旧数据盖掉后端刚写的（驾驶员 2026-11-22：加人后点保存人消失、显示“已是最新”）。
   * 只读窗口不写（flush 自己跳过）；能不能写由调用方先判断。
   */
  function backendWrite<T>(action: (ownerKey: string) => Promise<T>): Promise<T> {
    if (!owner.value) return Promise.reject(new TrpgError('E_NO_WORKSPACE', '请先在酒馆中打开一个聊天'))
    const key = owner.value.ownerKey
    const version = contextVersion.value
    bannerHidden = false
    const run = writes.then(async () => {
      await flush()
      if (contextVersion.value !== version) throw new TrpgError('E_REVISION_CONFLICT', '战役已切换，请重试')
      const before = actorsOf(workspace.value)
      let committed: { workspace?: Workspace; clean?: boolean } | undefined
      try {
        const result = await action(key)
        if (result && typeof result === 'object' && 'workspace' in result) committed = result as typeof committed
        return result
      } finally {
        if (contextVersion.value === version && !pendingData) {
          const current = committed?.workspace?.ownerKey === key ? committed.workspace : await svc().campaign.getWorkspace(key)
          if (contextVersion.value === version && !pendingData) {
            adopt(current, committed?.clean ? false : undefined)
            // 人物少了（撤销、回退、进回收站、彻底删除都经过这里）：他的棋子变独立。不在本次排队里等地图写入
            const alive = new Set(actorsOf(workspace.value).filter(standing).map((a) => a.id))
            if (before.filter(standing).some((a) => !alive.has(a.id))) void useMapTokensStore().settleGonePeople(before)
          }
        }
      }
    })
    writes = run.then(() => undefined, () => undefined)
    return run
  }

  /** 经服务修改当前数据（启停扩展、规则选项、修改版等）：先把未写入的改动写掉，结果直接成为当前状态。 */
  async function mutate<T extends { workspace: Workspace }>(action: (s: Services, ownerKey: string) => Promise<T>): Promise<T> {
    guardWrite()
    if (!owner.value) throw new TrpgError('E_NO_WORKSPACE', '请先在酒馆中打开一个聊天')
    return backendWrite(key => action(svc(), key))
  }

  return { owner, workspace, contextVersion, readOnly, ready, dirty, diskState, hasCampaign, currentSave, mutate, setAway, beforeFlush, backendWrite, inspect, init, switchOwner, refreshCurrentSave, flush, updateData, startNew, startWith, save, branch, load }
})
