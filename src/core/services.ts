import { createBackend, type Backend, type BackendOptions } from './backend'
import { TrpgDatabase, DEFAULT_DB_NAME } from './db'
import { CampaignService, type CampaignDeps } from './saves/campaign'
import { backgroundSaves, type BackgroundSave } from './saves/background'
import { WindowLock } from './windowLock'
import { AssetUrls } from './files/asset-urls'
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
  /** 【库】、结算内核、内核存档：界面只从这里取。 */
  backend: Backend
  /** 存档缺包（存档页 ⚠，saves/missing-packs.ts）：读档前检查的结果按版本记住。 */
  missingPacks: SaveMissingPacks
  /** 全局地图库（P8-L0）：不可变底本版本、地图库草稿、谁在用。 */
  mapLibrary: MapLibrary
  /** 地图原件的读取（P8-F F3）：读取后台线程（整个插件一个，用到才起）+ 各战役共用的读取缓存。没有后台线程的环境（单元测试）= 没有。 */
  mapContent?: MapContentService
}

/** 创建一套服务；界面与测试都经它取得数据库、存档服务与后端（【库】、结算内核、内核存档）。 */
export function createServices(opts: {
  dbName?: string
  now?: () => number
  rules?: RuleRegistry
  campaign?: Partial<CampaignDeps>
  backend?: Pick<BackendOptions, 'pluginRoot' | 'container' | 'libraryDbName'>
} = {}): Services {
  const now = opts.now ?? Date.now
  const rules = opts.rules ?? createRuleRegistry()
  const db = new TrpgDatabase(opts.dbName ?? DEFAULT_DB_NAME)
  const backgroundSave = typeof Worker === 'undefined' || opts.now || opts.campaign
    ? undefined : backgroundSaves(opts.backend?.pluginRoot ?? new URL('../', import.meta.url), db.name)
  const campaign = new CampaignService(db, { rules, now, background: backgroundSave, ...opts.campaign })
  const backend = createBackend({ db, campaign, rules, now, backgroundSave, ...opts.backend })
  const missingPacks = new SaveMissingPacks({ db, checkSave: (id) => backend.kernelSave.checkSave(id), libraryVersion: async () => (await backend.library.currentView()).id })
  const mapContent = typeof Worker === 'undefined' ? undefined
    : new MapContentService({ dbName: db.name, worker: new URL('dist/map-reader-worker.js', opts.backend?.pluginRoot ?? new URL('../', import.meta.url)), hasAsset: async (hash) => (await db.blobs.where('hash').equals(hash).count()) > 0 })
  return { db, rules, campaign, backgroundSave, assets: new AssetUrls(db, now), lock: new WindowLock(), now, backend, missingPacks, mapLibrary: new MapLibrary(db, now), ...(mapContent ? { mapContent } : {}) }
}
