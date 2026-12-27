// 统一地图导出的数据（P8-L1，设计稿 §8.5.3）：战役侧按每张图的包含内容切地图块；书架侧按版本（仅最新 / 全部）、底图与参考图、笔记打包。
//   切法在 core/map/library/export.ts（纯函数），打包在 transfer.ts 的 packMaps（.trpgsave，format: 'trpg-map'）。
import { foldersUsed } from '../core/map/atlas'
import type { Ref } from 'vue'
import { assertExportable, writeZip, type ZipSource } from '../core/files/zip'
import { fileStoreOf } from '../core/files/file-store'
import { readSources } from '../core/map/sources/records'
import type { LoadedSource } from '../core/map/content/views'
import { featureTotal, mapCatalog } from '../core/map/content/catalog'
import { READERS } from '../core/map/sources/registry'
import type { BaseDocs } from '../core/map/overlay'
import { useAppStore } from './app'
import { useMapLibraryStore } from './map-library'
import { APP_VERSION } from '../core/services'
import { collectAssetHashes } from '../core/files/assets'
import { isObject } from '../core/saves/state'
import { patchesOf, refsOf, type Doc } from '../core/map/overlay'
import { docsOfMap } from '../core/map/library/docs'
import { iconLinksOf, linkOnlyOf, outsideAttachments, peopleLinks, sliceForExport, trimmedBundle, type CampaignPick } from '../core/map/library/export'
import { packMaps, list, unsafeOriginals } from '../core/map/library/transfer'

/** 导出前报告：只有链接的内容（linkOnlyOf）+ 自己写着密钥地址、不许带出去的原件。 */
export type LinkReport = ReturnType<typeof linkOnlyOf> & { unsafe: Array<{ name: string; links: string[] }>; /** 只有网址、没有离线副本的点图标。 */ iconLinks: Array<{ url: string; label: string }> }
import type { MapBundle } from '../core/map/library/service'
import type { Lineage } from '../core/map/lineage'
import type { MapVersionRecord } from '../core/map/library/records'

export interface ShelfExportOpts { all: boolean; images: boolean; notes: boolean }
export interface MapExportCounts { features: number | '未知'; notes: number; state: number; images: number; bytes: number }

const FIXED = new Map(READERS.map((r) => [r.id, r.fixedItems ?? []]))
const readerFixed = (reader: string): readonly string[] => FIXED.get(reader) ?? []

