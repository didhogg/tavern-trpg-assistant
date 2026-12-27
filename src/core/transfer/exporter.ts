import type { TrpgDatabase } from '../db'
import { TrpgError } from '../errors'
import { collectAssetHashes } from '../files/assets'
import { assertExportable, writeZip, type ZipSource } from '../files/zip'
import { fileStoreOf } from '../files/file-store'
import { loadSettings } from '../backup'
import { FORMAT_VERSION } from '../../schemas/common'
import type { SaveSlot, Workspace } from '../../schemas/campaign'
import { refsOf } from '../map/overlay'
import type { MapBundle, MapLibrary } from '../map/library/service'
import type { MapWorkRecord } from '../map/library/records'
import { assertShareable } from '../map/library/transfer'
import { assetFilesFor } from '../assets/bundle'

export type ExportScope = { type: 'save'; saveId: string } | { type: 'backup' }

/** 完整备份里【库】那一半：自制、范围、房规链接。由 P3-1 的实现提供，core 只搬文件。 */
export interface BackupLibraryAdapter {
  exportFiles(): Promise<Record<string, string>>
  importFiles(files: Record<string, string>): Promise<{ brews: number; scopes: number; houseRules: number; errors: string[] }>
}

export interface ExportDeps {
  db: TrpgDatabase
  now: () => number
  appVersion: string
  /** 完整备份时带自制/范围/房规；单个存档不需要。 */
  library?: BackupLibraryAdapter
  /** 地图库（P8-L0 补充第 2 条）：存档只存底本引用，导出时把用到的底本版本一起放进同一个 .trpgsave（maps/ 目录），不另造文件格式。 */
  mapLibrary?: MapLibrary
  /** 单个存档带不带用到的地图底本（默认带；U-L6 界面上给勾选）。 */
  withMaps?: boolean
}

/** 这些存档 / 当前数据用到的底本版本。 */
function mapVersionsOf(saves: SaveSlot[], workspaces: Workspace[]): string[] {
  const out = new Set<string>()
  for (const s of saves) for (const r of refsOf((s.snapshot as { map?: unknown }).map)) out.add(r.version)
  for (const w of workspaces) for (const r of refsOf((w.data as { map?: unknown }).map)) out.add(r.version)
  return [...out]
}
/** 要放进文件的地图库部分：单个存档 = 它用到的版本；完整备份 = 整个地图库 + 地图库草稿。 */
async function mapFiles(deps: ExportDeps, scope: ExportScope, saves: SaveSlot[], workspaces: Workspace[]): Promise<{ bundle: MapBundle | null; work: MapWorkRecord | null }> {
  const lib = deps.mapLibrary
  if (!lib || (scope.type === 'save' && deps.withMaps === false)) return { bundle: null, work: null }
  const versions = scope.type === 'backup' ? (await lib.bases()).flatMap((b) => b.versions) : mapVersionsOf(saves, workspaces)
  const bundle = versions.length ? await lib.bundle(versions) : null
  const work = scope.type === 'backup' ? await lib.work() : null
  return { bundle, work: work && work.rev > 0 ? work : null }
}

