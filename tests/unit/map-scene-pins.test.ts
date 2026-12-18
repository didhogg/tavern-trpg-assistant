// P8-3 2B：场景里的资料图钉（core/map/scene-pins.ts）——现算成只读图层，不改存档。
import { describe, expect, it } from 'vitest'
import { pinLibRef, scenePinLayers } from '../../src/core/map/scene-pins'

const note = (id: string, x: number, y: number, ref: unknown, extra: Record<string, unknown> = {}) => ({ _id: id, x, y, text: `区块${id}`, flags: { 'trpg-assistant': ref === undefined ? {} : { libRef: ref } }, ...extra })
const ref = (area: string) => ({ prop: 'adventure', corpus: 'HBTD', source: 'HBTD', area, anchor: `小标题${area}` })
const scene = (notes: unknown[], lib: unknown = { set: 'cn-official', prop: 'adventure', corpus: 'HBTD', map: '011' }) => ({ _id: 'S1', name: '洞穴', notes, flags: { 'trpg-assistant': { libraryMap: lib } } })

describe('资料图钉层', () => {
  it('带库来源的笔记标记 → 一层只读图层，要素是点，名字用标记文字，来源带上资料编号', () => {
    const [layer, ...rest] = scenePinLayers([scene([note('a', 10, 20, ref('010')), note('b', 30, 40, ref('011'))])])
    expect(rest).toEqual([])
    expect(layer).toMatchObject({ scene: 'S1', name: '资料图钉', space: 'px', readonly: true, count: 2, loaded: 'all' })
    expect(layer!.features.map((f) => f.geometry)).toEqual([{ type: 'Point', coordinates: [10, 20] }, { type: 'Point', coordinates: [30, 40] }])
    expect(layer!.features[0]!.properties.libRef).toEqual({ set: 'cn-official', prop: 'adventure', corpus: 'HBTD', source: 'HBTD', area: '010', anchor: '小标题010' })
    expect(layer!.id).toBe('pins.S1')
  })
  it('没有库来源的笔记标记、坐标坏的、场景没有资料编号的，都不进图层（原样留在存档里）', () => {
    expect(scenePinLayers([scene([note('a', 1, 2, undefined), note('b', 'x' as never, 2, ref('1'))])])).toEqual([])
    expect(scenePinLayers([scene([note('a', 1, 2, ref('1'))], {})])).toEqual([])
    expect(scenePinLayers([{ _id: 'S2' }, null, 5])).toEqual([])
  })
  it('分层楼的图钉各归各的层级', () => {
    const layers = scenePinLayers([scene([note('a', 1, 1, ref('1'), { levels: ['L1'] }), note('b', 2, 2, ref('2'), { levels: ['L2'] }), note('c', 3, 3, ref('3'), { levels: ['L1'] })])])
    expect(layers.map((l) => [l.id, l.level, l.features.length])).toEqual([['pins.S1.L1', 'L1', 2], ['pins.S1.L2', 'L2', 1]])
  })
  it('libRef 缺项认不出来 = null（不猜）', () => {
    expect(pinLibRef('cn-official', { prop: 'adventure', corpus: 'X' })).toBeNull()
    expect(pinLibRef('', ref('1'))).toBeNull()
    expect(pinLibRef('cn-official', { ...ref('1'), prop: 'monster' })).toBeNull()
  })
})
