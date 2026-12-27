// 素材库的导出 / 导入（A08 旁的 §11.6）：复用存档导出的整套打包（.zip + 说明文件 + blobs/<哈希> + 哈希校验），不另造包格式。
//   文件里：assets/cards.json（素材卡）、assets/categories.json（用户自建 / 改过的分类行）、blobs/<哈希>（本机文件）；说明文件 format = 'trpg-assets'。
//   完整备份里放同样的两个 JSON（assets/ 目录）+ 同一个 blobs/，导入走同一套冲突规则。
//   内置图标不打包原始 SVG，只带用户对它们的改动差别（assets/builtin-diffs.json：改名 / 挪分类 / 设置 / 已删除），对方插件自带同样的图标。
//   在线 / 资料库素材只带网址和出处，不带离线副本（缓存，对方打开时重新取）；本机素材带原件。
//   冲突按「同一张卡」（卡片编号）判断，不按同一个文件；两张卡用同一文件不算冲突。默认「两张都留」。整批原子：失败整批退回。
import type { TrpgDatabase } from '../db'
import { TrpgError } from '../errors'
import { assetHashOf } from '../files/asset-ref'
import { assertExportable, openZip, writeZip, type ZipReader, type ZipSource } from '../files/zip'
import { blobSource, type BlobSource } from '../transfer/blobSource'
import { fileStoreOf } from '../files/file-store'
import { deleteUnreferencedBlobs } from '../files/blob-refs'
import { FORMAT_VERSION } from '../../schemas/common'
import { normalizeCard, type AssetCard, type AssetCategory } from './records'
import { useDef } from './registry/uses'
import { BuiltinDiffStore, type DiffMap } from './builtin/diffs'

export type ExportRange =
  | { type: 'all' }
  | { type: 'use'; use: string }
  | { type: 'category'; use: string; category: string | null }
  | { type: 'ids'; ids: readonly string[] }
export interface AssetExportOptions { range: ExportRange; withCategories: boolean; withFiles: boolean }

const plain = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T
const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)

/** 导出时一张卡的样子：去掉离线副本、取用记录、读取状态；不带文件就去掉本机文件引用。 */
export function cardForExport(c: AssetCard, withFiles: boolean): AssetCard {
  const { copy: _copy, health: _health, usedAt: _usedAt, ...rest } = c
  const out = plain(rest) as AssetCard
  if (!withFiles) delete out.file
  return out
}

async function pickCards(db: TrpgDatabase, range: ExportRange): Promise<AssetCard[]> {
  const all = await db.assetCards.toArray()
  switch (range.type) {
    case 'all': return all
    case 'use': return all.filter((c) => c.uses.some((u) => u.use === range.use))
    case 'category': return all.filter((c) => c.uses.some((u) => u.use === range.use && u.category === range.category))
    case 'ids': return all.filter((c) => range.ids.includes(c.id))
  }
}

export interface AssetExportEstimate { cards: number; files: number; bytes: number; online: number; /** 现在读不到的在线素材（对方打开可能也读不到）。 */ unreachable: Array<{ id: string; name: string }> }

export async function estimateAssetExport(db: TrpgDatabase, opts: AssetExportOptions): Promise<AssetExportEstimate> {
  const cards = await pickCards(db, opts.range)
  const hashes = new Map<string, number>()
  for (const c of cards) { const h = opts.withFiles ? assetHashOf(c.file?.src) : null; if (h && c.file) hashes.set(h, c.file.size) }
  const online = cards.filter((c) => c.source.kind === 'online' || c.source.kind === 'library')
  return { cards: cards.length, files: hashes.size, bytes: [...hashes.values()].reduce((n, s) => n + s, 0), online: online.length, unreachable: online.filter((c) => c.health?.ok === false).map((c) => ({ id: c.id, name: c.name })) }
}

/** 备份 / 素材文件共用：把要带的卡片、分类整理成「放进 zip 的文件」，并交回涉及的文件哈希（调用方去 blobs 里取）。 */
async function pickDiffs(db: TrpgDatabase, range: ExportRange): Promise<DiffMap> {
  const all = (await db.getMeta<DiffMap>('assets.builtinDiffs')) ?? {}
  switch (range.type) {
    case 'all': return all
    case 'use': return range.use === 'icon' ? all : {}
    case 'category': return range.use === 'icon' ? Object.fromEntries(Object.entries(all).filter(([, d]) => d.category === range.category)) : {}
    case 'ids': return Object.fromEntries(Object.entries(all).filter(([id]) => range.ids.includes(id)))
  }
}

