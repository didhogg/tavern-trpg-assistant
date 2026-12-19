// 素材库管理（P8-ASSET-2）：批量整理、分类管理、用在哪、在线恢复。
import { describe, expect, it } from 'vitest'
import { AssetCenter } from '../../src/core/assets/center'
import { AssetManager } from '../../src/core/assets/manage'
import { AssetRecovery } from '../../src/core/assets/recover'
import { usageOfCard } from '../../src/core/assets/usage'
import { nodesOf } from '../helpers/categories'
import { withDb } from '../helpers/fixtures'

const png = (n: number): Uint8Array => new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, n, n, n])
const mp3 = new Uint8Array([0x49, 0x44, 0x33, 3, 0, 0, 0, 0, 0, 0])
const hashOf = (src: string): string => /([0-9a-f]{64})/.exec(src)![1]!
const mk = (id: string) => ({ id, name: id, source: { kind: 'local' as const }, format: 'image', uses: [{ use: 'illustration', category: null, settings: {} }] })

describe('批量改用途与移分类', () => {
  it('加用途：格式不合的跳过并写原因；撤销原样放回；索引跟着变', async () => {
    await withDb(async (db) => {
      const c = new AssetCenter(db)
      const a = await c.store.create(mk('甲'), { file: { bytes: png(1) } })
      const b = await c.store.create({ ...mk('乙'), format: 'audio' }, { file: { bytes: mp3, name: 'x.mp3' } })
      const m = new AssetManager(db)
      const r = await m.changeUses([a.id, b.id], { add: { use: 'token', category: null } })
      expect(r.changed).toBe(1)
      expect(r.skipped).toEqual([expect.objectContaining({ id: b.id, why: expect.stringContaining('棋子只能用') })])
      expect((await c.store.byUse('token')).map((x) => x.id)).toEqual([a.id])
      // 加上的用途带默认设置
      expect((await c.store.get(a.id))!.uses.find((u) => u.use === 'token')!.settings).toMatchObject({ width: 1, height: 1 })
      await m.undo(r.undo)
      expect((await c.store.byUse('token')).length).toBe(0)
      expect((await c.store.get(a.id))!.uses.map((u) => u.use)).toEqual(['illustration'])
    })
  })
  it('去掉用途只去掉用途和它的设置，素材和文件还在', async () => {
    await withDb(async (db) => {
      const c = new AssetCenter(db)
      const a = await c.store.create(mk('甲'), { file: { bytes: png(1) } })
      const r = await new AssetManager(db).changeUses([a.id], { remove: ['illustration'] })
      expect(r.changed).toBe(1)
      const now = await c.store.get(a.id)
      expect(now!.uses).toEqual([])
      expect(now!.file).toBeTruthy()
      expect(await db.blobs.get(hashOf(now!.file!.src))).toBeTruthy()
    })
  })
  it('移到分类：没有这个用途的卡跳过', async () => {
    await withDb(async (db) => {
      const c = new AssetCenter(db)
      const a = await c.store.create(mk('甲'), { file: { bytes: png(1) } })
      const b = await c.store.create({ ...mk('乙'), uses: [{ use: 'token', category: null, settings: {} }] }, { file: { bytes: png(2) } })
      const r = await new AssetManager(db).moveToCategory([a.id, b.id], 'illustration', 'x')
      expect(r.changed).toBe(1)
      expect(r.skipped[0]!.id).toBe(b.id)
      expect((await c.store.get(a.id))!.uses[0]!.category).toBe('x')
    })
  })
})

