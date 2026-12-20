// P8-5D 步骤1：独立落点分离、图块内嵌读写、撤销分组、高度保留、笔记反查过滤、空白图首次放底图时来源修改的缩放。
import { describe, expect, it } from 'vitest'
import { applySplit, isolateLayer, scaleSceneSourceEdits, sharedLandings, splitUse, usesShowItem } from '../../src/core/map/content/source-split'
import { deletedSceneNotes } from '../../src/core/map/content/catalog'
import { setFeatureProps, setFeatureGeometry } from '../../src/core/map/content/write'
import { sourceLayerId, sourceViews, type LoadedSource } from '../../src/core/map/content/views'
import { embeddedIndex, embeddedOf, withEmbedded } from '../../src/core/map/objects'
import { groupOf, pushStep, rewriteHistory, splitsOf, emptyHistory, undoStep, type DrawStep } from '../../src/core/map/draw-history'
import { carryZ } from '../../src/core/map/layers'
import { useKeyOf, type SourceDoc } from '../../src/core/map/sources/records'
import { WriteError, unchanged, written } from '../../src/core/map/write-result'
import type { CatalogItem } from '../../src/core/map/sources/types'
import type { Geometry } from 'geojson'

const file = { hash: 'a'.repeat(64), name: 'm.json', path: 'm.json', size: 1, mime: 'application/json', asset: 'trpg-asset/a.json' }
const doc = (over: Partial<SourceDoc> = {}): SourceDoc => ({ id: 'S', reader: 'json', entry: 'm.json', deps: [], open: {}, uses: [{ as: 'data', scene: 'A' }, { as: 'data', scene: 'B' }], view: {}, name: 'm', batch: 'b', files: [file], ...over })
const ids = (): (() => string) => { let n = 0; return () => `N${++n}` }
const item: CatalogItem = { key: 'pts', name: 'pts', kind: 'mapRegions', family: 'data', count: 2, detail: { pointFields: ['x', 'y'], coords: 'pixel', pixelFrame: { width: 1000, height: 1000 }, geometryFields: [{ name: 'x,y', type: 'Point' }] } }
const loaded = (): LoadedSource => ({ key: 'k', items: [item], problems: [], objects: new Map([['pts', [{ item: 'pts', id: 'a', value: { _id: 'a', x: 100, y: 100 } }, { item: 'pts', id: 'b', value: { _id: 'b', x: 200, y: 200 } }]]]) }) as LoadedSource
const facts = (id: string) => ({ width: id === 'A' ? 1000 : 2000, height: id === 'A' ? 1000 : 2000, padding: 0, levels: [] })
type Doc = Record<string, unknown>
const sourcesOf = (m: unknown): SourceDoc[] => (m as { sources: SourceDoc[] }).sources
const at = (m: unknown, scene: string): Record<string, number[]> => {
  const s = sourcesOf(m).find((x) => x.uses.some((u) => u.scene === scene))!
  const l = sourceViews(s, loaded(), [], facts).find((v) => v.scene === scene)!
  return Object.fromEntries(l.features.map((f) => [f.id, (f.geometry as { coordinates: number[] }).coordinates]))
}

describe('usesShowItem：和 sourceViews 同一条规则', () => {
  it('没写 part = 全出；写了 part 只出自己场景名下的集合，场景本身不出', () => {
    expect(usesShowItem({}, { parent: 'S1', kind: 'notes' })).toBe(true)
    expect(usesShowItem({ part: 'S1' }, { parent: 'S1', kind: 'notes' })).toBe(true)
    expect(usesShowItem({ part: 'S2' }, { parent: 'S1', kind: 'notes' })).toBe(false)
    expect(usesShowItem({ part: 'S1' }, { kind: 'Scene' })).toBe(false)
  })
})