export async function assetFilesFor(db: TrpgDatabase, opts: AssetExportOptions): Promise<{ files: Record<string, string>; cards: AssetCard[]; categories: AssetCategory[]; builtinDiffs: DiffMap }> {
  const picked = await pickCards(db, opts.range)
  const builtinDiffs = await pickDiffs(db, opts.range)
  const cards = picked.map((c) => cardForExport(c, opts.withFiles))
  const uses = new Set(cards.flatMap((c) => c.uses.map((u) => u.use)))
  if (Object.keys(builtinDiffs).length) uses.add('icon') // 内置图标的差别指向地图图标的分类
  const wantCats = opts.withCategories ? (await db.assetCategories.toArray()).filter((r) => uses.has(r.use)) : []
  return { files: { 'assets/cards.json': JSON.stringify(cards), 'assets/categories.json': JSON.stringify(wantCats), ...(Object.keys(builtinDiffs).length ? { 'assets/builtin-diffs.json': JSON.stringify(builtinDiffs) } : {}) }, cards, categories: wantCats, builtinDiffs }
}

const stamp = (ms: number): string => { const d = new Date(ms); return `${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}` }

export async function exportAssetBundle(deps: { db: TrpgDatabase; now: () => number; appVersion: string }, opts: AssetExportOptions): Promise<{ blob: Blob; filename: string; count: number }> {
  const { files, cards, builtinDiffs } = await assetFilesFor(deps.db, opts)
  if (!cards.length && !Object.keys(builtinDiffs).length) throw new TrpgError('E_NOT_FOUND', '没有可以导出的素材')
  const out: Record<string, ZipSource> = { ...files }
  const store = fileStoreOf(deps.db)
  let total = 0
  for (const h of new Set(cards.map((c) => assetHashOf(c.file?.src)).filter((x): x is string => !!x))) {
    const size = await store.size(h)
    if (size === undefined) continue
    total += size
    out[`blobs/${h}`] = async () => (await store.get(h))!.bytes
  }
  assertExportable(total)
  out['trpg-manifest.json'] = JSON.stringify({ format: 'trpg-assets', formatVersion: FORMAT_VERSION, appVersion: deps.appVersion, exportedAt: new Date(deps.now()).toISOString(), cards: cards.length })
  return { blob: await writeZip(out), filename: `素材导出_${stamp(deps.now())}.trpgassets`, count: cards.length }
}

// ───────── 读 ─────────
export interface ParsedAssets {
  cards: AssetCard[]
  categories: AssetCategory[]
  /** 对内置图标的改动差别。 */
  builtinDiffs: DiffMap
  /** 只有名单；确认导入时逐份解、核、存。 */
  blobs: Map<string, BlobSource>
  /** 记录读不懂、不会导入的素材。 */
  invalid: Array<{ name: string; why: string }>
  /** 内容和哈希对不上或打不开的文件：用到它的卡不导入。 */
  brokenFiles: Set<string>
}

const ASSET_SRC = /^trpg-asset\/[0-9a-f]{64}\.[a-z0-9]+$/
const SOURCE_KINDS = ['local', 'online', 'library', 'builtin']
function readCard(raw: unknown): AssetCard | string {
  if (!isObject(raw)) return '不是有效的素材记录'
  if (typeof raw.id !== 'string' || !raw.id) return '缺少编号'
  if (typeof raw.name !== 'string') return '缺少名字'
  if (!isObject(raw.source) || !SOURCE_KINDS.includes(raw.source.kind as string)) return '来源不认识'
  if (raw.source.kind === 'online' && typeof raw.source.url !== 'string') return '在线素材缺网址'
  if (!Array.isArray(raw.uses) || raw.uses.some((u) => !isObject(u) || typeof u.use !== 'string' || !isObject(u.settings ?? {}))) return '用途写法不对'
  for (const k of ['file', 'copy'] as const) {
    const f = raw[k]
    if (f !== undefined && !(isObject(f) && typeof f.src === 'string' && ASSET_SRC.test(f.src))) return '文件引用写法不对'
  }
  const uses = (raw.uses as Array<Record<string, unknown>>).map((u) => ({ use: u.use as string, category: typeof u.category === 'string' ? u.category : null, settings: isObject(u.settings) ? u.settings : {} }))
  const { useKeys: _k, health: _h, ...rest } = raw as Record<string, unknown>
  return normalizeCard({ ...(rest as unknown as AssetCard), uses, format: typeof raw.format === 'string' ? raw.format : 'unknown', createdAt: Number(raw.createdAt) || 0, updatedAt: Number(raw.updatedAt) || 0 })
}
function readCategory(raw: unknown): AssetCategory | null {
  if (!isObject(raw) || typeof raw.id !== 'string' || typeof raw.use !== 'string' || typeof raw.name !== 'string') return null
  return { id: raw.id, use: raw.use, parent: typeof raw.parent === 'string' ? raw.parent : null, name: raw.name, order: Number(raw.order) || 0, ...(raw.hidden === true ? { hidden: true } : {}), ...(typeof raw.ruleId === 'string' ? { ruleId: raw.ruleId } : {}) }
}

