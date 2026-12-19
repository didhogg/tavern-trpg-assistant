// 我的素材（P8-ASSET-1 步骤 1）：素材卡读写、文件保护、数据库升级。
import Dexie from 'dexie'
import { describe, expect, it } from 'vitest'
import { AssetStore } from '../../src/core/assets/card-store'
import { hrefKey, normalizeUrl, sourceKey, type AssetCard } from '../../src/core/assets/records'
import { TrpgDatabase } from '../../src/core/db'
import { collectAssetHashes } from '../../src/core/files/assets'
import { deleteUnreferencedBlobs, referencedAnywhere, scanBlobReferences } from '../../src/core/files/blob-refs'
import { withDb } from '../helpers/fixtures'

const png = (n: number): Uint8Array => new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, n, n, n])
const draft = (name = '地精'): Parameters<AssetStore['create']>[0] => ({ name, source: { kind: 'local', fileName: `${name}.png` }, format: 'image', uses: [{ use: 'token', category: null, settings: { w: 1, h: 1 } }, { use: 'icon', category: null, settings: {} }] })
const hashOf = (src: string): string => /([0-9a-f]{64})/.exec(src)![1]!

describe('素材卡读写', () => {
  it('新建：文件和卡同一个事务写入；useKeys 只由 AssetStore 生成（传进来的作废）', async () => {
    await withDb(async (db) => {
      const store = new AssetStore(db)
      const card = await store.create({ ...draft(), useKeys: ['乱写的'] } as never, { file: { bytes: png(1), mime: 'image/png' } })
      expect(card.useKeys.sort()).toEqual(['icon', 'token'])
      expect(card.file?.src).toMatch(/^trpg-asset\/[0-9a-f]{64}\.png$/)
      expect(await db.blobs.get(hashOf(card.file!.src))).toBeTruthy()
      // 只写 uses 数组、绕过 AssetStore 直接 put，不会自动出 useKeys（所以界面不许绕）
      await db.assetCards.put({ ...card, id: 'raw', useKeys: [] })
      expect((await store.byUse('token')).map((c) => c.id)).toEqual([card.id])
      // 经 AssetStore 改用途：索引跟着变
      const edited = await store.update(card.id, (c) => ({ ...c, uses: [{ use: 'portrait', category: null, settings: {} }] }))
      expect(edited.useKeys).toEqual(['portrait'])
      expect((await store.byUse('token')).length).toBe(0)
      expect((await store.byUse('portrait')).map((c) => c.id)).toEqual([card.id])
    })
  })
  it('类型没登记 = 抛错且什么都不写', async () => {
    await withDb(async (db) => {
      const store = new AssetStore(db)
      await expect(store.create(draft(), { file: { bytes: new Uint8Array([1]), mime: 'application/x-nothing' } })).rejects.toThrow(/打不开/)
      expect(await db.assetCards.count()).toBe(0)
      expect(await db.blobs.count()).toBe(0)
    })
  })
  it('同一个文件可以建两张卡：文件只存一份', async () => {
    await withDb(async (db) => {
      const store = new AssetStore(db)
      await store.create(draft('甲'), { file: { bytes: png(2), mime: 'image/png' } })
      await store.create(draft('甲（另存）'), { file: { bytes: png(2), mime: 'image/png' } })
      expect(await db.assetCards.count()).toBe(2)
      expect(await db.blobs.count()).toBe(1)
    })
  })
  it('删卡只删这一行、文件不动；撤销原样放回', async () => {
    await withDb(async (db) => {
      const store = new AssetStore(db)
      const card = await store.create(draft(), { file: { bytes: png(3), mime: 'image/png' } })
      const gone = await store.remove(card.id)
      expect(await db.assetCards.count()).toBe(0)
      expect(await db.blobs.count()).toBe(1)
      await store.restore(gone!)
      expect(await store.get(card.id)).toMatchObject({ id: card.id, name: '地精', useKeys: expect.arrayContaining(['token']) })
    })
  })
})

