// 内置图标（Phosphor + Game-icons 整包预置）的差别存储、战役独立性、素材包带差别、分类删除后的显示（驾驶员 12-19 批准的 B2 / B4）。
import { describe, expect, it } from 'vitest'
import { AssetCatalog } from '../../src/core/assets/catalog'
import { builtinCardId } from '../../src/core/assets/catalog/builtin'
import { BuiltinDiffStore } from '../../src/core/assets/builtin/diffs'
import { BUILTIN_PACKS } from '../../src/core/assets/builtin/packs'
import { importAssetBundle, readAssetBundle, exportAssetBundle } from '../../src/core/assets/bundle'
import { AssetCenter } from '../../src/core/assets/center'
import { AssetManager } from '../../src/core/assets/manage'
import { AssetOps } from '../../src/core/assets/ops'
import { defaultCategoryId } from '../../src/core/assets/registry/categories'
import { systemAssetSpecs } from '../../src/rules/system-modules'
import { withDb } from '../helpers/fixtures'

const castle = builtinCardId('phosphor', 'castle-turret')
const g = (id: string): string => defaultCategoryId('icon', id)

async function make(db: Parameters<Parameters<typeof withDb>[0]>[0]) {
  const center = new AssetCenter(db)
  const diffs = new BuiltinDiffStore(db)
  const manager = new AssetManager(db, Date.now, undefined, diffs)
  const catalog = new AssetCatalog({ store: center.store, systems: systemAssetSpecs(), builtinOverlay: diffs.overlay })
  const ops = new AssetOps({ center, diffs })
  return { center, diffs, manager, catalog, ops }
}
const f = { scope: 'mine' as const, use: 'icon' as const }
const keys = async (c: AssetCatalog, node: string | null) => (await c.query(f, node, { limit: 5000 })).items.map((i) => i.key)

describe('预置图标包：两个包用同一套登记，整包进入「地图图标」，不逐个建库', () => {
  it('Phosphor 和 Game-icons 都在；都有画面；Game-icons 的单图作者来自官方文件夹；数据库里没有为它们建任何素材卡', async () => {
    await withDb(async (db) => {
      const { catalog, center } = await make(db)
      expect(BUILTIN_PACKS.map((p) => p.id)).toEqual(['phosphor', 'game-icons'])
      const r = await catalog.query({ ...f, source: 'builtin' }, null, { limit: 5000 })
      expect(r.total).toBeGreaterThan(5000) // 1512 + 4180
      expect(r.items.some((i) => i.key.startsWith('builtin:game-icons:'))).toBe(true)
      expect(r.items.every((i) => !!i.svg && i.badge === 'builtin')).toBe(true)
      const gi = r.items.find((i) => i.key === 'builtin:game-icons:broadsword')!
      expect(gi.svg).toMatch(/viewBox="0 0 512 512"/)
      expect((await center.store.all()).length).toBe(0)
      // 武器与战斗、魔法与符号：由 Game-icons 补充
      const weapons = await catalog.children(f)
      expect(weapons.nodes.find((n) => n.label === '武器与战斗')!.count).toBeGreaterThan(100)
      expect(weapons.nodes.find((n) => n.label === '魔法与符号')!.count).toBeGreaterThan(30)
      expect(weapons.nodes.find((n) => n.label === '物品与道具')!.count).toBeGreaterThan(100)
    })
  })
  it('食品、酒水在「物品与道具」，不在「道路与通行」', async () => {
    await withDb(async (db) => {
      const { catalog } = await make(db)
      const route = await keys(catalog, `u:icon/c:${g('route')}`)
      const item = await keys(catalog, `u:icon/c:${g('item')}`)
      for (const n of ['bread', 'beer-bottle']) { expect(route).not.toContain(builtinCardId('phosphor', n)); expect(item).toContain(builtinCardId('phosphor', n)) }
    })
  })
})