/** 从已经解开的 zip 里读素材部分（素材文件和完整备份共用）。文件坏了只标出来，不整体失败。 */
export async function parseAssetFiles(files: ZipReader): Promise<ParsedAssets> {
  const rawCards = await files.json('assets/cards.json')
  const rawCats = await files.json('assets/categories.json') ?? []
  if (!Array.isArray(rawCards)) throw new TrpgError('E_BAD_CONTENT', '文件内容损坏：缺少素材清单')
  const cards: AssetCard[] = []
  const invalid: ParsedAssets['invalid'] = []
  for (const r of rawCards) {
    const c = readCard(r)
    if (typeof c === 'string') invalid.push({ name: isObject(r) && typeof r.name === 'string' ? r.name : '未命名', why: c })
    else cards.push(c)
  }
  const categories = (Array.isArray(rawCats) ? rawCats : []).map(readCategory).filter((x): x is AssetCategory => !!x)
  const blobs = new Map<string, BlobSource>()
  const brokenFiles = new Set<string>()
  for (const name of files.names.filter((n) => n.startsWith('blobs/'))) {
    const hash = name.slice('blobs/'.length)
    if (!/^[a-f0-9]{64}$/.test(hash)) { brokenFiles.add(hash); continue }
    blobs.set(hash, blobSource(files, hash, false))
  }
  const rawDiffs = await files.json('assets/builtin-diffs.json')
  const builtinDiffs: DiffMap = isObject(rawDiffs) ? Object.fromEntries(Object.entries(rawDiffs).filter(([id, d]) => id.startsWith('builtin:') && isObject(d)).map(([id, d]) => [id, d as DiffMap[string]])) : {}
  return { cards, categories, builtinDiffs, blobs, invalid, brokenFiles }
}

/** 读一个素材导出文件。 */
export async function readAssetBundle(input: Blob | Uint8Array): Promise<ParsedAssets & { appVersion: string }> {
  const files = await openZip(input)
  if (!files.has('trpg-manifest.json')) throw new TrpgError('E_NO_MANIFEST', '无法识别：缺少说明文件，可能不是本扩展导出的文件')
  const head = await files.json('trpg-manifest.json') as { format?: unknown; formatVersion?: unknown; appVersion?: unknown }
  if (head.format !== 'trpg-assets') throw new TrpgError('E_UNKNOWN_FORMAT', head.format === 'trpg-save' || head.format === 'trpg-backup' ? '这是存档文件，请在存档页导入' : '无法识别：这不是素材导出文件')
  if (typeof head.formatVersion !== 'number' || head.formatVersion > FORMAT_VERSION) throw new TrpgError('E_NEWER_FORMAT', '这是更新版插件导出的，请先更新插件')
  const parsed = await parseAssetFiles(files)
  // 素材包一般不大：识别时逐份读、核、放掉，只记坏的，预览里点名
  for (const [hash, source] of parsed.blobs) {
    try { await source.read() } catch (e) { if (!(e instanceof TrpgError)) throw e; parsed.blobs.delete(hash); parsed.brokenFiles.add(hash) }
  }
  return { ...parsed, appVersion: typeof head.appVersion === 'string' ? head.appVersion : '' }
}

