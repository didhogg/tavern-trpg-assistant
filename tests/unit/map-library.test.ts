// P8-L0 / P8-L1：地图库服务（原始版本 + 覆盖层、覆盖改写、按内容去重、谁在用、隐藏 / 真删、草稿修订号、打包去重）。
import { describe, expect, it } from 'vitest'
import { packMaps, unpackMaps, sliceMaps } from '../../src/core/map/library/transfer'
import { applyPushBack, planPushBack } from '../../src/core/map/library/merge'
import { MapLibrary } from '../../src/core/map/library/service'
import { composeMap, splitMap, type BaseDocs, type Doc } from '../../src/core/map/overlay'
import { TrpgError } from '../../src/core/errors'
import { OTHER_OWNER, OWNER, setup } from '../helpers/harness'
import { withDb } from '../helpers/fixtures'

const feat = (id: string, name: string): Doc => ({ type: 'Feature', id, geometry: { type: 'Point', coordinates: [1, 2] }, properties: { name } })
const docs = (name = '城', n = 3): BaseDocs => ({
  scene: { _id: 'S1', name, width: 100, height: 100, levels: [], flags: { dnd5e: { x: 1 } } },
  layers: [{ id: 'L1', scene: 'S1', name: '地点', kind: 'place', data: { type: 'FeatureCollection', features: Array.from({ length: n }, (_, i) => feat(`f${i}`, `点${i}`)) } }],
  notes: [], nfolders: [], sources: [],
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

describe('原始版本 + 覆盖层（驾驶员 12-14）', () => {
  const withFeat = (d: BaseDocs, f: Doc): BaseDocs => ({ ...d, layers: [{ ...d.layers[0]!, data: { type: 'FeatureCollection', features: [...(d.layers[0]!.data as { features: Doc[] }).features, f] } }] })
  it('v2 只存和原始版本不一样的条目；覆盖原始版本后 v2 读出来盖在新原始版本上，id 不变', async () => {
    await withDb(async (db) => {
      const lib = new MapLibrary(db)
      const v1 = await lib.createVersion('S1', docs())
      const v2 = await lib.createVersion('S1', docs('大城'))
      expect(v2.layer!.set.map(([k]) => k)).toEqual(['scene'])
      expect(v2.layer!.drop).toEqual([])
      // 覆盖原始版本：加一个要素
      await lib.overwrite('S1', v1.id, withFeat(docs(), feat('f9', '新点')))
      const fresh = new MapLibrary(db)
      const a = (await fresh.load(v1.id))!, b = (await fresh.load(v2.id))!
      expect((a.layers[0]!.data as { features: Doc[] }).features).toHaveLength(4)
      expect(b.scene.name).toBe('大城')
      expect((b.layers[0]!.data as { features: Doc[] }).features).toHaveLength(4)
      expect((await lib.base('S1'))!.versions).toEqual([v1.id, v2.id])
      // 同一个对象实例里缓存也跟着失效
      expect((await lib.load(v2.id))!.layers[0]!.data).toMatchObject({ features: expect.arrayContaining([expect.objectContaining({ id: 'f9' })]) })
    })
  })
  it('覆盖 v2 = 改它的覆盖层；删掉的条目记成删除；原始版本不动', async () => {
    await withDb(async (db) => {
      const lib = new MapLibrary(db)
      const v1 = await lib.createVersion('S1', docs())
      const v2 = await lib.createVersion('S1', docs('大城'))
      const two = await lib.overwrite('S1', v2.id, docs('城', 2), { note: '删一个点' })
      expect(two.id).toBe(v2.id)
      expect(two.note).toBe('删一个点')
      expect(two.layer).toEqual({ set: [], drop: ['feature:L1/f2'] })
      expect(((await lib.load(v2.id))!.layers[0]!.data as { features: Doc[] }).features).toHaveLength(2)
      expect(((await lib.load(v1.id))!.layers[0]!.data as { features: Doc[] }).features).toHaveLength(3)
    })
  })
  it('打包覆盖层版本会带上原始版本；别的设备上覆盖过的新内容收进来会更新本机', async () => {
    await withDb(async (db1) => {
      await withDb(async (db2) => {
        let t = 1000
        const here = new MapLibrary(db1, () => t), there = new MapLibrary(db2, () => t)
        const v1 = await here.createVersion('S1', docs())
        await there.absorb(await here.bundle([v1.id]))
        const v2 = await here.createVersion('S1', docs('大城'))
        const pack = await here.bundle([v2.id])
        expect(pack.versions.map((v) => v.id)).toEqual([v1.id, v2.id])
        t = 2000
        await here.overwrite('S1', v1.id, docs('新城'))
        const r = await there.absorb(await here.bundle([v1.id]))
        expect(r.updated).toEqual([v1.id])
        expect((await there.load(v1.id))!.scene.name).toBe('新城')
      })
    })
  })
  it('数据库第 5 版升级：旧的完整清单版本换成覆盖层，读出来一样', async () => {
    const { layerVersions } = await import('../../src/core/map/library/migrate-layers')
    await withDb(async (db) => {
      const lib = new MapLibrary(db)
      const v1 = await lib.createVersion('S1', docs())
      // 造一个旧格式（完整清单）的 v2
      const snap = (await import('../../src/core/snapshot-hash')).snapshotHash
      const d2 = docs('旧版二', 2)
      const put = async (d: Doc) => { const h = snap(d); await db.mapObjects.put({ hash: h, data: d }); return h }
      const head = { ...d2.layers[0]!, data: { type: 'FeatureCollection', features: [] } }
      const old = { id: 'OLD2', map: 'S1', seq: 2, createdAt: 1, note: '', scene: await put(d2.scene), layers: [{ head: await put(head), features: await Promise.all((d2.layers[0]!.data as { features: Doc[] }).features.map(put)) }], notes: [], nfolders: [] }
      await db.mapVersions.put(old)
      await db.mapBases.update('S1', { versions: [v1.id, 'OLD2'] })
      await layerVersions(db.mapBases, db.mapVersions, db.mapObjects)
      const rec = (await db.mapVersions.get('OLD2'))!
      expect(rec.layer!.drop).toEqual(['feature:L1/f2'])
      const got = (await new MapLibrary(db).load('OLD2'))!
      expect(got.scene.name).toBe('旧版二')
      expect((got.layers[0]!.data as { features: Doc[] }).features).toHaveLength(2)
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
        expect(r.updated).toEqual([])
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

describe('战役地图数据包', () => {
  it('只装勾选的图，局面需另选，损坏的底本不接收', async () => {
    await withDb(async db => {
      const lib = new MapLibrary(db)
      const v = await lib.createVersion('S1', docs())
      const ref = { map: 'S1', version: v.id }
      const block = composeMap({ refs: [ref], positions: [{ who: 'group:g', scene: 'S1' }], groups: [{ id: 'g', name: '第一组', members: ['p'] }], scenes: [{ _id: 'S2', name: '不选' }] }, () => docs()).block
      const b = sliceMaps(block, ['S1'], false, () => docs())
      const bundle = await lib.bundle([v.id])
      const unpacked = (await unpackMaps(await packMaps(db, b, bundle, 'test')))!
      expect(unpacked.block.scenes).toHaveLength(1)
      expect(unpacked.block.positions ?? []).toHaveLength(0)
      expect(unpacked.block.groups ?? []).toHaveLength(0)
      const state = sliceMaps(block, ['S1'], true, () => docs())
      expect(state.groups).toEqual(block.groups)
      expect(state.positions).toEqual(block.positions)
      bundle.objects[0]!.data = { changed: true }
      const corrupted = await packMaps(db, b, bundle, 'test')
      await expect(unpackMaps(corrupted)).rejects.toThrow('校验失败')
    })
  })
  it('跨图合并保留目标编号，格式或尺寸不合不能写入，标明人物引用', () => {
    const a=docs(), b=docs()
    b.scene._id='target'
    b.layers=[]
    a.notes=[{_id:'x',name:'{@link 名字|trpg:person/abc}'}]
    expect(planPushBack(a,b).items.find(i=>i.kind==='note')?.persons).toEqual(['abc'])
    const merged=applyPushBack(a,b,{},new Set(),()=> 'copy')
    expect(merged.scene._id).toBe('target')
    expect(merged.layers[0]!.scene).toBe('target')
    a.scene.width=200
    expect(planPushBack(a,b).blockers.length).toBeGreaterThan(0)
    a.layers[0]!.data={}
    expect(planPushBack(a,null).blockers.length).toBeGreaterThan(0)
  })
})

describe('统一地图导出（设计稿 §8.5.3）', () => {
  it('跳过中间那层：孙图挂到最近被导出的祖先；不带笔记时去掉笔记和引用', async () => {
    const { sliceForExport } = await import('../../src/core/map/library/export')
    const scene = (id: string, parent: string | null) => ({ _id: id, name: id, folder: 'A', width: 100, height: 100, levels: [], journal: parent ? null : 'N1', flags: { 'trpg-assistant': parent ? { parent } : {} } })
    const block: Doc = {
      scenes: [scene('P', null), scene('M', 'P'), scene('C', 'M')],
      layers: [], journal: [{ _id: 'N1', name: '笔记', pages: [] }], folders: [{ _id: 'A', name: '集', type: 'Scene' }],
    }
    const out = sliceForExport(block, [{ id: 'P', base: true, notes: false, state: false }, { id: 'C', base: true, notes: true, state: false }], () => undefined)
    const scenes = out.block.scenes as Doc[]
    expect(scenes.map((s) => s._id)).toEqual(['P', 'C'])
    expect((scenes.find((s) => s._id === 'C')!.flags as Record<string, Doc>)['trpg-assistant']!.parent).toBe('P')
    expect(scenes.find((s) => s._id === 'P')!.journal).toBeNull()
    expect(out.versions).toEqual([])
  })
})