describe('独立落点：分离、各改各的、撤销一步全还原', () => {
  const useA = useKeyOf({ as: 'data', scene: 'A' })
  const layerA = sourceLayerId('S', useA, 'pts')
  it('两处共用同一项才算共用；FVTT 各自场景名下的集合不算共用', () => {
    expect(sharedLandings({ sources: [doc()] }, { source: 'S', use: useA }, {}).map((u) => u.scene)).toEqual(['B'])
    expect(sharedLandings({ sources: [doc({ uses: [{ as: 'data', scene: 'A', part: 'S1' }, { as: 'data', scene: 'B', part: 'S2' }] })] }, { source: 'S', use: useKeyOf({ as: 'data', scene: 'A', part: 'S1' }) }, { parent: 'S1', kind: 'notes' })).toEqual([])
    expect(sharedLandings({ sources: [doc({ uses: [{ as: 'data', scene: 'A' }] })] }, { source: 'S', use: useA }, {})).toEqual([])
  })
  it('探针 B 的正确预期：在 A 改位置，B 保持修改前的位置（不跟着缩放或移动）', () => {
    const raw = { sources: [doc()], notes: [{ text: `见 ${layerA}/a` }] }
    const before = at(raw, 'B')
    const iso = isolateLayer(raw, layerA, { source: 'S', use: useA, item: 'pts' }, {}, ids())
    expect(iso.split).not.toBeNull()
    expect(iso.layerId).toBe(sourceLayerId('N1', useA, 'pts'))
    const next = setFeatureGeometry(iso.map, iso.layerId, 'a', { type: 'Point', coordinates: [500, 500] }, true)
    expect(at(next, 'A').a).toEqual([500, 500])
    expect(at(next, 'B')).toEqual(before)
    // 引用跟着换：笔记里写着旧图层编号的地方换成副本的
    expect((next.notes as Doc[])[0]!.text).toBe(`见 ${iso.layerId}/a`)
    // 分离不改变显示：只分离、不写时 A 和 B 都和分离前一样
    expect(at(iso.map, 'A')).toEqual(at(raw, 'A'))
    expect(at(iso.map, 'B')).toEqual(before)
  })
  it('分离克隆当前所有修改（不丢弃、不换算）；原件文件按哈希共享', () => {
    const edited = setFeatureGeometry({ sources: [doc()] }, layerA, 'a', { type: 'Point', coordinates: [300, 300] }, true)
    const sp = splitUse(edited, { source: 'S', use: useA }, ids())!
    const [orig, copy] = [sourcesOf(sp.map).find((s) => s.id === 'S')!, sourcesOf(sp.map).find((s) => s.id === 'N1')!]
    expect(orig.edits).toEqual(copy.edits)
    expect(orig.uses.map((u) => u.scene)).toEqual(['B'])
    expect(copy.uses.map((u) => u.scene)).toEqual(['A'])
    expect(copy.files).toEqual(orig.files)
    expect(at(sp.map, 'A').a).toEqual([300, 300])
    expect(at(sp.map, 'B').a).toEqual([300, 300]) // 位置原样保留，不静默恢复原件、不丢弃
  })
  it('撤销 = 用途换回、副本去掉、编号换回，和分离前一模一样；重做再分一次', () => {
    const raw = { sources: [doc()], notes: [{ text: `见 ${layerA}/a` }] }
    const sp = splitUse(raw, { source: 'S', use: useA }, ids())!
    const undone = applySplit(sp.map, sp.step, 'before')
    expect(undone).toEqual(raw)
    const redone = applySplit(undone, sp.step, 'after')
    expect(redone).toEqual(sp.map)
  })
  it('工程来源的依赖文件记录跟着一起分（parent 指向副本）', () => {
    const proj = doc({ id: 'P', reader: 'qgis' })
    const dep = doc({ id: 'D', reader: 'gdal', parent: 'P', uses: [{ as: 'data', scene: 'A' }, { as: 'data', scene: 'B' }] })
    const sp = splitUse({ sources: [proj, dep] }, { source: 'P', use: useA }, ids())!
    const copies = sourcesOf(sp.map).filter((s) => s.id.startsWith('N'))
    expect(copies.map((s) => s.id).sort()).toEqual(['N1', 'N2'])
    expect(copies.find((s) => s.parent)!.parent).toBe(copies.find((s) => !s.parent)!.id)
    expect(applySplit(sp.map, sp.step, 'before')).toEqual({ sources: [proj, dep] })
  })
  it('只剩一处的来源不用分', () => {
    expect(splitUse({ sources: [doc({ uses: [{ as: 'data', scene: 'A' }] })] }, { source: 'S', use: useA }, ids())).toBeNull()
  })
  it('属性修改也一样（改名 / 分类 / 图标 / 样式都走同一个修改格）：A 改了，B 不动', () => {
    const raw = { sources: [doc()] }
    const iso = isolateLayer(raw, layerA, { source: 'S', use: useA, item: 'pts' }, {}, ids())
    const next = setFeatureProps(iso.map, iso.layerId, ['a'], { text: '新名字' })
    expect(sourcesOf(next).find((s) => s.id === 'S')!.edits).toBeUndefined()
    expect(Object.keys(sourcesOf(next).find((s) => s.id === 'N1')!.edits!)).toHaveLength(1)
  })
})

