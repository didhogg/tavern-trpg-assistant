// 逐份写、逐份读（P8-rendering 单元 3 · B1）：内容逐字节一致；旧版导出的照常导入；一次只处理一份；坏一份整批不写。
import { describe, expect, it, vi } from 'vitest'
import { unzipSync, zipSync } from 'fflate'
import { assertExportable, openZip, writeZip } from '../../src/core/files/zip'
import { TrpgDatabase } from '../../src/core/db'
import { fileStoreOf, HOST_FILE_MIN } from '../../src/core/files/file-store'
import { AssetStore } from '../../src/core/assets/card-store'
import { exportAssetBundle, importAssetBundle, readAssetBundle } from '../../src/core/assets/bundle'
import { exportSaves } from '../../src/core/transfer/exporter'
import { importSaves } from '../../src/core/transfer/importer'
import { readSaveFile } from '../../src/core/transfer/saveFile'
import { packMaps, unpackMaps } from '../../src/core/map/library/transfer'
import { sha256Hex } from '../../src/core/hash'
import { readZip } from '../helpers/zip'
import { hostStore } from '../helpers/host-store'
import { OWNER, setup } from '../helpers/harness'

const image = (seed: number, n = HOST_FILE_MIN + 7): Uint8Array => { const out = Uint8Array.from({ length: n }, (_, i) => (i * 17 + seed) % 253); out.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]); return out }
/** 旧版的打包写法（整包一次压出来）。 */
const oldZip = async (blob: Blob): Promise<Blob> => new Blob([zipSync(unzipSync(new Uint8Array(await blob.arrayBuffer())), { level: 6, mtime: new Date(1980, 0, 1) }) as BlobPart])
async function withDb(fn: (db: TrpgDatabase) => Promise<void>, hosted = true): Promise<void> {
  const db = new TrpgDatabase(`zip-${crypto.randomUUID()}`), host = await hostStore()
  fileStoreOf(db).host = hosted ? host : null
  try { await fn(db) } finally { await db.delete(); await host.drop() }
}
async function seeded(db: TrpgDatabase) {
  const h = await setup(db)
  await h.campaign.startNewCampaign({ ...OWNER, ruleId: 'dnd5e2014', name: '甲' })
  const cards = new AssetStore(db)
  for (const n of [1, 2, 3]) await cards.create({ name: `图${n}`, source: { kind: 'local' }, format: 'image', uses: [] }, { file: { bytes: image(n) } })
  return h
}
const rows = async (db: TrpgDatabase) => ({ saves: await db.saves.toArray(), workspaces: await db.workspaces.toArray(), cards: (await db.assetCards.toArray()).map(({ updatedAt: _u, ...c }) => c) })
const files = async (db: TrpgDatabase) => Object.fromEntries(await Promise.all((await db.blobs.toCollection().primaryKeys()).map(async (h) => [String(h), sha256Hex((await fileStoreOf(db).get(String(h)))!.bytes)])))

describe('逐份打包', () => {
  it('解开后每份路径和内容逐字节一致，新旧两种解法都行；同样内容两次得到同样的包', async () => {
    const src = { 'b.json': '{"x":1}', 'a/big.bin': image(9, 9 * 1024 * 1024), 'empty': new Uint8Array(0), 'c.txt': async () => new TextEncoder().encode('晚点才取') }
    const one = await writeZip(src), two = await writeZip(src)
    expect(new Uint8Array(await one.arrayBuffer())).toEqual(new Uint8Array(await two.arrayBuffer()))
    for (const got of [await readZip(one), unzipSync(new Uint8Array(await one.arrayBuffer()))]) {
      expect(Object.keys(got).sort()).toEqual(['a/big.bin', 'b.json', 'c.txt', 'empty'])
      expect(sha256Hex(got['a/big.bin']!)).toBe(sha256Hex(src['a/big.bin']))
      expect(new TextDecoder().decode(got['c.txt'])).toBe('晚点才取')
    }
    expect((await openZip(one)).size('a/big.bin')).toBe(9 * 1024 * 1024)
  })
  it('超过能存的大小，动手前就说', () => {
    expect(() => assertExportable(2_000_000_000, 1_000_000_000)).toThrow('太大，存不出来')
  })
})

