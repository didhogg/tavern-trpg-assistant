// P8-5B2：左栏「要素」的分组行（feature-model.flatRows）：作者分组、互斥、场景物件组、搜索。预期的行序按设计 §9.1 / §9.4 的示意手写。
import { describe, expect, it } from 'vitest'
import { flatRows, SCENE_GROUP, DATA_GROUP, type FlatRow } from '../../src/ui/map-next/feature-model'
import type { MapLayer } from '../../src/core/map/layers'

const base = { kind: 'none' } as never
const L = (id: string, name: string, meta: Record<string, unknown> = {}): MapLayer => ({ id, scene: 's', name, space: 'px', fields: {}, style: {}, features: [{ id: `${id}1`, geometry: { type: 'Point', coordinates: [1, 1] }, properties: { name: `${name}甲` } }], meta: { geometry: 'yes', ...meta } }) as unknown as MapLayer
const ctx = (over: Record<string, unknown> = {}) => ({ q: '', open: new Set<string>(), hidden: new Set<string>(), colors: new Map<string, string>(), base, ...over })
const shape = (rows: FlatRow[]): string[] => rows.map((r) => `${' '.repeat('ind' in r ? r.ind : 0)}${r.kind === 'group' ? `[组]${r.name}${r.exclusive ? '·互斥' : ''}` : r.kind === 'layer' ? `${r.exclusive ? '(◉)' : ''}${r.row.name}` : r.kind === 'tiles' ? `图块${r.count}` : r.kind === 'tile' ? `  ${r.name}` : r.kind}`)

const layers = [
  L('a', '国界1372', { group: ['政治'], order: 0, exclusive: '政治' }), L('b', '国界1489', { group: ['政治'], order: 1, exclusive: '政治' }),
  L('r', '河流', { group: ['地理'], order: 2 }), L('m', '山脉', { group: ['地理'], order: 3 }), L('c', '城市', { order: 4 }),
]
describe('作者分组', () => {
  it('分组在前（作者的先后），没分组的层放最后；组里的层往里缩一级；互斥组带标记', () => {
    expect(shape(flatRows(layers, ctx() as never))).toEqual(['[组]政治·互斥', ' (◉)国界1372', ' (◉)国界1489', '[组]地理', ' 河流', ' 山脉', '城市'])
  })
  it('没有任何分组：保持平铺，不加组头', () => {
    expect(shape(flatRows([L('c', '城市'), L('d', '村庄')], ctx() as never))).toEqual(['城市', '村庄'])
  })
  it('收起一个分组：它下面的层不列；组头的状态 = 组里各层的勾选（全开 on / 全关 off / 部分 mixed）', () => {
    const rows = flatRows(layers, ctx({ closedGroups: new Set(['grp:政治']), hidden: new Set(['r']) }) as never)
    expect(shape(rows)).toEqual(['[组]政治·互斥', '[组]地理', ' 河流', ' 山脉', '城市'])
    expect(rows.filter((r) => r.kind === 'group').map((r) => (r as { tri: string }).tri)).toEqual(['on', 'mixed'])
  })
  it('搜索：分组名命中 = 整组都留；层名命中 = 只留那一层和它的组头；都不中的组不出现', () => {
    expect(shape(flatRows(layers, ctx({ q: '政治' }) as never))).toEqual(['[组]政治·互斥', ' (◉)国界1372', ' (◉)国界1489'])
    expect(shape(flatRows(layers, ctx({ q: '山脉' }) as never))).toEqual(['[组]地理', ' 山脉'])
  })
  it('多级分组：路径逐级缩进；一组里先列它自己的层、再列子分组', () => {
    const deep = [L('x', '一', { group: ['甲', '乙'], order: 0 }), L('y', '二', { group: ['甲'], order: 1 })]
    expect(shape(flatRows(deep, ctx() as never))).toEqual(['[组]甲', ' 二', ' [组]乙', '  一'])
  })
})
describe('场景物件组（图钉 / 绘图层 + 图块一类）', () => {
  const tiles = { hiddenKey: 'tiles:S', rows: [{ id: 't1', name: 'a.png' }, { id: 't2', name: 'a.png #2' }], missing: 0 }
  const scene = [L('n', 'notes', { group: [SCENE_GROUP] }), L('d', 'drawings', { group: [SCENE_GROUP] }), L('g', '地点')]
  it('有场景物件才把没分组的数据图层单独放一组「数据图层」；场景物件组里是 notes、drawings 和「图块」一行', () => {
    expect(shape(flatRows(scene, ctx({ tiles }) as never))).toEqual([`[组]${DATA_GROUP}`, ' 地点', `[组]${SCENE_GROUP}`, ' notes', ' drawings', ' 图块2'])
  })
  it('展开「图块」列出每个图块；搜贴图名命中，自动展开', () => {
    expect(shape(flatRows(scene, ctx({ tiles, open: new Set(['tiles:S']) }) as never)).slice(-4)).toEqual([' drawings', ' 图块2', '    a.png', '    a.png #2'])
    expect(shape(flatRows(scene, ctx({ tiles, q: '#2' }) as never))).toEqual([`[组]${SCENE_GROUP}`, ' 图块2', '    a.png #2'])
  })
  it('图块一类的勾选：键在本机勾选里，取消 = on 为假', () => {
    const rows = flatRows(scene, ctx({ tiles, hidden: new Set(['tiles:S']) }) as never)
    expect(rows.find((r) => r.kind === 'tiles')).toMatchObject({ on: false })
  })
  it('只有图块、没有图层：场景物件组里只有图块一行，不出「数据图层」组', () => {
    expect(shape(flatRows([], ctx({ tiles }) as never))).toEqual([`[组]${SCENE_GROUP}`, ' 图块2'])
  })
})
