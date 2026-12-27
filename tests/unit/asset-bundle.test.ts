// 素材库导出 / 导入（P8-ASSET-2）：往返、冲突、整批原子、坏文件、版本、完整备份、空环境恢复。
import { describe, expect, it } from 'vitest'
import { strToU8 } from 'fflate'
import { AssetCenter } from '../../src/core/assets/center'
import { AssetManager } from '../../src/core/assets/manage'
import { estimateAssetExport, exportAssetBundle, importAssetBundle, previewAssetImport, readAssetBundle, sameCard } from '../../src/core/assets/bundle'
import { nodesOf } from '../helpers/categories'
import { writeZip } from '../../src/core/files/zip'
import { readZip } from '../helpers/zip'
import { exportSaves } from '../../src/core/transfer/exporter'
import { importSaves } from '../../src/core/transfer/importer'
import { readSaveFile } from '../../src/core/transfer/saveFile'
import { sha256Hex } from '../../src/core/hash'
import { OWNER, setup } from '../helpers/harness'
import { withDb } from '../helpers/fixtures'

const png = (n: number): Uint8Array => new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, n, n, n])
const hashOf = (src: string): string => /([0-9a-f]{64})/.exec(src)![1]!
const mk = (id: string, _n?: number) => ({ id, name: id, source: { kind: 'local' as const, fileName: id + '.png' }, format: 'image', uses: [{ use: 'illustration', category: null as string | null, settings: {} }] })
const deps = (db: Parameters<typeof exportAssetBundle>[0]['db']) => ({ db, now: () => 1_700_000_000_000, appVersion: '9.9.9' })
const ALL = { range: { type: 'all' as const }, withCategories: true, withFiles: true }

describe('导出再导入（换电脑）', () => {
  it('卡片、分类、本机文件往返；在线素材只带网址不带离线副本；读不到的在线素材单独数出来', async () => {
    await withDb(async (a) => {
      await withDb(async (b) => {
        const c = new AssetCenter(a)
        const m = new AssetManager(a, Date.now, () => 'cat1')
        const cat = await m.createCategory('illustration', null, '地点', nodesOf('illustration', []))
        const local = await c.store.create({ ...mk('甲', 1), uses: [{ use: 'illustration', category: cat.id, settings: { tint: false } }] }, { file: { bytes: png(1) } })
        const online = await c.store.create({ name: '在线', source: { kind: 'online', url: 'https://a.example/x.png' }, format: 'image', uses: [], health: { at: 1, ok: false, why: '404' } }, { copy: { bytes: png(2) } })
        const est = await estimateAssetExport(a, ALL)
        expect(est).toMatchObject({ cards: 2, files: 1, online: 1, unreachable: [{ id: online.id, name: '在线' }] })
        const out = await exportAssetBundle(deps(a), ALL)
        expect(out.filename).toMatch(/^素材导出_\d{4}\.trpgassets$/)
        const parsed = await readAssetBundle(out.blob)
        expect(parsed.cards.map((x) => x.name).sort()).toEqual(['在线', '甲'])
        expect(parsed.cards.find((x) => x.name === '在线')!.copy).toBeUndefined()
        expect(parsed.cards.find((x) => x.name === '在线')!.health).toBeUndefined()
        expect([...parsed.blobs.keys()]).toEqual([hashOf(local.file!.src)])
        const pre = await previewAssetImport(b, parsed)
        expect(pre).toMatchObject({ cards: 2, fresh: 2, identical: 0, conflicts: [], newCategories: 1, files: 1, filesAlreadyHave: 0, noFile: 0 })
        const r = await importAssetBundle(b, parsed)
        expect(r).toMatchObject({ added: 2, replaced: 0, skipped: 0, identical: 0 })
        const got = (await b.assetCards.get(local.id))!
        expect(got.file!.src).toBe(local.file!.src)
        expect(await b.blobs.get(hashOf(got.file!.src))).toBeTruthy()
        expect((await b.assetCategories.toArray()).map((x) => x.name)).toEqual(['地点'])
        expect(got.uses[0]!.category).toBe((await b.assetCategories.toArray())[0]!.id)
        // 再导入一次：完全一样的不重复
        const again = await importAssetBundle(b, parsed)
        expect(again).toMatchObject({ added: 0, identical: 2 })
        expect(await b.assetCards.count()).toBe(2)
      })
    })
  })
  it('导出范围：当前用途 / 当前分类 / 所选；不带文件时本机素材标「找不到文件」', async () => {
    await withDb(async (a) => {
      await withDb(async (b) => {
        const c = new AssetCenter(a)
        const x = await c.store.create(mk('甲', 1), { file: { bytes: png(1) } })
        const y = await c.store.create({ ...mk('乙', 2), uses: [{ use: 'token', category: null, settings: {} }] }, { file: { bytes: png(2) } })
        expect((await estimateAssetExport(a, { ...ALL, range: { type: 'use', use: 'illustration' } })).cards).toBe(1)
        expect((await estimateAssetExport(a, { ...ALL, range: { type: 'ids', ids: [y.id] } })).cards).toBe(1)
        expect((await estimateAssetExport(a, { ...ALL, range: { type: 'category', use: 'illustration', category: null } })).cards).toBe(1)
        const noFiles = await readAssetBundle((await exportAssetBundle(deps(a), { ...ALL, withFiles: false })).blob)
        expect(noFiles.blobs.size).toBe(0)
        const pre = await previewAssetImport(b, noFiles)
        expect(pre.noFile).toBe(2)
        expect(x.id).toBeTruthy()
        await expect(exportAssetBundle(deps(b), ALL)).rejects.toThrow(/没有可以导出/)
      })
    })
  })
})

