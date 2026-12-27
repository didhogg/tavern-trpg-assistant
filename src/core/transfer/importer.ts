import type { TrpgDatabase } from '../db'
import { uuid as defaultUuid } from '../ids'
import { fileStoreOf, type FileBatch } from '../files/file-store'
import { deleteUnreferencedBlobs } from '../files/blob-refs'
import type { CampaignService, Owner } from '../saves/campaign'
import type { MapLibrary } from '../map/library/service'
import { settingsSchema, type SaveSlot } from '../../schemas/campaign'
import type { RecognizedSaveFile } from './saveFile'
import type { BackupLibraryAdapter } from './exporter'
import type { BlobRecord } from '../db'
import { externalizeImages } from '../files/asset-ref'
import { snapshotHash } from '../saves/helpers'
import { importAssetBundle, type ImportOutcome } from '../assets/bundle'

export interface ImportItem {
  save: SaveSlot
  selectable: boolean
  /** 不可选时的原因，如"规则未安装"。 */
  reason?: string
}

/** 导入窗口的存档列表：所属规则未安装的存档不可选。 */
export function describeSaveFile(rec: RecognizedSaveFile, hasRule: (ruleId: string) => boolean): ImportItem[] {
  return rec.saves.map((save) => (hasRule(save.ruleId) ? { save, selectable: true } : { save, selectable: false, reason: '规则未安装' }))
}

export interface ImportDeps {
  db: TrpgDatabase
  campaign: CampaignService
  now: () => number
  hasRule: (ruleId: string) => boolean
  /** 可选：问【库】这些作者条目还在不在；不给就只报依赖数量，不冒充"都齐"。 */
  checkRefs?: (refs: Array<{ set: string; prop: string; hash: string }>) => Promise<Array<{ ok: boolean; ref: { set: string; prop: string; hash: string }; reason?: string }>>
  /** 可选：完整备份的【库】恢复（自制/范围/房规）。 */
  library?: BackupLibraryAdapter
  /** 地图库（P8-L0）：文件里带的底本版本按版本身份去重收下。 */
  mapLibrary?: MapLibrary
  uuid?: () => string
}

export interface ImportResult {
  imported: number
  skipped: number
  dependencies: number
  missing: Array<{ ref: { set: string; prop: string; hash: string }; reason: string }>
  /** 没提供 checkRefs 时为 true：依赖清单没有核对。 */
  dependenciesUnchecked: boolean
  /** 完整备份的【库】恢复结果；单个存档为 null。 */
  library: { brews: number; scopes: number; houseRules: number; errors: string[] } | null
  /** 完整备份里的我的素材导入结果（同一张卡冲突默认两张都留）；备份里没有素材时没有这一项。 */
  assets?: ImportOutcome
}

function importedName(name: string, taken: Set<string>): string {
  if (!taken.has(name)) return name
  const first = `${name}（导入）`
  if (!taken.has(first)) return first
  for (let n = 2; ; n++) {
    const candidate = `${name}（导入 ${n}）`
    if (!taken.has(candidate)) return candidate
  }
}

/**
 * 导入存档。
 * - 单个存档文件：作为当前卡的新存档，重名加"（导入）"；
 * - 完整备份·合并：只添加尚不存在的存档与当前数据；
 * - 完整备份·覆盖：先记下各卡当前数据，用备份替换已安装规则的全部存档、当前数据与设置，再把记下的数据写成"恢复备份前"自动存档。
 */
/**
 * 旧文件里内嵌的头像图片（data:image）换成图片表地址再存（P7-6，files/asset-ref.ts）：存档摘要跟着换后的内容重算；
 * 当前数据原来和它的存档一致（已保存）就仍一致。
 */
function withoutInlineImages(rec: RecognizedSaveFile, now: number): { saves: SaveSlot[]; workspaces: RecognizedSaveFile['workspaces']; images: BlobRecord[] } {
  const images = new Map<string, BlobRecord>()
  const slim = <T>(value: T): T => { const out = externalizeImages(value, now); for (const r of out.records) images.set(r.hash, r); return out.value }
  const rehashed = new Map<string, string>()
  const saves = rec.saves.map((save) => {
    const snapshot = slim(save.snapshot)
    if (snapshot === save.snapshot) return save
    const hash = snapshotHash(snapshot)
    rehashed.set(save.hash, hash)
    return { ...save, snapshot, hash }
  })
  const workspaces = rec.workspaces.map((ws) => {
    const data = slim(ws.data)
    const savedHash = rehashed.get(ws.savedHash) ?? ws.savedHash
    return data === ws.data && savedHash === ws.savedHash ? ws : { ...ws, data, savedHash }
  })
  return { saves, workspaces, images: [...images.values()] }
}

export async function importSaves(deps: ImportDeps, rec: RecognizedSaveFile, opts: { owner: Owner; selectedIds: string[]; mode?: 'merge' | 'overwrite' }): Promise<ImportResult> {
  // 文件排在最前面逐份存：坏一份就停，这时【库】、地图底本、素材和存档都还没动
  const files = fileStoreOf(deps.db).batch()
  try {
    const out = await writeImport(deps, rec, opts, files)
    await files.commit()
    return out
  } catch (e) {
    await files.rollback((hashes) => deleteUnreferencedBlobs(deps.db, hashes, { pendingToo: true }))
    throw e
  }
}

