// 文件放在哪里（P8-4 4B）：移到其他位置 / 同时放到其他位置 / 从这一层移除，换文件的对号，数据表的重置格子，新建地图排最后。
import { describe, expect, it } from 'vitest'
import { deleteFile, fileFacts, fileRefOf, putBlocker, putFile, removeBlocker, removeFile, type FileRef } from '../../src/core/map/file-ops'
import { carryEdits, defaultDecisions, planReplace, replaceData } from '../../src/core/map/file-replace'
import { editedProps, resetFeatureProp, setFeatureProps } from '../../src/core/map/content/write'
import { sourceLayerId } from '../../src/core/map/content/views'
import { editKey } from '../../src/core/map/sources/records'
import { endSort } from '../../src/core/map/order'
import { versionsOf } from '../../src/core/map/versions'

const S = '11111111-2222-3333-4444-555555555555'
const C = '99999999-2222-3333-4444-555555555555'
const file = (path: string) => ({ hash: `h-${path}`, name: path, path, size: 1, mime: 'application/json', asset: `trpg-asset/h-${path}.json` })
const source = (id: string, uses: unknown[], extra: { edits?: Record<string, unknown>; parent?: string; entry?: string; name?: string; files?: ReturnType<typeof file>[] } = {}) => ({ id, reader: 'geojson', entry: 'a.json', deps: [], open: {}, uses, view: {}, name: 'a.json', batch: 'b1', files: [file('a.json')], ...extra })
const block = () => ({
  scenes: [
    { _id: 'A', name: '旅店', width: 100, height: 100, folder: 'F', levels: [{ _id: 'L1', name: '一楼', sort: 0, background: { src: 'trpg-asset/p1.png' }, flags: { 'trpg-assistant': { georef: { kind: 'affine', a: 1, b: 0, c: 0, d: 0, e: -1, f: 100 } } } }, { _id: 'L2', name: '二楼', sort: 1 }], flags: {} },
    { _id: 'B', name: '城堡', width: 200, height: 200, folder: 'F', sort: 300, levels: [{ _id: 'M1', name: '大厅', sort: 0, background: { src: 'trpg-asset/old.png' } }, { _id: 'M2', name: '塔楼', sort: 1 }], flags: { 'trpg-assistant': { relatedPlaces: [`${sourceLayerId(S, 'data:A:L1', 'towns')}/1`] } } },
  ],
  layers: [{ id: 'old', scene: 'A', level: 'L1', name: '旧层' }, { id: 'drawn', scene: 'A', name: '手画' }],
  positions: [], journal: [{ _id: 'n1', name: '笔记', pages: [{ text: { content: `<p>{@area 店|${sourceLayerId(S, 'data:A:L1', 'towns')}/1}</p>` } }] }],
  folders: [{ _id: 'F', name: '集', type: 'Scene', sorting: 'a' }], groups: [],
  sources: [
    source(S, [{ as: 'data', scene: 'A', level: 'L1', view: { towns: { visible: false } } }, { as: 'data', scene: 'B' }], { edits: { [editKey('towns', '1')]: { properties: { name: '新名', note: 'n1' } } } }),
  ],
})
type B = ReturnType<typeof block>
const ref = (use: string, id = S) => ({ kind: 'source' as const, source: id, use })