describe('文件保护：素材卡是持有者', () => {
  it('卡的 file 和 copy 都算在用；引用收集认 { src } 写法，认不出裸哈希字段', async () => {
    await withDb(async (db) => {
      const store = new AssetStore(db)
      const card = await store.create({ ...draft(), source: { kind: 'online', url: 'https://x.example/a.png' } }, { file: { bytes: png(4), mime: 'image/png' }, copy: { bytes: png(5), mime: 'image/png' } })
      expect(collectAssetHashes(card).size).toBe(2)
      expect(collectAssetHashes({ file: { hash: hashOf(card.file!.src) } }).size).toBe(0) // 裸哈希：引用保护认不出，所以卡不许这么写
      await db.blobs.put({ hash: 'f'.repeat(64), bytes: new Uint8Array([9]), mime: 'image/png', size: 1, createdAt: 1 })
      const r = await scanBlobReferences(db)
      expect(r.kept.map((k) => k.hash).sort()).toEqual([hashOf(card.file!.src), hashOf(card.copy!.src)].sort())
      expect(r.kept[0]!.holders[0]!.kind).toBe('asset-card')
      expect(r.candidates.map((c) => c.hash)).toEqual(['f'.repeat(64)])
      expect(r.unverified).toEqual([])
    })
  })
  it('取消地图导入的清理：卡在用的文件一个不删，没人用的才删', async () => {
    await withDb(async (db) => {
      const store = new AssetStore(db)
      const card = await store.create(draft(), { file: { bytes: png(6), mime: 'image/png' } })
      const free = 'e'.repeat(64)
      await db.blobs.put({ hash: free, bytes: new Uint8Array([9]), mime: 'image/png', size: 1, createdAt: 1 })
      const dropped = await deleteUnreferencedBlobs(db, [hashOf(card.file!.src), free])
      expect(dropped).toEqual([free])
      expect(await db.blobs.get(hashOf(card.file!.src))).toBeTruthy()
      expect(await db.blobs.get(free)).toBeUndefined()
    })
  })
  it('地图、历史存档、书架里用的文件，删掉卡以后也不会被清理', async () => {
    await withDb(async (db) => {
      const store = new AssetStore(db)
      const card = await store.create(draft(), { file: { bytes: png(7), mime: 'image/png' } })
      const h = hashOf(card.file!.src)
      await db.workspaces.put({ ownerKey: 'o', ownerLabel: 'x', ruleId: 'r', data: { map: { layers: [{ data: { features: [{ properties: { _style: { icon: card.file!.src } } }] } }] } } } as never)
      await store.remove(card.id)
      expect([...(await referencedAnywhere(db, [h]))]).toEqual([h])
      expect(await deleteUnreferencedBlobs(db, [h])).toEqual([])
    })
  })
  it('查和删之间并发写卡：不会出现「卡在、文件没了」', async () => {
    for (let round = 0; round < 8; round++) {
      await withDb(async (db) => {
        const store = new AssetStore(db)
        const bytes = png(10 + round)
        // 先让文件已经在表里、没人用（像取消导入时留下的临时文件），再让清理和「用同一个文件建卡」同时发生
        const probe = await store.create(draft('探'), { file: { bytes, mime: 'image/png' } })
        const h = hashOf(probe.file!.src)
        await store.remove(probe.id)
        const [dropped, made] = await Promise.all([deleteUnreferencedBlobs(db, [h]), store.create(draft('新'), { file: { bytes, mime: 'image/png' } })])
        const has = await db.blobs.get(h)
        expect(made.file!.src).toContain(h)
        expect(has, `第 ${round} 轮 dropped=${dropped.length}`).toBeTruthy()
        expect(await db.assetCards.get(made.id)).toBeTruthy()
      })
    }
  })
})

describe('同一张图怎么判（设计 §10.14 缺口 6）', () => {
  it('本地按内容；在线按规范化网址；资料库按来源身份 + 条目 + 作者 href；三类互不相同', () => {
    expect(normalizeUrl('  HTTPS://Img.Example.COM/A/B.png?x=1 ')).toBe('https://img.example.com/A/B.png?x=1')
    expect(normalizeUrl('https://img.example.com/a.png')).not.toBe(normalizeUrl('https://img.example.com/A.png'))
    const net = sourceKey({ kind: 'online', url: 'https://a.example/x.webp' })
    const lib = sourceKey({ kind: 'library', set: 'cn-official', prop: 'monster', entry: 'h1', href: { type: 'external', url: 'https://a.example/x.webp' }, role: 'art', candidates: [] })
    expect(net).not.toBe(lib)
    expect(sourceKey({ kind: 'library', set: 's', prop: 'monster', entry: 'h1', href: { type: 'internal', path: 'bestiary/MM/A.webp' }, role: 'art', candidates: [] }))
      .toBe(sourceKey({ kind: 'library', set: 's', prop: 'monster', entry: 'h1', href: 'bestiary/MM/A.webp', role: 'token', candidates: ['x'] }))
    expect(hrefKey({ type: 'internal', path: '/a/b.webp' })).toBe('a/b.webp')
    expect(sourceKey({ kind: 'local' }, 'abc')).toBe('local:abc')
    expect(sourceKey({ kind: 'local' }, null)).toBeNull()
  })
})

