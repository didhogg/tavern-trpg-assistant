// P8-5D 步骤5：批量计划（每项用于几个、不适用原因）、框选命中、复制到其他地图的计划与新要素、整层历史步骤。
import { describe, expect, it } from 'vitest'
import { addItems, boxHits, countsText, planBatch, toggleItem, usageText, type SelFact } from '../../src/core/map/batch'
import { boundsOf, copiedFeature, mapPx, planCopy, relationOf, scaleOf, type CopyItem, type Frame } from '../../src/core/map/copy-plan'
import { addFeatures, putLayers } from '../../src/core/map/layers'
import { deleteLayer } from '../../src/core/map/layers'
import { groupOf, pushStep, emptyHistory, undoStep, type DrawStep } from '../../src/core/map/draw-history'
import { createBatch } from '../../src/core/map/batch-run'
import type { Geometry } from 'geojson'
import { reactive } from 'vue'

const fact = (id: string, geom: SelFact['geom'], o: Partial<SelFact> = {}): SelFact => ({ item: { kind: geom === 'tile' ? 'tile' : 'feature', id }, geom, hasCategory: true, imported: false, layerId: 'L', ...o })

describe('批量计划：每项「用于 N 个」和不适用原因', () => {
  const facts = [...Array.from({ length: 8 }, (_, i) => fact(`p${i}`, 'point')), ...Array.from({ length: 3 }, (_, i) => fact(`a${i}`, 'area')), fact('t', 'tile', { hasCategory: false, layerId: undefined })]
  it('点 8 · 面 3 · 图块 1：类型用于 11、图标只用于 8、复制排除图块、删除全部', () => {
    const p = planBatch(facts)
    expect(countsText(p.counts)).toBe('点 8 · 面 3 · 图块 1')
    expect(p.category.n).toBe(11)
    expect(usageText(p.category)).toBe('用于 11 个（1 个是图块，没有类型）')
    expect(p.icon.n).toBe(8)
    expect(p.copy.n).toBe(11)
    expect(p.copy.why[0]).toContain('图块只能在同一张图复制')
    expect(p.delete.n).toBe(12)
  })
  it('导入来源的对象不能换图层；所在图层没有分类列的不能改类型', () => {
    const p = planBatch([fact('a', 'point', { imported: true, hasCategory: false }), fact('b', 'point')])
    expect(p.move.n).toBe(1)
    expect(p.move.why[0]).toContain('导入')
    expect(p.category.n).toBe(1)
    expect(p.category.why[0]).toContain('没有分类列')
  })
  it('加选减选：已有就去掉，没有就加；并入不重复', () => {
    const a = { kind: 'feature' as const, id: 'x' }, b = { kind: 'tile' as const, id: 'x' }
    expect(toggleItem([a], a)).toEqual([])
    expect(toggleItem([a], b)).toEqual([a, b])
    expect(addItems([a], [a, b])).toEqual([a, b])
  })
})

describe('框选：点在框里、线碰到框、面的边碰到框或框落在面里', () => {
  const items = {
    markers: [{ key: 'm1', x: 10, y: 10 }, { key: 'm2', x: 90, y: 90 }],
    streets: [{ key: 's1', points: [[0, 50], [100, 50]] as Array<[number, number]> }, { key: 's2', points: [[0, 200], [100, 200]] as Array<[number, number]> }],
    regions: [{ key: 'r1', polygons: [[[0, 0], [100, 0], [100, 100], [0, 100], [0, 0]] as Array<[number, number]>] }, { key: 'r2', polygons: [[[300, 300], [400, 300], [400, 400], [300, 400]] as Array<[number, number]>] }],
  }
  it('框 (5,5)-(20,20)：m1、与它重叠的大面 r1 命中，穿过的线不命中', () => {
    const hit = boxHits(items as never, { x0: 5, y0: 5, x1: 20, y1: 20 })
    expect(hit.sort()).toEqual(['m1', 'r1'])
  })
  it('横线穿过框 = 命中；离得远的线、面不命中', () => {
    const hit = boxHits(items as never, { x0: 40, y0: 40, x1: 60, y1: 60 })
    expect(hit).toContain('s1')
    expect(hit).not.toContain('s2')
    expect(hit).not.toContain('r2')
  })
})