describe('文件放在哪里：数据文件', () => {
  it('移到其他位置：这一处用途换成新位置，设置带走，图层编号处处换新，别的用途不动', () => {
    const m = putFile(block(), ref('data:A:L1'), { scene: 'A', level: 'L1' }, { scene: 'A', level: 'L2', as: 'data' }, 'move') as B
    expect(m.sources[0]!.uses).toEqual([{ as: 'data', scene: 'A', level: 'L2', view: { towns: { visible: false } } }, { as: 'data', scene: 'B' }])
    const now = sourceLayerId(S, 'data:A:L2', 'towns')
    expect(JSON.stringify(m.journal)).toContain(`${now}/1`)
    expect(JSON.stringify(m.scenes[1])).toContain(`${now}/1`)
    expect(JSON.stringify(m)).not.toContain(sourceLayerId(S, 'data:A:L1', 'towns'))
  })
  it('同时放到其他位置（5D）：这里照旧；新的一处是独立的来源副本，没有旧设置，当前的修改带过去，之后各改各的；原件文件共享', () => {
    const m = putFile(block(), ref('data:A:L1'), { scene: 'A', level: 'L1' }, { scene: 'B', level: 'M2', as: 'data' }, 'also') as B
    expect(m.sources).toHaveLength(2)
    expect(m.sources[0]!.uses).toEqual([{ as: 'data', scene: 'A', level: 'L1', view: { towns: { visible: false } } }, { as: 'data', scene: 'B' }])
    const copy = m.sources[1]!
    expect(copy.id).not.toBe(m.sources[0]!.id)
    expect(copy.uses).toEqual([{ as: 'data', scene: 'B', level: 'M2' }])
    expect(copy.edits).toEqual(m.sources[0]!.edits)
    expect(copy.files).toEqual(m.sources[0]!.files)
    // 之后在副本上改，原来的那一份不动
    const after = setFeatureProps(m, sourceLayerId(copy.id, 'data:B:M2', 'towns'), ['1'], { name: '只改这一处' }) as B
    expect(after.sources[0]!.edits).toEqual(m.sources[0]!.edits)
    expect(after.sources[1]!.edits).not.toEqual(m.sources[0]!.edits)
  })
  it('拦截：放回原处、目标已经放着、地图 / 层不存在、数据放成底图', () => {
    const at = { scene: 'A', level: 'L1' }
    expect(putBlocker(block(), ref('data:A:L1'), at, { scene: 'A', level: 'L1', as: 'data' }, 'move')).toMatch(/已经放在这里/)
    expect(putBlocker(block(), ref('data:A:L1'), at, { scene: 'B', level: null, as: 'data' }, 'also')).toMatch(/已经放着/)
    expect(putBlocker(block(), ref('data:A:L1'), at, { scene: 'Z', level: null, as: 'data' }, 'move')).toMatch(/不存在/)
    expect(putBlocker(block(), ref('data:A:L1'), at, { scene: 'B', level: 'XX', as: 'data' }, 'move')).toMatch(/那一层不存在/)
    expect(putBlocker(block(), ref('data:A:L1'), at, { scene: 'B', level: 'M1', as: 'base' }, 'move')).toMatch(/只能当数据/)
    expect(() => putFile(block(), ref('data:A:L1'), at, { scene: 'A', level: 'L1', as: 'data' }, 'move')).toThrow(/已经放在这里/)
  })
  it('依赖文件的记录跟着走（工程里引用的数据文件各有一条）', () => {
    const b = block(); b.sources.push(source(C, [{ as: 'data', scene: 'A', level: 'L1' }], { parent: S, entry: 'c.json', name: 'c.json', files: [file('c.json')] }))
    const m = putFile(b, ref('data:A:L1'), { scene: 'A', level: 'L1' }, { scene: 'A', level: 'L2', as: 'data' }, 'move') as B
    expect(m.sources.find((s) => s.id === C)!.uses).toEqual([{ as: 'data', scene: 'A', level: 'L2' }])
  })
  it('从这一层移除：别处还在用只去掉这一处；是最后一处整条记录去掉；事实里写清别处和改过几个', () => {
    const f = fileFacts(block(), ref('data:A:L1'))
    expect(f).toMatchObject({ last: false, edited: 1, others: [{ scene: 'B', level: null }] })
    const m = removeFile(block(), ref('data:A:L1'), { scene: 'A', level: 'L1' }) as B
    expect(m.sources[0]!.uses).toEqual([{ as: 'data', scene: 'B' }])
    expect(fileFacts(m, ref('data:B:')).last).toBe(true)
    const gone = removeFile(m, ref('data:B:'), { scene: 'B', level: null }) as B
    expect(gone.sources).toEqual([])
    expect(removeBlocker(gone, ref('data:B:'), { scene: 'B', level: null })).toMatch(/已经没有/)
  })
})

describe('文件放在哪里：删除', () => {
  it('同一份数据放在两处：删除把全部位置和修改一起去掉；别的来源不动', () => {
    const b = block(); b.sources.push(source(C, [{ as: 'data', scene: 'B' }]))
    expect(fileFacts(b, ref('data:A:L1')).everywhere).toEqual([{ scene: 'B', level: null }])
    const m = deleteFile(b, ref('data:A:L1'), { scene: 'A', level: 'L1' }) as B
    expect(m.sources.map((x) => x.id)).toEqual([C])
  })
  it('只有一处：删除 = 整条去掉；找不到的拦截', () => {
    const b = block(); const one = removeFile(b, ref('data:A:L1'), { scene: 'A', level: 'L1' })
    const m = deleteFile(one, ref('data:B:'), { scene: 'B', level: null }) as B
    expect(m.sources).toEqual([])
    expect(() => deleteFile(m, ref('data:B:'), { scene: 'B', level: null })).toThrow(/已经没有/)
  })
  it('旧图层 / 底图的删除和移除是同一个动作', () => {
    const l = { kind: 'layer' as const, layer: 'old' }
    expect(JSON.stringify(deleteFile(block(), l, { scene: 'A', level: 'L1' }))).toEqual(JSON.stringify(removeFile(block(), l, { scene: 'A', level: 'L1' })))
  })
})