function dateStamp(ms: number): string {
  const d = new Date(ms)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function safeFileName(name: string): string {
  return name.replace(/[\\/:*?"<>|\s]+/g, '_').replace(/^_+|_+$/g, '') || '存档'
}

type KernelLike = {
  rule: string
  dataVersion?: { official?: string; brews?: Record<string, string> }
  actors?: Array<{ refs?: Array<{ set: string; prop: string; hash: string }> }>
  overrides?: Array<{ target: { set: string; prop: string; hash: string }; house: { set: string; prop: string; hash: string } }>
}

function collectKernelDependencies(saves: SaveSlot[], workspaces: Workspace[]): Array<{ set: string; prop: string; hash: string; rule?: string }> {
  const out = new Map<string, { set: string; prop: string; hash: string; rule?: string }>()
  const add = (ref: { set: string; prop: string; hash: string }, rule: string): void => {
    const key = `${ref.set}|${ref.prop}|${ref.hash}`
    if (!out.has(key)) out.set(key, { ...ref, rule })
  }
  const read = (kernel: unknown): void => {
    if (!kernel || typeof kernel !== 'object') return
    const k = kernel as KernelLike
    for (const actor of k.actors ?? []) for (const ref of actor.refs ?? []) add(ref, k.rule)
    for (const over of k.overrides ?? []) { add(over.target, k.rule); add(over.house, k.rule) }
  }
  for (const save of saves) read((save.snapshot as { kernel?: unknown }).kernel)
  for (const ws of workspaces) read((ws.data as { kernel?: unknown }).kernel)
  return [...out.values()].sort((a, b) => `${a.set}|${a.prop}|${a.hash}`.localeCompare(`${b.set}|${b.prop}|${b.hash}`))
}

function collectKernelVersions(saves: SaveSlot[]): Array<{ saveId: string; rule: string; official: string; brews: Record<string, string> }> {
  return saves.flatMap((save) => {
    const kernel = (save.snapshot as { kernel?: unknown }).kernel as KernelLike | undefined
    if (!kernel) return []
    return [{ saveId: save.id, rule: kernel.rule, official: kernel.dataVersion?.official ?? '', brews: kernel.dataVersion?.brews ?? {} }]
  })
}

async function collectSaves(db: TrpgDatabase, scope: ExportScope): Promise<SaveSlot[]> {
  if (scope.type === 'save') {
    const save = await db.saves.get(scope.saveId)
    if (!save || save.deletedAt !== undefined) throw new TrpgError('E_NOT_FOUND', '没有找到这个存档')
    return [save]
  }
  return (await db.saves.toArray()).filter((s) => s.deletedAt === undefined)
}

/** 导出前的体积估算（界面显示"约 180KB"）。 */
export async function estimateExport(deps: ExportDeps, scope: ExportScope): Promise<{ saveBytes: number; libraryBytes: number; totalBytes: number }> {
  const saves = await collectSaves(deps.db, scope)
  const maps = await mapFiles(deps, scope, saves, scope.type === 'backup' ? await deps.db.workspaces.toArray() : [])
  const saveBytes = saves.reduce((n, s) => n + JSON.stringify(s).length, 0) + (maps.bundle ? JSON.stringify(maps.bundle).length : 0) + (maps.work ? JSON.stringify(maps.work).length : 0)
  let libraryBytes = 0
  if (scope.type === 'backup' && deps.library) {
    const files = await deps.library.exportFiles()
    libraryBytes = Object.values(files).reduce((n, text) => n + text.length, 0)
  }
  return { saveBytes, libraryBytes, totalBytes: saveBytes + libraryBytes }
}

/** 生成 `.trpgsave`：单个存档，或完整备份（含自动存档与各卡当前数据，不含最近删除）。 */
export async function exportSaves(deps: ExportDeps, scope: ExportScope): Promise<{ blob: Blob; filename: string }> {
  const saves = await collectSaves(deps.db, scope)
  const files: Record<string, ZipSource> = {}
  for (const save of saves) files[`saves/${save.id}.json`] = JSON.stringify(save)
  let workspaces: Workspace[] = []
  if (scope.type === 'backup') {
    workspaces = await deps.db.workspaces.toArray()
    for (const ws of workspaces) files[`workspaces/${encodeURIComponent(ws.ownerKey)}.json`] = JSON.stringify(ws)
    files['settings.json'] = JSON.stringify(await loadSettings(deps.db))
    if (deps.library) {
      const libraryFiles = await deps.library.exportFiles()
      for (const [name, text] of Object.entries(libraryFiles)) files[`library/${name}`] = text
    }
  }
  // 完整备份带上「我的素材」（卡片 + 分类 + 本机文件）；在线素材只带网址，离线副本不带（P8-ASSET-2，驾驶员 12-19）
  const assets = scope.type === 'backup' ? await assetFilesFor(deps.db, { range: { type: 'all' }, withCategories: true, withFiles: true }) : null
  if (assets?.cards.length) Object.assign(files, assets.files)
  const maps = await mapFiles(deps, scope, saves, workspaces)
  if (maps.bundle) files['maps/bundle.json'] = JSON.stringify(maps.bundle)
  if (maps.work) files['maps/work.json'] = JSON.stringify(maps.work)
  // 底本里的图片（底图、参考图）也一起带上
  const roots = [saves, workspaces, maps.bundle?.objects ?? [], maps.work ?? null, assets?.cards ?? []]
  // 和地图包同一道检查（P8-2）：地图内容里带密钥的地址、原件自己写着带密钥的地址，都不许带进存档文件
  const mapContent = [...saves.map((s) => (s.snapshot as { map?: unknown }).map), ...workspaces.map((w) => (w.data as { map?: unknown }).map), maps.bundle, maps.work]
  await assertShareable(deps.db, mapContent, roots, scope.type === 'backup' ? '完整备份' : '存档文件')
  const hashes = collectAssetHashes(roots)
  const store = fileStoreOf(deps.db)
  let total = 0
  for (const hash of [...hashes].sort()) {
    const size = await store.size(hash)
    if (size === undefined) continue
    total += size
    files[`blobs/${hash}`] = async () => (await store.get(hash))!.bytes
  }
  assertExportable(total)
  files['trpg-manifest.json'] = JSON.stringify({
    format: scope.type === 'backup' ? 'trpg-backup' : 'trpg-save',
    formatVersion: FORMAT_VERSION,
    appVersion: deps.appVersion,
    exportedAt: new Date(deps.now()).toISOString(),
    ruleIds: [...new Set(saves.map((s) => s.ruleId))],
    dependencies: collectKernelDependencies(saves, workspaces),
    kernelVersions: collectKernelVersions(saves),
  })
  const stamp = dateStamp(deps.now())
  const filename = scope.type === 'backup' ? `TRPG备份_${stamp}.trpgsave` : `${safeFileName(saves[0].name)}_${stamp}.trpgsave`
  return { blob: await writeZip(files), filename }
}
