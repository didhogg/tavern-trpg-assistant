// 存到地图库（P8-3 3B，设计 §5.4 M4）：查重候选、默认选法、生成要写的内容、整批原子写入、重试不重复。
import { reactive } from 'vue'
import { describe, expect, it } from 'vitest'
import { buildSave, candidatesOf, planSave, seededIds, sourceKeyOf, type ShelfEntry } from '../../src/core/map/library/save'
import { MapLibrary } from '../../src/core/map/library/service'
import type { BaseDocs } from '../../src/core/map/overlay'
import { withDb } from '../helpers/fixtures'

const lm = { set: 'cn', prop: 'adventure', corpus: 'WDH', map: '525' }
const mk = (id: string, name: string, extra: { parent?: string; libraryMap?: unknown } = {}): { scene: string; docs: BaseDocs } => ({
  scene: id,
  docs: {
    scene: { _id: id, name, folder: 'CAMP', sort: 5, flags: { 'trpg-assistant': { ...(extra.parent ? { parent: extra.parent } : {}), ...(extra.libraryMap ? { libraryMap: extra.libraryMap } : {}) } } },
    layers: [{ id: `L-${id}`, scene: id, name: '层', data: { features: [{ id: 'f1', properties: { name: '点' } }] } }],
    notes: [], nfolders: [], sources: [{ id: `S-${id}`, name: 'x.geojson', uses: [{ as: 'data', scene: id }], files: [{ hash: 'h1' }] }],
  } as BaseDocs,
})
const shelf = (over: Partial<ShelfEntry> & { map: string }): ShelfEntry => ({ name: '深水城', atlas: 'SH1', parent: null, sort: 1, updatedAt: 100, sourceKey: null, ...over })

describe('查重候选（只列候选，不静默更新）', () => {
  it('同来源排前（不分集），其次目标集同名；认不出来源不拿名字冒充同源', () => {
    const scene = mk('C1', '深水城', { libraryMap: lm }).docs.scene
    expect(sourceKeyOf(scene)).toBe('cn|adventure|wdh|525')
    const s = [shelf({ map: 'A', name: '别名', atlas: 'OTHER', sourceKey: 'cn|adventure|wdh|525', updatedAt: 50 }), shelf({ map: 'B', updatedAt: 200 }), shelf({ map: 'C', name: '深水城', atlas: 'OTHER' })]
    expect(candidatesOf(scene, s, 'SH1').map((c) => [c.map, c.reason])).toEqual([['A', 'source'], ['B', 'name']])
    const noSource = mk('C2', '深水城').docs.scene
    expect(candidatesOf(noSource, s, 'SH1').map((c) => [c.map, c.reason])).toEqual([['B', 'name']])
    expect(candidatesOf(mk('C3', '没人叫这个').docs.scene, s, 'SH1')).toEqual([])
  })
  it('默认：有候选 = 更新第一个；没有 = 新增；删存档前留库（alwaysNew）一律新增', () => {
    const items = [mk('C1', '深水城'), mk('C2', '下水道')]
    const rows = planSave(items, [shelf({ map: 'B' })], 'SH1')
    expect(rows.map((r) => r.decision)).toEqual([{ kind: 'update', target: 'B' }, { kind: 'new' }])
    expect(planSave(items, [shelf({ map: 'B' })], 'SH1', true).map((r) => r.decision.kind)).toEqual(['new', 'new'])
  })
})

describe('生成要写的内容', () => {
  it('新增：整份换新编号放进目标集；批里的父子关系换成新书架编号，上级没存就放集顶层；同级同名自动（2）', () => {
    const items = [mk('P', '北地'), mk('C', '深水城', { parent: 'P' }), mk('X', '外来', { parent: 'NOT-SAVED' })]
    const rows = planSave(items, [shelf({ map: 'Z', name: '北地', atlas: 'SH1' })], 'SH1', true)
    const out = buildSave(items, rows, [shelf({ map: 'Z', name: '北地', atlas: 'SH1' })], 'SH1', seededIds('t'))
    const sceneOf = (i: number) => out[i]!.docs.scene as { name: string; folder: string; _id: string; flags: { 'trpg-assistant': { parent?: string } } }
    const [p, c, x] = [sceneOf(0), sceneOf(1), sceneOf(2)]
    expect(p.name).toBe('北地（2）')
    expect(p.folder).toBe('SH1')
    expect(p._id).toBe(out[0]!.map)
    expect(c.flags['trpg-assistant'].parent).toBe(out[0]!.map)
    expect(x.flags['trpg-assistant'].parent).toBeUndefined()
    expect(out.every((e) => e.docs.layers.every((l) => l.scene === e.map) && (e.docs.sources[0]!.uses as Array<{ scene: string }>)[0]!.scene === e.map)).toBe(true)
  })
  it('更新：场景编号 = 被更新那张，摆放和名字保持书架现在的样子，只换内容；不改传进来的内容', () => {
    const items = [mk('C1', '深水城（我改的名字）')]
    const before = JSON.stringify(items)
    const sh = [shelf({ map: 'B', name: '深水城', atlas: 'SH1', parent: 'UP', sort: 7 })]
    const out = buildSave(items, [{ scene: 'C1', name: '', candidates: [], decision: { kind: 'update', target: 'B' } }], sh, 'SH1', seededIds('t'))
    const sc = out[0]!.docs.scene as { _id: string; name: string; folder: string; sort: number; flags: { 'trpg-assistant': { parent?: string } } }
    expect(out[0]!.map).toBe('B')
    expect(sc._id).toBe('B')
    expect([sc.name, sc.folder, sc.sort, sc.flags['trpg-assistant'].parent]).toEqual(['深水城', 'SH1', 7, 'UP'])
    expect(out[0]!.docs.layers[0]!.scene).toBe('B')
    expect(JSON.stringify(items)).toBe(before)
  })
  it('跳过的不写；确定的编号序列：同种子同顺序同编号、16 位字母数字', () => {
    const items = [mk('C1', 'a'), mk('C2', 'b')]
    const rows = planSave(items, [], 'SH1').map((r, i) => (i === 0 ? { ...r, decision: { kind: 'skip' as const } } : r))
    const a = buildSave(items, rows, [], 'SH1', seededIds('save-9'))
    const b = buildSave(items, rows, [], 'SH1', seededIds('save-9'))
    expect(a.map((e) => e.from)).toEqual(['C2'])
    expect(JSON.stringify(a)).toBe(JSON.stringify(b))
    expect(a[0]!.map).toMatch(/^[A-Za-z0-9]{16}$/)
    expect(JSON.stringify(buildSave(items, rows, [], 'SH1', seededIds('save-10')))).not.toBe(JSON.stringify(a))
  })
})

