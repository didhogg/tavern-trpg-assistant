// 右栏里的一个东西显示什么（稿 §5.1）：颜色跟着谁、参数怎么列怎么改、位置。预期照稿写，不照代码。
import { reactive } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import { resetFeatureProp, setFeatureProps } from '../../src/core/map/content/write'
import { sourceViews } from '../../src/core/map/content/views'
import { attrBack, attrEdit, attrPatch, attrRows, attrStart, extraGroups } from '../../src/core/map/object-rows'
import { followColor, shownColor } from '../../src/core/map/layer-draw'
import type { MapLayer } from '../../src/core/map/layers'

const stores = vi.hoisted(() => ({ map: null as unknown, tools: null as unknown }))
vi.mock('../../src/stores/map', () => ({ useMapStore: () => stores.map }))
vi.mock('../../src/ui/map-next/tools', () => ({ useMapTools: () => stores.tools }))
vi.mock('../../src/stores/toast', () => ({ useToastStore: () => ({ push: vi.fn() }) }))
const { usePosition } = await import('../../src/ui/map-next/object/position')

const layer = (o: Partial<MapLayer> = {}): MapLayer => ({ id: 'l', name: '城市', fields: { name: 'name', category: 'kind' }, style: { categories: [{ id: 'Districts', name: 'Districts', color: '#cc0000' }, { id: '无色', name: '无色' }] }, features: [], ...o }) as never
const f = (kind: string | null, color?: string) => ({ id: '1', geometry: null, properties: { ...(kind ? { kind } : {}), ...(color ? { _style: { color } } : {}) } }) as never
describe('颜色：自己的 → 那一类的 → 这一层的', () => {
  it('没单独设过：显示作者给这一类的，不是这一层的蓝', () => { expect(shownColor(layer(), f('Districts'), '#0000ff')).toBe('#cc0000'); expect(followColor(layer(), f('Districts'), '#0000ff')).toEqual({ color: '#cc0000', name: 'Districts' }) })
  it('自己设过的盖住；“跟随”说的还是那一类', () => { expect(shownColor(layer(), f('Districts', '#00ff00'), '#0000ff')).toBe('#00ff00'); expect(followColor(layer(), f('Districts', '#00ff00'), '#0000ff').color).toBe('#cc0000') })
  it('那一类没颜色、没有类：跟着这一层', () => { expect(followColor(layer(), f('无色'), '#0000ff')).toEqual({ color: '#0000ff', name: '城市' }); expect(shownColor(layer(), f(null), '#0000ff')).toBe('#0000ff') })
})

