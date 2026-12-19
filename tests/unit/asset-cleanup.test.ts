// 清理没用到的文件的隔离演练（P8-ASSET-2，执行规划 §4 ASSET-2 第 3 条）：只用测试自己的隔离数据库，不碰真实用户文件。
//   删一张卡 → 另一卡在用 → 历史档仍引用 → 预览后新增引用 → 无人使用；验证删卡撤销、只释放唯一无引用文件、未查全或并发冲突时不删。
import { describe, expect, it } from 'vitest'
import { AssetCenter } from '../../src/core/assets/center'
import { clearOfflineCopies, planCleanup, REAL_RECLAIM_APPROVED, runCleanup } from '../../src/core/assets/cleanup'
import { withDb } from '../helpers/fixtures'

const png = (n: number): Uint8Array => new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, n, n, n])
const hashOf = (src: string): string => /([0-9a-f]{64})/.exec(src)![1]!
const mk = (id: string) => ({ id, name: id, source: { kind: 'local' as const }, format: 'image', uses: [{ use: 'icon', category: null, settings: {} }] })

describe('真实回收没批准时', () => {
  it('常量是 false，runCleanup 不带批准直接拒绝，什么都不删', async () => {
    expect(REAL_RECLAIM_APPROVED).toBe(false)
    await withDb(async (db) => {
      const c = new AssetCenter(db)
      const a = await c.store.create(mk('甲'), { file: { bytes: png(1) } })
      await c.store.remove(a.id)
      await expect(runCleanup(db, [hashOf(a.file!.src)], { approved: REAL_RECLAIM_APPROVED })).rejects.toThrow(/还没有获得批准/)
      expect(await db.blobs.get(hashOf(a.file!.src))).toBeTruthy()
    })
  })
})