/** 资产地址里带的原文件名（trpg-asset/哈希/名字）；找不到 = undefined。 */
function assetName(refs: unknown, hash: string): string | undefined {
  const all: string[] = []
  const walk = (v: unknown): void => { if (typeof v === 'string') all.push(v); else if (Array.isArray(v)) v.forEach(walk); else if (isObject(v)) Object.values(v).forEach(walk) }
  walk(refs)
  const hit = all.find((x) => x.includes(hash))
  const name = hit?.split(/[?#]/)[0]!.split('/').pop()
  return name && name !== hash ? decodeURIComponent(name) : undefined
}

export function useMapExport(deps: { raw: Ref<unknown>; space: Ref<string>; /** 导出时的来源上下文（战役空间：读到的存档线；读不出 = null；地图库空间 = undefined 不盖章）。只读，不写库。 */ lineage?: () => Promise<Lineage | null | undefined>; /** 本战役的人物数据：断链里要写名字。 */ kernel?: () => unknown }) {
  const app = useAppStore()
  const lib = useMapLibraryStore()
  const raw = () => (isObject(deps.raw.value) ? deps.raw.value : {}) as Doc
  /** 一份一份问大小：浏览器库的记录带着内容，一次全取会把整批读进内存。 */
  const blobBytes = async (hashes: Set<string>): Promise<number> => { let n = 0; for (const h of hashes) n += await fileStoreOf(app.svc().db).size(h) ?? 0; return n }

  /** 一张图的要素总数：和「文件与数据」同一个目录算（只开读取目录，不读对象）；有一项报不出 = 未知。 */
  async function featureCount(d: BaseDocs): Promise<number | '未知'> {
    const { sources, problems } = readSources(d)
    if (problems.length) return '未知'
    const svc = app.svc().mapContent
    const loaded = new Map<string, LoadedSource>()
    const errors = new Map<string, { message: string; needsBuild: boolean }>()
    for (const s of sources.filter((x) => !x.parent && x.reader !== 'none' && x.uses.some((u) => u.scene === d.scene._id))) {
      if (!svc) return '未知'
      try { loaded.set(s.id, await svc.open(s, sources)) } catch (e) { errors.set(s.id, { message: String(e), needsBuild: false }) }
    }
    const c = mapCatalog({ scene: d.scene as never, scenes: [d.scene as never], layers: d.layers, sources, loaded: (id) => loaded.get(id), error: (id) => errors.get(id), fixedOf: readerFixed })
    return featureTotal(c) ?? '未知'
  }

  /** 按来源编号打包原件（同 exportEntryOriginals，一条来源一个文件夹）。 */
  async function exportOriginals(ids: readonly string[]) {
    const { sources } = readSources(raw())
    return exportEntryOriginals([...new Set(ids)].map((id) => { const s = sources.find((x) => x.id === id); if (!s) throw new Error('找不到来源'); return { name: s.name, source: { id } } }))
  }

  /**
   * 目录里几行内容的原件打包（.zip）：来源 = 它的原件表；存档里直接存的（图层出处、层级底图、瓦片、玩家版）= 它指着的资产库文件。
   * 缺的原件如实报错，不拿显示缓存冒充。
   */
  async function exportEntryOriginals(entries: ReadonlyArray<{ name: string; source: { id: string } | null; refs?: unknown }>): Promise<Blob> {
    const { sources } = readSources(raw())
    const files: Record<string, ZipSource> = Object.create(null)
    const store = fileStoreOf(app.svc().db)
    let total = 0
    for (const [i, e] of entries.entries()) {
      const folder = `${i + 1}-${encodeURIComponent(e.name)}`
      const s = e.source ? sources.find((x) => x.id === e.source!.id) : undefined
      const list = s ? s.files.map((f) => ({ path: f.path.replaceAll('\\', '/'), hash: f.hash })) : [...collectAssetHashes(e.refs)].map((h, n) => ({ path: assetName(e.refs, h) ?? `${n + 1}`, hash: h }))
      for (const f of list) {
        if (f.path.split('/').some((x) => !x || x === '..' || x === '.')) throw new Error('原始文件路径无效')
        const size = await store.size(f.hash)
        if (size === undefined) throw new Error('缺原始文件：' + f.path)
        const key = folder + '/' + f.path, hash = f.hash
        if (!files[key]) { files[key] = async () => (await store.get(hash))!.bytes; total += size }
      }
    }
    if (!Object.keys(files).length) throw new Error('没有可下载的原始文件')
    assertExportable(total)
    return writeZip(files)
  }

  // ───────── 战役侧 ─────────
  /** 一张图在本战役里有多少可导出的东西（每行显示真实条数；0 = 灰掉写「没有」）。 */
  async function campaignCounts(sceneId: string): Promise<MapExportCounts> {
    const d = docsOfMap(raw(), sceneId)
    const ref = refsOf(raw()).find((r) => r.map === sceneId)
    const base = ref ? lib.lookup(ref.version) : undefined
    const images = d ? collectAssetHashes([d.scene, d.layers, d.sources]) : new Set<string>()
    const noteImgs = d ? collectAssetHashes(d.notes) : new Set<string>()
    return {
      features: d ? await featureCount(d) : 0,
      notes: d?.notes.length ?? 0,
      state: list(raw(), 'positions').filter((p) => p.scene === sceneId).length,
      images: noteImgs.size,
      bytes: base ? await blobBytes(collectAssetHashes([base.scene, base.layers, base.notes, base.sources])) : await blobBytes(images),
    }
  }
  async function buildCampaign(picks: CampaignPick[]) {
    const { block, versions } = sliceForExport(raw(), picks, lib.lookup, await deps.lineage?.(), deps.kernel?.())
    const bundle = versions.length ? await app.svc().mapLibrary.bundle(versions) : { bases: [], versions: [], objects: [] }
    return { block, bundle }
  }
  async function exportCampaign(picks: CampaignPick[]): Promise<Blob> {
    const { block, bundle } = await buildCampaign(picks)
    return packMaps(app.svc().db, block, bundle, APP_VERSION)
  }
  // ───────── 书架侧 ─────────
  async function buildShelf(maps: string[], opts: ShelfExportOpts): Promise<{ block: Doc; bundle: MapBundle }> {
    if (!maps.length) throw Error('没有选择地图')
    if (!lib.work) await lib.loadWork()
    const w = lib.work!.map
    const bases = lib.bases.filter((b) => maps.includes(b.map) && b.versions.length)
    const ids = bases.flatMap((b) => (opts.all ? b.versions : [b.versions.at(-1)!]))
    let bundle = await app.svc().mapLibrary.bundle(ids)
    let latest = new Map(bases.map((b) => [b.map, b.versions.at(-1)!]))
    if (!opts.notes) {
      await lib.ensure(ids)
      bundle = trimmedBundle(bases.map((b) => ({ base: b, versions: (opts.all ? b.versions : [b.versions.at(-1)!]).map((id) => ({ rec: bundle.versions.find((v) => v.id === id) as MapVersionRecord, docs: lib.lookup(id)! })) })))
      latest = new Map(bundle.bases.map((b) => [b.map, b.versions.at(-1)!]))
    }
    const names = new Map(bases.map((b) => [b.map, b.name]))
    const patches = Object.fromEntries(Object.entries(patchesOf(w)).filter(([k]) => maps.includes(k)))
    const usedFolders = new Set<unknown>()
    for (const b of bases) { const d = lib.lookup(b.versions.at(-1)!); const f = patches[b.map]?.scene?.folder ?? d?.scene.folder; usedFolders.add(f) }
    const block: Doc = { refs: bases.map((b) => ({ map: b.map, version: latest.get(b.map)!, name: names.get(b.map) ?? '' })), folders: foldersUsed(list(w, 'folders'), usedFolders), ...(Object.keys(patches).length ? { patches } : {}) }
    return { block, bundle }
  }
  async function exportShelf(maps: string[], opts: ShelfExportOpts): Promise<Blob> {
    const { block, bundle } = await buildShelf(maps, opts)
    return packMaps(app.svc().db, block, bundle, APP_VERSION, opts.images)
  }
  /** 预估文件大小（图片按库里的真实字节数 + 内容文字长度）。 */
  async function estimate(kind: 'campaign', picks: CampaignPick[]): Promise<number>
  async function estimate(kind: 'shelf', maps: string[], opts: ShelfExportOpts): Promise<number>
  async function estimate(kind: 'campaign' | 'shelf', a: CampaignPick[] | string[], opts?: ShelfExportOpts): Promise<number> {
    const { block, bundle } = kind === 'campaign' ? await buildCampaign(a as CampaignPick[]) : await buildShelf(a as string[], opts!)
    const text = JSON.stringify(block).length + JSON.stringify(bundle).length
    return text + (kind === 'shelf' && !opts!.images ? 0 : await blobBytes(collectAssetHashes([block, bundle.objects])))
  }
  /** 导出前看一眼：这次导出里哪些只有链接（底图 / 玩家版网址、在线服务），收的那边要联网；没有 = 离线完整（P8-2）。 */
  async function exportLinkReport(kind: 'campaign', picks: CampaignPick[]): Promise<LinkReport>
  async function exportLinkReport(kind: 'shelf', maps: string[], opts: ShelfExportOpts): Promise<LinkReport>
  async function exportLinkReport(kind: 'campaign' | 'shelf', what: CampaignPick[] | string[], opts?: ShelfExportOpts): Promise<LinkReport> {
    const { block, bundle } = kind === 'campaign' ? await buildCampaign(what as CampaignPick[]) : await buildShelf(what as string[], opts!)
    // unsafe：原件自己写着带密钥的地址（不能带出去，导出会被拒绝；只给显示用的地址）
    return { ...linkOnlyOf(block, bundle), iconLinks: iconLinksOf(block, bundle.objects), unsafe: (await unsafeOriginals(app.svc().db, [block, bundle.objects])).map(({ name, links }) => ({ name, links })) }
  }
  /** 导出前说明：带走的笔记还挂在包外的人物 / 物品 / 资料条目上几处（不随包带走）。 */
  const outsideNotes = (picks: CampaignPick[]) => outsideAttachments(raw(), picks)
  /** 导出、存到地图库之前说明：连着人物、物品的有几处（放进别的战役会连不上）。 */
  const peopleOn = (picks: ReadonlyArray<Pick<CampaignPick, 'id' | 'notes'>>): number => peopleLinks(raw(), picks)
  return { outsideNotes, peopleOn, featureCount, exportOriginals, exportEntryOriginals, campaignCounts, exportCampaign, exportShelf, estimate, exportLinkReport }
}
