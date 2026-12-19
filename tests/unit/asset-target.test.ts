// 统一添加 / 移动写入（返修 §0.3-5 / §0.5「分类内单加、多加、链接、另存、移动」）：预填路径 = 保存后实际归属；失效、重复、部分失败、取消都可恢复。
import { describe, expect, it } from 'vitest'
import { AssetCatalog } from '../../src/core/assets/catalog'
import { AssetCenter } from '../../src/core/assets/center'
import { AssetManager } from '../../src/core/assets/manage'
import { systemCategoryId } from '../../src/core/assets/registry/categories'
import { AssetTargets, type DraftItem } from '../../src/core/assets/target'
import { systemAssetSpecs } from '../../src/rules/system-modules'
import { withDb } from '../helpers/fixtures'

const png = (n: number): Uint8Array => new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, n, n, n])
const creature = systemCategoryId('dnd5e', 'token', 'creature')
const dragon = systemCategoryId('dnd5e', 'token', 'creature', 'dragon')
const vehicle = systemCategoryId('dnd5e', 'token', 'vehicle')

async function make(db: Parameters<Parameters<typeof withDb>[0]>[0]) {
  const center = new AssetCenter(db)
  const catalog = new AssetCatalog({ store: center.store, systems: systemAssetSpecs(), dynamic: { creatureTypes: async () => [{ value: 'dragon', label: '龙' }] } })
  const manager = new AssetManager(db)
  const targets = new AssetTargets({ catalog, center, manager })
  return { center, catalog, manager, targets }
}
const local = (id: string, n: number, extra: Partial<DraftItem> = {}): DraftItem => ({ id, name: id, source: { kind: 'local', fileName: `${id}.png` }, file: { bytes: png(n), name: `${id}.png` }, ...extra })
const ctx = { scope: 'mine' as const, use: 'token' as const, system: 'dnd5e' }

describe('默认落点：明确 → 当前入口 → 登记建议 → 未分类', () => {
  it('在哪个分类里添加就进哪个分类；进子分类就直接落在子分类；点父类就存父类，不猜子类', async () => {
    await withDb(async (db) => {
      const { targets } = await make(db)
      expect(await targets.resolve('token', { ...ctx, nodeId: `u:token/c:${dragon}` })).toMatchObject({ category: dragon, basis: 'current', label: '生物 › 龙' })
      expect(await targets.resolve('token', { ...ctx, nodeId: `u:token/c:${creature}` })).toMatchObject({ category: creature, basis: 'current', label: '生物' })
      expect(await targets.resolve('token', { ...ctx, nodeId: 'u:token/none' })).toMatchObject({ category: null, basis: 'current' })
    })
  })
  it('全部页的深层节点也一样：节点路径里的用途 + 分类整套带进来', async () => {
    await withDb(async (db) => {
      const { targets } = await make(db)
      const c = { scope: 'mine' as const, use: 'all' as const, system: 'dnd5e', nodeId: `u:token/c:${dragon}` }
      expect(targets.usesFor(c)).toEqual(['token'])
      expect((await targets.resolve('token', c)).category).toBe(dragon)
      // 全部页的根 / 未定用途：没有用途，由界面让用户选
      expect(targets.usesFor({ scope: 'mine', use: 'all', nodeId: null })).toEqual([])
      expect(targets.usesFor({ scope: 'mine', use: 'all', nodeId: 'unset' })).toEqual([])
    })
  })
  it('只读来源（资料库 / 内置）当前入口没有个人目标：走登记建议，再走未分类；绝不把书号当个人分类', async () => {
    await withDb(async (db) => {
      const { targets } = await make(db)
      const lib = { scope: 'library' as const, use: 'token' as const, system: 'dnd5e', nodeId: 'u:token/p:monster/b:cn-official|MM' }
      expect(await targets.resolve('token', lib, { hints: { prop: 'monster', creatureType: 'dragon' } })).toMatchObject({ category: dragon, basis: 'suggested' })
      expect(await targets.resolve('token', lib, { hints: { prop: 'monster', creatureType: '没有这类型' } })).toMatchObject({ category: creature, basis: 'suggested' }) // 对不上类型就停在父分类，不猜
      expect(await targets.resolve('token', lib, { hints: { prop: 'vehicle' } })).toMatchObject({ category: vehicle, basis: 'suggested' })
      expect(await targets.resolve('token', lib)).toMatchObject({ category: null, basis: 'none' })
      expect(await targets.resolve('illustration', lib, { hints: { prop: 'monster' } })).toMatchObject({ category: null, basis: 'none' }) // 建议只对登记的用途
    })
  })
  it('明确选的优先；明确选的已失效就回到下一级默认', async () => {
    await withDb(async (db) => {
      const { targets } = await make(db)
      expect((await targets.resolve('token', { ...ctx, nodeId: `u:token/c:${dragon}` }, { explicit: vehicle })).category).toBe(vehicle)
      expect(await targets.resolve('token', { ...ctx, nodeId: `u:token/c:${dragon}` }, { explicit: 'gone' })).toMatchObject({ category: dragon, basis: 'current' })
    })
  })
})

