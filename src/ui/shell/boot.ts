import type { Pinia } from 'pinia'
import { watch } from 'vue'
import { requestPersistence } from '../../core/backup'
import { scheduleCatalogPrefetch } from '../../library/prefetch'
import { ownerFromHost } from '../../core/ids'
import { createServices, type Services } from '../../core/services'
import { migrateAssets, type AssetScope } from '../../core/files/asset-migrate'
import { eventName, getContext, onEvent, tauriHostFiles } from '../../host/context'
import type { StContext } from '../../host/types'
import { useAppStore } from '../../stores/app'
import { useCampaignStore } from '../../stores/campaign'
import { useDiceStore } from '../../stores/dice'
import { useDownloadsStore } from '../../stores/downloads'
import { useRosterStore } from '../../stores/roster'
import { useUiStore } from '../../stores/ui'
import { useSavesStore } from '../../stores/saves'
import { useToastStore } from '../../stores/toast'
import { useWarmupStore } from '../../stores/warmup'
import { shelfFirst } from '../../stores/library-first'
import { restUntilOpen } from '../../stores/breather'
import { setSystemCodes } from '../../core/map/note-body'
import { followNames } from '../map-next/notes/follow-names'
import { setPillNames } from '../../core/map/note-pill'
import { pillNames } from '../../core/map/note-pill-edit'
import { useLibViewStore } from '../../stores/libview'
import { usePillTextStore } from '../../stores/pill-texts'
import { systemNotes } from '../../rules/system-modules'

/** 酒馆开机后先等这么久再开始后台预备。 */
const SETTLE = 6000

/** 图片挪进图片表（core/files/asset-migrate.ts）：有存档后台线程就在那里跑，主线程不卡；失败只记日志，旧数据照常能用。 */
async function migrateImages(services: Services, scope: AssetScope): Promise<void> {
  try {
    const done = await services.backgroundSave?.('', { kind: 'assets', scope })
    if (done == null) await migrateAssets(services.db, scope, services.now)
  } catch (error) {
    console.warn('[trpg-assistant] 存档图片没能挪进图片表（旧数据照常能用）', error)
  }
}

