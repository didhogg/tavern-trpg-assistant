// 叠在一起的棋子（P8-6B §12.2、§12.3、§12.5）：画的次序、成堆、轮换。
import { describe, expect, it } from 'vitest'
import { cyclePick, drawOrder, piles, type Cycle } from '../../src/core/map/token-stack'
import { sceneView } from '../../src/core/map/scene-view'
import { worldOrder } from '../../src/ui/map-next/canvas/world-layer'

const box = (key: string, x: number, y: number, size = 100) => ({ key, x, y, width: size, height: size })

describe('画的次序', () => {
  it('选中、多选、拖着的提到最上面，别的照原样', () => {
    const list = [box('a', 0, 0), box('b', 0, 0), box('c', 0, 0), box('d', 0, 0)]
    expect(drawOrder(list, ['c', 'a']).map((i) => i.key)).toEqual(['b', 'd', 'c', 'a'])
    expect(drawOrder(list, []).map((i) => i.key)).toEqual(['a', 'b', 'c', 'd'])
    expect(list.map((i) => i.key)).toEqual(['a', 'b', 'c', 'd'])
  })
})
describe('成堆', () => {
  it('占较小那枚一半以上才算；碰边、只搭一角不算；连着叠的是一堆', () => {
    const names = (list: ReturnType<typeof box>[]) => piles(list).map((p) => p.map((i) => i.key))
    expect(names([box('a', 0, 0), box('b', 100, 0), box('c', 60, 60)])).toEqual([])
    expect(names([box('a', 0, 0), box('b', 40, 0), box('c', 80, 0), box('d', 500, 0)])).toEqual([['a', 'b', 'c']])
    expect(names([box('big', 0, 0, 200), box('small', 150, 0, 60)])).toEqual([['big', 'small']])
    expect(names([box('big', 0, 0, 200), box('small', 175, 0, 60)])).toEqual([])
  })
})
describe('同一处连点', () => {
  it('一枚一枚往下轮，到底回最上面；选中的提上来也不打乱；挪了或隔久了重来', () => {
    let state: Cycle | null = null
    const click = (ids: string[], x = 10, time = 0) => { const r = cyclePick(state, ids, x, 10, time); state = r.state; return r.pick }
    expect([click(['c', 'b', 'a'], 10, 0), click(['c', 'b', 'a'], 11, 500), click(['b', 'c', 'a'], 10, 900), click(['a', 'c', 'b'], 10, 1400)]).toEqual(['c', 'b', 'a', 'c'])
    expect([click(['b', 'c', 'a'], 60, 1500), click(['b', 'c', 'a'], 60, 9000)]).toEqual(['b', 'b'])
  })
})

describe('画布上的次序和影子', () => {
  it('绘图、门扇、棋子三层不变；棋子里提上来的最后画；飞着的棋子带高度', () => {
    const item = (key: string, more: Record<string, unknown>) => ({ key, category: 'token', shape: { type: 'rect', x: 0, y: 0, width: 100, height: 100, rotation: 0 }, ...more }) as never
    const list = [item('tokens:a', {}), item('drawings:d', { drawing: {}, category: 'drawing' }), item('tokens:b', {})]
    expect(worldOrder(list, ['tokens:a']).map((i) => i.key)).toEqual(['drawings:d', 'tokens:b', 'tokens:a'])
    const view = sceneView({ _id: 's', width: 1000, height: 1000, padding: 0, grid: { type: 1, size: 100 }, levels: [{ _id: 'l', name: '一层', elevation: { bottom: 10 } }], tokens: [{ _id: 'a', x: 0, y: 0, width: 1, height: 1, level: 'l', elevation: 30 }, { _id: 'b', x: 0, y: 0, width: 1, height: 1, level: 'l', elevation: 10 }] }, { level: 'l', version: null, limited: false, marks: new Set() } as never)
    expect(view.paint.filter((i) => i.collection === 'tokens').map((i) => i.lift)).toEqual([20, undefined])
  })
})