describe('批量：先预览、确认才写；取消零写入；逐项报告', () => {
  it('预览不写任何东西；预览显示每项最终落点、格式问题、重复', async () => {
    await withDb(async (db) => {
      const { center, targets } = await make(db)
      await center.store.create({ id: 'old', name: 'old', source: { kind: 'local' }, format: 'image', uses: [{ use: 'token', category: null, settings: {} }] }, { file: { bytes: png(1) } })
      const items = [local('甲', 2), local('乙', 1), local('丙', 3), { ...local('音', 4), format: 'audio' }]
      const pv = await targets.preview(items, { ...ctx, nodeId: `u:token/c:${dragon}` })
      expect(pv.map((p) => p.targets[0]!.label)).toEqual(['生物 › 龙', '生物 › 龙', '生物 › 龙', '生物 › 龙'])
      expect(pv[1]!.issues.some((i) => i.kind === 'duplicate')).toBe(true)
      expect(pv[3]!.issues.some((i) => i.kind === 'format')).toBe(true)
      expect((await center.store.all()).length).toBe(1) // 只有原来那张
    })
  })
  it('确认后写入：落在预览写的分类；重复默认跳过；格式不合的失败，别项不受影响；成功项交回卡', async () => {
    await withDb(async (db) => {
      const { center, targets } = await make(db)
      await center.store.create({ id: 'old', name: 'old', source: { kind: 'local' }, format: 'image', uses: [{ use: 'token', category: null, settings: {} }] }, { file: { bytes: png(1) } })
      const res = await targets.commit([local('甲', 2), local('乙', 1), local('丙', 3), { ...local('音', 4), format: 'audio' }], { ...ctx, nodeId: `u:token/c:${dragon}` })
      expect(res.map((r) => r.status)).toEqual(['saved', 'skipped-duplicate', 'saved', 'failed'])
      const cards = await center.store.all()
      expect(cards.filter((c) => c.name === '甲' || c.name === '丙').every((c) => c.uses[0]!.category === dragon)).toBe(true)
      expect(cards.length).toBe(3)
      // 重试时只传没成功的：成功的不会再存一份
      const again = await targets.commit([local('甲', 2)], { ...ctx, nodeId: `u:token/c:${dragon}` })
      expect(again[0]!.status).toBe('skipped-duplicate')
      expect((await center.store.all()).length).toBe(3)
    })
  })
  it('一批里重复的第二张也跳过；allowDuplicate 才多存一张', async () => {
    await withDb(async (db) => {
      const { center, targets } = await make(db)
      const res = await targets.commit([local('甲', 5), local('甲副本', 5)], ctx)
      expect(res.map((r) => r.status)).toEqual(['saved', 'skipped-duplicate'])
      expect((await targets.commit([local('甲再来', 5)], ctx, { allowDuplicate: true }))[0]!.status).toBe('saved')
      expect((await center.store.all()).length).toBe(2)
    })
  })
  it('目标在预览之后被删 / 隐藏：明确选的不悄悄换，报 invalid-target，不写入，草稿还在', async () => {
    await withDb(async (db) => {
      const { center, catalog, manager, targets } = await make(db)
      const mine = await manager.createCategory('token', null, '我的怪', await catalog.categoryNodes('token', { system: 'dnd5e' }))
      const item = local('甲', 6, { uses: [{ use: 'token', category: mine.id }] })
      const pv = await targets.preview([item], { ...ctx })
      expect(pv[0]!.targets[0]!.category).toBe(mine.id)
      const node = (await catalog.categoryNodes('token', { system: 'dnd5e' })).find((n) => n.id === mine.id)!
      await manager.deleteCategory('token', node, await catalog.categoryNodes('token', { system: 'dnd5e' }))
      const res = await targets.commit([item], ctx)
      expect(res[0]).toMatchObject({ status: 'invalid-target' })
      expect((await center.store.all()).length).toBe(0)
      // 用户重选后可以存
      expect((await targets.commit([{ ...item, uses: [{ use: 'token', category: vehicle }] }], ctx))[0]!.status).toBe('saved')
    })
  })
  it('多用途各自记分类；取消（不调 commit）= 零写入', async () => {
    await withDb(async (db) => {
      const { center, targets } = await make(db)
      const item = local('甲', 7, { uses: [{ use: 'token', category: vehicle }, { use: 'portrait', category: null }] })
      expect((await center.store.all()).length).toBe(0)
      const r = await targets.commit([item], ctx)
      const card = r[0]!.card!
      expect(card.uses.map((u) => [u.use, u.category])).toEqual([['token', vehicle], ['portrait', null]])
    })
  })
})

describe('移动：只改这个用途的分类，别的用途的设置不动；目标先校验', () => {
  it('移动后其他用途和设置不变；目标不存在不写', async () => {
    await withDb(async (db) => {
      const { center, targets } = await make(db)
      const c = await center.store.create({ id: 'x', name: 'x', source: { kind: 'local' }, format: 'image', uses: [{ use: 'token', category: null, settings: { width: 2 } }, { use: 'portrait', category: null, settings: { view: { x: 1 } } }] }, { file: { bytes: png(9) } })
      const bad = await targets.move([c.id], 'token', 'gone', 'dnd5e')
      expect('error' in bad).toBe(true)
      const ok = await targets.move([c.id], 'token', dragon, 'dnd5e')
      expect('error' in ok).toBe(false)
      const after = (await center.store.get(c.id))!
      expect(after.uses).toEqual([{ use: 'token', category: dragon, settings: { width: 2 } }, { use: 'portrait', category: null, settings: { view: { x: 1 } } }])
    })
  })
})
