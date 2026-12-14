// 统一地图导出的数据（P8-L1，设计稿 §8.5.3）：战役侧按每张图的包含内容切地图块；书架侧按版本（仅最新 / 全部）、底图与参考图、笔记打包。
//   切法在 core/map/library/export.ts（纯函数），打包在 transfer.ts 的 packMaps（.trpgsave，format: 'trpg-map'）。
import type { Ref } from 'vue'
import { writeZip } from '../core/files/zip'
import { readSources } from '../core/map/sources/records'
import { sourceViews } from '../core/map/content/views'
import type { BaseDocs } from '../core/map/overlay'
import { useAppStore } from './app'
import { useMapLibraryStore } from './map-library'
import { APP_VERSION } from '../core/services'
import { collectAssetHashes } from '../core/files/assets'
import { isObject } from '../core/saves/state'
import { patchesOf, refsOf, type Doc } from '../core/map/overlay'
import { docsOfMap } from '../core/map/library/docs'
import { sliceForExport, trimmedBundle, type CampaignPick } from '../core/map/library/export'
import { packMaps, list } from '../core/map/library/transfer'
import type { MapBundle } from '../core/map/library/service'
import type { MapVersionRecord } from '../core/map/library/records'

export interface ShelfExportOpts { all: boolean; images: boolean; notes: boolean }
export interface MapExportCounts { features: number | '未知'; notes: number; state: number; images: number; bytes: number }

export function useMapExport(deps: { raw: Ref<unknown>; space: Ref<string> }) {
  const app = useAppStore()
  const lib = useMapLibraryStore()
  const raw = () => (isObject(deps.raw.value) ? deps.raw.value : {}) as Doc
  const blobBytes = async (hashes: Set<string>): Promise<number> => (await app.svc().db.blobs.bulkGet([...hashes])).reduce((n, b) => n + (b?.size ?? 0), 0)

  async function featureCount(d: BaseDocs): Promise<number | '未知'> {
    let total = d.layers.reduce((n, l) => n + (!l.removed && isObject(l.data) && Array.isArray(l.data.features) ? l.data.features.length : 0), 0)
    const { sources, problems } = readSources(d)
    if (problems.length) return '未知'
    const svc = app.svc().mapContent
    for (const s of sources) {
      if (s.parent || s.reader === 'none' || !s.uses.some(u => u.as === 'data' && u.scene === d.scene._id)) continue
      if (!svc) return '未知'
      try {
        for (const l of sourceViews(s, await svc.open(s, sources))) {
          if (l.scene !== d.scene._id || l.meta?.geometry === 'no') continue
          if (l.count == null || l.meta?.problems.length) return '未知'
          total += l.count
        }
      } catch { return '未知' }
    }
    return total
  }

  async function exportOriginals(ids: readonly string[]) {
    const { sources } = readSources(raw())
    const files: Record<string, Uint8Array> = Object.create(null)
    for (const [i,id] of [...new Set(ids)].entries()) {
      const s = sources.find(x => x.id === id)
      if (!s) throw new Error('找不到来源')
      const folder = (i+1) + '-' + encodeURIComponent(s.name)
      for (const f of s.files) {
        const path = f.path.replaceAll('\\','/')
        if (path.split('/').some(x => !x || x === '..' || x === '.')) throw new Error('原件路径无效')
        const b = await app.svc().db.blobs.get(f.hash)
        if (!b) throw new Error('缺原件：' + path)
        const key = folder + '/' + path
        if (files[key]) throw new Error('原件路径重复：' + path)
        files[key] = b.bytes
      }
    }
    if (!Object.keys(files).length) throw new Error('没有选择原件')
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
    const { block, versions } = sliceForExport(raw(), picks, lib.lookup)
    const bundle = versions.length ? await app.svc().mapLibrary.bundle(versions) : { bases: [], versions: [], objects: [] }
    return { block, bundle }
  }
  async function exportCampaign(picks: CampaignPick[]): Promise<Uint8Array> {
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
    const block: Doc = { refs: bases.map((b) => ({ map: b.map, version: latest.get(b.map)!, name: names.get(b.map) ?? '' })), folders: list(w, 'folders').filter((f) => usedFolders.has(f._id)), ...(Object.keys(patches).length ? { patches } : {}) }
    return { block, bundle }
  }
  async function exportShelf(maps: string[], opts: ShelfExportOpts): Promise<Uint8Array> {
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
  return { featureCount, exportOriginals, campaignCounts, exportCampaign, exportShelf, estimate }
}
