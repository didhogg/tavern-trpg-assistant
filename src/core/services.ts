import { createBackend, type Backend, type BackendOptions } from './backend'
import { TrpgDatabase, DEFAULT_DB_NAME } from './db'
import { fileStoreOf } from './files/file-store'
import { sweepExploredMaps, sweepPendingFiles } from './files/blob-refs'
import type { HostBlobStore } from '../host/types'
import { CampaignService, type CampaignDeps } from './saves/campaign'
import { backgroundSaves, type BackgroundSave } from './saves/background'
import { WindowLock } from './windowLock'
import { AssetUrls } from './files/asset-urls'
import { AssetCenter } from './assets/center'
import { AssetManager } from './assets/manage'
import { AssetOps } from './assets/ops'
import { BuiltinDiffStore } from './assets/builtin/diffs'
import { AssetRecovery } from './assets/recover'
import { AssetCatalog } from './assets/catalog'
import { AssetTargets } from './assets/target'
import { sourceKey } from './assets/records'
import { systemAssetSpecs } from '../rules/system-modules'
import { creatureTypesOf } from '../rules/creature-types'
import { SaveMissingPacks } from './saves/missing-packs'
import { MapLibrary } from './map/library/service'
import { MapContentService } from './map/content/service'
import { createRuleRegistry } from '../rules'
import type { RuleRegistry } from '../rules/registry'

export const APP_VERSION: string = __APP_VERSION__

export interface Services {
  db: TrpgDatabase
  rules: RuleRegistry
  campaign: CampaignService
  lock: WindowLock
  now: () => number
  backgroundSave?: BackgroundSave
  /** 存档图片（头像）：图片表地址 ↔ 能显示的地址（files/asset-urls.ts）。 */
  assets: AssetUrls
  /** 我的素材（P8-ASSET-1）：选 → 用、存到我的素材、最近用过。 */
  assetCenter: AssetCenter
  /** 我的素材的整理（批量、分类）与在线恢复（P8-ASSET-2）。 */
  assetManager: AssetManager
  assetRecovery: AssetRecovery
  /** 素材目录（返修 §0.3-2）：素材页 / 选择器 / 添加页 / 批量移动共用的「列子项 / 查节点及后代」。 */
  assetCatalog: AssetCatalog
  /** 统一添加 / 移动写入：目标解析、批量预览、校验、写入（返修 §0.3-5）。 */
  assetTargets: AssetTargets
  /** 删除 / 改名 / 改用途设置（我加的和内置图标同一个接口，6 秒可撤销）。 */
  assetOps: AssetOps
  /** 【库】、结算内核、内核存档：界面只从这里取。 */
  backend: Backend
  /** 存档缺包（存档页 ⚠，saves/missing-packs.ts）：读档前检查的结果按版本记住。 */
  missingPacks: SaveMissingPacks
  /** 全局地图库（P8-L0）：不可变底本版本、地图库草稿、谁在用。 */
  mapLibrary: MapLibrary
  /** 地图原件的读取（P8-F F3）：读取后台线程（整个插件一个，用到才起）+ 各战役共用的读取缓存。没有后台线程的环境（单元测试）= 没有。 */
  mapContent?: MapContentService
}

/** 后台线程写完、回话之前先记一笔：接着读的人一定读到新的（跨线程通知可能晚到）。 */
const noted = (db: TrpgDatabase, save: BackgroundSave): BackgroundSave => async (ownerKey, action) => {
  try { return await save(ownerKey, action) } finally { if (action.kind !== 'dirty') db.workspaceWrites++ }
}

