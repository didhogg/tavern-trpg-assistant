// P8-L0：地图库服务（版本只增不改、按内容去重、谁在用、隐藏 / 真删、草稿修订号、打包去重）。
import { describe, expect, it } from 'vitest'
import { MapLibrary } from '../../src/core/map/library/service'
import { composeMap, splitMap, type BaseDocs, type Doc } from '../../src/core/map/overlay'
import { TrpgError } from '../../src/core/errors'
import { OTHER_OWNER, OWNER, setup } from '../helpers/harness'
import { withDb } from '../helpers/fixtures'

const feat = (id: string, name: string): Doc => ({ type: 'Feature', id, geometry: { type: 'Point', coordinates: [1, 2] }, properties: { name } })
const docs = (name = '城', n = 3): BaseDocs => ({
  scene: { _id: 'S1', name, width: 100, height: 100, levels: [], flags: { dnd5e: { x: 1 } } },
  layers: [{ id: 'L1', scene: 'S1', name: '地点', kind: 'place', data: { type: 'FeatureCollection', features: Array.from({ length: n }, (_, i) => feat(`f${i}`, `点${i}`)) } }],
  notes: [], nfolders: [],
})
const NEW = { ...OWNER, ruleId: 'dnd5e2014', name: '龙金劫' }
const code = async (p: Promise<unknown>) => { try { await p } catch (e) { return (e as TrpgError).code } return 'ok' }

describe('版本', () => {
  it('同样内容 = 同一个版本身份（不重复存）；改了 = 新版本，旧版一字不变', async () => {
    await withDb(async (db) => {
      const lib = new MapLibrary(db)
      const v1 = await lib.createVersion('S1', docs())
      expect((await lib.createVersion('S1', docs())).id).toBe(v1.id)
      const v2 = await lib.createVersion('S1', docs('大城'), { parent: v1.id, note: '改名' })
      expect(v2.id).not.toBe(v1.id)
      expect(v2.seq).toBe(2)
      expect((await lib.base('S1'))!.versions).toEqual([v1.id, v2.id])
      expect((await lib.base('S1'))!.systems).toEqual(['dnd5e'])
      const fresh = new MapLibrary(db)
      expect((await fresh.load(v1.id))!.scene.name).toBe('城')
      expect((await fresh.load(v2.id))!.scene.name).toBe('大城')
      // 没改的要素各版本共用一份条目
      expect(await db.mapObjects.count()).toBe(1 + 1 + 3 + 1)
    })
  })
})

describe('谁在用（写入钩子自动建索引，补充第 5 条）', () => {
  it('当前数据、存档、分支、最近删除都算；真删以后就不算了', async () => {
    await withDb(async (db) => {
      const { campaign } = await setup(db)
      const lib = new MapLibrary(db)
      const v1 = await lib.createVersion('S1', docs())
      await campaign.startNewCampaign(NEW)
      await campaign.updateData(OWNER.ownerKey, (d) => ({ ...d, map: { refs: [{ map: 'S1', version: v1.id }] } }))
      expect((await lib.holders('S1')).map((h) => h.kind)).toEqual(['workspace'])
      const { save } = await campaign.branch(OWNER.ownerKey, '分支')
      expect((await lib.holders('S1')).filter((h) => h.kind === 'save').length).toBeGreaterThanOrEqual(1)
      expect(await code(lib.purge('S1'))).toBe('E_SAVE_IN_USE')
      await campaign.updateData(OWNER.ownerKey, (d) => ({ ...d, map: {} }))
      await campaign.branch(OWNER.ownerKey, '不带地图的分支')
      await campaign.deleteSave(save.id)
      const held = await lib.holders('S1')
      expect(held.some((h) => h.kind === 'save' && h.deleted)).toBe(true)
      await campaign.purgeSaves((await db.saves.toArray()).filter((s) => s.deletedAt !== undefined).map((s) => s.id))
      // 自动存档不能删：直接从表里清掉剩下引用着的（模拟它们按数量上限被轮掉）
      for (const s of await db.saves.toArray()) if ((s as { mapRefs?: string[] }).mapRefs?.length) await db.saves.delete(s.id)
      expect(await lib.holders('S1')).toEqual([])
      await lib.setHidden('S1', true)
      expect((await lib.base('S1'))!.hidden).toBe(true)
      await lib.purge('S1')
      expect(await lib.base('S1')).toBeUndefined()
      expect(await db.mapObjects.count()).toBe(0)
    })
  })
  it('别的卡也算（全盘扫）', async () => {
    await withDb(async (db) => {
      const { campaign } = await setup(db)
      const lib = new MapLibrary(db)
      const v1 = await lib.createVersion('S1', docs())
      await campaign.startNewCampaign({ ...OTHER_OWNER, ruleId: 'dnd5e2014', name: '另一张卡' })
      await campaign.updateData(OTHER_OWNER.ownerKey, (d) => ({ ...d, map: { refs: [{ map: 'S1', version: v1.id }] } }))
      expect((await lib.holders('S1')).map((h) => h.ownerKey)).toEqual([OTHER_OWNER.ownerKey])
    })
  })
})

describe('地图库草稿（补充第 6 条：修订号）', () => {
  it('两个窗口拿着同一个修订号写：后写的被拒', async () => {
    await withDb(async (db) => {
      const a = new MapLibrary(db), b = new MapLibrary(db)
      const w = await a.work()
      await a.saveWork({ refs: [], scenes: [{ _id: 'X' }] }, w.rev)
      expect(await code(b.saveWork({ refs: [], scenes: [] }, w.rev))).toBe('E_REVISION_CONFLICT')
    })
  })
})

describe('打包 / 收包（补充第 3 条：版本身份 = 内容摘要）', () => {
  it('同一个版本不重复收；别的设备内容不同的「v2」不覆盖本机的，两版都留', async () => {
    await withDb(async (db1) => {
      await withDb(async (db2) => {
        const here = new MapLibrary(db1), there = new MapLibrary(db2)
        const v1 = await here.createVersion('S1', docs())
        const mine2 = await here.createVersion('S1', docs('本机改的'))
        const t1 = await there.createVersion('S1', docs())
        const theirs2 = await there.createVersion('S1', docs('那台改的'))
        expect(t1.id).toBe(v1.id)
        const r = await here.absorb(await there.bundle([t1.id, theirs2.id]))
        expect(r.skipped).toEqual([v1.id])
        expect(r.added).toEqual([theirs2.id])
        expect((await here.base('S1'))!.versions).toEqual([v1.id, mine2.id, theirs2.id])
        expect((await here.load(theirs2.id))!.scene.name).toBe('那台改的')
      })
    })
  })
})

describe('大图性能（深水城约 1000 个要素）', () => {
  it('改一个要素：拆分 + 合成都很快（只对改到的条目算差别）', async () => {
    const big = docs('城', 1200)
    const lookup = () => big
    const stored = { refs: [{ map: 'S1', version: 'v' }] }
    let b = composeMap(stored, lookup).block
    const t0 = performance.now()
    for (let i = 0; i < 20; i++) {
      const l = (b.layers as Doc[])[0]!
      const fs = (l.data as Doc).features as Doc[]
      const next = { ...b, layers: [{ ...l, data: { ...(l.data as Doc), features: fs.map((f, j) => (j === i ? { ...f, properties: { name: `改${i}` } } : f)) } }] }
      b = composeMap(splitMap(next, lookup), lookup).block
    }
    const per = (performance.now() - t0) / 20
    expect(per).toBeLessThan(60)
  })
})