describe('用户改动差别：只记改过的，刷新重开仍在；撤销、恢复、批量', () => {
  it('改名 / 挪分类 / 设置 / 删除只写 meta 一行；重开（新建对象）仍然有效；删除可撤销', async () => {
    await withDb(async (db) => {
      const a = await make(db)
      await a.ops.rename(castle, '我的城堡')
      await a.manager.moveToCategory([castle], 'icon', g('building'))
      await a.ops.setUseSettings(castle, 'icon', { tint: false })
      const b = await make(db) // 「刷新」：全新对象读同一个库
      const hit = (await b.catalog.query({ ...f, q: '我的城堡' })).items[0]!
      expect(hit.key).toBe(castle)
      expect(hit.card!.uses[0]).toMatchObject({ category: g('building'), settings: { tint: false } })
      expect(await db.getMeta('assets.builtinDiffs')).toEqual({ [castle]: { name: '我的城堡', category: g('building'), settings: { tint: false } } })
      const del = await b.ops.remove([castle])
      expect(del).toMatchObject({ removed: 1, builtin: 1 })
      expect(await keys(b.catalog, null)).not.toContain(castle)
      await b.ops.undo(del.undo)
      expect(await keys(b.catalog, null)).toContain(castle)
    })
  })
  it('批量一个事务：一批内置 + 我加的混着删，一次撤销全部放回；单项恢复只清对应差别', async () => {
    await withDb(async (db) => {
      const { center, ops, catalog, diffs } = await make(db)
      const mine = await center.store.create({ name: '我的', source: { kind: 'local' }, format: 'image', uses: [{ use: 'icon', category: null, settings: {} }] }, { file: { bytes: new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 9]) } })
      const ids = [mine.id, castle, builtinCardId('phosphor', 'house')]
      const r = await ops.remove(ids)
      expect(r).toMatchObject({ removed: 3, builtin: 2 })
      expect((await catalog.query({ ...f, q: '我的' })).items).toEqual([])
      await ops.undo(r.undo)
      expect((await center.store.get(mine.id))!.name).toBe('我的')
      expect(await keys(catalog, null)).toContain(castle)
      // 单项恢复
      await ops.rename(castle, '改名'); await ops.remove([castle])
      expect(await ops.builtinSummary()).toEqual({ deleted: 1, edited: 1 })
      await ops.restoreBuiltin({ deleted: true })
      expect(await diffs.all()).toEqual(new Map([[castle, { name: '改名' }]]))
      await ops.restoreBuiltin({ edits: true })
      expect((await diffs.all()).size).toBe(0)
    })
  })
  it('资源包暂时缺失：差别照留（不因为读不到而丢）', async () => {
    await withDb(async (db) => {
      const { diffs } = await make(db)
      await diffs.rename('builtin:phosphor:not-installed-now', '留着')
      expect((await diffs.all()).get('builtin:phosphor:not-installed-now')).toEqual({ name: '留着' })
    })
  })
})

describe('战役独立性：素材库里删改内置图标，不影响已经用到战役里的', () => {
  it('把内置图标放进地图（pick 把 SVG 写成本机文件），之后在素材库删除它：使用处的文件和设置照旧', async () => {
    await withDb(async (db) => {
      const { center, ops, catalog } = await make(db)
      const item = (await catalog.query({ ...f, q: 'castle-turret', source: 'builtin' })).items.find((i) => i.key === castle)!
      const picked = await center.pick('icon', item.input)
      if (!picked.ok) throw new Error(picked.why)
      const used = picked.picked
      await ops.remove([castle])
      expect(await keys(catalog, null)).not.toContain(castle)
      // 使用处自带文件：图片表里还在，直接再用也行
      const hash = /([0-9a-f]{64})/.exec(used.src)![1]!
      expect(await db.blobs.get(hash)).toBeTruthy()
      const again = await center.pick('icon', { kind: 'stored', src: used.src, name: used.name, origin: used.origin })
      expect(again.ok).toBe(true)
    })
  })
})

describe('删除内置默认分类：图标不丢，显示在最近的上级 / 未分类；恢复分类后自然回来', () => {
  it('删「城镇与聚落」：里面的内置图标进「未分类」，没有逐个改记录；恢复默认分类后回到原处', async () => {
    await withDb(async (db) => {
      const { catalog, manager } = await make(db)
      const before = (await keys(catalog, `u:icon/c:${g('settlement')}`)).length
      expect(before).toBeGreaterThan(20)
      const nodes = await catalog.categoryNodes('icon')
      await manager.deleteCategory('icon', nodes.find((n) => n.id === g('settlement'))!, nodes)
      expect((await catalog.children(f)).nodes.some((n) => n.label === '城镇与聚落')).toBe(false)
      const none = await keys(catalog, 'u:icon/none')
      expect(none).toContain(builtinCardId('phosphor', 'castle-turret'))
      expect(await db.getMeta('assets.builtinDiffs')).toBeUndefined() // 没为图标逐个写差别
      await manager.restoreDefaults([g('settlement')])
      expect((await keys(catalog, `u:icon/c:${g('settlement')}`)).length).toBe(before)
    })
  })
})