describe('导入冲突：按同一张卡判断', () => {
  it('同编号不一样 = 冲突，默认两张都留；用导入的替换；跳过；两张卡用同一文件不算冲突', async () => {
    await withDb(async (a) => {
      await withDb(async (b) => {
        const ca = new AssetCenter(a)
        const cb = new AssetCenter(b)
        const card = await ca.store.create(mk('骷髅', 1), { file: { bytes: png(1) } })
        const parsed = await readAssetBundle((await exportAssetBundle(deps(a), ALL)).blob)
        // 本机有同编号、被改过名字的一张
        await cb.store.create({ ...mk('骷髅', 1), id: card.id, name: '我改过的骷髅' }, { file: { bytes: png(1) } })
        // 另一张不同编号但同一文件的卡：不算冲突
        await cb.store.create({ ...mk('别的', 1) }, { file: { bytes: png(1) } })
        const pre = await previewAssetImport(b, parsed)
        expect(pre).toMatchObject({ fresh: 0, identical: 0 })
        expect(pre.conflicts).toHaveLength(1)
        expect(pre.conflicts[0]).toMatchObject({ incoming: { name: '骷髅' }, local: { name: '我改过的骷髅' } })
        const both = await importAssetBundle(b, parsed)
        expect(both).toMatchObject({ added: 1 })
        expect((await b.assetCards.toArray()).map((x) => x.name).sort()).toEqual(['我改过的骷髅', '别的', '骷髅'].sort())
        expect(await b.blobs.count()).toBe(1) // 同一个文件只存一份
        // 替换
        await importAssetBundle(b, parsed, { choices: { [card.id]: 'replace' } })
        expect((await b.assetCards.get(card.id))!.name).toBe('骷髅')
        // 跳过
        await b.assetCards.put({ ...(await b.assetCards.get(card.id))!, name: '又改了' })
        const sk = await importAssetBundle(b, parsed, { fallback: 'skip' })
        expect(sk.skipped).toBe(1)
        expect((await b.assetCards.get(card.id))!.name).toBe('又改了')
        expect(sameCard(parsed.cards[0]!, parsed.cards[0]!)).toBe(true)
      })
    })
  })
  it('分类：同用途同路径同名合并，其余新建；默认分类编号原样', async () => {
    await withDb(async (a) => {
      await withDb(async (b) => {
        const ma = new AssetManager(a, Date.now, (() => { let n = 0; return () => `A${++n}` })())
        const mb = new AssetManager(b, Date.now, (() => { let n = 0; return () => `B${++n}` })())
        const nodesA = async () => nodesOf('illustration', await a.assetCategories.toArray())
        const nodesB = async () => nodesOf('illustration', await b.assetCategories.toArray())
        const p1 = await ma.createCategory('illustration', null, '地点', await nodesA())
        const s1 = await ma.createCategory('illustration', p1.id, '城镇', await nodesA())
        const p2 = await ma.createCategory('illustration', null, '危险', await nodesA())
        const ca = new AssetCenter(a)
        await ca.store.create({ ...mk('甲', 1), uses: [{ use: 'illustration', category: s1.id, settings: {} }] }, { file: { bytes: png(1) } })
        await ca.store.create({ ...mk('乙', 2), uses: [{ use: 'illustration', category: p2.id, settings: {} }, { use: 'token', category: 'default:token:enemy', settings: {} }] }, { file: { bytes: png(2) } })
        // 本机已有「地点」，编号不同
        const mine = await mb.createCategory('illustration', null, '地点', await nodesB())
        const parsed = await readAssetBundle((await exportAssetBundle(deps(a), ALL)).blob)
        const pre = await previewAssetImport(b, parsed)
        expect(pre.newCategories).toBe(2) // 城镇、危险
        await importAssetBundle(b, parsed)
        const rows = await b.assetCategories.toArray()
        expect(rows.filter((r) => r.name === '地点')).toHaveLength(1)
        const town = rows.find((r) => r.name === '城镇')!
        expect(town.parent).toBe(mine.id)
        const cards = await b.assetCards.toArray()
        expect(cards.find((c) => c.name === '甲')!.uses[0]!.category).toBe(town.id)
        expect(cards.find((c) => c.name === '乙')!.uses.find((u) => u.use === 'token')!.category).toBe('default:token:enemy')
      })
    })
  })
})