describe('分类管理', () => {
  it('新建、重名拦截、两层上限、改名、上移下移、隐藏', async () => {
    await withDb(async (db) => {
      const m = new AssetManager(db, Date.now, (() => { let n = 0; return () => `c${++n}` })())
      const nodes = () => db.assetCategories.toArray().then((rows) => nodesOf('illustration', rows))
      const a = await m.createCategory('illustration', null, '地点', await nodes())
      const b = await m.createCategory('illustration', null, '危险', await nodes())
      await expect(m.createCategory('illustration', null, '地点', await nodes())).rejects.toThrow(/已经有叫/)
      const sub = await m.createCategory('illustration', a.id, '城镇', await nodes())
      await expect(m.createCategory('illustration', sub.id, '街道', await nodes())).rejects.toThrow(/最多两层/)
      expect((await nodes()).map((n) => n.name)).toEqual(['地点', '城镇', '危险'])
      const dangerNode = (await nodes()).find((n) => n.id === b.id)!
      await m.moveCategory('illustration', dangerNode, -1, await nodes())
      expect((await nodes()).filter((n) => !n.parent).map((n) => n.name)).toEqual(['危险', '地点'])
      await m.renameCategory('illustration', (await nodes()).find((n) => n.id === a.id)!, '去处', await nodes())
      expect((await nodes()).find((n) => n.id === a.id)!.name).toBe('去处')
      await m.setHidden('illustration', (await nodes()).find((n) => n.id === a.id)!, true)
      expect((await nodes()).find((n) => n.id === a.id)!.hidden).toBe(true)
    })
  })
  it('默认分类：能隐藏、能改名，不能删；改默认顺序只记差别', async () => {
    await withDb(async (db) => {
      const m = new AssetManager(db)
      const nodes = () => db.assetCategories.toArray().then((rows) => nodesOf('audio', rows))
      const music = (await nodes()).find((n) => n.name === '音乐')!
      await expect(m.deleteCategory('audio', music, await nodes())).rejects.toThrow(/默认分类/)
      await m.setHidden('audio', music, true)
      expect((await nodes()).find((n) => n.name === '音乐')!.hidden).toBe(true)
      await m.moveCategory('audio', (await nodes()).find((n) => n.name === '音乐')!, 1, await nodes())
      expect((await nodes()).filter((n) => !n.parent).map((n) => n.name).slice(0, 2)).toEqual(['环境音', '音乐'])
    })
  })
  it('删分类：里面的素材（含子分类）移到上一级；撤销全部放回', async () => {
    await withDb(async (db) => {
      const c = new AssetCenter(db)
      const m = new AssetManager(db, Date.now, (() => { let n = 0; return () => `k${++n}` })())
      const nodes = () => db.assetCategories.toArray().then((rows) => nodesOf('illustration', rows))
      const main = await m.createCategory('illustration', null, '地点', await nodes())
      const sub = await m.createCategory('illustration', main.id, '城镇', await nodes())
      const a = await c.store.create({ ...mk('甲'), uses: [{ use: 'illustration', category: sub.id, settings: {} }] }, { file: { bytes: png(1) } })
      const b = await c.store.create({ ...mk('乙'), uses: [{ use: 'illustration', category: main.id, settings: {} }] }, { file: { bytes: png(2) } })
      // 删子分类 → 上移到主分类
      const r1 = await m.deleteCategory('illustration', (await nodes()).find((n) => n.id === sub.id)!, await nodes())
      expect(r1.moved).toBe(1)
      expect((await c.store.get(a.id))!.uses[0]!.category).toBe(main.id)
      // 删主分类 → 未分类
      const r2 = await m.deleteCategory('illustration', (await nodes()).find((n) => n.id === main.id)!, await nodes())
      expect(r2.moved).toBe(2)
      expect((await c.store.get(b.id))!.uses[0]!.category).toBeNull()
      expect((await nodes()).length).toBe(0)
      await m.undo(r2.undo)
      expect((await c.store.get(b.id))!.uses[0]!.category).toBe(main.id)
      expect((await nodes()).map((n) => n.id)).toContain(main.id)
    })
  })
})

describe('用在哪', () => {
  it('素材卡、当前数据、存档、最近删除的存档分开列；数的是写了几处；带查到时间', async () => {
    await withDb(async (db) => {
      const c = new AssetCenter(db, { now: () => 1234 })
      const a = await c.store.create(mk('甲'), { file: { bytes: png(1) } })
      const b = await c.store.create(mk('甲（另存）'), { file: { bytes: png(1) } })
      const src = a.file!.src
      await db.workspaces.put({ ownerKey: 'o', ownerLabel: '托林', ruleId: 'dnd5e', data: { map: { icons: [{ _style: { icon: { src } } }, { _style: { icon: { src } } }] } } } as never)
      await db.saves.put({ id: 's1', ownerKey: 'o', ownerLabel: '托林', ruleId: 'dnd5e', name: '第5次团', kind: 'manual', snapshot: { a: src } } as never)
      await db.saves.put({ id: 's2', ownerKey: 'o', ownerLabel: '托林', ruleId: 'dnd5e', name: '旧测试', kind: 'manual', deletedAt: 1, snapshot: { a: src } } as never)
      const u = await usageOfCard(db, a, () => 9)
      expect(u.at).toBe(9)
      expect(u.hash).toBe(hashOf(src))
      expect(u.sameFileCards.map((x) => x.id)).toEqual([b.id])
      const kinds = Object.fromEntries(u.groups.map((g) => [g.kind, g.holders.reduce((n, h) => n + h.count, 0)]))
      expect(kinds).toMatchObject({ workspace: 2, save: 1, 'recent-deleted-save': 1 })
      expect(u.groups.find((g) => g.kind === 'save')!.holders[0]!.id).toBe('s1')
      expect(u.placements).toBe(4)
      expect(u.failed).toEqual([])
    })
  })
  it('在线卡没有本机文件：按来源身份找同一张图的卡', async () => {
    await withDb(async (db) => {
      const c = new AssetCenter(db)
      const on = { source: { kind: 'online' as const, url: 'https://a.example/x.png' }, format: 'image', uses: [] }
      const a = await c.store.create({ name: '甲', ...on })
      await c.store.create({ name: '乙', ...on })
      const u = await usageOfCard(db, a)
      expect(u.hash).toBeNull()
      expect(u.sameFileCards.map((x) => x.name)).toEqual(['乙'])
    })
  })
})