describe('空白图第一次放底图：来源数据的位置修改按场景缩放（只缩一次、只缩这一处）', () => {
  const edited = (): Doc => setFeatureGeometry({ sources: [doc()] }, sourceLayerId('S', useKeyOf({ as: 'data', scene: 'A' }), 'pts'), 'a', { type: 'Point', coordinates: [500, 400, 7] }, true)
  const framed = new Map([['S\u0000pts', {}]])
  it('原图像素数据（pixelFrame）的修改按倍数缩放，保住高度；没有 pixelFrame 的项不动', () => {
    const single = { sources: [doc({ uses: [{ as: 'data', scene: 'A' }] })] }
    const e = setFeatureGeometry(single, sourceLayerId('S', useKeyOf({ as: 'data', scene: 'A' }), 'pts'), 'a', { type: 'Point', coordinates: [500, 400, 7] }, true)
    const r = scaleSceneSourceEdits(e, 'A', 2, 3, framed, ids())
    expect(Object.values(sourcesOf(r.map)[0]!.edits!)[0]!.geometry).toEqual({ type: 'Point', coordinates: [1000, 1200, 7] })
    const none = scaleSceneSourceEdits(e, 'A', 2, 3, new Map(), ids())
    expect(none.map).toEqual(e)
  })
  it('和别处共用同一格修改：先把这一处分离成副本再缩，别处的位置不动', () => {
    const r = scaleSceneSourceEdits(edited(), 'A', 2, 2, framed, ids())
    expect(r.pairs).toHaveLength(1)
    const orig = sourcesOf(r.map).find((s) => s.id === 'S')!, copy = sourcesOf(r.map).find((s) => s.id === 'N1')!
    expect(Object.values(orig.edits!)[0]!.geometry).toEqual({ type: 'Point', coordinates: [500, 400, 7] })
    expect(Object.values(copy.edits!)[0]!.geometry).toEqual({ type: 'Point', coordinates: [1000, 800, 7] })
  })
  it('倍数 1 = 什么都不做', () => {
    const e = edited()
    expect(scaleSceneSourceEdits(e, 'A', 1, 1, framed, ids()).map).toBe(e)
  })
})

describe('场景内嵌集合：图块读写、保序恢复', () => {
  const scene = { _id: 'S1', tiles: [{ _id: 't1', x: 0 }, { _id: 't2', x: 1 }, { _id: 't3', x: 2 }] }
  it('删掉再放回原位（不追加到末尾，遮挡关系不变）；改已有的永远原位', () => {
    const i = embeddedIndex(scene, 'tiles', 't2')
    const item = embeddedOf(scene, 'tiles', 't2')
    const gone = withEmbedded(scene, 'tiles', 't2', null)
    expect((gone.tiles as Doc[]).map((t) => t._id)).toEqual(['t1', 't3'])
    expect((withEmbedded(gone, 'tiles', 't2', item, i).tiles as Doc[]).map((t) => t._id)).toEqual(['t1', 't2', 't3'])
    expect((withEmbedded(gone, 'tiles', 't2', item).tiles as Doc[]).map((t) => t._id)).toEqual(['t1', 't3', 't2'])
    expect((withEmbedded(scene, 'tiles', 't2', { _id: 't2', x: 9 }).tiles as Doc[]).map((t) => t.x)).toEqual([0, 9, 2])
    expect(embeddedIndex(scene, 'tiles', 'zz')).toBe(-1)
  })
})