describe('旧版导出的能导入，新版导出再导回逐字段一致', () => {
  for (const old of [true, false]) {
    it(`${old ? '旧版' : '新版'}备份和单个存档`, () => withDb(async (from) => {
      const h = await seeded(from)
      for (const type of ['backup', 'save'] as const) {
        const save = (await from.saves.toArray())[0]!
        let blob = (await exportSaves({ db: from, now: h.clock, appVersion: '1' }, type === 'backup' ? { type } : { type, saveId: save.id })).blob
        if (old) blob = await oldZip(blob)
        await withDb(async (to) => {
          const b = await setup(to)
          const rec = await readSaveFile(blob)
          expect(await to.blobs.count()).toBe(0) // 识别阶段不存
          await importSaves({ db: to, campaign: b.campaign, now: h.clock, hasRule: () => true }, rec, { owner: OWNER, selectedIds: rec.saves.map((s) => s.id), mode: 'overwrite' })
          if (type === 'backup') { expect(await rows(to)).toEqual(await rows(from)); expect(await files(to)).toEqual(await files(from)) }
          else expect((await to.saves.toArray()).map((s) => s.snapshot)).toEqual([save.snapshot])
        })
      }
    }))
    it(`${old ? '旧版' : '新版'}素材包和地图包`, () => withDb(async (from) => {
      await seeded(from)
      let assets = (await exportAssetBundle({ db: from, now: Date.now, appVersion: '1' }, { range: { type: 'all' }, withCategories: true, withFiles: true })).blob
      const hash = (await from.blobs.toCollection().primaryKeys())[0] as string
      let maps = await packMaps(from, { scenes: [{ _id: 'S', name: '图', background: { src: `trpg-asset/${hash}.png` } }] }, { bases: [], versions: [], objects: [] }, '1')
      if (old) { assets = await oldZip(assets); maps = await oldZip(maps) }
      await withDb(async (to) => {
        await importAssetBundle(to, await readAssetBundle(assets))
        expect((await rows(to)).cards).toEqual((await rows(from)).cards)
        expect(await files(to)).toEqual(await files(from))
      })
      const got = (await unpackMaps(maps))!
      expect(sha256Hex((await got.images.get(hash)!.read()).bytes)).toBe(hash)
    }))
  }
})

describe('一次一份，坏一份整批不写', () => {
  it('解一份、存一份，再解下一份', () => withDb(async (from) => {
    const h = await seeded(from), blob = (await exportSaves({ db: from, now: h.clock, appVersion: '1' }, { type: 'backup' })).blob
    await withDb(async (to) => {
      const b = await setup(to), rec = await readSaveFile(blob), log: string[] = []
      for (const [hash, source] of rec.blobs) rec.blobs.set(hash, { size: source.size, read: async () => { log.push('读'); return source.read() } })
      const store = fileStoreOf(to), put = store.put.bind(store)
      vi.spyOn(store, 'put').mockImplementation(async (...a) => { const out = await put(...a); log.push('存'); return out })
      await importSaves({ db: to, campaign: b.campaign, now: h.clock, hasRule: () => true }, { ...rec, assets: undefined }, { owner: OWNER, selectedIds: [], mode: 'merge' })
      expect(log).toEqual(['读', '存', '读', '存', '读', '存'])
    })
  }))
  it('备份里有一份坏的：存档、素材、文件都不写', () => withDb(async (from) => {
    const h = await seeded(from), inside = await readZip((await exportSaves({ db: from, now: h.clock, appVersion: '1' }, { type: 'backup' })).blob)
    const bad = Object.keys(inside).filter((n) => n.startsWith('blobs/')).sort().at(-1)!
    inside[bad] = image(99)
    const blob = await writeZip(inside)
    await withDb(async (to) => {
      const b = await setup(to), rec = await readSaveFile(blob)
      await expect(importSaves({ db: to, campaign: b.campaign, now: h.clock, hasRule: () => true }, rec, { owner: OWNER, selectedIds: [], mode: 'overwrite' })).rejects.toThrow('哈希不一致')
      expect([await to.saves.count(), await to.assetCards.count(), await to.blobs.count()]).toEqual([0, 0, 0])
    })
  }))
})
