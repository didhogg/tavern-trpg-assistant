import Dexie, { RangeSet, type Table } from 'dexie'
import type { SaveSlot, Workspace } from '../schemas/campaign'
import type { MapBaseRecord, MapObjectRecord, MapVersionRecord, MapWorkRecord } from './map/library/records'
import { refsChange } from './map/library/records'
import { layerVersions } from './map/library/migrate-layers'
import type { AssetCard, AssetCategory } from './assets/records'

export interface BlobRecord {
  hash: string
  /** 存在浏览器库的字节；存在宿主数据文件夹的没有这一项、有 file（files/file-store.ts）。 */
  bytes?: Uint8Array
  file?: string
  mime: string
  size: number
  createdAt: number
  /** 插件自己生成、可以自动清掉的文件（探索图）；用户导入的没有这一项。 */
  tag?: 'explored'
}

export interface MetaRecord {
  key: string
  value: unknown
}

export const DEFAULT_DB_NAME = 'tavern-trpg-assistant'

/**
 * 用户数据库：战役当前数据、存档、图片、设置。条目数据不在这里，在独立的【库】数据库（src/library/db.ts）。
 * 第 3 版（D2-P2 B2-9 旧格式退役，2026-11-07）：删掉旧扩展包的四张表；旧战役、存档、图片是旧格式时代的测试数据，
 * 驾驶员定为不迁移，一并清空（设置与备份提醒状态保留）。
 */
export class TrpgDatabase extends Dexie {
  blobs!: Table<BlobRecord, string>
  workspaces!: Table<Workspace, string>
  saves!: Table<SaveSlot, string>
  meta!: Table<MetaRecord, string>
  /** 地图库（P8-L0）：条目按内容摘要存一份；版本 = 清单；底本 = 一张图；地图库空间的草稿。 */
  mapObjects!: Table<MapObjectRecord, string>
  mapVersions!: Table<MapVersionRecord, string>
  mapBases!: Table<MapBaseRecord, string>
  mapWork!: Table<MapWorkRecord, string>
  /** 我的素材（P8-ASSET-1）：素材卡与每个用途的分类。文件字节仍在 blobs，卡只写 trpg-asset 地址。 */
  assetCards!: Table<AssetCard, string>
  assetCategories!: Table<AssetCategory, string>

