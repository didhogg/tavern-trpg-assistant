// 地图包进出的两个底层动作（P8-3 M6 / M7）：原件进资产库、找回缺失的地图库原版。
//   导出 / 导入的界面流程见 map-export.ts、map.ts readMapPackage / placeMapPackage（统一导出页与页签①）；旧的「合并进来 / 迁入书架 / 跨战役同步」整套已拆除。
import { collectAssetHashes } from '../core/files/assets'
import { settlePending, fileStoreOf } from '../core/files/file-store'
import type { BlobSource } from '../core/transfer/blobSource'
import { hashesOf } from '../core/map/library/records'
import { unpackMaps } from '../core/map/library/transfer'
import { refsOf, type Doc } from '../core/map/overlay'
import { useAppStore } from './app'
import { useCampaignStore } from './campaign'
import { useMapLibraryStore } from './map-library'
import type { Ref } from 'vue'

interface Deps {
  raw: Ref<unknown>
  space: Ref<string>
  readOnly: Ref<boolean>
  write: (fn: (m: unknown) => Doc) => void
}
export function useMapTransfers(d: Deps) {
  const app = useAppStore(),
    lib = useMapLibraryStore(),
    camp = useCampaignStore()
  /**
   * 原件 / 图片按内容哈希进资产库（已有的不重复存）。交回这一次新存进去的哈希（整批失败要退回时，只清这些）。
   * into 给了 = 每存好一份立刻记进这份名单：写到第二份失败时函数抛错、拿不到返回值，但调用方手里的名单已经有第一份，退回时找得到。
   */
  async function storeImages(images: ReadonlyMap<string, BlobSource>, into: string[] = []): Promise<string[]> {
    const db = app.svc().db
    const fresh: string[] = []
    const store = fileStoreOf(db)
    for (const [hash, source] of images) {
      if (await store.has(hash)) continue
      const got = await source.read()
      if ((await store.put(got.bytes, got.mime, { hash, createdAt: app.svc().now(), keep: true })).created) { fresh.push(hash); into.push(hash) }
      store.release(hash)
    }
    return fresh
  }
  /** 找回（M7 找回模式）：从地图包里把本战役缺的地图原版补进地图库，本战役自己的修改不动；补上之后旧图按「静默转独立图」接上。 */
  async function recoverMapFile(file: File): Promise<boolean> {
    const input = await unpackMaps(file, true)
    if (!input) return false
    const wanted = refsOf(camp.workspace?.data.map).filter((r) => !lib.lookup(r.version))
    if (!input.bundle.versions.some((v) => wanted.some((r) => r.map === v.map && r.version === v.id))) throw Error('文件里没有本战役缺少的地图原始版本')
    // 缺的版本是覆盖层版本时，要连它那张图的原始版本一起收（不然盖不上去）：同一张图的版本全收，已有的会自动跳过
    const versions = input.bundle.versions.filter((v) => wanted.some((r) => r.map === v.map))
    const hashes = new Set<string>(versions.flatMap(hashesOf).filter(Boolean))
    const objects = input.bundle.objects.filter((o) => hashes.has(o.hash))
    const needed = collectAssetHashes(objects)
    if (d.readOnly.value || d.space.value !== 'campaign') throw Error('请先打开可编辑的战役')
    await storeImages(new Map([...input.images].filter(([k]) => needed.has(k))))
    await app.svc().mapLibrary.absorb({ versions, objects, bases: input.bundle.bases.filter((b) => versions.some((v) => v.map === b.map)) })
    await lib.ensure(versions.map((v) => v.id))
    await lib.refreshBases()
    await settlePending(app.svc().db, [...needed])
    return true
  }
  return { storeImages, recoverMapFile }
}