/** 启动：打开数据库、载入当前聊天的战役数据，并跟随聊天切换。 */
export async function bootApp(ctx: StContext, pinia: Pinia): Promise<() => void> {
  const app = useAppStore(pinia)
  const toast = useToastStore(pinia)
  const campaign = useCampaignStore(pinia)
  const dice = useDiceStore(pinia)
  const downloads = useDownloadsStore(pinia)
  const saves = useSavesStore(pinia)
  const roster = useRosterStore(pinia)
  const warmup = useWarmupStore(pinia)
  // 跟随聊天切换：先挂上监听再做开机的异步准备，准备期间酒馆发来的切换不会漏掉（准备好之前只记一笔，好了再按酒馆当前聊天对一次）
  let booting = true
  const follow = (): void => {
    if (booting) return
    const next = ownerFromHost(getContext())
    void campaign.switchOwner(next).catch((error: unknown) => {
      console.error('[trpg-assistant] 切换聊天后载入战役数据失败', error)
      toast.error('切换聊天后载入战役数据失败，请重新打开助手')
    })
    dice.setOwner(next?.ownerKey ?? null)
  }
  const off = onEvent(ctx, eventName(ctx, 'CHAT_CHANGED', 'chat_id_changed'), follow)
  try {
    const services = createServices({ hostFiles: tauriHostFiles() })
    app.setServices(services)
    void requestPersistence(services.db).then(() => app.refreshBackup()).catch((error: unknown) => {
      console.error('[trpg-assistant] 读取备份设置失败', error)
      toast.error('读取备份设置失败')
    })
    const owner = ownerFromHost(getContext())
    // 旧数据里内嵌的头像图片挪进图片表（P7-6）：当前数据先换好再载入战役，其余存档在后台换
    await migrateImages(services, 'workspaces')
    void migrateImages(services, 'saves')
    await Promise.all([services.backend.library.ready, campaign.init(services, owner)])
    dice.setOwner(owner?.ownerKey ?? null)
    app.booted = true
    // 开机准备期间聊天可能已换（或开机那一刻酒馆还没载入聊天）：按酒馆现在的聊天再对一次，同一个归属不会重载
    booting = false
    follow()
    // 插件窗口先在后台画好（隐藏）：第一次打开时只是显示出来，不再和酒馆抢主线程现画（P7-7 ⑦）
    const ui = useUiStore(pinia)
    const ric = (globalThis as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => void }).requestIdleCallback
    const mount = (): void => { ui.windowMounted = true }
    // 先让酒馆自己载完聊天和别的扩展；这期间打开窗口就当场画
    void restUntilOpen(SETTLE).then(() => { if (ric) ric(mount, { timeout: 3000 }); else setTimeout(mount, 500) })
  } catch (error) {
    console.error('[trpg-assistant] 启动失败', error)
    app.bootError = error instanceof Error ? error.message : String(error)
    off()
    return () => undefined
  }

  // 当前存档的名称与时间、战役名：存档切换、保存后重新读取
  const stopSave = watch(
    [() => campaign.workspace?.currentSaveId, () => campaign.workspace?.savedHash, () => campaign.owner?.ownerKey],
    () => {
      void campaign.refreshCurrentSave().catch((error: unknown) => console.error('[trpg-assistant] 读取当前存档信息失败', error))
      void saves.refreshView().catch((error: unknown) => console.error('[trpg-assistant] 读取战役视图失败', error))
    },
    { immediate: true },
  )
  // 资料下载进度（侧栏库标签的小环）：定时读 library.tasks.list()
  const stopDownloads = downloads.start(() => app.svc().backend.library.tasks.list())
  // 有下载做完（资料变了）：名单重读一遍，缺资料的提示跟着消失（P7-7 ⑤；库页自己也按同一信号重读书架）
  const stopLibraryWatch = watch(() => downloads.running.length, (n, before) => { if (n < before && campaign.owner) void roster.refresh() })
  const cancelPageDownloads = (): void => app.svc().backend.library.tasks.stopDownloads()
  const offline = (): void => {
    app.svc().backend.library.tasks.stopDownloads(new DOMException('网络已断开，已丢弃这次未完成的下载', 'NetworkError'))
  }
  // 页面藏起来、要关了：战役马上写盘。挂在最外层、最先收到，正文里最后那几个字随后交过来时也当场写
  const leaving = (): void => campaign.setAway(true), returned = (): void => campaign.setAway(false), seen = (): void => campaign.setAway(document.visibilityState === 'hidden')
  window.addEventListener('pagehide', leaving, true); window.addEventListener('pageshow', returned, true); window.addEventListener('visibilitychange', seen, true)
  window.addEventListener('pagehide', cancelPageDownloads)
  window.addEventListener('offline', offline)
  // 只在切换战役、读档或窗口权限变更时重新准备人物，普通写入不会重跑。
  let kernelSeq = 0
  let lastOwner: string | null = null
  let lastVersion = campaign.contextVersion
  const reconcileKernel = (): void => {
    const ownerKey = campaign.owner?.ownerKey ?? null
    const enabled = !!ownerKey && !!campaign.workspace?.data?.kernel && !campaign.readOnly
    const replacing = ownerKey === lastOwner && campaign.contextVersion !== lastVersion
    lastOwner = ownerKey
    lastVersion = campaign.contextVersion
    const seq = ++kernelSeq
    const kernel = app.svc().backend.kernel
    const transition = (async () => {
      if (!enabled) { await kernel.closeAllExcept(null); return }
      if (replacing) await kernel.close(ownerKey)
      if (seq === kernelSeq) await kernel.closeAllExcept(ownerKey)
    })()
    const ui = useUiStore(pinia)
    ui.rulesStarting = enabled
    const warm = transition.then(async () => {
      // P7-8 ⑤：窗口停在库页、书架还没读完时，内核开机先等书架（最多 8 秒）
      if (enabled && seq === kernelSeq) await shelfFirst(pinia)
      // 酒馆刚开的头几秒让给它自己（窗口一打开就不等）
      if (enabled && seq === kernelSeq) await restUntilOpen(SETTLE)
      if (enabled && seq === kernelSeq) await kernel.session(ownerKey)
    }).catch((error: unknown) => {
      if (seq !== kernelSeq) return
      console.error('[trpg-assistant] 结算内核启动失败', error)
      toast.error(`结算内核启动失败：${error instanceof Error ? error.message : String(error)}`)
    }).finally(() => { if (seq === kernelSeq) ui.rulesStarting = false })
    roster.start(transition, enabled, warm)
    // 内核开好后趁空闲预热（P7-6 stores/warmup.ts）；换战役 / 关掉时停
    void warm.then(() => { if (seq === kernelSeq) void warmup.start(enabled ? ownerKey : null) })
  }
  // 药丸上的技能、属性写什么名字，跟着战役的规则体系走（搜索、复制、导出读到的字和屏幕上一样）
  // 导入的日志里这个体系自己的括号写法也一样；要赶在读正文以前设好，所以当场设
  const stopNames = watch(() => campaign.workspace?.ruleId, (id) => { const notes = id ? systemNotes(app.svc().rules.get(id)?.family) : null; setPillNames(pillNames(notes)); setSystemCodes(notes?.foundry ?? null) }, { immediate: true, flush: 'sync' })
  // 笔记里的标签显示什么字问作者的取字函数：正文换了（或资料库读进来了）把没问过的问掉，搜索、复制、导出读到的才和网站一样
  const pillTexts = usePillTextStore(pinia), lib = useLibViewStore(pinia)
  const stopPills = watch(() => [(campaign.workspace?.data?.map as { journal?: unknown } | undefined)?.journal, lib.campaignLib?.codeSet] as const, ([journal, codeSet]) => {
    if (!journal) return
    const text = JSON.stringify(journal)
    if (!text.includes('{@')) return
    if (codeSet) pillTexts.want(text)
    else if (!lib.loading && !lib.error) void lib.load(app.svc(), campaign.owner?.ownerKey ?? null)
  }, { immediate: true })
  const stopFollow = followNames() // 人物、地点、笔记改了名，正文里跟着改
  const stopPrefetch = scheduleCatalogPrefetch(app.svc().backend.library.prefetch)
  const stopKernel = watch([() => campaign.contextVersion, () => !!campaign.workspace?.data?.kernel, () => campaign.readOnly], reconcileKernel, { immediate: true })
  const stop = watch(
    () => campaign.readOnly,
    (readOnly) => {
      if (readOnly) toast.status('插件在另一个窗口里已打开，这个窗口只能查看，不能新建或修改。')
    },
    { immediate: true },
  )
  return () => {
    window.removeEventListener('pagehide', leaving, true); window.removeEventListener('pageshow', returned, true); window.removeEventListener('visibilitychange', seen, true)
    window.removeEventListener('pagehide', cancelPageDownloads)
    window.removeEventListener('offline', offline)
    cancelPageDownloads()
    stopNames(); stopPills(); stopFollow()
    stop()
    stopSave()
    stopDownloads()
    stopLibraryWatch()
    stopKernel()
    kernelSeq++
    roster.start(Promise.resolve(), false)
    void warmup.start(null)
    stopPrefetch()
    off()
    if (campaign.owner) void app.svc().backend.kernel.closeAllExcept(null)
  }
}