describe('撤销历史：分组、分离后的编号跟着换', () => {
  const step = (id: string): DrawStep => ({ target: { type: 'feature', layer: 'src.S.x', id }, before: null, after: { v: 1 } })
  it('一组合成一步：单件原样、空 = null、多件 = group', () => {
    expect(groupOf([])).toBeNull()
    expect(groupOf([step('a')])).toEqual(step('a'))
    const g = groupOf([step('a'), step('b')])!
    expect(g.target.type).toBe('group')
    expect(g.parts).toHaveLength(2)
    expect(pushStep(emptyHistory(), g).past).toHaveLength(1)
  })
  it('分离记在组里：splitsOf 找得到；历史里的旧前缀换成新的，这一步自己不被换', () => {
    const split: DrawStep = { target: { type: 'split', pairs: [['src.S.A.', 'src.N1.A.']] }, before: null, after: null }
    const g = groupOf([split, step('x')])!
    expect(splitsOf(g)).toEqual([['src.S.A.', 'src.N1.A.']])
    const h = pushStep(emptyHistory(), { target: { type: 'feature', layer: 'src.S.A.pts', id: 'a' }, before: null, after: null })
    const fixed = rewriteHistory(h, splitsOf(g))
    expect((fixed.past[0]!.target as { layer: string }).layer).toBe('src.N1.A.pts')
    // 撤销这一步后历史按相反方向换回
    const back = rewriteHistory(fixed, splitsOf(g).map(([a, b]) => [b, a] as [string, string]))
    expect(back).toEqual(h)
    expect(undoStep(pushStep(h, g))!.step).toBe(g)
  })
})

describe('写入结果', () => {
  it('成功和没变化是结果；其余是带 status 的错误', () => {
    expect(written('k', ['n'])).toEqual({ status: 'ok', key: 'k', notes: ['n'] })
    expect(unchanged().status).toBe('unchanged')
    const e = new WriteError('notFound', 'x')
    expect(e).toBeInstanceOf(Error)
    expect(e.status).toBe('notFound')
  })
})

describe('保留高度：带洞面、多块面、顶点数变了的时候', () => {
  const poly = (outer: number[][], hole: number[][]): Geometry => ({ type: 'Polygon', coordinates: [outer, hole] })
  const old = poly([[0, 0, 5], [10, 0, 6], [10, 10, 7], [0, 10, 8], [0, 0, 5]], [[2, 2, 1], [4, 2, 2], [4, 4, 3], [2, 2, 1]])
  it('拖一个顶点（结构不变）：同位置序号的高度跟着走', () => {
    const next = poly([[0, 0], [11, 0], [10, 10], [0, 10], [0, 0]], [[2, 2], [4, 2], [4, 4], [2, 2]])
    const g = carryZ(old, next) as { coordinates: number[][][] }
    expect(g.coordinates[0]![1]).toEqual([11, 0, 6])
    expect(g.coordinates[1]![0]).toEqual([2, 2, 1])
  })
  it('外环加一个点、洞里删一个点（总数没变、结构变了）：不能按序号套高度，只按位置相同认', () => {
    const next = poly([[0, 0], [5, 0], [10, 0], [10, 10], [0, 10], [0, 0]], [[2, 2], [4, 4], [2, 2]])
    const g = carryZ(old, next) as { coordinates: number[][][] }
    expect(g.coordinates[0]![1]).toEqual([5, 0]) // 新顶点没有高度（不借邻居的）
    expect(g.coordinates[0]![2]).toEqual([10, 0, 6])
    expect(g.coordinates[0]![0]).toEqual([0, 0, 5])
    expect(g.coordinates[1]![1]).toEqual([4, 4, 3])
  })
  it('第 4 位（M）等额外维度跟着一起带', () => {
    const o: Geometry = { type: 'LineString', coordinates: [[0, 0, 1, 99], [1, 1, 2, 98]] }
    const g = carryZ(o, { type: 'LineString', coordinates: [[0, 0], [1, 1]] }) as { coordinates: number[][] }
    expect(g.coordinates[1]).toEqual([1, 1, 2, 98])
  })
})

