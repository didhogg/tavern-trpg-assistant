// 地图页界面态（UNIT 0，执行文档 P8-U0_外壳补完 §2）：本机存的界面态读回来时，坏数据一律落回默认，不影响打开地图页。
import { describe, expect, it } from 'vitest'
import { sanitizeMapView } from '../../src/stores/map-view'

describe('地图页界面态读回', () => {
  it('旧版本没有 ui 段 = 全默认', () => {
    const v = sanitizeMapView({ scene: 's1', sight: 'limited' })
    expect(v.scene).toBe('s1')
    expect(v.ui).toEqual({ leftTab: null, queries: {}, collapsed: [], peek: false, scroll: {}, tool: null, workbench: null, folded: false, picking: false, selected: null, detailTab: {}, hidden: {}, behind: {}, lenses: {}, lens: {}, batch: {}, nearby: {} })
  })
  it('好数据原样读回', () => {
    const ui = { leftTab: 'maps', queries: { maps: '深水' }, collapsed: ['a', 'b'], peek: true, scroll: { 'left:maps': 120 }, tool: 'draw', workbench: 'draw', folded: true, picking: true, selected: { kind: 'place', id: 'p1', scene: 's1' }, detailTab: { place: 'notes' }, hidden: { s1: ['l1', 'l2|inn'] }, behind: { s1: ['l3', 'tiles:s1'] }, lenses: { s1: [{ name: '只看酒馆', hidden: ['l2'] }] }, lens: { s1: '只看酒馆' }, batch: { s1: 'l1' }, nearby: { s1: { radius: 0.2, off: ['L1'], fold: ['L2'] } } }
    expect(sanitizeMapView({ ui }).ui).toEqual(ui)
  })
  it('坏数据逐项丢掉', () => {
    const v = sanitizeMapView({ ui: { leftTab: 3, queries: { a: 1, b: 'x' }, collapsed: ['a', 2], peek: 'yes', scroll: { a: -1, b: Number.NaN, c: 5 }, tool: '', selected: { kind: 'place', id: 'p1' }, detailTab: { a: '' } } })
    expect(v.ui).toMatchObject({ leftTab: null, queries: { b: 'x' }, collapsed: ['a'], peek: false, scroll: { c: 5 }, tool: null, selected: null, detailTab: {}, hidden: {}, lenses: {}, lens: {}, batch: {}, nearby: {} })
  })
})