describe('文件放在哪里：旧导入 / 手画图层', () => {
  const l = (key: string): FileRef => fileRefOf(`layer:${key}`)!
  it('只能在本图里换层；同时放到别处、搬去别的图都拦', () => {
    const at = { scene: 'A', level: 'L1' }
    expect(putBlocker(block(), l('old'), at, { scene: 'A', level: 'L2', as: 'data' }, 'also')).toMatch(/只能放在一处/)
    expect(putBlocker(block(), l('old'), at, { scene: 'B', level: null, as: 'data' }, 'move')).toMatch(/不能搬到别的地图/)
    const m = putFile(block(), l('old'), at, { scene: 'A', level: null, as: 'data' }, 'move') as B
    expect(m.layers[0]).toEqual({ id: 'old', scene: 'A', name: '旧层' })
    const n = putFile(block(), l('drawn'), { scene: 'A', level: null }, { scene: 'A', level: 'L2', as: 'data' }, 'move') as B
    expect(n.layers[1]).toMatchObject({ id: 'drawn', level: 'L2' })
  })
  it('移除 = 进回收站（图层上的删除标记，可还原）', () => {
    const m = removeFile(block(), l('old'), { scene: 'A', level: 'L1' }) as B
    expect(m.layers[0]).toMatchObject({ id: 'old', removed: true })
  })
})

describe('文件放在哪里：层级自己存的图片', () => {
  const base = (lv: string): FileRef => ({ kind: 'base', level: lv })
  it('底图移到别的层（当底图）：目标层换成这张，配准跟着缩放，原层清掉底图', () => {
    const m = putFile(block(), base('L1'), { scene: 'A', level: 'L1' }, { scene: 'B', level: 'M2', as: 'base' }, 'move', 'p1.png') as B
    const a = m.scenes[0]!.levels, b = m.scenes[1]!.levels
    expect(b[1]!).toMatchObject({ _id: 'M2', background: { src: 'trpg-asset/p1.png' } })
    const g = (b[1] as { flags: { 'trpg-assistant': { georef: { a: number; e: number } } } }).flags['trpg-assistant'].georef
    expect(g.a).toBeCloseTo(0.5) // 100 → 200 宽：每像素代表的数据量减半
    expect(g.e).toBeCloseTo(-0.5)
    expect((a[0] as { background: { src: unknown } }).background.src).toBeNull()
    expect(b[0]).toMatchObject({ background: { src: 'trpg-asset/old.png' } }) // 目标图别的层不动
  })
  it('同时放到别的层作玩家版 / 新版本：原层照旧；有底图才能放玩家版；瓦片层拦', () => {
    const at = { scene: 'A', level: 'L1' }
    expect(putBlocker(block(), base('L1'), at, { scene: 'B', level: 'M2', as: 'player' }, 'also')).toMatch(/还没有底图/)
    const p = putFile(block(), base('L1'), at, { scene: 'B', level: 'M1', as: 'player' }, 'also') as B
    expect(JSON.stringify(p.scenes[1]!.levels[0])).toContain('"playerImage":"trpg-asset/p1.png"')
    expect((p.scenes[0]!.levels[0] as { background: { src: string } }).background.src).toBe('trpg-asset/p1.png')
    const v = putFile(block(), base('L1'), at, { scene: 'B', level: 'M1', as: 'version' }, 'also', 'night.png') as B
    expect(versionsOf(v.scenes[1]!.levels[0] as never).map((x) => x.src)).toEqual(['trpg-asset/old.png', 'trpg-asset/p1.png'])
    const t = block(); (t.scenes[1]!.levels[1] as Record<string, unknown>).flags = { 'trpg-assistant': { tiles: { projection: 'webmercator' } } }
    expect(putBlocker(t, base('L1'), at, { scene: 'B', level: 'M2', as: 'base' }, 'move')).toMatch(/瓦片/)
    expect(putBlocker(block(), base('L1'), at, { scene: 'A', level: 'L1', as: 'base' }, 'move')).toMatch(/已经放在这一层/)
  })
  it('空白图第一次放底图：场景尺寸变成这张图的尺寸', () => {
    const b = block(); b.scenes[1]!.levels = [{ _id: 'M1', name: '大厅', sort: 0 } as never]
    const m = putFile(b, base('L1'), { scene: 'A', level: 'L1' }, { scene: 'B', level: 'M1', as: 'base' }, 'also', 'p1.png') as B
    expect(m.scenes[1]).toMatchObject({ width: 100, height: 100 })
  })
  it('移除底图：清掉；有几个版本时下一个升为第一张；玩家版 / 版本各清各的', () => {
    const m = removeFile(block(), base('L1'), { scene: 'A', level: 'L1' }) as B
    expect((m.scenes[0]!.levels[0] as { background: { src: unknown } }).background.src).toBeNull()
    const withV = putFile(block(), base('L1'), { scene: 'A', level: 'L1' }, { scene: 'B', level: 'M1', as: 'version' }, 'also', 'night.png') as B
    const r = removeFile(withV, base('M1'), { scene: 'B', level: 'M1' }) as B
    expect((r.scenes[1]!.levels[0] as { background: { src: string } }).background.src).toBe('trpg-asset/p1.png')
    expect(removeBlocker(block(), { kind: 'version', level: 'L1', version: 'x' }, { scene: 'A', level: 'L1' })).toMatch(/只有一个版本/)
    const withP = putFile(block(), base('L1'), { scene: 'A', level: 'L1' }, { scene: 'B', level: 'M1', as: 'player' }, 'also') as B
    const np = removeFile(withP, { kind: 'player', level: 'M1' }, { scene: 'B', level: 'M1' }) as B
    expect(JSON.stringify(np.scenes[1]!.levels[0])).not.toContain('playerImage')
  })
  it('玩家版、版本不能用「移到 / 同时放到」', () => {
    expect(putBlocker(block(), { kind: 'player', level: 'L1' }, { scene: 'A', level: 'L1' }, { scene: 'B', level: 'M1', as: 'player' }, 'move')).toMatch(/换文件或移除/)
  })
})

