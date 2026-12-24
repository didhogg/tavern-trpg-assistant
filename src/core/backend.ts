// P3 收尾：插件后端服务入口的组装（唯一同时引用 core / library / rules 运行时的地方）。
// 【库】（含按战役取库、自定义库、下载任务）、结算内核（一个战役一个小窗）、内核存档在这里接好，
// 界面和状态仓库以后只经 services.backend 取用，不各自 new。
import type { AiRollsOut } from '../library/runtime/frame/ai-roll-commands'
import type { BackgroundSave } from './saves/background'
import { houseExisting, type HouseExisting } from './house-existing'
import type { TrpgDatabase } from './db'
import type { CampaignService } from './saves/campaign'
import { KernelSaveService } from './saves/kernel'
import { lastIssued } from './saves/issued-ids'
import { loadSettings } from './backup'
import { LibraryDatabase } from '../library/db'
import { LibraryOperations } from '../library/operations'
import { officialPlan } from '../library/plan'
import { LibraryRevisionStore, type LibraryView } from '../library/revision'
import { FileProvider } from '../library/files'
import { libraryDataVersion, scopedCurrentOverrides, scopedRefChecker } from '../library/kernel-check'
import { LogStore } from '../library/logs'
import { OfficialUpdates } from '../library/official-update'
import { Sorting } from '../library/sorting'
import { libraryHandlers } from '../library/runtime/handlers'
import { startAuthorFrame } from '../library/runtime/host'
import { BrewPacks } from '../library/brew-packs'
import { PairedDownloads } from './paired-download'
import { BrewPairs } from '../library/brew-pairing'
import { configureBrewValidator } from '../library/brew-validate'
import { removeParts, uninstallOfficial, type UninstallReport } from '../library/uninstall'
import { executeBatch, mergeImpacts, withCounterparts, type RemovalBatch } from './removal-batch'
import { removalSizes, type RemovalSizes } from './removal-size'
import { reclaimLibrary, type ReclaimReport } from '../library/reclaim'
import { impactOfEntries, impactOfRemoval, type RemovalImpact, type RemovalTarget } from './removal-impact'
import { Counterparts } from '../library/counterpart'
import { DocumentStore } from '../library/documents'
import { bookImageCounts, bookImages, booksOf, imageProps, type BookImageItem, type BookImagesDeps, type ImageProp, type LibSet } from '../library/book-images'
import { describeEntryImages, type EntryImageList, type TokenInfo } from '../library/entry-images'
import { imageUrls, type ImageHref } from '../library/images'
import { EntryLinks } from '../library/entry-links'
import { ScopedLibrary } from '../library/scoped'
import { defaultCampaignLibrary, type CampaignLibrary, type EntryRef } from '../library/scopes'
import type { BackupLibraryAdapter } from './transfer/exporter'
import { CustomLibrary } from '../library/custom'
import { BilingualLibrary } from '../library/custom-lang'
import { editChanges, type EditRow } from '../library/custom-edits'
import { LibraryService } from '../library/service'
import { DownloadTasks } from '../library/tasks'
import type { RuleRegistry } from '../rules/registry'
import { KernelRuntime } from '../rules/kernel/runtime'
import { savePool, type SavePool } from '../ai/pool'
import { AiTexts, estimateDelay, type AiRendered } from '../ai/texts'
import { bookNodeId, bookOutline, type BookChoice, type BookId, type BookOutline } from '../ai/books'
import { aiSheetPlan } from '../ai/people-text'
import { AI_PERSIST_PREFIX, AiPersist } from '../ai/persist'
import type { AiSheetOut } from '../rules/kernel/frame/commands-ai'
import type { AiPeopleZone } from '../rules/system-modules'
import { KernelPeople } from '../rules/kernel/people'
import { KernelImportFlow } from '../rules/kernel/import-flow'
import { KernelViews } from '../rules/kernel/view-cache'
import type { KernelPrecompute } from '../rules/kernel/precompute'
import { localAuthorFrame, makePrecompute } from './library-precompute'
import { kernelFilesVersion } from '../rules/kernel/cache'
import { cardFields, cardTypes, type CardFields, type CardTypesResult } from '../rules/kernel/card-types'
import type { PrecomputeQueue } from '../rules/kernel/precompute-queue'
import { convertSchedule, pairAfterInstall } from '../rules/kernel/convert-schedule'
import { SOURCES, brewSourceOf, getSource, officialSourceOf } from '../library/sources'
import { TrpgError } from './errors'
import type { ImportDeps } from './transfer/importer'
import { CampaignStarter } from './start-campaign'
import { BookDirectory } from '../library/directory'
import { installedOfficialSources } from '../library/installed-sources'
import { downloadDependencyPreview, packHealth, type DownloadDependencyPreview, type PackHealth } from '../library/pack-health'
import { suggestDownloads, type DownloadSuggestion, type MissingRef } from '../library/missing-refs'
import { DownloadEstimator, type DownloadEstimate, type EstimateInput, type EstimateOptions } from '../library/download-estimate'
import { CatalogPrefetch, DEFAULT_PREFETCH_CODE_SETS } from '../library/prefetch'
import { MAP_LIBRARY_KEY } from './map/library/service'
import { checkCorePacks } from '../rules/kernel/core-pack'
import { BREW_QUIET_MS, BrewParseQueue } from '../library/brew-queue'

