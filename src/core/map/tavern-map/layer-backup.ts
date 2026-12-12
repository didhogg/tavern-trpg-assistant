// 搬自驾驶员自己的项目 tavern-map 0.16.21 `src/layer-backup.ts`（P8 UNIT 3）：只搬「读备份包」这一半，代码原样——
// 常量 / 类型、countBackupParts / pickBackupParts、backupFileName、isBackupFilePath、readBackupBundle。
// 没搬「写备份包 / 把个人数据合进 tavern-map 自己的存储」那一半（collect / build / merge / apply）：插件把个人数据交给地图 store。
// FavoritePlace 类型原在 favorites-store.ts（那个模块不搬），这里原样抄类型。
/**
 * Tavern Map backup package: one layer map package written out exactly as the
 * extension stores it, plus the user's own changes that live in other stores.
 *
 *   manifest.json        { format: "tavern-map-backup", version, parts, ... }
 *   map-package.json     the stored LayerMapPackage, Blobs replaced by file refs
 *   personal.json        notes, edited sources, pins, AI ticks, favorites, chat data
 *   tavern-map-files/…   every Blob of the package (image, tiles, icons, thumbnail)
 *
 * Personal keys are written relative to the package, so the same backup can be
 * restored under whatever id the package gets on another device.
 */
import type {
  LayerItinerary,
  LayerLink,
  LayerMapPackage,
  LayerPinEdits,
  LayerPlaceAIFlags,
  LayerUserPosition,
  LayerView,
} from './layer-types'

export type FavoritePlace = {
  key: string
  kind: 'layer' | 'real'
  mapId?: string
  mapName?: string
  markerId?: string
  name: string
  category?: string
  x?: number
  y?: number
  lat?: number
  lng?: number
  address?: string
  note?: string
  savedAt: number
}

export const BACKUP_FORMAT = 'tavern-map-backup'
export const BACKUP_VERSION = 1
const MANIFEST_FILE = 'manifest.json'
const PACKAGE_FILE = 'map-package.json'
const PERSONAL_FILE = 'personal.json'
const FILES_DIR = 'tavern-map-files'
const FILE_REF = '$tmlFile'

/** The groups the export dialog can tick; the map itself is always included. */
export type BackupPart = 'notes' | 'materials' | 'pins' | 'ai' | 'favorites' | 'chat'
export const BACKUP_PARTS: BackupPart[] = ['notes', 'materials', 'pins', 'ai', 'favorites', 'chat']
/** Chat data belongs to one chat, so it is opt-in. */
export const BACKUP_DEFAULT_PARTS: BackupPart[] = ['notes', 'materials', 'pins', 'ai', 'favorites']

export type BackupMergeMode = 'keep' | 'replace'

export type LinkTextState = { text?: string; status?: string; fetchedAt?: number }

/** Data the layer map keeps in the current chat's metadata for one package. */
export type BackupChatSource = {
  /** User-added links of imported places, keyed by marker id. */
  links?: Record<string, LayerLink[]>
  /** Fetched text of imported links, keyed `markerId:linkId`. */
  sourceLinkText?: Record<string, LinkTextState>
  position?: LayerUserPosition
  view?: LayerView
  itinerary?: LayerItinerary
}

export type BackupPersonal = {
  /** Note key relative to the package prefix (marker id, `region:…`, `road:…`). */
  notes?: Record<string, string>
  /** Marker id → user-edited source text. */
  sources?: Record<string, string>
  /** URL → fetched link / Wiki text. */
  linkTexts?: Record<string, string>
  links?: Record<string, LayerLink[]>
  sourceLinkText?: Record<string, LinkTextState>
  pins?: LayerPinEdits
  aiFlags?: Record<string, LayerPlaceAIFlags>
  /** Favorites of this map; `key`/`mapId` are rebuilt on restore. */
  favorites?: FavoritePlace[]
  chat?: { position?: LayerUserPosition; view?: LayerView; itinerary?: LayerItinerary }
}

export type BackupManifest = {
  format: typeof BACKUP_FORMAT
  version: number
  name: string
  exportedAt: string
  parts: BackupPart[]
  data: string
  personal: string
}

export type BackupContents = {
  manifest: BackupManifest
  pkg: LayerMapPackage
  personal: BackupPersonal
}

type BundleFile = { path: string; name: string; blob: Blob }

// ── collecting ──────────────────────────────────────────────────────────────


export function countBackupParts(personal: BackupPersonal): Record<BackupPart, number> {
  const size = (value: object | undefined) => (value ? Object.keys(value).length : 0)
  const linkCount = Object.values(personal.links ?? {}).reduce((total, list) => total + list.length, 0)
  const historyOnly = Object.keys(personal.pins?.history ?? {}).length
  return {
    notes: size(personal.notes),
    materials: size(personal.sources) + size(personal.linkTexts) + linkCount + size(personal.sourceLinkText),
    pins: size(personal.pins?.overrides) + (personal.pins?.customPins.length ?? 0) || (historyOnly ? 1 : 0),
    ai: size(personal.aiFlags),
    favorites: personal.favorites?.length ?? 0,
    chat: size(personal.chat),
  }
}