describe('换成别的文件：修改怎么接过去', () => {
  const edits = {
    [editKey('towns', 'a')]: { properties: { name: '改名', note: 'n1' } },
    [editKey('towns', 'b')]: { geometry: { type: 'Point', coordinates: [1, 2] } },
    [editKey('towns', 'z')]: { $deleted: true },
    [editKey('roads', 'r1')]: { properties: { name: '路' } },
  }
  const old = { edits, items: [{ key: 'towns', kind: 'vector', size: '0,0,10,10' }, { key: 'roads', kind: 'vector', size: '0,0,5,5' }] }
  it('编号和尺寸都一致才自动接上；尺寸变了或编号不在的要你选；连候选都没有的是新文件里没有', () => {
    const neu = [{ key: 'towns', kind: 'vector', size: '0,0,10,10', objects: [{ id: 'a', name: 'A' }, { id: 'x', name: 'X' }] }]
    const p = planReplace(old, neu)
    expect(p.auto.map((e) => e.id)).toEqual(['a'])
    expect(p.choose.map((e) => [e.id, e.candidates.map((c) => c.id)])).toEqual([['b', ['x']], ['z', ['x']]])
    expect(p.missing.map((e) => e.item)).toEqual(['roads'])
    expect(p.auto[0]).toMatchObject({ notes: 1, what: ['改过名', '有 1 条笔记'] })
  })
  it('尺寸读不出 / 不一致 = 不自动接，写进提醒；默认每项都是保留原样', () => {
    const neu = [{ key: 'towns', kind: 'vector', size: '0,0,20,20', objects: [{ id: 'a', name: 'A' }] }]
    const p = planReplace(old, neu)
    expect(p.auto).toEqual([])
    expect(p.resized).toEqual([{ item: 'towns', from: '0,0,10,10', to: '0,0,20,20' }])
    expect(p.choose.find((e) => e.id === 'a')!.candidates[0]).toEqual({ id: 'a', name: 'A' }) // 同编号的排最前
    const d = defaultDecisions(p)
    expect(Object.values(d).every((x) => x === 'keep')).toBe(true)
    const c = carryEdits(edits, p, d)
    expect(Object.keys(c.edits).sort()).toEqual(Object.keys(edits).sort())
  })
  it('接到别的对象 = 键换成新对象；去掉 = 不带；接到不在候选里的报错', () => {
    const neu = [{ key: 'towns', kind: 'vector', size: '0,0,10,10', objects: [{ id: 'a', name: 'A' }, { id: 'x', name: 'X' }] }]
    const p = planReplace(old, neu)
    const bKey = editKey('towns', 'b'), zKey = editKey('towns', 'z'), rKey = editKey('roads', 'r1')
    const c = carryEdits(edits, p, { [bKey]: { to: { item: 'towns', id: 'x' } }, [zKey]: 'drop', [rKey]: 'keep' })
    expect(Object.keys(c.edits).sort()).toEqual([editKey('roads', 'r1'), editKey('towns', 'a'), editKey('towns', 'x')].sort())
    expect(c.moved).toEqual([['towns/b', 'towns/x']])
    expect(() => carryEdits(edits, p, { [bKey]: { to: { item: 'towns', id: 'nope' } } })).toThrow(/不在新文件里/)
  })
})