describe('复制到其他地图', () => {
  const src: Frame = { scene: 'A', level: 'L1', w: 1000, h: 800, grid: 100 }
  const point = (key: string, x: number, y: number): CopyItem => ({ key, geom: 'point', name: key, category: '酒馆', props: { name: key, kind: '酒馆', _style: { color: '#ff0000' }, 'trpg-assistant': { origin: {} } }, px: { type: 'Point', coordinates: [x, y] }, srcLayerName: '地点', srcLayerId: 'L' })
  it('同一场景的两个楼层：坐标原样，不需要点落点', () => {
    const rel = relationOf(src, { ...src, level: 'L2' })
    expect(rel.same).toBe(true)
    const p = planCopy([point('a', 100, 100), point('b', 300, 300)], src, { ...src, level: 'L2' }, { size: 'px', at: null })
    expect(p.needsPoint).toBe(false)
    expect(p.planned.map((x) => (x.geometry as { coordinates: number[] }).coordinates)).toEqual([[100, 100], [300, 300]])
  })
  it('两张不同的图：没点落点 = 等着点；点了以整组中心放下，彼此距离方向不变', () => {
    const dst: Frame = { scene: 'B', level: null, w: 2000, h: 2000, grid: 50 }
    expect(relationOf(src, dst)).toEqual({ same: false, sizes: ['grid', 'px'] })
    const wait = planCopy([point('a', 100, 100), point('b', 300, 100)], src, dst, { size: 'px', at: null })
    expect(wait.needsPoint).toBe(true)
    const done = planCopy([point('a', 100, 100), point('b', 300, 100)], src, dst, { size: 'px', at: { x: 1000, y: 1000 } })
    expect(done.planned.map((x) => (x.geometry as { coordinates: number[] }).coordinates)).toEqual([[900, 1000], [1100, 1000]])
    const grid = planCopy([point('a', 100, 100), point('b', 300, 100)], src, dst, { size: 'grid', at: { x: 1000, y: 1000 } })
    expect(scaleOf(src, dst, 'grid')).toBe(0.5)
    expect(grid.planned.map((x) => (x.geometry as { coordinates: number[] }).coordinates)).toEqual([[950, 1000], [1050, 1000]])
  })
  it('落点让对象超出目标图边界 = 整批不提交；坐标对不回场景的写原因、不进计划', () => {
    const dst: Frame = { scene: 'B', level: null, w: 500, h: 500, grid: null }
    const out = planCopy([point('a', 100, 100)], src, dst, { size: 'px', at: { x: 600, y: 250 } })
    expect(out.planned).toEqual([])
    expect(out.blocked).toContain('超出')
    const bad: CopyItem = { ...point('z', 1, 1), px: null }
    const some = planCopy([point('a', 100, 100), bad], src, dst, { size: 'px', at: { x: 250, y: 250 } })
    expect(some.planned).toHaveLength(1)
    expect(some.skipped[0]).toMatchObject({ key: 'z' })
    expect(relationOf(src, dst).sizes).toEqual(['px'])
  })
  it('复制出的新要素：带样式和类型，用目标层的名称 / 类型列，不带插件的原形状标记，也不和来源共用同一份', () => {
    const it0 = point('桌子', 10, 10)
    const f = copiedFeature(it0, it0.px as Geometry, 'N1', { name: 'name', category: 'category' }, ['kind'])
    expect(f.properties).toMatchObject({ name: '桌子', category: '酒馆', _style: { color: '#ff0000' } })
    expect(f.properties).not.toHaveProperty(['trpg-assistant', 'origin'])
    expect(f.properties!['trpg-assistant']).toEqual({ copiedFrom: { layer: it0.srcLayerName, key: it0.key } })
    expect(f.properties).not.toHaveProperty('kind')
    ;((f.properties as { _style: { color: string } })._style).color = '#000000'
    expect((it0.props._style as { color: string }).color).toBe('#ff0000')
  })
  it('界面里读到的对象是响应式代理：复制照样能克隆（真实运行里 structuredClone 克隆不了代理）', () => {
    const live = reactive({ name: '桌子', _style: { color: '#ff0000' }, note: ['n1'] })
    const it0: CopyItem = { ...point('桌子', 10, 10), props: live as unknown as Record<string, unknown> }
    const f = copiedFeature(it0, it0.px as Geometry, 'N2', { name: 'name' }, [])
    expect(f.properties).toMatchObject({ name: '桌子', _style: { color: '#ff0000' }, note: ['n1'] })
  })
  it('mapPx 保留高度等额外值；boundsOf 求整组范围', () => {
    const g = mapPx({ type: 'LineString', coordinates: [[0, 0, 5], [10, 0, 6]] }, (x, y) => [x + 1, y + 1])
    expect(g).toEqual({ type: 'LineString', coordinates: [[1, 1, 5], [11, 1, 6]] })
    expect(boundsOf([g])).toEqual({ x0: 1, y0: 1, x1: 11, y1: 1 })
  })
})