describe('素材包：带内置图标的改动差别，不带原始 SVG；任意层分类与默认分类改动行也能带', () => {
  it('导出 → 另一个库导入：差别和分类到位；本机已有差别的图标以本机为准', async () => {
    await withDb(async (src) => {
      const a = await make(src)
      await a.ops.rename(castle, '我的城堡')
      await a.manager.moveToCategory([castle], 'icon', g('building'))
      const x = await a.manager.createCategory('icon', null, '一层', await a.catalog.categoryNodes('icon'))
      const y = await a.manager.createCategory('icon', x.id, '二层', await a.catalog.categoryNodes('icon'))
      const z = await a.manager.createCategory('icon', y.id, '三层', await a.catalog.categoryNodes('icon'))
      await a.manager.moveToCategory([builtinCardId('phosphor', 'house')], 'icon', z.id)
      const out = await exportAssetBundle({ db: src, now: () => 1, appVersion: 't' }, { range: { type: 'all' }, withCategories: true, withFiles: true })
      const parsed = await readAssetBundle(out.blob)
      expect(Object.keys(parsed.builtinDiffs).sort()).toEqual([castle, builtinCardId('phosphor', 'house')].sort())
      await withDb(async (dst) => {
        const b = await make(dst)
        await b.diffs.rename(castle, '本机先改过')
        const r = await importAssetBundle(dst, parsed)
        expect(r.builtinDiffs).toBe(1)
        expect((await b.diffs.all()).get(castle)).toEqual({ name: '本机先改过' }) // 以本机为准
        const nodes = await b.catalog.categoryNodes('icon')
        const three = nodes.find((n) => n.name === '三层')!
        expect(nodes.find((n) => n.id === three.parent)!.name).toBe('二层')
        expect((await b.diffs.all()).get(builtinCardId('phosphor', 'house'))!.category).toBe(three.id)
      })
    })
  })
})

describe('整棵树一次读出：每个节点的数字 = 点它之后「共 N 张」；上段四行张数；按编号取卡', () => {
  it('树上每个节点的 count 和同一节点的查询 total 一致（含内置、嵌套、未分类）；get 取得到内置和我加的', async () => {
    await withDb(async (db) => {
      const { center, catalog, manager } = await make(db)
      const a = await manager.createCategory('icon', null, '甲', await catalog.categoryNodes('icon'))
      const b = await manager.createCategory('icon', a.id, '乙', await catalog.categoryNodes('icon'))
      const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 7])
      const mine = await center.store.create({ name: '我的', source: { kind: 'local' }, format: 'image', uses: [{ use: 'icon', category: b.id, settings: {} }] }, { file: { bytes: png } })
      await manager.moveToCategory([castle], 'icon', a.id)
      for (const use of ['icon', 'all'] as const) {
        const t = await catalog.tree({ use })
        expect(t.nodes.length).toBeGreaterThan(18)
        for (const n of t.nodes.filter((x) => x.count !== null)) {
          const r = await catalog.query({ scope: 'mine', use }, n.id, { limit: 1 })
          expect(r.total, `${n.label}`).toBe(n.count)
        }
        expect(t.quick.all).toBe((await catalog.query({ scope: 'mine', use }, null, { limit: 1 })).total)
      }
      const t = await catalog.tree({ use: 'icon' })
      expect(t.nodes.find((n) => n.label === '甲')).toMatchObject({ count: 2, expandable: true }) // 内置城堡 + 子分类里我的那张
      expect(t.nodes.find((n) => n.label === '乙')).toMatchObject({ count: 1, parent: `u:icon/c:${a.id}` })
      expect((await catalog.get(mine.id))!.card.name).toBe('我的')
      expect((await catalog.get(castle))).toMatchObject({ card: { name: 'castle-turret' }, item: { badge: 'builtin' } })
      expect((await catalog.get(builtinCardId('game-icons', 'broadsword')))!.author).toMatchObject({ license: expect.stringMatching(/CC/) })
      expect(await catalog.get('nope')).toBeNull()
    })
  })
})
