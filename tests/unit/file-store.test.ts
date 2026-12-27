// 文件存放层（P8-rendering 单元 3 · B1）：两种存处、待清单、唯一删除口、三处导入事务、后台线程按需取。
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { TrpgDatabase } from '../../src/core/db'
import { FileStore, fileStoreOf, hashFile, HOST_FILE_MIN, PENDING } from '../../src/core/files/file-store'
import { deleteUnreferencedBlobs, scanBlobReferences, sweepPendingFiles } from '../../src/core/files/blob-refs'
import { AssetStore } from '../../src/core/assets/card-store'
import { exportAssetBundle, importAssetBundle, readAssetBundle } from '../../src/core/assets/bundle'
import { importSaves } from '../../src/core/transfer/importer'
import type { RecognizedSaveFile } from '../../src/core/transfer/saveFile'
import { readerClient } from '../../src/core/map/sources/client'
import { ingestFiles, loadFile, oneAtATime } from '../../src/core/map/sources/worker-files'
import { sha256Hex } from '../../src/core/hash'
import { hostStore } from '../helpers/host-store'
import { tauriHostFiles } from '../../src/host/context'
const png = (n: number): Uint8Array => new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, n, n, n])

type Host = Awaited<ReturnType<typeof hostStore>>
async function withStore(fn: (db: TrpgDatabase, host: Host, store: FileStore) => Promise<void>, hosted = true): Promise<void> {
  const db = new TrpgDatabase(`files-${crypto.randomUUID()}`), host = await hostStore()
  const store = fileStoreOf(db)
  store.host = hosted ? host : null
  try { await fn(db, host, store) } finally { await db.delete(); await host.drop() }
}
const bytes = (n: number, seed = 1): Uint8Array => Uint8Array.from({ length: n }, (_, i) => (i * 31 + seed) % 251)
/** 够大、能进宿主的图片。 */
const bigPng = (seed: number): Uint8Array => { const out = bytes(HOST_FILE_MIN + 100, seed); out.set(png(1)); return out }
const later = (): number => Date.now() + 2 * 60 * 60_000
const ref = (h: string): { src: string; mime: string; size: number } => ({ src: `trpg-asset/${h}.png`, mime: 'image/png', size: 1 })