describe('笔记反查：只排除「这张图、这份来源、这个原场景的图钉集合、同一个原始编号」删掉的图钉', () => {
  const fvtt = (uses: SourceDoc['uses'], edits: Record<string, Doc>): SourceDoc => doc({ reader: 'fvtt', uses, edits })
  const del = (item: string, id: string): Record<string, Doc> => ({ [JSON.stringify([item, id])]: { $deleted: true } })
  it('四样都对上才排除', () => {
    const s = fvtt([{ as: 'data', scene: 'A', part: 'S1' }], del('S1/notes', 'N1'))
    expect([...deletedSceneNotes('A', [s])]).toEqual(['N1'])
  })
  it('别的图、别的原场景集合、别的集合（drawings）、没写 part、没有删除标记：都不排除', () => {
    const s = fvtt([{ as: 'data', scene: 'A', part: 'S1' }], del('S1/notes', 'N1'))
    expect(deletedSceneNotes('B', [s]).size).toBe(0)
    expect(deletedSceneNotes('A', [fvtt([{ as: 'data', scene: 'A', part: 'S2' }], del('S1/notes', 'N1'))]).size).toBe(0)
    expect(deletedSceneNotes('A', [fvtt([{ as: 'data', scene: 'A', part: 'S1' }], del('S1/drawings', 'N1'))]).size).toBe(0)
    expect(deletedSceneNotes('A', [fvtt([{ as: 'data', scene: 'A' }], del('S1/notes', 'N1'))]).size).toBe(0)
    expect(deletedSceneNotes('A', [fvtt([{ as: 'data', scene: 'A', part: 'S1' }], { [JSON.stringify(['S1/notes', 'N1'])]: { properties: { text: 'x' } } })]).size).toBe(0)
  })
})