describe('清理演练（隔离库，approved 打开）', () => {
  it('删卡后文件才成候选；另一张卡还在用就保留；历史存档引用就保留；预览后新增引用，真清理时跳过', async () => {
    await withDb(async (db) => {
      const c = new AssetCenter(db, { now: () => 1_000_000 })
      const a = await c.store.create(mk('甲'), { file: { bytes: png(1) } }) // 文件 1：两张卡共用
      const a2 = await c.store.create(mk('甲二'), { file: { bytes: png(1) } })
      const b = await c.store.create(mk('乙'), { file: { bytes: png(2) } }) // 文件 2：只有乙；历史存档也引用
      const d = await c.store.create(mk('丙'), { file: { bytes: png(3) } }) // 文件 3：会无人使用
      const e = await c.store.create(mk('丁'), { file: { bytes: png(4) } }) // 文件 4：预览后才被用上
      const h = (x: typeof a) => hashOf(x.file!.src)
      await db.saves.put({ id: 's', ownerKey: 'o', ruleId: 'dnd5e', name: '老档', kind: 'manual', snapshot: { x: b.file!.src } } as never)
      for (const x of [a, b, d, e]) await c.store.remove(x.id) // 删四张卡（甲二还在）
      // 撤销时间内：刚删的文件先保留
      let plan = await planCleanup(db, { heldForUndo: c.store.heldForUndo() })
      expect(plan.removable).toEqual([])
      // 过了撤销时间
      plan = await planCleanup(db, { heldForUndo: new Set() })
      expect(plan.removable.map((f) => f.hash).sort()).toEqual([h(d), h(e)].sort())
      expect(plan.kept.map((k) => k.hash).sort()).toEqual([h(a), h(b)].sort())
      expect(plan.kept.find((k) => k.hash === h(b))!.why).toMatch(/老档/)
      // 预览之后，丁的文件被放进了一张新卡
      await c.store.create(mk('新'), { file: { bytes: png(4) } })
      const res = await runCleanup(db, plan.removable.map((f) => f.hash), { approved: true })
      expect(res.removed).toEqual([h(d)])
      expect(res.skipped).toEqual([h(e)])
      expect(res.freed).toBe(11)
      expect(await db.blobs.get(h(d))).toBeUndefined()
      expect(await db.blobs.get(h(e))).toBeTruthy()
      expect(await db.blobs.get(h(a))).toBeTruthy() // 甲二还在用
      expect(a2.id).toBeTruthy()
    })
  })
  it('删卡撤销：文件还在，卡放回来能找到', async () => {
    await withDb(async (db) => {
      const c = new AssetCenter(db)
      const a = await c.store.create(mk('甲'), { file: { bytes: png(1) } })
      const gone = await c.store.remove(a.id)
      await c.store.restore(gone!)
      expect((await planCleanup(db)).removable).toEqual([])
      expect((await c.store.get(a.id))!.file!.src).toBe(a.file!.src)
    })
  })
  it('查的时候有一处读不了 = 整个不删（事务失败，一个都没少）', async () => {
    await withDb(async (db) => {
      const c = new AssetCenter(db)
      const a = await c.store.create(mk('甲'), { file: { bytes: png(1) } })
      await c.store.remove(a.id)
      const orig = db.saves.each.bind(db.saves)
      ;(db.saves as unknown as { each: unknown }).each = () => Promise.reject(new Error('读不了'))
      await expect(runCleanup(db, [hashOf(a.file!.src)], { approved: true })).rejects.toThrow()
      ;(db.saves as unknown as { each: unknown }).each = orig
      expect(await db.blobs.get(hashOf(a.file!.src))).toBeTruthy()
    })
  })
  it('核对进度：每一类都会报到；最近用过的文件算在用', async () => {
    await withDb(async (db) => {
      const c = new AssetCenter(db)
      const seen = new Set<string>()
      await c.recent.record({ use: 'icon', name: '图', src: 'trpg-asset/' + 'a'.repeat(64) + '.png' })
      await db.blobs.put({ hash: 'a'.repeat(64), bytes: png(5), mime: 'image/png', size: 11, createdAt: 1 })
      const plan = await planCleanup(db, { progress: (p) => seen.add(p.stage) })
      expect([...seen]).toEqual(expect.arrayContaining(['当前战役数据', '存档', '地图库', '设置', '我的素材']))
      expect(plan.removable).toEqual([])
      expect(plan.kept[0]!.why).toBe('在用（最近用过）')
    })
  })
})

describe('只清离线副本', () => {
  it('只去在线 / 资料库卡上的副本；别处也在用的副本保留文件；本机原件不动', async () => {
    await withDb(async (db) => {
      const c = new AssetCenter(db)
      const online = await c.store.create({ name: '在线', source: { kind: 'online', url: 'https://a.example/x.png' }, format: 'image', uses: [] }, { copy: { bytes: png(1) } })
      const shared = await c.store.create({ name: '在线二', source: { kind: 'online', url: 'https://a.example/y.png' }, format: 'image', uses: [] }, { copy: { bytes: png(2) } })
      const local = await c.store.create(mk('本机'), { file: { bytes: png(3) } })
      // 地图图标自己带着「在线二」的副本（已经用在地图上了）
      await db.workspaces.put({ ownerKey: 'o', ruleId: 'dnd5e', data: { map: { f: { _style: { icon: { src: 'https://a.example/y.png', copy: shared.copy!.src } } } } } } as never)
      const plan = await planCleanup(db)
      expect(plan.offline.map((o) => o.name).sort()).toEqual(['在线', '在线二'])
      const r = await clearOfflineCopies(db)
      expect(r.cards).toBe(2)
      expect(r.removed).toEqual([hashOf(online.copy!.src)])
      expect(r.keptInUse).toBe(1)
      expect(await db.blobs.get(hashOf(shared.copy!.src))).toBeTruthy()
      expect(await db.blobs.get(hashOf(local.file!.src))).toBeTruthy()
      expect((await c.store.get(online.id))!.copy).toBeUndefined()
      expect((await c.store.get(local.id))!.file).toBeTruthy()
    })
  })
})