describe('FileStore', () => {
  it('刚好 64 KB 进宿主，差 1 字节、0 字节留浏览器库；读回一样；分块算的哈希一样', () => withStore(async (db, host, store) => {
    for (const n of [HOST_FILE_MIN, HOST_FILE_MIN - 1, 0]) {
      const data = bytes(n, n % 7), got = await store.put(new Blob([data as BlobPart]), 'image/png')
      expect(got.hash).toBe(sha256Hex(data))
      const rec = (await db.blobs.get(got.hash))!
      expect([!!rec.file, !!rec.bytes]).toEqual(n === HOST_FILE_MIN ? [true, false] : [false, true])
      expect((await store.get(got.hash))!.bytes).toEqual(data)
      expect(new Uint8Array(await (await store.blob(got.hash))!.arrayBuffer())).toEqual(data)
    }
    expect(await host.keys()).toHaveLength(1)
    const nine = bytes(9 * 1024 * 1024)
    expect(await hashFile(new Blob([nine as BlobPart]))).toBe(sha256Hex(nine))
  }))
  it('已有同内容只算哈希、不写宿主；旧记录（字节在库里）照常读', () => withStore(async (db, host, store) => {
    const old = bytes(HOST_FILE_MIN, 9), h = sha256Hex(old)
    await db.blobs.put({ hash: h, bytes: old, mime: 'image/png', size: old.length, createdAt: 1 })
    const set = vi.spyOn(host, 'setBlob')
    expect((await store.put(old, 'image/png')).created).toBe(false)
    expect(set).not.toHaveBeenCalled()
    expect((await store.get(h))!.bytes).toEqual(old)
  }))
  it('没有宿主：全部留浏览器库，内容一样', () => withStore(async (db, host, store) => {
    const data = bytes(HOST_FILE_MIN * 2), got = await store.put(data, 'image/png')
    expect((await db.blobs.get(got.hash))!.bytes).toEqual(data)
    expect(await host.keys()).toEqual([])
  }, false))
  it('两处引用删一处还在；都删了记录和宿主文件一起没', () => withStore(async (db, host, store) => {
    const { hash } = await store.put(bytes(HOST_FILE_MIN), 'image/png')
    const cards = new AssetStore(db)
    const a = await cards.create({ name: '甲', source: { kind: 'local' }, format: 'image', uses: [], file: ref(hash) }), b = await cards.create({ name: '乙', source: { kind: 'local' }, format: 'image', uses: [], file: ref(hash) })
    await db.assetCards.delete(a.id)
    expect(await deleteUnreferencedBlobs(db, [hash])).toEqual([])
    await db.assetCards.delete(b.id)
    expect(await deleteUnreferencedBlobs(db, [hash])).toEqual([hash])
    expect([await host.keys(), await db.meta.where('key').startsWith(PENDING).count()]).toEqual([[], 0])
  }))
  it('宿主文件删不掉：留在待清单里，下次再删', () => withStore(async (db, host, store) => {
    const { hash } = await store.put(bytes(HOST_FILE_MIN), 'image/png')
    host.fail.delete = true
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    await deleteUnreferencedBlobs(db, [hash])
    quiet.mockRestore()
    expect(await host.keys()).toHaveLength(1)
    host.fail.delete = false
    await sweepPendingFiles(db, later())
    expect([await host.keys(), await db.meta.where('key').startsWith(PENDING).count()]).toEqual([[], 0])
  }))
  it('写到一半抛错 / 强退（没提交）：一小时后清干净；一小时内、清理页、别处的删除都不动它', () => withStore(async (db, host, store) => {
    host.fail.set = true
    await expect(store.put(bytes(HOST_FILE_MIN, 3), 'image/png')).rejects.toThrow('断了')
    host.fail.set = false
    const batch = store.batch(), big = (await batch.put(bytes(HOST_FILE_MIN, 4), 'image/png')).hash, small = (await batch.put(bytes(100, 5), 'image/png')).hash
    // 另一个窗口看到的是同一个库、没有内存里的「占住」
    const other = new TrpgDatabase(db.name); fileStoreOf(other).host = host
    try {
      expect((await scanBlobReferences(other)).candidates).toEqual([])
      expect(await deleteUnreferencedBlobs(other, [big, small])).toEqual([])
      expect(await sweepPendingFiles(other)).toEqual([])
      expect(await host.keys()).toHaveLength(2)
      expect(await sweepPendingFiles(other, later())).toEqual(expect.arrayContaining([big, small]))
    } finally { other.close() }
    expect([await host.keys(), await db.blobs.count(), await db.meta.where('key').startsWith(PENDING).count()]).toEqual([[], 0, 0])
  }))
  it('取消（退回）：只删本次新存的，原来就有的不动', () => withStore(async (db, host, store) => {
    const had = (await store.put(bytes(HOST_FILE_MIN, 1), 'image/png')).hash
    const batch = store.batch()
    await batch.put(bytes(HOST_FILE_MIN, 1), 'image/png'); await batch.put(bytes(HOST_FILE_MIN, 2), 'image/png')
    await batch.rollback((h) => deleteUnreferencedBlobs(db, h, { pendingToo: true }))
    expect((await db.blobs.toArray()).map((r) => r.hash)).toEqual([had])
    expect(await host.keys()).toHaveLength(1)
  }))
  it('两个库的文件名前缀不同，各删各的', () => withStore(async (db, host, store) => {
    const second = new TrpgDatabase(`files-${crypto.randomUUID()}`); fileStoreOf(second).host = host
    try {
      const data = bytes(HOST_FILE_MIN), h = (await store.put(data, 'image/png')).hash
      await fileStoreOf(second).put(data, 'image/png')
      expect(await host.keys()).toHaveLength(2)
      await deleteUnreferencedBlobs(db, [h])
      expect((await fileStoreOf(second).get(h))!.bytes).toEqual(data)
    } finally { await second.delete() }
  }))
})