// ───────── 加点 / 删点 / 集合几何整体移动（tool-select.ts 纯函数）─────────
import { midList, nearestMid, shifted, vertexList, withInserted, withoutVertex } from '../../src/ui/map-next/tool-select'
const id = (x: number, y: number): [number, number] => [x, y]
describe('加点 / 删点', () => {
  const square: Geometry = { type: 'Polygon', coordinates: [[[0, 0, 5], [10, 0, 6], [10, 10, 7], [0, 10, 8], [0, 0, 5]], [[2, 2], [4, 2], [4, 4], [2, 2]]] }
  it('每条边一个中点手柄（含洞、含回到起点的那条）；点没有', () => {
    expect(midList(square, id)).toHaveLength(4 + 3)
    expect(midList({ type: 'Point', coordinates: [1, 2] }, id)).toHaveLength(0)
    expect(midList({ type: 'MultiLineString', coordinates: [[[0, 0], [1, 1], [2, 0]], [[5, 5], [6, 6]]] }, id)).toHaveLength(3)
    expect(midList(square, id).find((m) => m.ref.join() === '0,3')!.pt).toEqual({ x: 0, y: 5 }) // 最后一条边：(0,10) → 起点 (0,0)
    expect(nearestMid(midList(square, id), { x: 5.2, y: 0.1 }, 1)!.ref).toEqual([0, 0])
  })
  it('在边上插一个顶点：别的顶点（含高度）一个数字都不变；最后一条边插在收尾点前面', () => {
    const r = withInserted(square, [0, 3], [0, 5])
    const ring = (r.geometry as { coordinates: number[][][] }).coordinates[0]!
    expect(ring).toEqual([[0, 0, 5], [10, 0, 6], [10, 10, 7], [0, 10, 8], [0, 5], [0, 0, 5]])
    expect(r.ref).toEqual([0, 4])
    // 只算顶点手柄时，新顶点在里面、收尾点不算
    expect(vertexList(r.geometry, id).filter((v) => v.ref[0] === 0)).toHaveLength(5)
  })
  it('删顶点：面至少留 3 个点、线至少留 2 个点，不够就说原因、不改', () => {
    const tri: Geometry = { type: 'Polygon', coordinates: [[[0, 0], [4, 0], [0, 4], [0, 0]]] }
    expect(withoutVertex(tri, [0, 1])).toEqual({ refused: '面至少要 3 个点，不能再删了' })
    expect(withoutVertex({ type: 'LineString', coordinates: [[0, 0], [1, 1]] }, [0])).toEqual({ refused: '线至少要 2 个点，不能再删了' })
    expect(withoutVertex({ type: 'Point', coordinates: [0, 0] }, [])).toHaveProperty('refused')
    expect(withoutVertex({ type: 'GeometryCollection', geometries: [] }, [])).toEqual({ refused: '这个形状比较复杂，只能整体移动' })
  })
  it('删环的起点：收尾点跟着换成新的起点；洞里的点也能删（洞只剩 3 个点时不行）；高度原样', () => {
    const r = withoutVertex(square, [0, 0]) as { geometry: { coordinates: number[][][] } }
    expect(r.geometry.coordinates[0]).toEqual([[10, 0, 6], [10, 10, 7], [0, 10, 8], [10, 0, 6]])
    expect(withoutVertex(square, [1, 0])).toEqual({ refused: '面至少要 3 个点，不能再删了' })
    const five: Geometry = { type: 'Polygon', coordinates: [[[0, 0], [9, 0], [9, 9], [0, 9], [0, 0]], [[1, 1], [3, 1], [3, 3], [1, 3], [1, 1]]] }
    expect((withoutVertex(five, [1, 2]) as { geometry: { coordinates: number[][][] } }).geometry.coordinates[1]).toEqual([[1, 1], [3, 1], [1, 3], [1, 1]])
  })
  it('多点删成员（留 1 个）；多块面的第二块也能加点删点', () => {
    expect((withoutVertex({ type: 'MultiPoint', coordinates: [[0, 0], [1, 1]] }, [0]) as { geometry: { coordinates: number[][] } }).geometry.coordinates).toEqual([[1, 1]])
    expect(withoutVertex({ type: 'MultiPoint', coordinates: [[0, 0]] }, [0])).toHaveProperty('refused')
    const mp: Geometry = { type: 'MultiPolygon', coordinates: [[[[0, 0], [2, 0], [2, 2], [0, 0]]], [[[5, 5], [9, 5], [9, 9], [5, 9], [5, 5]]]] }
    const ins = withInserted(mp, [1, 0, 1], [7, 5])
    expect(ins.ref).toEqual([1, 0, 2])
    expect((withoutVertex(ins.geometry, ins.ref) as { geometry: Geometry }).geometry).toEqual(mp)
  })
  it('集合几何：不出顶点手柄、只能整体移动（成员结构不变）', () => {
    const gc: Geometry = { type: 'GeometryCollection', geometries: [{ type: 'Point', coordinates: [1, 1] }, { type: 'LineString', coordinates: [[0, 0], [2, 2]] }] }
    expect(vertexList(gc, id)).toHaveLength(0)
    expect(midList(gc, id)).toHaveLength(0)
    expect(shifted(gc, 3, 4, id, id)).toEqual({ type: 'GeometryCollection', geometries: [{ type: 'Point', coordinates: [4, 5] }, { type: 'LineString', coordinates: [[3, 4], [5, 6]] }] })
  })
})