export interface LibraryBackend {
  /** 启动时建好 R0、恢复未完成操作；boot 里等它。 */
  ready: Promise<void>
  /** 当前已发布版本（只读）；前端 / 内核只在需要的入口取一次。 */
  currentView: () => Promise<LibraryView>
  revisions: LibraryRevisionStore
  operations: LibraryOperations
  db: LibraryDatabase
  files: FileProvider
  service: LibraryService
  scoped: ScopedLibrary
  /** 图片候选地址与头像（P5 B-03）：条目里只有相对路径，按数据源登记的图片根拼；界面点开才取、缓存在浏览器。 */
  images: {
    urls: (sourceId: string, href: ImageHref) => string[]
    token: (codeSet: string, prop: string, ent: unknown) => Promise<string | null>
    /** 棋子图三种情况（没有 / 声明有但算不出地址 / 有地址）。 */
    tokenInfo: (codeSet: string, prop: string, ent: unknown) => Promise<TokenInfo>
    /** 一个条目的作者图按角色分组（条目页和素材库读同一份；界面不判来源）。set = 条目所在数据源。 */
    ofEntry: (input: { set: string; codeSet: string; prop: string; entry: string; item: unknown; fluff?: { entries?: unknown; images?: unknown } | null }) => Promise<EntryImageList>
    /** 资料库图片区（素材选择器）：哪些类别有图 → 一个类别有哪几本 → 一本里的图。点开才读，不整库复制。 */
    /** 这套作者程序下已装、读得出来的数据源（官方 + 自制）；没装的不在里面。 */
    sets: (codeSet: string) => Promise<LibSet[]>
    /** 有图的类别（count = 条目数，不是图数；tokens = 有棋子图规则，图数要逐条问作者程序）。 */
    categories: (set: string, codeSet: string) => Promise<ImageProp[]>
    books: (set: string, prop: string) => Promise<Array<{ source: string; count: number }>>
    /** 每本书的作者图数（不含棋子图）。 */
    bookCounts: (set: string, prop: string) => Promise<Record<string, number>>
    /** 来源编号（小写）→ 书名；官方读书目缓存，自制读包自带的来源信息；读不到的不在里面。 */
    bookNames: (set: string, codeSet: string) => Promise<Record<string, string>>
    ofBook: (set: string, codeSet: string, prop: string, source: string, signal?: AbortSignal) => Promise<BookImageItem[]>
  }
  /** 整套官方资料删除（释放空间，之后可在下载页重新下载）（P5 B-07）。 */
  uninstallOfficial: (setId: string | string[]) => Promise<UninstallReport>
  /** 已装自制包清单（来历、来源、作者、依赖、条数），下载页 / 书架 / 我的库共用（P5 B-11）。 */
  brewPacks: BrewPacks
  /** 下载入口（中英一起）：官方书 / 冒险 / 自制包都走它，界面不自己决定语言。 */
  downloads: PairedDownloads
  /** 列表排序：哪些列能排序、按某一列的名次（作者的 ModalFilter 定义，P5 B-18）。 */
  sorting: Sorting
  /** 统一后端日志：各处错误的流水，能列、能导出全文（P5 B-26）。 */
  logs: LogStore
  /** 官方数据拉取更新：check 只比较，apply 才更新（P5 B-28）。 */
  updates: OfficialUpdates
  /** 自制包中英配对：下载页目录合并、已装包配对（P5 G-2）。 */
  brewPairs: BrewPairs
  /** 中英对应：这一条在另一种语言里是哪一条（P5 B-10）。 */
  counterparts: Counterparts
  /** 文档类数据（规则速查、城主屏参考）：作者当小册子读（P5 B-02）。 */
  documents: DocumentStore
  /** 按（类别、作者编号）找条目在哪个包、术语跳转（P5 B-04、B-05）。 */
  links: EntryLinks
  custom: CustomLibrary
  /** 双语自制（P5.5 C2–C9）：中英成对的包、另一语言的同一条、填入、对不上。 */
  bilingual: BilingualLibrary
  /** 一条编辑 / 覆盖和原件比改了什么（覆盖管理里展开看）；列表见 custom.edits / packEdits（单条用 refs 筛）。 */
  editChanges: (c: CampaignLibrary, row: Pick<EditRow, 'ref' | 'altId'>) => ReturnType<typeof editChanges>
  tasks: DownloadTasks
  /** 官方书目（没装也能列）。 */
  directory: BookDirectory
  /** 包体检：已装自制包缺哪些依赖（官方的对到书号），管理页用（P5 T6 后2）。只读本地。 */
  packHealth: (setId: string, docIdLocal?: string) => Promise<PackHealth[]>
  /** 下载自制包前的依赖预览：作者算的直接依赖 + 需要的官方书（P5 T6）。会取一次包文件，不安装。 */
  brewDependencyPreview: (setId: string, url: string) => Promise<DownloadDependencyPreview>
  /** 缺的条目该补哪本书 / 哪个包：条目详情「缺依赖」和读档补包共用（P5 T6 后4）。只读本地。 */
  suggestDownloads: (refs: MissingRef[]) => Promise<{ suggestions: DownloadSuggestion[]; unresolved: MissingRef[] }>
  /** 下载页按所选数据集 / 书 / 冒险估算（不像向导那样自动加结算内核要的英文资料；与真正下载同一份计划，P5 T6 G5）。 */
  estimate: (input: EstimateInput, opts?: EstimateOptions) => Promise<DownloadEstimate>
  /** 首次启动后台预取书目与文件清单（boot.ts 调度）。 */
  prefetch: CatalogPrefetch
  precompute: KernelPrecompute
  /** 改自制 / 房规后的后台补换算。 */
  precomputeQueue: PrecomputeQueue
  /** P5.5 U2：编辑后的自制后台解析队列。 */
  brewQueue: BrewParseQueue
  /** 当前装的数据版本记号（存档保存时现取）。 */
  dataVersion: () => ReturnType<ReturnType<typeof libraryDataVersion>>
}