describe('界面里的响应式数据', () => {
  it('条目文档是响应式代理时也能克隆生成（不抛 DataCloneError）', () => {
    const items = reactive([mk('C1', '深水城')]) as unknown as ReturnType<typeof mk>[]
    const out = buildSave(items, planSave(items, [], 'SH1'), [], 'SH1', seededIds('p'))
    expect(out[0]!.docs.layers.length).toBe(1)
  })
})

describe('整批写入地图库（MapLibrary.saveBatch）', () => {
  it('新增一张、再更新（追加一份、旧的不删）、内容回到旧样子也确实成为最新一份', async () => {
    await withDb(async (db) => {
      const lib = new MapLibrary(db)
      const first = buildSave([mk('C1', '深水城')], planSave([mk('C1', '深水城')], [], 'SH1'), [], 'SH1', seededIds('a'))
      const [v1] = await lib.saveBatch(first.map((e) => ({ map: e.map, docs: e.docs })))
      const map = first[0]!.map
      const upd = (name: string) => buildSave([mk('C1', name)], [{ scene: 'C1', name, candidates: [], decision: { kind: 'update', target: map } }], [shelf({ map, name: '深水城' })], 'SH1', seededIds(name))
      const [v2] = await lib.saveBatch(upd('改了一版').map((e) => ({ map: e.map, docs: e.docs })))
      expect((await lib.base(map))!.versions).toEqual([v1!.id, v2!.id])
      expect((await lib.load(v1!.id))!.layers[0]!.id).toBe(first[0]!.docs.layers[0]!.id)
      // 同样内容再更新一次 = 没变化，不多出一份
      const again = await lib.saveBatch(upd('改了一版').map((e) => ({ map: e.map, docs: e.docs })))
      expect(again[0]!.id).toBe(v2!.id)
      // 内容回到第一版的样子：作为新的一份追加，最新一份就是这份
      const back = await lib.saveBatch(first.map((e) => ({ map, docs: { ...e.docs, scene: { ...e.docs.scene, _id: map } } })))
      expect((await lib.base(map))!.versions.at(-1)).toBe(back[0]!.id)
      expect(back[0]!.id).not.toBe(v1!.id)
      expect((await lib.load(back[0]!.id))!.scene.name).toBe((await lib.load(v1!.id))!.scene.name)
    })
  })
  it('整批原子：第二张写不进去（带密钥的来源地址），第一张也不留；重试同一批不重复入库', async () => {
    await withDb(async (db) => {
      const lib = new MapLibrary(db)
      const good = mk('C1', '好图'), bad = mk('C2', '坏图')
      ;(bad.docs.sources[0] as Record<string, unknown>).location = { kind: 'url', url: 'https://x.example/map.png?token=abc123secret' }
      const items = [good, bad]
      const run = () => { const rows = planSave(items, [], 'SH1', true); return buildSave(items, rows, [], 'SH1', seededIds('save-1')).map((e) => ({ map: e.map, docs: e.docs })) }
      await expect(lib.saveBatch(run())).rejects.toThrow()
      expect(await db.mapBases.count()).toBe(0)
      expect(await db.mapVersions.count()).toBe(0)
      // 去掉坏图再存：成功；同一批再存一遍（重试）：库里还是同样的张数和版本数
      const ok = [good]
      const runOk = () => buildSave(ok, planSave(ok, [], 'SH1', true), [], 'SH1', seededIds('save-1')).map((e) => ({ map: e.map, docs: e.docs }))
      await lib.saveBatch(runOk())
      await lib.saveBatch(runOk())
      expect(await db.mapBases.count()).toBe(1)
      expect(await db.mapVersions.count()).toBe(1)
    })
  })
})