describe('三处导入：事务失败没有半份数据', () => {
  const nothing = async (db: TrpgDatabase, host: Host): Promise<void> => expect([await db.blobs.count(), await host.keys(), await db.assetCards.count(), await db.saves.count()]).toEqual([0, [], 0, 0])
  it('素材卡新建（大图进宿主，事务里不等宿主接口）：成功能写；写卡失败全退', () => withStore(async (db, host) => {
    const cards = new AssetStore(db), draft = { name: '甲', source: { kind: 'local' as const }, format: 'image' as const, uses: [] }
    const card = await cards.create(draft, { file: { bytes: bigPng(1) } })
    expect(await host.keys()).toHaveLength(1)
    await expect(cards.create({ ...draft, id: card.id }, { file: { bytes: bigPng(2) } })).rejects.toThrow()
    await expect(cards.update('没有这张', (c) => c, { file: { bytes: bigPng(3) } })).rejects.toThrow('不在了')
    expect([await db.blobs.count(), (await host.keys()).length, await db.assetCards.count()]).toEqual([1, 1, 1])
  }))
  it('素材包导入', () => withStore(async (db, host) => {
    let file!: Blob
    await withStore(async (from) => {
      await new AssetStore(from).create({ name: '甲', source: { kind: 'local' }, format: 'image', uses: [] }, { file: { bytes: bigPng(1) } })
      file = (await exportAssetBundle({ db: from, now: Date.now, appVersion: '1' }, { range: { type: 'all' }, withCategories: true, withFiles: true })).blob
    })
    const parsed = await readAssetBundle(file)
    const boom = vi.spyOn(db.assetCards, 'put').mockRejectedValueOnce(new Error('写卡失败'))
    await expect(importAssetBundle(db, parsed)).rejects.toThrow('写卡失败')
    await nothing(db, host)
    boom.mockRestore()
    expect((await importAssetBundle(db, parsed)).added).toBe(1)
    expect(await host.keys()).toHaveLength(1)
  }))
  it('存档导入：事务失败、某一份坏掉都不留文件', () => withStore(async (db, host) => {
    const one = bigPng(1), two = bigPng(2)
    const source = (d: Uint8Array, bad = false) => ({ size: d.length, read: async () => { if (bad) throw new Error('这一份坏了'); return { bytes: d, mime: 'image/png' } } })
    const rec = (bad: boolean): RecognizedSaveFile => ({ type: 'save', manifest: { format: 'trpg-save', formatVersion: 4, appVersion: '1', exportedAt: '', ruleIds: [], dependencies: [], kernelVersions: [] }, saves: [], workspaces: [], libraryFiles: {}, blobs: new Map([[sha256Hex(one), source(one)], [sha256Hex(two), source(two, bad)]]) })
    const deps = { db, campaign: {} as never, now: Date.now, hasRule: () => true }, opts = { owner: { ownerKey: 'o', ownerLabel: 'o' }, selectedIds: [] }
    await expect(importSaves(deps, rec(true), opts)).rejects.toThrow('坏了')
    await nothing(db, host)
    const real = db.transaction.bind(db) as (...a: unknown[]) => unknown
    let failed = false
    const boom = vi.spyOn(db, 'transaction').mockImplementation(((...a: unknown[]) => (!failed && Array.isArray(a[1]) && a[1].includes(db.saves) ? (failed = true, Promise.reject(new Error('事务失败'))) : real(...a))) as never)
    await expect(importSaves(deps, rec(false), opts)).rejects.toThrow('事务失败')
    await nothing(db, host)
    boom.mockRestore()
    await importSaves(deps, rec(false), opts)
    expect([await db.blobs.count(), (await host.keys()).length]).toEqual([2, 2])
  }))
})