describe('换成别的文件：落到存档', () => {
  const N = 'aaaaaaaa-2222-3333-4444-555555555555'
  const neu = () => [{ ...source(N, [], { entry: 'v2.json', name: 'v2.json', files: [file('v2.json')] }), uses: [] as unknown[] }]
  it('新文件接管这一处：设置带过去、修改按对号结果带过去、图层编号和链接改指新的；别处仍用旧文件', () => {
    const plan = planReplace({ edits: block().sources[0]!.edits as never, items: [{ key: 'towns', kind: 'vector', size: 'x' }] }, [{ key: 'towns', kind: 'vector', size: 'x', objects: [{ id: '1', name: '甲' }] }])
    expect(plan.auto.map((e) => e.id)).toEqual(['1'])
    const m = replaceData(block(), ref('data:A:L1'), neu() as never, plan, {}, ['towns']) as B
    const oldS = m.sources.find((s) => s.id === S)!, newS = m.sources.find((s) => s.id === N)!
    expect(oldS.uses).toEqual([{ as: 'data', scene: 'B' }])
    expect(newS.uses).toEqual([{ as: 'data', scene: 'A', level: 'L1', view: { towns: { visible: false } } }])
    expect(newS.edits).toEqual({ [editKey('towns', '1')]: { properties: { name: '新名', note: 'n1' } } })
    expect(JSON.stringify(m.journal)).toContain(`${sourceLayerId(N, 'data:A:L1', 'towns')}/1`)
    expect(JSON.stringify(m.journal)).not.toContain(sourceLayerId(S, 'data:A:L1', 'towns'))
  })
  it('一次只能换成一份文件', () => {
    const two = [...neu(), { ...neu()[0]!, id: 'bbbbbbbb-2222-3333-4444-555555555555' }]
    expect(() => replaceData(block(), ref('data:A:L1'), two as never, planReplace({ edits: {}, items: [] }, []), {}, [])).toThrow(/一次只能换成一份文件/)
  })
})

describe('数据表：哪些格子改过、回到原值', () => {
  const lid = sourceLayerId(S, 'data:A:L1', 'towns')
  it('改过的属性能列出来；重置只去掉这一个格子，别的修改留着；去光了整条去掉', () => {
    let m: B = setFeatureProps(block(), lid, ['1'], { population: 300 }) as B
    expect(editedProps(m, lid, '1').sort()).toEqual(['name', 'note', 'population'])
    m = resetFeatureProp(m, lid, '1', 'population') as B
    expect(editedProps(m, lid, '1').sort()).toEqual(['name', 'note'])
    m = resetFeatureProp(resetFeatureProp(m, lid, '1', 'name'), lid, '1', 'note') as B
    expect(m.sources[0]!.edits).toBeUndefined()
    expect(editedProps(m, lid, '1')).toEqual([])
  })
  it('旧导入 / 手画没有原值，不能重置', () => {
    expect(() => resetFeatureProp(block(), 'old', '1', 'name')).toThrow(/不能重置/)
    expect(editedProps(block(), 'old', '1')).toEqual([])
  })
})

describe('新建地图排最后', () => {
  it('同集同上级里现有最大 sort + 100；没有同级 = 100', () => {
    expect(endSort(block(), 'F', null)).toBe(400)
    expect(endSort(block(), 'F', 'A')).toBe(100)
    expect(endSort({ scenes: [], folders: [] }, null, null)).toBe(100)
  })
})