// ───────── 预览与导入 ─────────
/** 两张卡是不是「完全一样」（名字、来源、格式、文件、用途与设置都相同；时间不算）：完全一样就不算冲突，也不重复存。 */
export function sameCard(a: AssetCard, b: AssetCard): boolean {
  const core = (c: AssetCard): string => JSON.stringify([c.id, c.name, c.source, c.format, c.file?.src ?? null, c.uses])
  return core(a) === core(b)
}

export interface Conflict { incoming: AssetCard; local: AssetCard }
export interface ImportPreview {
  cards: number
  /** 可以直接新增的。 */
  fresh: number
  /** 本机已经有、完全一样的（不重复）。 */
  identical: number
  conflicts: Conflict[]
  newCategories: number
  files: number
  filesAlreadyHave: number
  /** 文件坏了、不会导入的素材。 */
  broken: Array<{ id: string; name: string }>
  invalid: ParsedAssets['invalid']
  /** 本地素材但文件不在这份文件里、本机也没有：导入后会标「本机找不到这个文件」。 */
  noFile: number
}

const fileNeeded = (c: AssetCard): boolean => c.source.kind === 'local' || c.source.kind === 'builtin'
const brokenCards = (p: ParsedAssets): AssetCard[] => p.cards.filter((c) => [c.file, c.copy].some((f) => { const h = f && assetHashOf(f.src); return !!h && p.brokenFiles.has(h) }))

export async function previewAssetImport(db: TrpgDatabase, p: ParsedAssets): Promise<ImportPreview> {
  const broken = new Set(brokenCards(p).map((c) => c.id))
  let fresh = 0, identical = 0, noFile = 0
  const conflicts: Conflict[] = []
  for (const c of p.cards) {
    if (broken.has(c.id)) continue
    const local = await db.assetCards.get(c.id)
    if (!local) fresh++
    else if (sameCard(c, local)) identical++
    else conflicts.push({ incoming: c, local })
    const h = assetHashOf(c.file?.src)
    if (fileNeeded(c) && (!h || (!p.blobs.has(h) && !(await db.blobs.get(h))))) noFile++
  }
  const hashes = [...p.blobs.keys()]
  const have = new Set((await db.blobs.where(':id').anyOf(hashes).primaryKeys()) as string[])
  const mapped = await mapCategories(db, p, false)
  return { cards: p.cards.length, fresh, identical, conflicts, newCategories: mapped.created.length, files: hashes.length, filesAlreadyHave: hashes.filter((h) => have.has(h)).length, broken: p.cards.filter((c) => broken.has(c.id)).map((c) => ({ id: c.id, name: c.name })), invalid: p.invalid, noFile }
}

/** 分类对应：默认分类编号到处一样，原样用；用户自建的，同用途同路径同名合并到已有的，其余新建（编号被占了换新编号）。 */
const isDefaultId = (id: string): boolean => id.startsWith('default:') || id.startsWith('sys:')
async function mapCategories(db: TrpgDatabase, p: ParsedAssets, write: boolean, newId: () => string = () => crypto.randomUUID()): Promise<{ map: Map<string, string>; created: AssetCategory[] }> {
  const local = await db.assetCategories.toArray()
  const map = new Map<string, string>()
  const created: AssetCategory[] = []
  // 默认分类（编号到处一样）的改动行：本机没有这一行才补（本机已经改过的以本机为准）；用户自建的：任意层，先上级后下级
  for (const r of p.categories.filter((x) => isDefaultId(x.id))) {
    if (!local.some((x) => x.id === r.id)) created.push({ ...r })
  }
  let pending = p.categories.filter((r) => !isDefaultId(r.id))
  while (pending.length) {
    const next: AssetCategory[] = []
    for (const r of pending) {
      const parentId = r.parent ? (isDefaultId(r.parent) ? r.parent : map.get(r.parent) ?? null) : null
      if (r.parent && !parentId) { next.push(r); continue } // 上级还没处理，下一轮
      const same = local.concat(created).find((x) => x.use === r.use && x.name === r.name && x.parent === parentId)
      if (same) { map.set(r.id, same.id); continue }
      const id = local.some((x) => x.id === r.id) || created.some((x) => x.id === r.id) ? newId() : r.id
      map.set(r.id, id)
      created.push({ ...r, id, parent: parentId })
    }
    if (next.length === pending.length) break // 上级在文件里找不到的：不导入这些分类（素材放到未分类）
    pending = next
  }
  if (write) for (const row of created) await db.assetCategories.put(row)
  return { map, created }
}