describe('宿主接口就绪得慢', () => {
  it('超过旧的 5 秒线也接得上：读旧文件、存新文件都走宿主', () => withStore(async (db, host, store) => {
    const old = (await store.put(bytes(HOST_FILE_MIN, 1), 'image/png')).hash
    let ready!: () => void
    const host$ = new Promise<typeof host>((ok) => { ready = () => ok(host) })
    vi.stubGlobal('window', { __TAURITAVERN__: { ready: host$, api: { extension: { store: host } } } })
    try {
      const fresh = new TrpgDatabase(db.name), later$ = fileStoreOf(fresh)
      later$.connect(tauriHostFiles())
      expect(later$.hostWait).toBeGreaterThan(5_000)
      const reading = later$.get(old), saving = later$.put(bytes(HOST_FILE_MIN, 2), 'image/png')
      setTimeout(ready, 30)
      expect((await reading)!.bytes).toEqual(bytes(HOST_FILE_MIN, 1))
      expect((await fresh.blobs.get((await saving).hash))!.file).toBeTruthy()
      fresh.close()
    } finally { vi.unstubAllGlobals() }
  }))
  it('一直不就绪：明确报错，没有写进浏览器库；小文件照常存', () => withStore(async (db, _host, store) => {
    store.connect(new Promise(() => undefined)); store.hostWait = 30
    await expect(store.put(bytes(HOST_FILE_MIN), 'image/png')).rejects.toThrow('还没就绪')
    expect([await db.blobs.count(), await db.meta.where('key').startsWith(PENDING).count()]).toEqual([0, 0])
    expect((await store.put(bytes(10), 'image/png')).created).toBe(true)
  }))
  it('没有 TauriTavern = 确定没有', () => {
    vi.stubGlobal('window', {})
    try { expect(tauriHostFiles()).toBeNull() } finally { vi.unstubAllGlobals() }
  })
})

describe('后台线程', () => {
  it('一次只要一份', async () => {
    let now = 0, most = 0
    const ask = oneAtATime(async (k) => { most = Math.max(most, ++now); await new Promise((r) => setTimeout(r, 3)); now--; if (k === 'b') throw new Error('没有'); return k })
    expect((await Promise.allSettled(['a', 'b', 'c'].map(ask))).map((r) => r.status)).toEqual(['fulfilled', 'rejected', 'fulfilled'])
    expect(most).toBe(1)
  })
  it('读原件：存在宿主的取得到；要进宿主的在界面线程存，小的交后台，结果按原次序', () => withStore(async (db, host) => {
    const sent: string[] = []
    class FakeWorker {
      onmessage: ((e: { data: unknown }) => void) | null = null
      onerror = null
      constructor() { setTimeout(() => this.onmessage!({ data: { ready: true } }), 0) }
      postMessage(m: { id: number; op: string; dbName: string; files: Array<{ path: string; file: Blob }> }) {
        const plain = new TrpgDatabase(m.dbName)
        sent.push(...m.files.map((f) => f.path))
        void ingestFiles(plain, m.files, 0).then((ok) => { plain.close(); this.onmessage!({ data: { id: m.id, ok } }) })
      }
      terminate() {}
    }
    vi.stubGlobal('Worker', FakeWorker)
    try {
      const client = readerClient(new URL('file:///w.js'), db.name, db)
      const big = bytes(HOST_FILE_MIN, 6), out = await client.ingest([{ path: 's1', file: new Blob([new Uint8Array([1])]) }, { path: 'big', file: new Blob([big as BlobPart]) }, { path: 's2', file: new Blob([new Uint8Array([2])]) }])
      expect(out.files.map((f) => f.path)).toEqual(['s1', 'big', 's2'])
      expect(sent).toEqual(['s1', 's2'])
      expect(await host.keys()).toHaveLength(1)
      expect((await loadFile(db, out.files[1]!)).bytes).toEqual(big)
      client.close()
    } finally { vi.unstubAllGlobals() }
  }))
})

describe('没有绕过 FileStore 的读写', () => {
  it('图片表的写入只在 file-store 和旧图迁移里', () => {
    const walk = (d: string): string[] => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : /\.(ts|vue)$/.test(n) ? [p] : [] })
    const src = join(__dirname, '../../src')
    const hit = walk(src).filter((f) => /blobs['"]?\)?\s*\.\s*(put|add|bulkPut|bulkAdd|update|modify)\(/.test(readFileSync(f, 'utf8'))).map((f) => f.slice(src.length + 1)).sort()
    expect(hit).toEqual(['core/files/asset-migrate.ts', 'core/files/file-store.ts'])
  })
})