/** 创建一套服务；界面与测试都经它取得数据库、存档服务与后端（【库】、结算内核、内核存档）。 */
export function createServices(opts: {
  dbName?: string
  now?: () => number
  rules?: RuleRegistry
  campaign?: Partial<CampaignDeps>
  backend?: Pick<BackendOptions, 'pluginRoot' | 'container' | 'libraryDbName'>
  /** 宿主专用存储（TauriTavern）：有没有在起服务时定一次；不给 = 文件全部留在浏览器库。 */
  hostFiles?: HostBlobStore | null | Promise<HostBlobStore | null>
} = {}): Services {
  const now = opts.now ?? Date.now
  const rules = opts.rules ?? createRuleRegistry()
  const db = new TrpgDatabase(opts.dbName ?? DEFAULT_DB_NAME)
  const files = fileStoreOf(db)
  files.connect(opts.hostFiles ?? null)
  void sweepPendingFiles(db, now()).catch((error: unknown) => console.error('[trpg-assistant] 清理上次没收尾的文件失败', error))
  // 没人用的旧探索图：每次打开插件闲时清一次
  if (typeof window !== 'undefined') setTimeout(() => void sweepExploredMaps(db).catch((error: unknown) => console.error('[trpg-assistant] 旧探索图没清掉', error)), 60_000)
  const backgroundSave = typeof Worker === 'undefined' || opts.now || opts.campaign
    ? undefined : noted(db, backgroundSaves(opts.backend?.pluginRoot ?? new URL('../', import.meta.url), db.name))
  const campaign = new CampaignService(db, { rules, now, background: backgroundSave, ...opts.campaign })
  const backend = createBackend({ db, campaign, rules, now, backgroundSave, ...opts.backend })
  const missingPacks = new SaveMissingPacks({ db, checkSave: (id) => backend.kernelSave.checkSave(id), libraryVersion: async () => (await backend.library.currentView()).id })
  const mapContent = typeof Worker === 'undefined' ? undefined
    : new MapContentService({ dbName: db.name, db, worker: new URL('dist/map-reader-worker.js', opts.backend?.pluginRoot ?? new URL('../', import.meta.url)), hasAsset: async (hash) => (await db.blobs.where('hash').equals(hash).count()) > 0 })
  const assetCenter = new AssetCenter(db, { now, probe: probeImage })
  const assetRecovery = new AssetRecovery(assetCenter, db)
  const builtinDiffs = new BuiltinDiffStore(db)
  const assetManager = new AssetManager(db, now, undefined, builtinDiffs, async (c) => { assetCenter.store.holdForUndo(c); await assetCenter.recent.forgetCard(c.id) })
  const libImages = backend.library.images
  const assetCatalog = new AssetCatalog({
    store: assetCenter.store,
    systems: systemAssetSpecs(),
    dynamic: {
      // 生物类型：读这个体系的种族格式表（和人物特征页同一份），不依赖有没有当前战役
      creatureTypes: async ({ codeSet, system }) => {
        const rule = system.ruleFor ?? rules.list().find((r) => r.family === system.family)?.id
        return codeSet && rule ? creatureTypesOf(backend.library.custom, codeSet, rule) : []
      },
    },
    library: {
      images: { sets: libImages.sets, categories: libImages.categories, books: libImages.books, bookCounts: libImages.bookCounts, bookNames: libImages.bookNames, ofBook: libImages.ofBook, entryTypes: (codeSet) => backend.library.custom.entryTypes(codeSet) },
      defaultCodeSet: async () => { for (const cs of ['cn', 'en']) if ((await libImages.sets(cs).catch(() => [])).length) return cs; return null },
      savedKeys: async () => new Set((await assetCenter.store.all()).flatMap((c) => (c.source.kind === 'library' ? [sourceKey(c.source) ?? ''] : []))),
    },
    missing: (cards) => assetRecovery.missingFiles(cards),
    builtinOverlay: builtinDiffs.overlay,
    recent: (use) => assetCenter.recent.list(use),
    now,
  })
  return { db, rules, campaign, backgroundSave, assets: new AssetUrls(db, now), assetCenter, assetManager, assetRecovery, assetCatalog, assetTargets: new AssetTargets({ catalog: assetCatalog, center: assetCenter, manager: assetManager }), assetOps: new AssetOps({ center: assetCenter, diffs: builtinDiffs }), lock: new WindowLock(), now, backend, missingPacks, mapLibrary: new MapLibrary(db, now), ...(mapContent ? { mapContent } : {}) }
}

/** 图能不能显示（读不到字节时区分「只是不让读」和「真打不开」）：用 <img> 试一下，15 秒没动静算打不开。 */
function probeImage(url: string): Promise<boolean> {
  if (typeof Image === 'undefined') return Promise.resolve(false)
  return new Promise((resolve) => {
    const img = new Image()
    const done = (ok: boolean): void => { clearTimeout(timer); img.onload = img.onerror = null; resolve(ok) }
    const timer = setTimeout(() => done(false), 15_000)
    img.onload = () => done(true)
    img.onerror = () => done(false)
    img.src = url
  })
}