const plain = { fields: { name: 'name', category: 'kind' } }
describe('【详情】的参数', () => {
  const props = { name: '白石村', kind: '村镇', 人口: 268, 城墙: true, 领主: '', 特产: ['羊毛', '蜂蜜'], id: 'X-1', 开门: { 早: '六点', 晚: { 冬: '四点', 夏: '八点' } }, 名单: [{ 名: '甲' }], _style: { color: '#000' }, note: ['N1'], _label: '白石村' }
  const was = { ...props, 人口: 200, 开门: { 晚: { 夏: '八点', 冬: '五点' }, 早: '六点' } }, f = { properties: props, was }, rows = attrRows(plain, f), at = (k: string) => rows.find((r) => r.key === k)!
  it('全部列出：名字、类型不再列，插件自己记的不列，嵌套的摊开成几行', () => { expect(rows.map((r) => r.key)).toEqual(['人口', '城墙', '领主', '特产', 'id', '开门_早', '开门_晚_冬', '开门_晚_夏', '名单']); expect([at('城墙').text, at('特产').text, at('开门_晚_冬').text]).toEqual(['是', '羊毛、蜂蜜', '四点']) })
  it('空着的、改过的、不能改的各有记号', () => { expect(rows.filter((r) => r.blank).map((r) => r.key)).toEqual(['领主']); expect(rows.filter((r) => r.edited).map((r) => r.key)).toEqual(['人口', '开门_晚_冬']); expect(attrRows(plain, { properties: props }).some((r) => r.edited)).toBe(false); expect(rows.filter((r) => r.locked).map((r) => r.key)).toEqual(['特产', 'id', '名单']) })
  it('改嵌套的一处：别的一字不动，原件也不动；改回和原件一样就不留', () => {
    const now = JSON.stringify(props); expect(attrPatch(f, ['开门', '晚', '冬'], '三点')).toEqual({ prop: '开门', value: { 早: '六点', 晚: { 冬: '三点', 夏: '八点' } } }); expect(JSON.stringify(props)).toBe(now)
    expect(attrPatch(f, ['人口'], 9)).toEqual({ prop: '人口', value: 9 }); expect(attrPatch(f, ['人口'], 200)).toBeNull(); expect(attrBack(f, ['开门', '晚', '冬'])).toBeNull()
  })
  it('真写进存档：改两处还一处，另一处还在；都还了，存档里不留这一格', () => {
    const doc = { id: 'S', name: 'x.dat', batch: 'b', reader: 'geojson', entry: 'x.dat', deps: [], open: {}, view: {}, files: [], uses: [{ as: 'data', scene: 'sc', view: {} }] }, orig = { name: '白石村', 开门: { 早: '六点', 晚: '八点' }, 人口: 268 }
    const loaded = { key: 'c', problems: [], items: [{ key: 'k', name: 'k', kind: 'FeatureCollection', what: 'thing', count: 1, detail: {} }], objects: new Map([['k', [{ item: 'k', id: '1', value: { type: 'Feature', geometry: { type: 'Point', coordinates: [1, 1] }, properties: orig } }]]]) }
    let raw: { sources: unknown[] } = { sources: [doc] }; const layer = () => sourceViews(raw.sources[0] as never, loaded as never)[0]!, feat = () => layer().features[0]!, marks = () => attrRows(layer(), feat()).filter((r) => r.edited).map((r) => r.key)
    const put = (p: ReturnType<typeof attrPatch>, top: string): void => { raw = (p ? setFeatureProps(raw, layer().id, ['1'], { [p.prop]: p.value }) : resetFeatureProp(raw, layer().id, '1', top)) as never }
    put(attrPatch(feat(), ['开门', '晚'], '九点'), '开门'); expect(marks()).toEqual(['开门_晚']); put(attrPatch(feat(), ['开门', '早'], '五点'), '开门'); expect(marks()).toEqual(['开门_早', '开门_晚'])
    put(attrBack(feat(), ['开门', '早']), '开门'); expect(feat().properties.开门).toEqual({ 早: '六点', 晚: '九点' }); expect(marks()).toEqual(['开门_晚'])
    put(attrBack(feat(), ['开门', '晚']), '开门'); expect(feat().properties.开门).toEqual(orig.开门); expect(marks()).toEqual([]); expect(JSON.stringify(raw)).not.toContain('开门'); expect(orig.开门).toEqual({ 早: '六点', 晚: '八点' })
  })
  it('填的字：数字只收数字，是 / 否认得，没动过不写，空着的不会变成空字', () => {
    expect([attrStart(true), attrStart(268), attrStart(null)]).toEqual(['是', '268', ''])
    expect([attrEdit(268, '300'), attrEdit(268, '很多').kind, attrEdit(true, '否'), attrEdit(true, '是'), attrEdit(true, '也许').kind, attrEdit(null, '')]).toEqual([{ kind: 'set', value: 300 }, 'bad', { kind: 'set', value: false }, { kind: 'same' }, 'bad', { kind: 'same' }])
  })
  it('附属资料一份一组：写那张表的名字，重名的带上文件；空的不列；和图上写得不一样的有记号', () => {
    const g = extraGroups({ properties: { 人口: 268 }, extra: [{ file: 'a.csv', list: '建筑', value: { 人口: 300, 高: 3, 备注: '' } }, { file: 'b.csv', list: '建筑', value: { 高: 4 } }, { file: 'c.csv', list: '空的', value: { 备注: null } }] })
    expect(g.map((x) => [x.label, x.rows.map((r) => [r.key, r.text, r.differs])])).toEqual([['建筑 · a.csv', [['人口', '300', true], ['高', '3', false]]], ['建筑 · b.csv', [['高', '4', false]]]])
  })
})

describe('位置那一格', () => {
  const square = { type: 'Polygon', coordinates: [[[0, 0], [40, 0], [40, 20], [0, 20], [0, 0]]] } as never, reshapeFeature = vi.fn((..._a: unknown[]) => ({ notes: [] as string[] }))
  const setup = (o: { cell?: number | null } = {}) => {
    const map = reactive({ cellPx: o.cell ?? null, current: { width: 200, height: 100 }, featureAt: () => ({ layer: { space: 'px' } }), reshapeFeature }), id = (x: number, y: number): [number, number] => [x, y]
    const tools = reactive({ dragging: null as unknown, selFrame: () => ({ geometry: square, toPx: id, fromPx: id }) }); stores.map = map; stores.tools = tools; reshapeFeature.mockClear(); return { p: usePosition('l/1'), tools }
  }
  it('面写的是中心；拖着的时候数字跟着变，松手回到存着的', () => {
    const { p, tools } = setup(); expect([p.text.value, p.unit.value]).toEqual(['20, 10', '像素'])
    tools.dragging = { key: 'l/1', geometry: { type: 'Polygon', coordinates: [[[100, 0], [140, 0], [140, 20], [100, 20], [100, 0]]] } }; expect(p.text.value).toBe('120, 10')
    tools.dragging = { key: '别的', geometry: null }; expect(p.text.value).toBe('20, 10'); tools.dragging = null; expect(p.text.value).toBe('20, 10')
  })
  it('校准过网格写格；填两个数就是整体平移', () => {
    const { p } = setup({ cell: 10 }); expect([p.text.value, p.unit.value]).toEqual(['2, 1', '格']); expect(p.save('5，3')).toBeUndefined()
    expect(reshapeFeature.mock.calls[0]).toEqual(['l/1', { type: 'Polygon', coordinates: [[[30, 20], [70, 20], [70, 40], [30, 40], [30, 20]]] }])
  })
  it('填错、出图说得出原因，不写；填一样的不写', () => { const { p } = setup(); expect(p.save('abc')).toMatch('两个数'); expect(p.save('5')).toMatch('两个数'); expect(p.save('900, 5')).toMatch('超出这张图'); expect(p.save('20, 10')).toBeUndefined(); expect(reshapeFeature).not.toHaveBeenCalled() })
})