export interface Backend {
  /** 所有业务共用的显示取字：编号、语言包、作者文字只接这里。 */
  texts: LibraryService['texts']
  library: LibraryBackend
  kernel: KernelRuntime
  kernelSave: KernelSaveService
  /** 人物页统一入口（P6 B1，rules/kernel/people.ts）：读人、改人、回到自动、掷骰、先预览的大操作、加人删人、撤销与改动记录。 */
  people: KernelPeople
  /** 空白卡建人 / 从库里加（作者「导入到人物」+ 问答桥，rules/kernel/import-flow.ts）：一问一答，答完先看会加上什么再确认。 */
  importFlow: KernelImportFlow
  /** 名单卡片 / 人物页读数缓存（P7-6，rules/kernel/view-cache.ts）：按指纹先显示上次算好的，再照常现读。 */ views: KernelViews
  /** 开局向导：wizardOptions / startCampaign（缺的资料和冒险在【库】后台下载）。 */
  starter: CampaignStarter
  /** 导出 / 导入存档文件要带的【库】那一半：完整备份里的自制 / 范围 / 房规，和导入后"依赖还在不在"的核对（P4 界面接线）。 */
  transfer: { library: BackupLibraryAdapter; checkRefs: NonNullable<ImportDeps['checkRefs']> }
  /** 删除 / 卸载前的影响预览：依赖它的包、房规、版本选择、战役与存档（P5 B-08）。 */
  removalImpact: (target: RemovalTarget) => Promise<RemovalImpact>
  /** 自己写的几条要改编号（改名、换包）或要删之前：谁用了它们（房规、版本选择、战役与存档）。P5.5 B3。 */
  entryChangeImpact: (setId: string, refs: Array<{ prop: string; hash: string }>) => Promise<Pick<RemovalImpact, 'houseRules' | 'choices' | 'saves'>>
  /** 再改一条官方条目：它现在生效的是不是已有的房规、在哪一层、用在哪里（P5.5 收尾 C3，house-existing.ts）。 */
  houseExisting: (c: CampaignLibrary, refs: { zh?: EntryRef; en?: EntryRef }) => Promise<HouseExisting | null>
  /** 按预览凭据执行删除 / 卸载；预览后资料变了就拒绝（T4）。 */
  removalExecute: (impact: RemovalImpact) => Promise<unknown>
  /** 多选卸载 / 删除（P5-5 §12 B1）：补上另一种语言的那一份，合成一份预览。 */
  removalImpactMany: (targets: RemovalTarget[]) => Promise<RemovalBatch>
  /** 按合并预览执行：按语言分步，每步全成或全不成；第二步失败报 RemovalBatchError（写清已完成哪一步）。 */
  removalExecuteMany: (batch: RemovalBatch) => Promise<{ done: string[]; reclaim: ReclaimReport | null }>
  /** 已装的书 / 冒险 / 自制包各占多少（含另一种语言那份；共用文件不算），P5-5 §12 B2。 */
  removalSizes: (targets: RemovalTarget[]) => Promise<RemovalSizes>
  /** 回收已卸载资料和旧版本留下的空间（P5-5 §12 B3）；卸载成功后会自动做一次。 */
  reclaim: () => Promise<ReclaimReport>
  /** 人物卡型（P5.6，rules/kernel/card-types.ts）：types = 这个规则有哪几种人物卡；fields = 一种卡型的字段（条目编辑器同一套字段表和表单安排）。 */
  /** P11-1 AI 可见性：存档池、资料块文字、开着的库候选条数（K1）。 */
  ai: {
    pool: (ownerKey: string, data: Record<string, unknown>) => Promise<SavePool>
    texts: (ownerKey: string) => AiTexts
    candidates: (ownerKey: string, kinds: string[]) => Promise<{ byKind: Record<string, number>; total: number; delay: number }>
    /** 书 / 冒险 / 文档 → 章与小节块（和阅读器同一份正文）。 */
    book: (book: BookId) => Promise<BookOutline>
    /** 本战役开着的书与冒险（AI 中心「+ 选择书籍…」）：和开着的库候选同一个查询口，本战役看不到的不列。 */
    books: (ownerKey: string) => Promise<BookChoice[]>
    /** 书的一段正文 → 纯文字（作者 Markdown 默认渲染）。 */
    renderEntries: (set: string, entries: unknown[]) => Promise<string>
    /** 发送前按骰子 / 骰表记号掷一轮（P7-12；codeSet = 记号里记的中 / 英作者小窗）。 */
    rolls: (codeSet: string, dice: string[], tables: string[]) => Promise<AiRollsOut>
    /** 开着的库里这几类的候选条目（本战役看得到的；送达时展开成块，文字另取）。 */
    library: (ownerKey: string, kinds: readonly string[]) => Promise<Array<{ ref: EntryRef; prop: string; name: string }>>
    /** 人物 → 作者整机 GG Sheet Export 导出、按体系登记分块（rules/kernel/people-sheet.ts readAiSheet）。 */
    /** fingerprint = 存档里这个人的指纹：给了就跨刷新留着导出结果（P11-1 统一优化）。 */
    person: (ownerKey: string, actorId: string, zones: readonly AiPeopleZone[], fingerprint?: string) => Promise<AiSheetOut>
  }
  cards: {
    types: (rule: string, codeSet?: string) => Promise<CardTypesResult>
    fields: (rule: string, type: string, codeSet?: string) => Promise<CardFields<Awaited<ReturnType<CustomLibrary['fields']>>, Awaited<ReturnType<CustomLibrary['formPlan']>>>>
  }
}