  constructor(name: string = DEFAULT_DB_NAME) {
    super(name)
    // 第 1、2 版只留表结构声明，让老用户的数据库能按顺序升上来
    this.version(1).stores({
      packs: 'id, ruleId, kind, name',
      entries: '[packId+entryId], packId, [ruleId+type]',
      searchIndex: 'packId',
      assets: '[packId+path], packId',
      workspaces: 'ownerKey, ruleId',
      saves: 'id, [ownerKey+ruleId], ruleId, kind, deletedAt',
      meta: 'key',
    })
    this.version(2).stores({
      packs: 'id, ruleId, category, name',
      entries: '[packId+entryId], packId, [ruleId+type]',
      searchIndex: 'packId',
      assets: null,
      blobs: 'hash',
      workspaces: 'ownerKey, ruleId',
      saves: 'id, [ownerKey+ruleId], ruleId, kind, deletedAt',
      packTrash: 'id',
      meta: 'key',
    })
    this.version(3)
      .stores({ packs: null, entries: null, searchIndex: null, packTrash: null })
      .upgrade(async (tx) => {
        await tx.table('workspaces').clear()
        await tx.table('saves').clear()
        await tx.table('blobs').clear()
      })
    // 第 4 版（P8-L0 地图库）：只新增表和索引，旧表不动。
    //   mapRefs = 这一行（当前数据 / 存档）用了哪些底本版本，由下面的写入钩子从 map.refs 自动算，删底本前按它查谁在用（补充第 5 条）。
    this.version(4).stores({
      workspaces: 'ownerKey, ruleId, *mapRefs',
      saves: 'id, [ownerKey+ruleId], ruleId, kind, deletedAt, *mapRefs',
      mapObjects: 'hash',
      mapVersions: 'id, map',
      mapBases: 'map',
      mapWork: 'key',
    })
    // 第 5 版（P8-L1，驾驶员 12-14）：地图版本改成「原始版本 + 覆盖层」。每张图的第 1 版当原始版本；后面的版本换成覆盖层，版本 id 不变（存档引用不用改）。
    this.version(5)
      .stores({})
      .upgrade(async (tx) => { await layerVersions(tx.table('mapBases'), tx.table('mapVersions'), tx.table('mapObjects')) })
    // 第 6 版（P8-ASSET-1，驾驶员批）：只新增两张表，旧表一个不动、不需要迁移函数。
    //   useKeys 是从 uses 派生的多值索引，只能由 AssetStore 写入时生成（直接 put 一行 uses 不会自动出 useKeys）。
    //   回装旧版本：旧代码能打开这个库、读写旧表，但不认识素材卡对文件的占用——所以文件保护（core/files/blob-refs.ts）和这两张表一起保留，回退只回退业务功能。
    this.version(6).stores({
      assetCards: 'id, usedAt, createdAt, *useKeys',
      assetCategories: 'id, use',
    })
    for (const [table, field] of [[this.workspaces, 'data'], [this.saves, 'snapshot']] as const) {
      ;(table as Table<Record<string, unknown>, string>).hook('creating', (_key, obj) => { obj.mapRefs = refsChange({ [field]: obj[field] }, {}, field) ?? [] })
      ;(table as Table<Record<string, unknown>, string>).hook('updating', (mods, _key, obj) => {
        const next = refsChange(mods as Record<string, unknown>, obj, field)
        return next ? { mapRefs: next } : undefined
      })
    }
    // 当前战役一有写入就记一笔：本窗口写（钩子）、别的窗口和后台线程写（Dexie 的跨页通知）
    const touched = (): void => { this.workspaceWrites++ }
    this.workspaces.hook('creating', touched); this.workspaces.hook('updating', touched); this.workspaces.hook('deleting', touched)
    const part = `idb://${this.name}/workspaces/`
    Dexie.on('storagemutated', (parts) => { if (!this.quiet.delete(parts) && (parts[part] || parts[part + ':dels'])) touched() })
  }

  /** 当前战役写过几次（只增；自己这一页算的）。没变 = 上次读出来的还能用，不用把整份战役连地图重读一遍。 */
  workspaceWrites = 0
  /** 自己这一页刚写的、没动结算那一段的几次（按改动记录认），不用作废上次读出来的。 */
  private readonly quiet = new Set<unknown>()

  /**
   * 整份换上当前战役。不走 Dexie 的 put：带钩子的 put 会先把旧的整份读出来逐项比对，大战役每走一格棋子都要几百毫秒。
   * 钩子做的两件事（mapRefs 索引、通知别的窗口）这里照做。sameKernel = 和盘上那份比，人物、选书、战役名都没动。
   */
  async replaceWorkspace(ws: Workspace, sameKernel = false): Promise<void> {
    const row = { ...ws, mapRefs: refsChange({ data: ws.data }, {}, 'data') ?? [] }
    await this.transaction('rw', this.workspaces, (tx) => new Dexie.Promise<void>((done, fail) => {
      const idb = tx.idbtrans as IDBTransaction & { mutatedParts?: unknown }, parts = { [`idb://${this.name}/workspaces/`]: new RangeSet(ws.ownerKey) }
      const put = idb.objectStore('workspaces').put(row)
      idb.mutatedParts = parts
      if (sameKernel) { this.quiet.add(parts); idb.addEventListener('abort', () => this.quiet.delete(parts)) } else this.workspaceWrites++
      put.onsuccess = () => done()
      put.onerror = () => fail(put.error)
    }))
  }

  async getMeta<T>(key: string): Promise<T | undefined> {
    return (await this.meta.get(key))?.value as T | undefined
  }

  async setMeta(key: string, value: unknown): Promise<void> {
    await this.meta.put({ key, value })
  }
}