const PART_FIELDS: Record<BackupPart, Array<keyof BackupPersonal>> = {
  notes: ['notes'],
  materials: ['sources', 'linkTexts', 'links', 'sourceLinkText'],
  pins: ['pins'],
  ai: ['aiFlags'],
  favorites: ['favorites'],
  chat: ['chat'],
}

function nonEmpty<T extends object>(value: T | undefined): T | undefined {
  if (!value) return undefined
  if (Array.isArray(value)) return value.length ? value : undefined
  return Object.keys(value).length ? value : undefined
}

export function pickBackupParts(personal: BackupPersonal, parts: BackupPart[]): BackupPersonal {
  const result: BackupPersonal = {}
  for (const part of parts) {
    for (const field of PART_FIELDS[part]) {
      const value = personal[field]
      if (value && nonEmpty(value as object)) (result as Record<string, unknown>)[field] = value
    }
  }
  return result
}

// ── writing ─────────────────────────────────────────────────────────────────

export function backupFileName(pkg: LayerMapPackage): string {
  const name = pkg.name.replace(/[\\/:*?"<>|\u0000-\u001f]+/g, ' ').trim() || 'map'
  return `${name}.tavern-map.zip`
}

// ── reading ─────────────────────────────────────────────────────────────────

/** Backup payload files are not JSON or images, so the ZIP reader must keep them. */
export function isBackupFilePath(path: string): boolean {
  return path === FILES_DIR || path.startsWith(`${FILES_DIR}/`) || path.includes(`/${FILES_DIR}/`)
}

function shallowest(files: BundleFile[], name: string): BundleFile | undefined {
  return files
    .filter((file) => file.name.toLowerCase() === name)
    .sort((a, b) => a.path.split('/').length - b.path.split('/').length)[0]
}

function unpackBlobs(value: unknown, byPath: Map<string, Blob>, missing: string[]): unknown {
  if (Array.isArray(value)) return value.map((item) => unpackBlobs(item, byPath, missing))
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>
    if (typeof record[FILE_REF] === 'string') {
      const blob = byPath.get(record[FILE_REF] as string)
      if (!blob) {
        missing.push(record[FILE_REF] as string)
        return undefined
      }
      return new Blob([blob], { type: typeof record.type === 'string' ? record.type : blob.type })
    }
    const result: Record<string, unknown> = {}
    for (const [key, item] of Object.entries(record)) {
      const unpacked = unpackBlobs(item, byPath, missing)
      if (unpacked !== undefined) result[key] = unpacked
    }
    return result
  }
  return value
}

/** Read a bundle as a backup package; undefined when it is not one. */
export async function readBackupBundle(files: BundleFile[]): Promise<BackupContents | undefined> {
  const manifestFile = shallowest(files, MANIFEST_FILE)
  if (!manifestFile) return undefined
  let manifest: BackupManifest
  try {
    manifest = JSON.parse(await manifestFile.blob.text()) as BackupManifest
  } catch {
    return undefined
  }
  if (!manifest || manifest.format !== BACKUP_FORMAT) return undefined
  if (typeof manifest.version !== 'number' || manifest.version > BACKUP_VERSION) {
    throw new Error(`这个备份包来自更新版本的 Tavern Map（格式 v${manifest.version}），请先更新插件。`)
  }
  const base = manifestFile.path.includes('/') ? manifestFile.path.slice(0, manifestFile.path.lastIndexOf('/') + 1) : ''
  const byPath = new Map<string, Blob>()
  for (const file of files) {
    if (file.path.startsWith(base)) byPath.set(file.path.slice(base.length), file.blob)
  }
  const dataBlob = byPath.get(manifest.data || PACKAGE_FILE)
  if (!dataBlob) throw new Error(`备份包缺少 ${manifest.data || PACKAGE_FILE}`)
  const missing: string[] = []
  const pkg = unpackBlobs(JSON.parse(await dataBlob.text()), byPath, missing) as LayerMapPackage
  if (missing.length > 0) {
    throw new Error(`备份包缺少 ${missing.length} 个文件，例如 ${missing[0]}。压缩包可能没有下载完整。`)
  }
  if (!pkg || typeof pkg.id !== 'string' || !Array.isArray(pkg.markers)) {
    throw new Error('备份包里的地图数据损坏')
  }
  const personalBlob = byPath.get(manifest.personal || PERSONAL_FILE)
  const personal = personalBlob ? (JSON.parse(await personalBlob.text()) as BackupPersonal) : {}
  return { manifest, pkg, personal }
}