export type Choice = 'both' | 'replace' | 'skip'
export interface ImportOutcome { /** 补进来的内置图标改动差别条数。 */ builtinDiffs: number; added: number; replaced: number; skipped: number; identical: number; broken: number; categories: number; /** 分类读不到、放到未分类的卡数。 */ uncategorized: number }

/** 导入：整批一个事务，任何一步失败整批退回。choices 按卡片编号；没写的用 fallback（默认「两张都留」）。 */
export async function importAssetBundle(db: TrpgDatabase, p: ParsedAssets, o: { choices?: Record<string, Choice>; fallback?: Choice; now?: () => number; newId?: () => string } = {}): Promise<ImportOutcome> {
  const now = o.now ?? Date.now
  const newId = o.newId ?? (() => crypto.randomUUID())
  // 先在事务外逐份解、核、存（只存会用到的：本机没有、且那张卡不跳过）
  const files = fileStoreOf(db).batch()
  const bad = new Set(p.brokenFiles)
  try {
    const want = new Set<string>()
    for (const c of p.cards) {
      const local = await db.assetCards.get(c.id)
      if (local && (sameCard(c, local) || (o.choices?.[c.id] ?? o.fallback) === 'skip')) continue
      for (const f of [c.file, c.copy]) { const h = f && assetHashOf(f.src); if (h) want.add(h) }
    }
    for (const h of want) {
      const source = p.blobs.get(h)
      if (!source) continue
      if (await fileStoreOf(db).has(h)) continue
      let got: { bytes: Uint8Array; mime: string }
      try { got = await source.read() } catch (e) { if (!(e instanceof TrpgError)) throw e; bad.add(h); continue }
      await files.put(got.bytes, got.mime, { hash: h, createdAt: now() })
    }
    const out = await write(new Set(brokenCards({ ...p, brokenFiles: bad }).map((c) => c.id)))
    await files.commit()
    return out
  } catch (e) {
    await files.rollback((hashes) => deleteUnreferencedBlobs(db, hashes, { pendingToo: true }))
    throw e
  }
  function write(broken: Set<string>): Promise<ImportOutcome> { return db.transaction('rw', [db.blobs, db.assetCards, db.assetCategories, db.meta], async () => {
    await files.assertPresent()
    const { map } = await mapCategories(db, p, true, newId)
    const known = new Set((await db.assetCategories.toArray()).map((r) => r.id))
    const out: ImportOutcome = { builtinDiffs: 0, added: 0, replaced: 0, skipped: 0, identical: 0, broken: broken.size, categories: [...map.values()].length, uncategorized: 0 }
    const prepared: Array<{ card: AssetCard }> = []
    for (const c of p.cards) {
      if (broken.has(c.id)) continue
      const local = await db.assetCards.get(c.id)
      let id = c.id
      if (local) {
        if (sameCard(c, local)) { out.identical++; continue }
        const choice = o.choices?.[c.id] ?? o.fallback ?? 'both'
        if (choice === 'skip') { out.skipped++; continue }
        if (choice === 'both') { id = newId(); out.added++ } else out.replaced++
      } else out.added++
      let lost = false
      const uses = c.uses.map((u) => {
        if (!u.category) return u
        const to = isDefaultId(u.category) ? u.category : map.get(u.category) ?? (known.has(u.category) ? u.category : null)
        if (!to) lost = true
        return { ...u, category: to }
      })
      if (lost) out.uncategorized++
      prepared.push({ card: normalizeCard(plain({ ...c, id, uses, updatedAt: now(), createdAt: c.createdAt || now() })) })
    }
    for (const x of prepared) await db.assetCards.put(x.card)
    out.builtinDiffs = await new BuiltinDiffStore(db).merge(p.builtinDiffs, (c) => (!c ? c : isDefaultId(c) ? c : map.get(c) ?? (known.has(c) ? c : null)))
    return out
  }) }
}

/** 用途登记里没有的用途（新版插件导出、本机还不认识）：卡照收，界面里只在「全部」里看到；这里给界面一个提示用的清单。 */
export const unknownUses = (p: ParsedAssets): string[] => [...new Set(p.cards.flatMap((c) => c.uses.map((u) => u.use)).filter((u) => !useDef(u)))]