describe('坏文件、版本、整批原子', () => {
  it('文件内容和哈希对不上：这一张不导入，别的照常；记录读不懂：列出来', async () => {
    await withDb(async (a) => {
      await withDb(async (b) => {
        const c = new AssetCenter(a)
        const good = await c.store.create(mk('好', 1), { file: { bytes: png(1) } })
        const bad = await c.store.create(mk('坏', 2), { file: { bytes: png(2) } })
        const files = await readZip((await exportAssetBundle(deps(a), ALL)).blob)
        files[`blobs/${hashOf(bad.file!.src)}`] = png(99) // 内容换了，哈希对不上
        const cards = JSON.parse(new TextDecoder().decode(files['assets/cards.json']!)) as unknown[]
        cards.push({ name: '读不懂', id: 'x', source: { kind: 'nope' } })
        files['assets/cards.json'] = strToU8(JSON.stringify(cards))
        const parsed = await readAssetBundle(await writeZip(files))
        expect(parsed.invalid).toEqual([{ name: '读不懂', why: '来源不认识' }])
        const pre = await previewAssetImport(b, parsed)
        expect(pre.broken).toEqual([{ id: bad.id, name: '坏' }])
        expect(pre.fresh).toBe(1)
        const r = await importAssetBundle(b, parsed)
        expect(r).toMatchObject({ added: 1, broken: 1 })
        expect((await b.assetCards.toArray()).map((x) => x.id)).toEqual([good.id])
        expect(await b.blobs.count()).toBe(1)
      })
    })
  })
  it('更新版插件导出的 / 存档文件 / 乱文件：各给明白的话', async () => {
    const files = (manifest: object) => writeZip({ 'trpg-manifest.json': JSON.stringify(manifest), 'assets/cards.json': '[]' })
    await expect(readAssetBundle(await files({ format: 'trpg-assets', formatVersion: 999 }))).rejects.toThrow(/更新版插件/)
    await expect(readAssetBundle(await files({ format: 'trpg-save', formatVersion: 4 }))).rejects.toThrow(/存档文件/)
    await expect(readAssetBundle(await files({ format: 'whatever', formatVersion: 4 }))).rejects.toThrow(/不是素材导出文件/)
    await expect(readAssetBundle(new Uint8Array([1, 2, 3]))).rejects.toThrow()
    // 旧版导出（版本更低）照常读
    expect((await readAssetBundle(await files({ format: 'trpg-assets', formatVersion: 1 }))).cards).toEqual([])
  })
  it('存档读取入口见到素材文件：告诉用户去素材页导入', async () => {
    await withDb(async (a) => {
      const c = new AssetCenter(a)
      await c.store.create(mk('甲', 1), { file: { bytes: png(1) } })
      const out = await exportAssetBundle(deps(a), ALL)
      await expect(readSaveFile(out.blob)).rejects.toThrow(/素材导出文件/)
    })
  })
  it('整批原子：写到一半失败，卡、文件、分类一个都不留', async () => {
    await withDb(async (a) => {
      await withDb(async (b) => {
        const c = new AssetCenter(a)
        await c.store.create(mk('甲', 1), { file: { bytes: png(1) } })
        await c.store.create(mk('乙', 2), { file: { bytes: png(2) } })
        const parsed = await readAssetBundle((await exportAssetBundle(deps(a), ALL)).blob)
        const real = b.assetCards.put.bind(b.assetCards)
        let n = 0
        ;(b.assetCards as unknown as { put: unknown }).put = (...args: Parameters<typeof real>) => (++n === 2 ? Promise.reject(new Error('写失败')) : real(...args))
        await expect(importAssetBundle(b, parsed)).rejects.toThrow('写失败')
        ;(b.assetCards as unknown as { put: unknown }).put = real
        expect(await b.assetCards.count()).toBe(0)
        expect(await b.blobs.count()).toBe(0)
        // 重试同一批：成功，只有一份
        await importAssetBundle(b, parsed)
        expect(await b.assetCards.count()).toBe(2)
      })
    })
  })
})