describe('数据库升级 v5 → v6', () => {
  const v5 = (name: string) => {
    const old = new Dexie(name)
    old.version(5).stores({ blobs: 'hash', workspaces: 'ownerKey, ruleId, *mapRefs', saves: 'id, [ownerKey+ruleId], ruleId, kind, deletedAt, *mapRefs', meta: 'key', mapObjects: 'hash', mapVersions: 'id, map', mapBases: 'map', mapWork: 'key' })
    return old
  }
  it('旧数据保留；新表可写；旧版本代码重新打开能读写旧表，再回新版素材卡还在', async () => {
    const name = `upgrade-${crypto.randomUUID()}`
    try {
      const old = v5(name)
      await old.open()
      await old.table('blobs').put({ hash: 'a'.repeat(64), bytes: new Uint8Array([1]), mime: 'image/png', size: 1, createdAt: 1 })
      await old.table('meta').put({ key: 'k', value: 1 })
      await old.table('workspaces').put({ ownerKey: 'o', ruleId: 'r', data: { n: 1 }, mapRefs: [] })
      old.close()

      const now = new TrpgDatabase(name)
      await now.open()
      expect(await now.blobs.count()).toBe(1)
      expect((await now.meta.get('k'))?.value).toBe(1)
      expect((await now.workspaces.get('o'))?.ruleId).toBe('r')
      const card = await new AssetStore(now).create(draft(), { file: { bytes: png(1), mime: 'image/png' } })
      now.close()

      // 旧版本代码重新打开（只认识旧表）：能读、能写旧表；不认识素材卡
      const back = v5(name)
      await back.open()
      expect(await back.table('blobs').count()).toBe(2)
      await back.table('meta').put({ key: 'k2', value: 2 })
      expect(back.tables.map((t) => t.name)).not.toContain('assetCards')
      back.close()

      const again = new TrpgDatabase(name)
      await again.open()
      expect((await again.assetCards.get(card.id))?.name).toBe('地精')
      expect((await again.meta.get('k2'))?.value).toBe(2)
      again.close()
    } finally { await Dexie.delete(name) }
  })
})

const _typecheck: AssetCard | null = null
void _typecheck

describe('最近用过（直接使用的资料库 / 内置素材也算，且不建卡）', () => {
  it('同一张图同一用途只留最新一条；按用途看；不碰素材卡表；最多 60 条', async () => {
    const { RecentStore, RECENT_MAX } = await import('../../src/core/assets/recent')
    await withDb(async (db) => {
      let t = 0
      const recent = new RecentStore(db, () => ++t)
      const lib = { kind: 'library' as const, set: 'cn-official', prop: 'monster', entry: 'h1', href: 'a/b.webp', role: 'token', candidates: [] }
      await recent.record({ use: 'token', name: '地精', src: 'https://x/a.webp', source: lib })
      await recent.record({ use: 'icon', name: '帐篷', src: 'trpg-asset/' + 'a'.repeat(64) + '.svg', source: { kind: 'builtin', pack: 'phosphor', id: 'tent' } })
      await recent.record({ use: 'token', name: '地精（再用）', src: 'https://x/a.webp', source: lib })
      expect((await recent.list('token')).map((e) => e.name)).toEqual(['地精（再用）'])
      expect((await recent.list()).map((e) => e.use)).toEqual(['token', 'icon'])
      expect(await db.assetCards.count()).toBe(0)
      for (let i = 0; i < RECENT_MAX + 5; i++) await recent.record({ use: 'icon', name: `n${i}`, src: `https://x/${i}.png` })
      expect((await recent.list()).length).toBe(RECENT_MAX)
    })
  })
})

describe('响应式代理对象也能存（界面传来的就是代理）', () => {
  it('create / update / restore 前拷成普通对象，不会 DataCloneError', async () => {
    const { reactive } = await import('vue')
    await withDb(async (db) => {
      const store = new AssetStore(db)
      const d = reactive({ ...draft(), uses: [{ use: 'icon', category: null, settings: { view: { x: 0, y: 0, scale: 1 } } }] })
      const card = await store.create(d as never, { file: { bytes: png(30), mime: 'image/png' } })
      const next = await store.update(card.id, (c) => ({ ...c, uses: reactive(c.uses) as never }))
      await store.restore(reactive(next) as never)
      expect((await store.get(card.id))?.uses[0]?.settings).toEqual({ view: { x: 0, y: 0, scale: 1 } })
    })
  })
})