describe('在线素材恢复', () => {
  const ok = (bytes: Uint8Array) => async (): Promise<Response> => new Response(bytes as BlobPart, { status: 200, headers: { 'content-type': 'image/png' } })
  const online = { name: '图', source: { kind: 'online' as const, url: 'https://a.example/x.png' }, format: 'image', uses: [] }
  it('重新获取：失败时旧副本不动、记下读不到；成功后换副本、状态变能打开', async () => {
    await withDb(async (db) => {
      let up = false
      const c = new AssetCenter(db, { now: () => 5, fetch: (async () => (up ? ok(png(9))() : new Response('', { status: 404 }))) as never })
      const card = await c.store.create(online, { copy: { bytes: png(1), mime: 'image/png' } })
      const rec = new AssetRecovery(c, db)
      const bad = await rec.refetch(card.id)
      expect(bad).toMatchObject({ ok: false, keptCopy: true })
      const after = (await c.store.get(card.id))!
      expect(after.copy!.src).toBe(card.copy!.src)
      expect(after.health).toMatchObject({ ok: false })
      up = true
      expect(await rec.refetch(card.id)).toEqual({ ok: true })
      const now = (await c.store.get(card.id))!
      expect(now.copy!.src).not.toBe(card.copy!.src)
      expect(now.health).toEqual({ at: 5, ok: true })
    })
  })
  it('换网址：取不到就不换；取到才换；资料库来源不能换', async () => {
    await withDb(async (db) => {
      const c = new AssetCenter(db, { fetch: (async (u: string) => (String(u).includes('good') ? ok(png(3))() : new Response('', { status: 500 }))) as never })
      const card = await c.store.create(online)
      const rec = new AssetRecovery(c, db)
      expect((await rec.changeUrl(card.id, 'https://bad.example/y.png')).ok).toBe(false)
      expect(((await c.store.get(card.id))!.source as { url: string }).url).toBe('https://a.example/x.png')
      expect((await rec.changeUrl(card.id, 'https://u:p@good.example/y.png')).ok).toBe(false)
      expect((await rec.changeUrl(card.id, 'https://good.example/y.png')).ok).toBe(true)
      expect(((await c.store.get(card.id))!.source as { url: string }).url).toBe('https://good.example/y.png')
      const lib = await c.store.create({ name: '库图', source: { kind: 'library', set: 's', prop: 'monster', entry: 'e', href: 'a.webp', role: 'art', candidates: ['https://good.example/z.png'] }, format: 'image', uses: [] })
      expect(await rec.changeUrl(lib.id, 'https://good.example/q.png')).toMatchObject({ ok: false, why: '只有在线网址的素材能换网址' })
    })
  })
  it('保存为本地：有副本直接转正，来源变本地、不再有离线副本；没副本现取；取不到不改', async () => {
    await withDb(async (db) => {
      let up = true
      const c = new AssetCenter(db, { fetch: (async () => (up ? ok(png(4))() : new Response('', { status: 500 }))) as never })
      const withCopy = await c.store.create(online, { copy: { bytes: png(1), mime: 'image/png' } })
      const rec = new AssetRecovery(c, db)
      expect((await rec.saveAsLocal(withCopy.id)).ok).toBe(true)
      const a = (await c.store.get(withCopy.id))!
      expect(a.source.kind).toBe('local')
      expect(a.file!.src).toBe(withCopy.copy!.src)
      expect(a.copy).toBeUndefined()
      const noCopy = await c.store.create(online)
      up = false
      expect((await rec.saveAsLocal(noCopy.id)).ok).toBe(false)
      expect((await c.store.get(noCopy.id))!.source.kind).toBe('online')
      up = true
      expect((await rec.saveAsLocal(noCopy.id)).ok).toBe(true)
      expect((await c.store.get(noCopy.id))!.file).toBeTruthy()
    })
  })
  it('替换文件：名字、用途、设置保留；新文件满足不了已有用途就拒绝', async () => {
    await withDb(async (db) => {
      const c = new AssetCenter(db)
      const card = await c.store.create({ ...mk('甲'), uses: [{ use: 'token', category: 'x', settings: { width: 2, height: 2 } }] }, { file: { bytes: png(1) } })
      const rec = new AssetRecovery(c, db)
      expect((await rec.replaceFile(card.id, { bytes: mp3, name: 'a.mp3' })).ok).toBe(false)
      expect((await c.store.get(card.id))!.file!.src).toBe(card.file!.src)
      expect((await rec.replaceFile(card.id, { bytes: png(7), name: 'new.png' })).ok).toBe(true)
      const n = (await c.store.get(card.id))!
      expect(n.name).toBe('甲')
      expect(n.uses[0]).toMatchObject({ use: 'token', category: 'x', settings: { width: 2, height: 2 } })
      expect(n.file!.src).not.toBe(card.file!.src)
    })
  })
  it('找不到文件的卡：保留，列出来', async () => {
    await withDb(async (db) => {
      const c = new AssetCenter(db)
      const a = await c.store.create(mk('甲'), { file: { bytes: png(1) } })
      const b = await c.store.create(mk('乙'), { file: { bytes: png(2) } })
      await db.blobs.delete(hashOf(b.file!.src))
      const miss = await new AssetRecovery(c, db).missingFiles(await c.store.all())
      expect([...miss]).toEqual([b.id])
      expect(miss.has(a.id)).toBe(false)
    })
  })
})
