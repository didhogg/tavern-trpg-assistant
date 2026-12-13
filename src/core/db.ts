import Dexie, { type Table } from 'dexie'
import type { SaveSlot, Workspace } from '../schemas/campaign'
import type { MapBaseRecord, MapObjectRecord, MapVersionRecord, MapWorkRecord } from './map/library/records'
import { refsChange } from './map/library/records'
import { layerVersions } from './map/library/migrate-layers'

export interface BlobRecord {
  hash: string
  bytes: Uint8Array
  mime: string
  size: number
  createdAt: number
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
    for (const [table, field] of [[this.workspaces, 'data'], [this.saves, 'snapshot']] as const) {
      ;(table as Table<Record<string, unknown>, string>).hook('creating', (_key, obj) => { obj.mapRefs = refsChange({ [field]: obj[field] }, {}, field) ?? [] })
      ;(table as Table<Record<string, unknown>, string>).hook('updating', (mods, _key, obj) => {
        const next = refsChange(mods as Record<string, unknown>, obj, field)
        return next ? { mapRefs: next } : undefined
      })
    }
  }

  async getMeta<T>(key: string): Promise<T | undefined> {
    return (await this.meta.get(key))?.value as T | undefined
  }

  async setMeta(key: string, value: unknown): Promise<void> {
    await this.meta.put({ key, value })
  }
}