async function writeImport(deps: ImportDeps, rec: RecognizedSaveFile, opts: { owner: Owner; selectedIds: string[]; mode?: 'merge' | 'overwrite' }, files: FileBatch): Promise<ImportResult> {
  const { db, campaign } = deps
  const makeId = deps.uuid ?? defaultUuid
  const { saves, workspaces, images } = withoutInlineImages(rec, deps.now())
  const usable = saves.filter((s) => deps.hasRule(s.ruleId))
  const selected = new Set(opts.selectedIds)
  let imported = 0
  const dependencies = rec.manifest.dependencies ?? []
  const store = fileStoreOf(db)
  for (const [hash, source] of rec.blobs) {
    if (await store.has(hash)) continue
    const got = await source.read()
    await files.put(got.bytes, got.mime, { hash, createdAt: deps.now() })
  }
  for (const image of images) await files.put(image.bytes!, image.mime, { hash: image.hash, createdAt: image.createdAt })
  // 完整备份：先恢复【库】（自制/范围/房规），再恢复存档；官方数据不进备份，下面按依赖清单报缺。
  const library = rec.type === 'backup' && deps.library && Object.keys(rec.libraryFiles).length
    ? await deps.library.importFiles(rec.libraryFiles) : null
  // 地图底本：版本身份一样的不重复存，本机没有的接在那张底本后面（补充第 3 条）；完整备份覆盖导入时地图库草稿也恢复
  if (rec.maps && deps.mapLibrary) await deps.mapLibrary.absorb(rec.maps)
  if (rec.type === 'backup' && rec.mapWork && deps.mapLibrary && (opts.mode === 'overwrite' || (await deps.mapLibrary.work()).rev === 0)) {
    await db.mapWork.put({ ...rec.mapWork, key: 'library', rev: (await deps.mapLibrary.work()).rev + 1, updatedAt: deps.now() })
  }
  const assets = rec.assets ? await importAssetBundle(db, { ...rec.assets, blobs: rec.blobs }, { fallback: 'both', now: deps.now, newId: makeId }) : undefined
  const checked = deps.checkRefs ? await deps.checkRefs(dependencies) : []
  const missing = checked.filter((row) => !row.ok).map((row) => ({ ref: row.ref, reason: row.reason ?? 'missing' }))
  const dependenciesUnchecked = !deps.checkRefs

  return db.transaction('rw', [db.saves, db.workspaces, db.meta, db.blobs], async () => {
    await files.assertPresent()
    if (rec.type === 'save') {
      for (const save of usable.filter((s) => selected.has(s.id))) {
        const taken = await campaign.manualNames(opts.owner.ownerKey, save.ruleId)
        const now = deps.now()
        const { deletedAt: _d, autoReason: _a, branchedFrom: _b, campaignId: _c, ...rest } = save // 导入的单个存档 = 新战役，编号按它自己算
        await db.saves.put({ ...rest, id: makeId(), ownerKey: opts.owner.ownerKey, ownerLabel: opts.owner.ownerLabel, kind: 'manual', name: importedName(save.name, taken), createdAt: now, updatedAt: now })
        imported++
      }
      return { imported, skipped: rec.saves.length - imported, dependencies: dependencies.length, missing, dependenciesUnchecked, library, ...(assets ? { assets } : {}) }
    }

    const overwrite = opts.mode === 'overwrite'
    const usableWorkspaces = workspaces.filter((w) => deps.hasRule(w.ruleId))
    const before = overwrite ? (await db.workspaces.toArray()).filter((w) => deps.hasRule(w.ruleId)) : []
    if (overwrite) {
      for (const s of (await db.saves.toArray()).filter((x) => deps.hasRule(x.ruleId))) await db.saves.delete(s.id)
      for (const w of before) await db.workspaces.delete(w.ownerKey)
      if (rec.settings) await db.setMeta('settings', settingsSchema.parse(rec.settings))
    }
    const toImport = overwrite ? usable : usable.filter((s) => selected.has(s.id))
    for (const save of toImport) {
      if (!overwrite && (await db.saves.get(save.id))) continue
      await db.saves.put(save)
      imported++
    }
    for (const ws of usableWorkspaces) {
      if (overwrite || !(await db.workspaces.get(ws.ownerKey))) await db.workspaces.put(ws)
    }
    for (const ws of before) await campaign.writeAutoSave(ws, '恢复备份前')
    const pairs = new Set(toImport.filter((s) => s.kind === 'auto').map((s) => `${s.ownerKey}\u0000${s.ruleId}`))
    for (const pair of pairs) {
      const [ownerKey, ruleId] = pair.split('\u0000')
      await campaign.pruneAutoSaves(ownerKey, ruleId)
    }
    return { imported, skipped: rec.saves.length - imported, dependencies: dependencies.length, missing, dependenciesUnchecked, library, ...(assets ? { assets } : {}) }
  })
}