export interface BackendOptions {
  backgroundSave?: BackgroundSave
  db: TrpgDatabase
  campaign: CampaignService
  rules: RuleRegistry
  now: () => number
  /** 插件根目录（作者程序、结算内核文件按它找）；默认是打包后 dist/ 的上一级。 */
  pluginRoot?: URL
  /** 隐藏小窗挂在哪里；默认 document.body。 */
  container?: () => HTMLElement
  /** 【库】数据库名；默认正式库。 */
  libraryDbName?: string
}

/** 插件根目录：本文件打包进 dist/index.js，根目录是它的上一级。 */
const defaultPluginRoot = (): URL => new URL('../', import.meta.url)

export function createBackend(opts: BackendOptions): Backend {
  const pluginRoot = opts.pluginRoot ?? defaultPluginRoot()
  configureBrewValidator(pluginRoot)
  const container = opts.container ?? (() => document.body)

  const db = new LibraryDatabase(opts.libraryDbName)
  const revisions = new LibraryRevisionStore(db)
  // 每发布一个新版本（下载 / 更新 / 自制 / 卸载）后，等下载队列空了回收一次旧副本（2026-11-12：以前只在卸载后回收，下载多了库会涨到几个 G）
  let afterPublish = (): void => {}
  const operations = new LibraryOperations({ db, revisions, onPublished: () => afterPublish(), onDiscarded: () => afterPublish() })
  let ready: Promise<void> = revisions.ensureLegacy().then(() => undefined)
  const files = new FileProvider({ db, ready: revisions.ensureLegacy() })
  const openFrame = localAuthorFrame(db, files, pluginRoot, container)
  const schedule = convertSchedule(() => precompute, () => tasks.transferring())
  const queue = schedule.queue
  const logs = new LogStore(db)
  // P5.5 U2：编辑只写原文就发布，停手一会儿后后台批量解析（brew-queue.ts；P7-8 ④ 驾驶员 12-10 批准 5 秒缩到 0.8 秒）
  let brewQueue: BrewParseQueue | null = null
  const service = new LibraryService({
    db, revisions, operations, openFrame, pluginRoot, onDataChanged: async (codeSet) => queue.trigger(codeSet), onLog: logs.sink(),
    beforeBrewWrite: async (codeSet) => { await brewQueue?.yield(codeSet) },
    onBrewDirty: (codeSet) => brewQueue?.trigger(codeSet),
  })
  // 书目（BE-7）：没装官方数据时用允许联网的一次性小窗读作者书目文件；已装好的用现成本地小窗
  const directory = new BookDirectory({
    db, view: () => revisions.published(), localFrame: async (codeSet) => { const view = await revisions.published(); return openFrame(codeSet, { view, filterIndex: false }) },
    networkFrame: async (codeSet, kvScope, view, target) => {
      const current = view ?? await revisions.published()
      return startAuthorFrame({ codeSet, pluginRoot, container: container(), handlers: libraryHandlers({ codeSet, db, files, allowNetwork: () => true, kvScope, view: current, filterIndex: false, writeLegacy: !target, ...(target ? { commit: target.commit, persist: target.persist } : {}) }) })
    },
  })
  const documents = new DocumentStore(db, () => revisions.published())
  // 中文库里英文名写的链接经配对表找中文那一条（counterparts 下面才建，调用时已就绪）
  const links = new EntryLinks(service, documents, (ref) => counterparts.counterpart(ref))
  const scoped = new ScopedLibrary(service, db, directory, links)
  brewQueue = new BrewParseQueue(async (codeSet, signal) => {
    const set = SOURCES.find((s) => s.kind === 'brew' && s.codeSet === codeSet)
    if (!set || !(await service.brewDirty(set.id)).length) return { codeSet, skipped: '没有改过的包' }
    const report = await service.reparseBrew(set.id, signal)
    scoped.reset()
    return report
  }, BREW_QUIET_MS)
  const brewPairs = new BrewPairs(service)
  const updates: OfficialUpdates = new OfficialUpdates({ db, revisions, files, directory, startOfficial: (id, taskOpts) => tasks.startOfficial(id, taskOpts) })
  const sorting = new Sorting(service)
  const counterparts = new Counterparts(service, brewPairs)
  const custom = new CustomLibrary(service, scoped, db, (ref) => counterparts.counterpart(ref), (codeSet) => brewQueue?.busy(codeSet) ?? false)
  const bilingual = new BilingualLibrary(custom, service, brewPairs, counterparts, scoped)
  const tasks = new DownloadTasks({ db, revisions, operations, files, openFrame: (codeSet, view, signal) => openFrame(codeSet, { view, signal }), onLog: logs.sink(), onDiagnostic: async (setId, report) => { await db.derived.put({ key: `audit:last-failed:${setId}`, fingerprint: '', value: report, savedAt: Date.now() }) }, onPublished: (_view, previous) => { service.retire(previous); scoped.reset() },
    selectUpdate: (id, commit, selection, base) => updates.planSelection(id, commit, selection, base),
    planOfficial: async (setId, planOpts, view) => {
      const source = getSource(setId)
      const rec = await directory.get(source.codeSet, planOpts.commit ? { commit: planOpts.commit } : {})
      if (rec.errors.books) throw new Error(rec.errors.books)
      if (rec.errors.adventures && planOpts.adventures?.length) throw new Error(rec.errors.adventures)
      const list = planOpts.manifest ?? await files.fileList(source, view, planOpts.signal ? { signal: planOpts.signal } : {})
      return officialPlan(list, rec.owners, planOpts, { ...planOpts, indexSources: rec.indexSources, sourceFiles: rec.sourceFiles, codeSet: source.codeSet })
    },
    // 单独重跑换算的任务（startPrecompute）
    precompute: async (setId, view, signal, onProgress) => [await precompute.run({ codeSet: getSource(setId).codeSet, view, signal, onProgress })],
    afterInstall: (setId, _view, signal, onProgress): Promise<unknown> => pairAfterInstall({ warmEnglishPairs: (id, v) => service.warmEnglishPairs(id, v), published: () => revisions.published(), downloading: (id): boolean => tasks.transferring(id) }, setId, signal, onProgress),
    onChange: (t) => { if (t.status === 'running' && t.progress.stage === 'start' && t.kind !== 'precompute') queue.interrupt() } })
  ready = ready.then(async () => {
    await tasks.restore()
    if (await db.revisions.where('status').equals('preparing').count()) afterPublish()
  })
  const dataVersion = libraryDataVersion(revisions, service)
  const precompute = makePrecompute({ pluginRoot, files, scoped, service, db, revisions, container })

  // 结算内核要知道本战役的规则与选书；内核存档写入要结算内核拆人物。两者互相用，经闭包接上。
  let kernelSave: KernelSaveService | null = null
  const campaignOf = async (ownerKey: string) => {
    // 地图库专用小窗（P8-L1 §1.1）：地图只用 Foundry 核心 Scene / Folder / JournalEntry，和规则、选书无关，按默认规则开、不读任何战役。
    if (ownerKey === MAP_LIBRARY_KEY) {
      const rule = opts.rules.list()[0]?.id ?? 'dnd5e2014'
      return { rule, library: defaultCampaignLibrary(rule, DEFAULT_PREFETCH_CODE_SETS[0]), title: '地图库' }
    }
    if (!kernelSave) throw new TrpgError('E_NO_KERNEL', '这个战役还没有绑定结算内核')
    const { kernel: bound, library, title } = await kernelSave.campaignView(ownerKey)
    if (!bound || !library) throw new TrpgError('E_NO_KERNEL', '这个战役还没有绑定结算内核')
    return { rule: bound.rule, library: library as CampaignLibrary, title, lastIssued: async () => lastIssued((await opts.campaign.getWorkspace(ownerKey))?.data) }
  }
  const kernel = new KernelRuntime({ pluginRoot, files, scoped, service, revisions, container, cache: { db, dataVersion }, campaignOf, hasKernel: async (ownerKey) => ownerKey === MAP_LIBRARY_KEY || !!(kernelSave && await kernelSave.read(ownerKey)) })
  kernelSave = new KernelSaveService({
    db: opts.db, campaign: opts.campaign, rules: opts.rules, now: opts.now,
    checkRefs: scopedRefChecker(scoped),
    suggestDownloads: (refs) => suggestDownloads({ brewPacks, directory, revisions }, refs),
    currentVersion: dataVersion,
    currentOverrides: scopedCurrentOverrides(scoped),
    mapRef: (ownerKey) => kernel.mapRef(ownerKey),
    compactActors: (ownerKey, ids) => kernel.compact(ownerKey, ids),
    background: opts.backgroundSave,
    undoLimit: async () => (await loadSettings(opts.db)).undoLimit,
    onLog: logs.sink(),
  })

  const prefetch = new CatalogPrefetch({ files, directory, codeSets: DEFAULT_PREFETCH_CODE_SETS })
  const brewPacks = new BrewPacks(service)
  const downloads = new PairedDownloads({
    startOfficial: (id, o) => tasks.startOfficial(id, o),
    startAdventure: (id, adv) => tasks.startAdventure(id, adv),
    officialState: async (id) => (await revisions.published()).officialState(id),
    directoryOf: async (codeSet) => (await directory.peek(codeSet)) ?? await directory.get(codeSet).catch((e: unknown) => { console.warn('[trpg-assistant] 另一种语言的书目取不到，按同书号照下', codeSet, e); return null }),
    brewCatalog: (zhId) => brewPairs.catalog(zhId),
    brewAddUrl: (id, url, p, signal) => service.brewAddUrl(id, url, p, signal),
    brewInstallSources: (id, sources, signal) => service.brewInstallSources(id, sources, signal),
    brewInstalledUrls: async (id) => new Set((await brewPacks.list(id)).flatMap((p) => (p.url ? [p.url] : []))),
  })
  const librarySets = async (codeSet: string): Promise<LibSet[]> => {
    const out: LibSet[] = []
    const official = SOURCES.find((x) => x.kind === 'official' && x.codeSet === codeSet)
    if (official && await service.officialInstalled(codeSet).catch(() => false)) out.push({ id: official.id, kind: 'official', label: '官方资料' })
    const brew = SOURCES.find((x) => x.kind === 'brew' && x.codeSet === codeSet)
    if (brew && (await brewPacks.list(brew.id).catch(() => [])).length) out.push({ id: brew.id, kind: 'brew', label: '我的库（自制包）' })
    return out
  }
  const bookDeps = (): BookImagesDeps => ({ sets: librarySets, stamp: async () => (await revisions.published()).id, service, tokenInfo: async (codeSet, prop, item) => (await service.frameOf(codeSet)).call('tokenInfo', prop, JSON.parse(JSON.stringify(item ?? {}))), tokenProps: async (codeSet) => (await service.frameOf(codeSet)).call('tokenProps') })
  const images: LibraryBackend['images'] = {
    urls: imageUrls,
    token: async (codeSet, prop, ent) => (await service.frameOf(codeSet)).call('tokenPath', prop, ent),
    tokenInfo: async (codeSet, prop, ent) => (await service.frameOf(codeSet)).call('tokenInfo', prop, ent),
    ofEntry: async ({ codeSet, ...rest }) => {
      const token = await (await service.frameOf(codeSet)).call('tokenInfo', rest.prop, JSON.parse(JSON.stringify(rest.item ?? {}))).catch((e: unknown): TokenInfo => ({ state: 'failed', reason: `读取棋子图时出错（${e instanceof Error ? e.message : String(e)}）` }))
      return describeEntryImages({ ...rest, token })
    },
    sets: librarySets,
    categories: (set, codeSet) => imageProps(bookDeps(), set, codeSet),
    books: (set, prop) => booksOf(bookDeps(), set, prop),
    bookCounts: async (set, prop) => Object.fromEntries(await bookImageCounts(bookDeps(), set, prop)),
    bookNames: async (set, codeSet) => {
      const names: Record<string, string> = {}
      const src = SOURCES.find((x) => x.id === set)
      if (src?.kind === 'brew') { for (const [k, v] of await brewPacks.sourceInfoMap(set)) names[k] = v.full ?? v.abbreviation ?? v.json } else {
        const dir = (await directory.peek(codeSet).catch(() => null)) ?? await directory.get(codeSet).catch(() => null)
        // 书和冒险都是「书」（CoS、DC 这类冒险的来源号也要翻成全名）；两处都没有的才回头显示来源号
        for (const b of [...(dir?.books ?? []), ...(dir?.adventures ?? [])]) { const k = b?.source ? String(b.source).toLowerCase() : ''; if (k && !names[k]) names[k] = String(b.name ?? b.id ?? b.source) }
        for (const [k, v] of Object.entries(dir?.sources ?? {})) if (v?.full && !names[k.toLowerCase()]) names[k.toLowerCase()] = v.full // 书目里没有的来源，用作者的来源全名函数
      }
      return names
    },
    ofBook: (set, codeSet, prop, source, signal) => bookImages(bookDeps(), set, codeSet, prop, source, signal),
  }
  const uninstall = (setId: string | string[]): Promise<UninstallReport> => uninstallOfficial({
    db, revisions, operations, tasks, afterDelete: async (_id, previous) => { if (previous) service.retire(previous); scoped.reset() },
  }, setId)
  const library: LibraryBackend = { ready, currentView: () => revisions.published(), revisions, operations, db, files, service, scoped, documents, links, images, sorting, logs, updates, counterparts, uninstallOfficial: uninstall, brewPacks, downloads, brewPairs, custom, bilingual, editChanges: (c, row) => editChanges({ detail: (...a) => scoped.detail(...a), changes: (...a) => custom.changes(...a), lib: service, houseSet: (cs) => brewSourceOf(cs).id }, c, row), tasks, directory, packHealth: (setId, id) => packHealth({ brewPacks, directory, revisions }, setId, id), brewDependencyPreview: (setId, u) => downloadDependencyPreview({ frame: (cs) => service.frameOf(cs) as never, directory, revisions }, setId, u), suggestDownloads: (refs) => suggestDownloads({ brewPacks, directory, revisions }, refs), estimate: (input, o) => new DownloadEstimator({ db, files, directory, revisions }).estimate(input, o), prefetch, precompute, precomputeQueue: queue, brewQueue: brewQueue!, dataVersion }
  const starter = new CampaignStarter({ campaign: opts.campaign, kernelSave, rules: opts.rules, corePacks: () => checkCorePacks({ pluginRoot }), library })
  const transfer: Backend['transfer'] = {
    library: { exportFiles: () => custom.exportBackup(), importFiles: (files) => custom.importBackup(files) },
    checkRefs: (refs) => scoped.fetch(defaultCampaignLibrary(opts.rules.list()[0]?.id ?? 'dnd5e2014', DEFAULT_PREFETCH_CODE_SETS[0]), refs),
  }
  const brewSetOf = (codeSet: string): string => SOURCES.find((s) => s.kind === 'brew' && s.codeSet === codeSet)?.id ?? `${codeSet}-brew`
  const impactAt = async (view: LibraryView, target: RemovalTarget, checkedRevision = view.id): Promise<RemovalImpact> => {
    if (target.kind === 'official') {
      const ids = target.setIds ?? [target.setId]
      const states = await Promise.all(ids.map((id) => view.officialState(id)))
      if (states.some((st) => st?.status !== 'installed')) throw new Error('官方资料已经不在当前版本里，请刷新后再预览')
      if (target.bookIds?.length || target.adventureIds?.length) {
        for (const state of states) {
          if (state?.books && target.bookIds?.some((id) => !state.books!.includes(id))) throw new Error('选中的书已经不在已装集合里，请刷新后再预览')
          if (state?.adventures && target.adventureIds?.some((id) => !state.adventures!.includes(id))) throw new Error('选中的冒险已经不在已装集合里，请刷新后再预览')
        }
      }
    }
    if (target.kind === 'brew') {
      const installed = await brewPacks.list(target.setId, view)
      const missing = target.docIdLocals.find((id) => !installed.some((p) => p.docIdLocal === id))
      if (missing) throw new Error(`这个自制包已经不存在：${missing}`)
    }
    const officialSources = new Set<string>()
    const removedSources = new Set((target.kind === 'official' ? target.bookSources ?? target.bookIds ?? [] : []).map((s) => s.toLowerCase()))
    const whole = target.kind === 'official' && !target.bookIds?.length && !target.bookSources?.length && !target.adventureIds?.length
    for (const set of SOURCES.filter((s) => s.kind === 'official' && s.codeSet === getSource(target.setId).codeSet)) {
      const state = await view.officialState(set.id)
      if (state?.status !== 'installed') continue
      if (whole && (target.setIds ?? [target.setId]).includes(set.id)) continue
      for (const src of await installedOfficialSources(view, set.id)) if (!removedSources.has(src.toLowerCase())) officialSources.add(src.toLowerCase())
    }
    const officialHashes = async (setId: string, bookSources: string[]): Promise<Map<string, Set<string>>> => {
      const wanted = new Set(bookSources.map((s) => s.toLowerCase()))
      const out = new Map<string, Set<string>>()
      for (const [key, rec] of await view.derivedKeys(`parsed:${setId}:`)) {
        if (key.slice(`parsed:${setId}:`.length).startsWith('corpus:')) continue
        const prop = key.slice(`parsed:${setId}:`.length)
        const p = rec.value as { hashes?: Array<string | null>; sources?: Array<string | null> } | undefined
        p?.hashes?.forEach((h, i) => { if (h && p.sources?.[i] && wanted.has(String(p.sources[i]).toLowerCase())) (out.get(prop) ?? out.set(prop, new Set()).get(prop)!).add(h) })
      }
      return out
    }
    return impactOfRemoval({ db: opts.db, manage: scoped.manage, brewPacks, brewSetOf, revision: checkedRevision, officialSources, officialHashes }, target)
  }
  const removalImpact = (target: RemovalTarget): Promise<RemovalImpact> => revisions.published().then((view) => impactAt(view, target))
  const removalImpactMany = async (targets: RemovalTarget[]): Promise<RemovalBatch> => {
    const view = await revisions.published()
    const all = await withCounterparts(view, brewPairs, targets)
    return mergeImpacts(all, await Promise.all(all.map((t) => impactAt(view, t))))
  }
  const reclaim = (): Promise<ReclaimReport> => reclaimLibrary({ db, revisions, operations, directory, kernelOfficial: async () => kernelFilesVersion(await dataVersion()) })
  // 连着下好几本时只在最后回收一次：发布后等 3 秒，还有任务在跑就再等
  let reclaimTimer: ReturnType<typeof setTimeout> | undefined
  afterPublish = (): void => {
    clearTimeout(reclaimTimer)
    reclaimTimer = setTimeout(() => {
      if (tasks.list().some((t) => t.status === 'running')) { afterPublish(); return }
      void reclaimAfter()
    }, 3000)
  }
  /** 卸载成功后回收空间；回收失败不影响卸载结果，只记日志。 */
  const reclaimAfter = async (): Promise<ReclaimReport | null> => {
    try { return await reclaim() } catch (e) { logs.sink()({ level: 'warn', source: 'library', kind: 'reclaim', message: `回收空间没有成功：${e instanceof Error ? e.message : String(e)}` }); return null }
  }
  const removalSizesOf = async (targets: RemovalTarget[]): Promise<RemovalSizes> => removalSizes({ files, directory, brewPairs }, await revisions.published(), targets)
  const runBatch = (batch: RemovalBatch): Promise<{ done: string[] }> => executeBatch({
    impactAt, operations, brewSetOf,
    removeParts: (parts, handle) => removeParts({ db, revisions, operations, tasks, directory, brewSetOf, removeBrews: (view, setId, ids) => service.deleteBrewsInView(setId, ids, view), afterDelete: async (_id, previous) => { if (previous) service.retire(previous); scoped.reset() } }, parts, handle),
  }, batch)
  const removalExecuteMany = async (batch: RemovalBatch): Promise<{ done: string[]; reclaim: ReclaimReport | null }> => {
    let done: { done: string[] }
    try { done = await runBatch(batch) } catch (e) {
      // 分步执行时前一步已经卸掉的部分也回收
      if ((e as { done?: string[] }).done?.length) await reclaimAfter()
      throw e
    }
    return { ...done, reclaim: await reclaimAfter() }
  }
  const removalExecute = async (impact: RemovalImpact): Promise<unknown> => {
    const target = impact.target
    if (target.kind !== 'official' || !target.setIds) return removalExecuteMany(mergeImpacts([target], [impact]))
    const view = await revisions.published()
    const fresh = await impactAt(view, target)
    if (fresh.plan.fingerprint !== impact.plan.fingerprint) throw new Error('资料或引用已经变化，请重新预览删除影响')
    const targets = target.setIds.map((setId) => ({ ...target, setId, setIds: undefined }))
    return removalExecuteMany(mergeImpacts(targets, await Promise.all(targets.map((t) => impactAt(view, t)))))
  }
  const entryChangeImpact: Backend['entryChangeImpact'] = (setId, refs) => impactOfEntries({ db: opts.db, manage: scoped.manage }, setId, refs)
  const houseExistingOf: Backend['houseExisting'] = (c, refs) => houseExisting({ houseNow: (cc, t) => custom.houseNow(cc, t), impact: entryChangeImpact }, c, refs)
  const types: Backend['cards']['types'] = (rule, codeSet) => cardTypes({ pluginRoot, files, scoped, db, revisions, container }, rule, codeSet)
  const cards: Backend['cards'] = { types, fields: (rule, type, codeSet) => cardFields({ types, fields: (cs, p) => custom.fields(cs, p), plan: (cs, p) => custom.formPlan(cs, p) }, rule, type, codeSet) }
  const people = new KernelPeople({ runtime: kernel, saves: kernelSave })
  const importFlow = new KernelImportFlow({ runtime: kernel, people })
  const views = new KernelViews({ db: opts.db, saves: kernelSave, people, runtime: kernel, appVersion: __APP_VERSION__, dataVersion: async () => { const v = await revisions.published(); return v.published && !v.legacy ? { view: v.id } : dataVersion(v) }, overrides: scopedCurrentOverrides(scoped), libraryStamp: async () => `${(await revisions.published()).id}:${scoped.displayVersion}` })
  const aiTexts = new Map<string, AiTexts>()
  const aiPersist = new AiPersist(db.derived, __APP_VERSION__)
  const aiStamp = async (): Promise<string> => `${(await revisions.published()).id}:${scoped.displayVersion}`
  const ai: Backend['ai'] = {
    pool: async (ownerKey, data) => savePool(data, await kernel.mapRef(ownerKey)),
    texts: (ownerKey) => {
      let t = aiTexts.get(ownerKey)
      if (!t) {
        t = new AiTexts({
          fetch: async (refs) => scoped.fetch((await campaignOf(ownerKey)).library, refs),
          render: async (ref, item) => (await (await service.frameOf(getSource(ref.set).codeSet)).call('aiMarkdown', ref.prop, item)) as AiRendered,
          stamp: aiStamp,
          persist: { store: aiPersist, prefix: `${AI_PERSIST_PREFIX}text:${ownerKey}:` },
        })
        aiTexts.set(ownerKey, t)
      }
      return t
    },
    candidates: async (ownerKey, kinds) => {
      const c = (await campaignOf(ownerKey)).library
      const byKind: Record<string, number> = {}
      for (const prop of kinds) byKind[prop] = (await scoped.query(c, prop)).length
      const total = Object.values(byKind).reduce((a, b) => a + b, 0)
      return { byKind, total, delay: estimateDelay(total) }
    },
    book: async (b) => {
      if (b.prop === 'document') {
        const doc = await documents.get(getSource(b.set), b.id) as { data?: unknown[]; name?: string }
        return bookOutline(b, doc.name ?? b.id, Array.isArray(doc.data) ? doc.data : [])
      }
      const corpus = await service.corpus(b.set, b.prop, b.id) as Record<string, { data?: unknown[]; name?: string; contents?: Parameters<typeof bookOutline>[3] } | undefined>
      const meta = corpus[b.prop]
      const data = corpus[`${b.prop}Data`]?.data
      if (!Array.isArray(data)) throw new Error(`这本书没有正文：${b.set}/${b.prop}/${b.id}`)
      return bookOutline(b, meta?.name ?? b.id, data, meta?.contents)
    },
    books: async (ownerKey) => {
      // 和全库搜索同一条路（library/scoped-search.ts）：作者书目索引（官方 books.json / adventures.json + 自制里的书）→ 逐本按本战役能不能看到筛
      const c = (await campaignOf(ownerKey)).library
      const official = officialSourceOf(c.codeSet).id
      const index = await links.corpusIndex(c.codeSet)
      const out: BookChoice[] = []
      const seen = new Set<string>()
      for (const prop of ['book', 'adventure']) for (const [hash, providers] of index.get(prop) ?? []) for (const p of providers) {
        const set = p.set ?? official
        const v = await scoped.viewFor(c, { set, prop, hash }, p.source)
        if (!v.visible) continue
        const b = { set, prop, id: p.id }
        const nodeId = bookNodeId(b)
        if (seen.has(nodeId)) continue
        seen.add(nodeId)
        out.push({ ...b, name: p.name ?? p.id, nodeId })
      }
      return out
    },
    renderEntries: async (set, entries) => String(await (await service.frameOf(getSource(set).codeSet)).call('aiEntries', entries) ?? ''),
    rolls: async (codeSet, dice, tables) => (await (await service.frameOf(codeSet)).call('aiRolls', dice, tables)) as AiRollsOut,
    library: async (ownerKey, kinds) => {
      const c = (await campaignOf(ownerKey)).library
      const out: Array<{ ref: EntryRef; prop: string; name: string }> = []
      for (const prop of kinds) for (const row of await scoped.query(c, prop)) {
        if (!row.visible) continue
        const name = (row.item as { name?: unknown } | null)?.name
        out.push({ ref: row.ref, prop, name: typeof name === 'string' ? name : row.ref.hash })
      }
      return out
    },
    person: async (ownerKey, actorId, zones, fingerprint) => {
      // 给了指纹（存档里这个人）= 跨刷新留着：这个人、库版本、分块登记都没变就不再导出
      const key = `${AI_PERSIST_PREFIX}person:${ownerKey}:${actorId}`
      const fp = fingerprint === undefined ? null : JSON.stringify([fingerprint, await aiStamp(), zones])
      if (fp !== null) {
        const saved = (await aiPersist.getMany([key], fp)).get(key)
        if (saved) return saved as AiSheetOut
      }
      const out = await people.aiSheet(ownerKey, actorId, aiSheetPlan(zones))
      if (out.status !== 'complete') throw new Error(out.error ?? `人物导出没完成（${out.status}）`)
      if (fp !== null) aiPersist.putMany([{ key, value: out.result }], fp)
      return out.result as AiSheetOut
    },
  }
  return { library, texts: service.texts, kernel, kernelSave, people, importFlow, views, starter, transfer, removalImpact, entryChangeImpact, houseExisting: houseExistingOf, removalExecute, removalImpactMany, removalExecuteMany, removalSizes: removalSizesOf, reclaim, cards, ai }
}
