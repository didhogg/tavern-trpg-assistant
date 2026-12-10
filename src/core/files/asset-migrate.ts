// 把旧数据里内嵌的 data:image 图片挪进图片表（P7-6，asset-ref.ts）。在存档后台线程里跑（workspace-worker.ts），主线程不卡；
// 没有后台线程的环境（测试）直接调用。每条记录一个短事务：读最新的 → 换出 → 写回，和正常写入按 IndexedDB 的事务顺序排队。
//   workspaces：每次启动都查一遍（条数少），和它的当前存档一起换，「有没有未保存改动」保持原样；
//   saves：其余存档一次性换完，记一个标记，之后不再扫（新导入的旧文件在导入时换，transfer/importer.ts）。
import type { BlobRecord, TrpgDatabase } from '../db'
import type { SaveSlot, Workspace } from '../../schemas/campaign'
import { snapshotHash } from '../saves/helpers'
import { externalizeImages } from './asset-ref'

export type AssetScope = 'workspaces' | 'saves'
const SAVES_DONE = 'assets-migrated:saves:v1'

async function putRecords(db: TrpgDatabase, records: BlobRecord[]): Promise<void> {
  for (const record of records) if (!(await db.blobs.get(record.hash))) await db.blobs.put(record)
}

/** 换出一个存档；交回换出后的存档（没内嵌图片 = null）。在调用方的事务里用。 */
async function migrateSave(db: TrpgDatabase, save: SaveSlot, now: number): Promise<SaveSlot | null> {
  const out = externalizeImages(save.snapshot, now)
  if (!out.changed) return null
  await putRecords(db, out.records)
  return { ...save, snapshot: out.value, hash: snapshotHash(out.value) }
}

/** 换出一份当前数据和它的当前存档。原来两边一致（已保存）就仍一致；原来有未保存改动就仍有。 */
async function migrateWorkspace(db: TrpgDatabase, ownerKey: string, now: number): Promise<boolean> {
  return db.transaction('rw', [db.workspaces, db.saves, db.blobs], async () => {
    const ws = await db.workspaces.get(ownerKey) as Workspace | undefined
    if (!ws) return false
    const out = externalizeImages(ws.data, now)
    const save = ws.currentSaveId ? await db.saves.get(ws.currentSaveId) : undefined
    const savedNext = save ? await migrateSave(db, save, now) : null
    if (!out.changed && !savedNext) return false
    await putRecords(db, out.records)
    const savedHash = save && savedNext && ws.savedHash === save.hash ? savedNext.hash : ws.savedHash
    if (savedNext) await db.saves.put(savedNext)
    await db.workspaces.put({ ...ws, data: out.value, savedHash })
    return true
  })
}

/** 交回这次换了几条记录。 */
export async function migrateAssets(db: TrpgDatabase, scope: AssetScope, now: () => number): Promise<number> {
  let changed = 0
  if (scope === 'workspaces') {
    for (const key of await db.workspaces.toCollection().primaryKeys()) if (await migrateWorkspace(db, String(key), now())) changed++
    return changed
  }
  if (await db.getMeta(SAVES_DONE)) return 0
  for (const id of await db.saves.toCollection().primaryKeys()) {
    const done = await db.transaction('rw', [db.saves, db.blobs], async () => {
      const save = await db.saves.get(String(id))
      const next = save ? await migrateSave(db, save, now()) : null
      if (next) await db.saves.put(next)
      return !!next
    })
    if (done) changed++
  }
  await db.setMeta(SAVES_DONE, { at: now(), changed })
  return changed
}