describe('完整备份带我的素材', () => {
  it('备份里有卡片、分类、文件；空环境恢复后一模一样；单个存档不带', async () => {
    await withDb(async (db1) => {
      await withDb(async (db2) => {
        const h1 = await setup(db1)
        const h2 = await setup(db2)
        await h1.campaign.startNewCampaign({ ...OWNER, ruleId: 'dnd5e2014', name: '战役' })
        const c = new AssetCenter(db1)
        const m = new AssetManager(db1, Date.now, () => 'cat9')
        const cat = await m.createCategory('illustration', null, '地点', nodesOf('illustration', []))
        const card = await c.store.create({ ...mk('甲', 1), uses: [{ use: 'illustration', category: cat.id, settings: {} }] }, { file: { bytes: png(1) } })
        await c.store.create({ name: '在线', source: { kind: 'online', url: 'https://a.example/x.png' }, format: 'image', uses: [] }, { copy: { bytes: png(2) } })
        const { blob: bytes } = await exportSaves({ db: db1, now: h1.clock, appVersion: '1' }, { type: 'backup' })
        const rec = await readSaveFile(bytes)
        expect(rec.assets!.cards.map((x) => x.name).sort()).toEqual(['在线', '甲'])
        expect(rec.assets!.cards.find((x) => x.name === '在线')!.copy).toBeUndefined()
        expect(rec.blobs.has(hashOf(card.file!.src))).toBe(true)
        const r = await importSaves({ db: db2, campaign: h2.campaign, now: h2.clock, hasRule: () => true }, rec, { owner: OWNER, selectedIds: [], mode: 'merge' })
        expect(r.assets).toMatchObject({ added: 2, identical: 0 })
        const got = (await db2.assetCards.get(card.id))!
        expect(got.file!.src).toBe(card.file!.src)
        expect((await db2.assetCategories.toArray()).map((x) => x.name)).toEqual(['地点'])
        // 同一份备份再导入一次：不会重复出一份
        const rec2 = await readSaveFile(bytes)
        const r2 = await importSaves({ db: db2, campaign: h2.campaign, now: h2.clock, hasRule: () => true }, rec2, { owner: OWNER, selectedIds: [], mode: 'merge' })
        expect(r2.assets).toMatchObject({ added: 0, identical: 2 })
        expect(await db2.assetCards.count()).toBe(2)
        // 单个存档不带素材
        const { workspace } = await h1.campaign.saveCurrent(OWNER.ownerKey)
        const single = await readSaveFile((await exportSaves({ db: db1, now: h1.clock, appVersion: '1' }, { type: 'save', saveId: workspace.currentSaveId! })).blob)
        expect(single.assets).toBeUndefined()
        expect(single.blobs.has(hashOf(card.file!.src))).toBe(false)
        expect(sha256Hex(png(1))).toBe(hashOf(card.file!.src))
      })
    })
  })
})