describe('整层历史步骤：复制时为此新建的图层，撤销连同图层一起去掉', () => {
  it('新建层 + 同一步里的要素：撤销回到没有这层，重做放回', () => {
    const raw0: Record<string, unknown> = { layers: [] }
    const layer = { id: 'N', scene: 'B', name: '复制 · 地点', kind: 'place' as const, space: 'px' as const, fields: { name: 'name' }, data: { type: 'FeatureCollection' as const, features: [{ type: 'Feature' as const, id: 'f', geometry: { type: 'Point' as const, coordinates: [1, 1] }, properties: { name: 'x' } }] } }
    const raw1 = putLayers(raw0, [layer])
    const step = groupOf([{ target: { type: 'layer-doc', id: 'N' }, before: null, after: (raw1.layers as Array<Record<string, unknown>>)[0]! }])!
    const h = pushStep(emptyHistory(), step)
    const u = undoStep(h)!
    expect(u.step.target.type).toBe('layer-doc')
    expect((deleteLayer(raw1, 'N').layers as unknown[]).length).toBe(0)
    expect((addFeatures(raw1, 'N', []).layers as unknown[]).length).toBe(1)
  })
})

describe('一批写入：合成一步历史、失败整批退回', () => {
  const step = (id: string): DrawStep => ({ target: { type: 'feature', layer: 'L', id }, before: null, after: { id } })
  const env = () => { let data = 'A'; const hist: DrawStep[] = []; return { get data() { return data }, set data(v: string) { data = v }, hist, e: { snapshot: () => data, restore: (s: string) => { data = s }, push: (st: DrawStep) => { hist.push(st) }, same: (a: string, b: string) => a === b } } }
  it('成功：几次写入合成一步（不是几步）', async () => {
    const x = env(); const b = createBatch(x.e)
    await b.run(() => { x.data = 'B'; b.collect(step('1')); x.data = 'C'; b.collect(step('2')) })
    expect(x.hist).toHaveLength(1)
    expect(x.hist[0]!.target.type).toBe('group')
    expect(x.hist[0]!.parts).toHaveLength(2)
    expect(x.data).toBe('C')
  })
  it('中途失败：已经写进去的退回原样、历史一步都不加、错误原样抛出', async () => {
    const x = env(); const b = createBatch(x.e)
    await expect(b.run(() => { x.data = 'B'; b.collect(step('1')); throw new Error('图块写失败') })).rejects.toThrow('图块写失败')
    expect(x.data).toBe('A')
    expect(x.hist).toHaveLength(0)
    expect(b.active).toBe(false)
  })
  it('一次都没写（没变化）：不入历史；单次写入不在批里 = 调用方自己入栈', async () => {
    const x = env(); const b = createBatch(x.e)
    await b.run(() => undefined)
    expect(x.hist).toHaveLength(0)
    expect(b.collect(step('z'))).toBe(false)
  })
  it('嵌套一批：并进外面那一步', async () => {
    const x = env(); const b = createBatch(x.e)
    await b.run(async () => { b.collect(step('1')); await b.run(() => { b.collect(step('2')) }) })
    expect(x.hist).toHaveLength(1)
    expect(x.hist[0]!.parts).toHaveLength(2)
  })
})
