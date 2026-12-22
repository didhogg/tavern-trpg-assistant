import type { Geometry } from 'geojson'
// M4 后端 B2–B5 的纯计算：要素显示只存本机（visibility）、附近半径本机记忆与换算（nearby-radius）、附近每行带图层、改名撞列判定、map-pin-fill 图标。
import { describe, expect, it } from 'vitest'
import { OBJECT_KEYS } from '../../src/core/map/objects'
import { defaultHidden, effectiveHidden, withShown } from '../../src/core/map/visibility'
import { RADIUS_DEFAULT, RADIUS_MAX, clampRadius, maxRadius, defaultRadius, displayToRadius, radiusOf, radiusRange, radiusToDisplay, sliderToValue, valueToSlider } from '../../src/core/map/nearby-radius'
import { buildNearby, nearbyIndex } from '../../src/core/map/nearby'
import { drawItems, featureName, nameColumnTaken, readLayers, type MapLayer } from '../../src/core/map/layers'
import { ICONS } from '../../src/ui/kit/icons'
import { sanitizeUi } from '../../src/stores/map-view'
import { categoryLabel, distanceOnly, distanceText, nearbyGroups, parseUnitValue, radiusUnit, unitValueText, type NearbyCtx } from '../../src/ui/map-next/nearby-view'
import { geomOfLayer, itemsOf, matchItems, matchRows, nameHit, triOf } from '../../src/ui/map-next/feature-model'
import { SNAP_PX, snapPlace, snapPx } from '../../src/ui/map-next/party-snap'
import { detailProps } from '../../src/ui/map-next/detail-props'
import type { NearbyRow } from '../../src/core/map/nearby'
import type { GridSpec } from '../../src/core/map/grid'

describe('B2 要素显示：只存本机', () => {
  const layers = [{ id: 'a' }, { id: 'b', visible: false }, { id: 'c', visible: true }]
  it('没有本机记录 = 数据原样：文件里 visible:false 的层藏着，网格自带隐藏也算', () => {
    expect([...defaultHidden(layers, false)]).toEqual(['b'])
    expect([...defaultHidden(layers, true)].sort()).toEqual([OBJECT_KEYS.grid, 'b'].sort())
    expect([...effectiveHidden(layers, undefined, false)]).toEqual(['b'])
  })
  it('有本机记录 = 完全按记录（不再看数据里的 visible）', () => {
    expect([...effectiveHidden(layers, ['a'], false)]).toEqual(['a'])
    expect([...effectiveHidden(layers, [], false)]).toEqual([]) // 全部显示也是一种记录
  })
  it('勾选一批键：显出来 / 藏起来，不重复', () => {
    const h = new Set(['a', 'b'])
    expect(withShown(h, ['b', 'c'], true)).toEqual(['a'])
    expect(withShown(new Set(['a']), ['a', 'c'], false).sort()).toEqual(['a', 'c'])
  })
})

describe('B3 附近半径：本机记忆与换算', () => {
  it('未校准：% 图宽，1%–50%，默认 8%；超范围夹到边界', () => {
    expect(radiusRange(1000, null)).toEqual({ unit: 'pct', lo: 1, hi: 50 })
    expect(defaultRadius(1000, null)).toBeCloseTo(RADIUS_DEFAULT)
    expect(displayToRadius(0, 1000, null)).toBeCloseTo(0.01)
    expect(displayToRadius(99, 1000, null)).toBeCloseTo(RADIUS_MAX)
    expect(radiusToDisplay(0.08, 1000, null)).toBe(8)
  })
  it('已校准：格数，1 格到 50% 图宽折合；默认 8% 折合整格且至少 1 格', () => {
    expect(radiusRange(1000, 50)).toEqual({ unit: 'cell', lo: 1, hi: 10 })
    expect(defaultRadius(1000, 50)).toBeCloseTo(0.1) // 8% = 80 像素 = 1.6 格 → 2 格 = 100 像素
    expect(defaultRadius(1000, 400)).toBeCloseTo(0.4) // 8% = 80 像素 < 1 格 → 至少 1 格
    expect(displayToRadius(3, 1000, 50)).toBeCloseTo(0.15)
    expect(radiusToDisplay(0.15, 1000, 50)).toBe(3)
  })
  it('本机记的半径读出来是坏值 = 默认；好值夹在范围内', () => {
    expect(radiusOf(undefined, 1000, null)).toBeCloseTo(RADIUS_DEFAULT)
    expect(radiusOf('x', 1000, null)).toBeCloseTo(RADIUS_DEFAULT)
    expect(radiusOf(-1, 1000, null)).toBeCloseTo(RADIUS_DEFAULT)
    expect(radiusOf(0.2, 1000, null)).toBeCloseTo(0.2)
    expect(radiusOf(9, 1000, null)).toBe(RADIUS_MAX)
    expect(clampRadius(Number.NaN)).toBe(RADIUS_DEFAULT)
  })
  it('拖动栏平方曲线：短距离段更宽，两个方向互为反函数', () => {
    const r = radiusRange(1000, null)
    expect(sliderToValue(0, r)).toBe(1)
    expect(sliderToValue(1, r)).toBe(50)
    expect(sliderToValue(0.5, r)).toBe(Math.round(1 + 49 * 0.25)) // 拇指走到一半才到 13%
    for (const v of [1, 8, 20, 50]) expect(sliderToValue(valueToSlider(v, r), r)).toBe(v)
  })
})

describe('B4 附近每行带所属图层', () => {
  const ring = (x: number, y: number, w: number) => [[x, y], [x + w, y], [x + w, y + w], [x, y + w], [x, y]]
  const mk = (id: string, kind: string, features: unknown[]): MapLayer[] => readLayers({ layers: [{ id, name: id, kind, scene: 's', space: 'px', fields: { name: 'name' }, data: { type: 'FeatureCollection', features } }] }).layers
  const f = (id: string, geometry: unknown) => ({ type: 'Feature', id, properties: { name: id }, geometry })
  it('地点、道路、区块三类都带上自己图层的编号', () => {
    const layers = [
      ...mk('地点层', 'place', [f('旅店', { type: 'Point', coordinates: [52, 50] })]),
      ...mk('路层', 'road', [f('大道', { type: 'LineString', coordinates: [[0, 56], [100, 56]] })]),
      ...mk('区层', 'region', [f('码头区', { type: 'Polygon', coordinates: [ring(60, 40, 10)] })]),
    ]
    const items = drawItems(layers.map((layer) => ({ layer, toPx: (x: number, y: number) => [x, y] as [number, number] })), new Set())
    const rows = buildNearby(nearbyIndex(items), { x: 50, y: 50 }, 100, 0.3)
    const by = (name: string) => rows.find((r) => r.name === name)!
    expect(by('旅店').layerId).toBe('地点层')
    expect(by('大道').layerId).toBe('路层')
    expect(by('码头区').layerId).toBe('区层')
  })
})

describe('B1 改名撞列判定 / B5 图钉图标 / 本机附近记录读写', () => {
  const layer = (fields: Record<string, string>, props: Record<string, unknown>[]): MapLayer =>
    readLayers({ layers: [{ id: 'L', name: 'L', kind: 'place', scene: 's', space: 'px', fields, data: { type: 'FeatureCollection', features: props.map((p, i) => ({ type: 'Feature', id: String(i), properties: p, geometry: null })) } }] }).layers[0]!
  it('没有名称字段、对象属性里却占着 name = 撞列（停手上报）；有名称字段或没人占 = 不撞', () => {
    expect(nameColumnTaken(layer({}, [{ name: 'x' }]))).toBe(true)
    expect(nameColumnTaken(layer({}, [{ label: 'x' }]))).toBe(false)
    expect(nameColumnTaken(layer({ name: 'name' }, [{ name: 'x' }]))).toBe(false)
  })
  it('map-pin-fill 图标存在，且和 map-pin（线条款）是两份不同的路径', () => {
    expect(ICONS['map-pin-fill']).toMatch(/^<path d="M128,16a88\.1/)
    expect(ICONS['map-pin-fill']).not.toBe(ICONS['map-pin'])
  })
  it('本机每张图的附近记录：坏值丢弃、好值保留（半径比例 0–1、筛选和折叠只收字符串列表）', () => {
    const ui = sanitizeUi({ nearby: { a: { radius: 0.2, off: ['x'], fold: ['y', 'z'] }, b: { radius: 5, off: [1], fold: 'q' }, c: 7 } })
    expect(ui.nearby.a).toEqual({ radius: 0.2, off: ['x'], fold: ['y', 'z'] })
    expect(ui.nearby.b).toEqual({})
    expect(ui.nearby.c).toBeUndefined()
  })
})

describe('右栏附近：距离文案与分组（D20-B）', () => {
  const grid = (o: Partial<GridSpec> = {}): GridSpec => ({ type: 1, size: 50, distance: 5, units: '尺', shiftX: 0, shiftY: 0, visible: true, calibrated: true, ...o })
  const unc: NearbyCtx = { width: 1000, grid: null }
  const cal: NearbyCtx = { width: 1000, grid: grid() }
  const row = (o: Partial<NearbyRow>): NearbyRow => ({ key: 'k', name: 'n', kind: 'place', layerId: 'L1', distancePercent: 2.5, direction: '东北', ...o })
  it('未校准写 % 图宽，已校准有单位写「≈ N 单位」，无单位写格数', () => {
    expect(distanceText(row({}), unc)).toBe('约 2.5% 图宽 · 东北')
    expect(distanceText(row({}), cal)).toBe('≈ 2.5 尺 · 东北') // 2.5% × 1000 = 25 像素 = 0.5 格 = 2.5 尺
    expect(distanceText(row({ distancePercent: 5 }), { width: 1000, grid: grid({ units: '' }) })).toBe('1.0 格 · 东北')
    expect(distanceText(row({ distancePercent: 5 }), { width: 1000, grid: grid({ units: '格' }) })).toBe('1.0 格 · 东北')
  })
  it('没校准好的网格（未校准 / 六边形）不按格说话', () => {
    expect(distanceOnly(row({}), { width: 1000, grid: grid({ calibrated: false }) })).toBe('约 2.5% 图宽')
    expect(distanceOnly(row({}), { width: 1000, grid: grid({ type: 2 }) })).toBe('约 2.5% 图宽')
  })
  it('道路显示后数值为 0 = 穿过此处（不带方向）；非 0 照常；其它种类 0 不改写', () => {
    expect(distanceText(row({ kind: 'road', distancePercent: 0, direction: '原地' }), unc)).toBe('穿过此处')
    expect(distanceText(row({ kind: 'road', distancePercent: 0.04 }), unc)).toBe('穿过此处') // 0.04% 显示为 0.0%
    expect(distanceText(row({ kind: 'road', distancePercent: 1 }), unc)).toBe('约 1.0% 图宽 · 东北')
    expect(distanceText(row({ kind: 'place', distancePercent: 0, direction: '原地' }), unc)).toBe('约 0.0% 图宽')
  })
  it('接壤的区块写「相邻 · 方向」，其余区块写到边界的距离', () => {
    expect(distanceText(row({ kind: 'region', adjacent: true, direction: '西' }), unc)).toBe('相邻 · 西')
    expect(distanceText(row({ kind: 'region', adjacent: false, direction: '西', distancePercent: 4 }), cal)).toBe('≈ 4 尺 · 西') // 4% × 1000 = 40 像素 = 0.8 格 = 4 尺
  })
  const layers = [{ id: 'L1', name: '城市与聚落' }, { id: 'L2', name: '道路' }, { id: 'L3', name: '区块' }]
  const rows = [row({ key: 'a', name: '黑杖塔', distancePercent: 12 }), row({ key: 'b', name: '呵欠门旅店', distancePercent: 2.5 }), row({ key: 'c', name: '铃铛街', kind: 'road', layerId: 'L2', distancePercent: 0 }), row({ key: 'd', name: '码头区', kind: 'region', layerId: 'L3', adjacent: true, direction: '西' })]
  it('组顺序取传进来的图层顺序（左栏同一份），组内由近到远，不截断', () => {
    const r = nearbyGroups(rows, [layers[2]!, layers[0]!, layers[1]!], unc, { off: new Set(), query: '' })
    expect(r.groups.map((g) => g.name)).toEqual(['区块', '城市与聚落', '道路'])
    expect(r.groups[1]!.items.map((i) => i.name)).toEqual(['呵欠门旅店', '黑杖塔'])
    expect(r.total).toBe(4)
  })
  it('类别筛选：取消的类别整组不出现、不计入总数，但仍在弹层里列出（可再勾回）', () => {
    const r = nearbyGroups(rows, layers, unc, { off: new Set(['L2']), query: '' })
    expect(r.groups.map((g) => g.id)).toEqual(['L1', 'L3'])
    expect(r.total).toBe(3)
    expect(r.categories.map((c) => [c.id, c.count, c.on])).toEqual([['L1', 2, true], ['L2', 1, false], ['L3', 1, true]])
    expect(categoryLabel(2, 3)).toBe('2/3 类别')
    expect(categoryLabel(3, 3)).toBe('全部类别')
  })
  it('搜索只在已勾类别内按名称找：未命中的组暂隐', () => {
    const r = nearbyGroups(rows, layers, unc, { off: new Set(['L3']), query: '旅' })
    expect(r.groups.map((g) => g.id)).toEqual(['L1'])
    expect(r.groups[0]!.items.map((i) => i.name)).toEqual(['呵欠门旅店'])
    expect(r.total).toBe(3) // 总数不受搜索影响
    expect(nearbyGroups(rows, layers, unc, { off: new Set(['L3']), query: '码头' }).groups).toEqual([]) // 码头区在被取消的类别里
  })
  it('不在图层列表里的组（比如别的楼层的层）也不丢：排在最后，叫「其他图层」', () => {
    const r = nearbyGroups([row({ layerId: 'GONE' })], layers, unc, { off: new Set(), query: '' })
    expect(r.groups.map((g) => g.name)).toEqual(['其他图层'])
  })
})

describe('左栏要素：几何、搜索、组头三态', () => {
  it('手画层按种类，其余看第一个有几何的对象', () => {
    expect(geomOfLayer({ kind: 'place', features: [] })).toBe('point')
    expect(geomOfLayer({ kind: 'river', features: [] })).toBe('line')
    expect(geomOfLayer({ kind: 'terrain', features: [] })).toBe('area')
    expect(geomOfLayer({ features: [{ id: '1', geometry: null, properties: {} }, { id: '2', geometry: { type: 'MultiLineString', coordinates: [] }, properties: {} }] })).toBe('line')
    expect(geomOfLayer({ features: [] })).toBeNull()
  })
  it('搜索按层名；组头三态数灰禁以外的键', () => {
    const rows = [{ id: 'a', name: '酒馆与旅店', geom: null, color: '', count: 1, blocked: false }, { id: 'b', name: '道路', geom: null, color: '', count: 1, blocked: false }]
    expect(matchRows(rows, '旅').map((r) => r.id)).toEqual(['a'])
    expect(matchRows(rows, '  ').length).toBe(2)
    expect(triOf(['a', 'b'], new Set())).toBe('on')
    expect(triOf(['a', 'b'], new Set(['a', 'b']))).toBe('off')
    expect(triOf(['a', 'b'], new Set(['a']))).toBe('mixed')
  })
  it('图层下面的要素行：键 = 图层/要素编号，空名字叫「未命名」，按名字搜', () => {
    const layer = { id: 'L1', name: '手画 · 地点', kind: 'place', fields: { name: 'name' }, features: [{ id: 'f1', geometry: null, properties: { name: '呵欠门旅店' } }, { id: 'f2', geometry: null, properties: {} }, { id: 'f3', geometry: null, properties: { name: '黑杖塔' } }] } as unknown as Parameters<typeof itemsOf>[0]
    const items = itemsOf(layer)
    expect(items.map((i) => i.key)).toEqual(['L1/f1', 'L1/f2', 'L1/f3'])
    expect(items[0]!.name).toBe('呵欠门旅店')
    expect(items[1]!.name.length).toBeGreaterThan(0)
    expect(matchItems(items, '塔').map((i) => i.key)).toEqual(['L1/f3'])
    expect(matchItems(items, '  ').length).toBe(3)
    expect(nameHit('酒馆与旅店', '旅')).toBe(true)
    expect(nameHit('道路', '旅')).toBe(false)
  })
})

describe('半径框外的单位', () => {
  const g = (o: Partial<GridSpec> = {}): GridSpec => ({ type: 1, size: 50, distance: 5, units: '尺', shiftX: 0, shiftY: 0, visible: true, calibrated: true, ...o })
  it('未校准 % 图宽；已校准有单位按每格距离；无单位 / 单位叫「格」按格数', () => {
    expect(radiusUnit(null)).toEqual({ label: '% 图宽', per: 1 })
    expect(radiusUnit(g({ calibrated: false }))).toEqual({ label: '% 图宽', per: 1 })
    expect(radiusUnit(g())).toEqual({ label: '尺', per: 5 })
    expect(radiusUnit(g({ units: '' }))).toEqual({ label: '格', per: 1 })
    expect(radiusUnit(g({ units: '格' }))).toEqual({ label: '格', per: 1 })
  })
  it('框里的数字和界面数值互转（6 格 × 5 尺 = 30）', () => {
    expect(unitValueText(6, 5)).toBe('30')
    expect(parseUnitValue('30', 5)).toBe(6)
    expect(parseUnitValue(' 32 ', 5)).toBe(6)
    expect(parseUnitValue('abc', 5)).toBeNaN()
    expect(parseUnitValue('-3', 5)).toBeNaN()
    expect(parseUnitValue('8', 1)).toBe(8)
  })
})

describe('队伍落点磁吸', () => {
  const ms = [{ key: 'L/a', x: 100, y: 100 }, { key: 'L/b', x: 110, y: 100 }]
  it('≤16 屏幕像素吸到最近的地点，更远不吸；缩放不同，吸附的场景距离不同', () => {
    expect(snapPlace(ms, { x: 104, y: 100 }, 1, false)).toEqual({ point: { x: 100, y: 100 }, at: 'L/a' })
    expect(snapPlace(ms, { x: 107, y: 100 }, 1, false)).toEqual({ point: { x: 110, y: 100 }, at: 'L/b' })
    // 远景（< 0.3×）收紧到 9px、只吸最近的那一个；≥ 0.6× 仍是 16px
    expect(snapPx(1)).toBe(SNAP_PX); expect(snapPx(0.6)).toBe(SNAP_PX); expect(snapPx(0.3)).toBe(9); expect(snapPx(0.16)).toBe(9)
    expect(snapPx(0.45)).toBeGreaterThan(9); expect(snapPx(0.45)).toBeLessThan(SNAP_PX)
    const dense = [{ key: 'L/a', x: 100, y: 100 }, { key: 'L/b', x: 106, y: 100 }]
    expect(snapPlace(dense, { x: 105, y: 100 }, 0.16, false).at).toBe('L/b')
    expect(snapPlace(dense, { x: 175, y: 100 }, 0.16, false).at).toBeUndefined() // 9px / 0.16 = 56 场景像素以外不吸
    expect(snapPlace(ms, { x: 130, y: 100 }, 1, false)).toEqual({ point: { x: 130, y: 100 } })
    expect(snapPlace(ms, { x: 130, y: 100 }, 0.5, false).at).toBe('L/b') // 缩小一半：16 屏幕像素 = 32 场景像素
  })
  it('按住 Alt = 自由放，不吸', () => { expect(snapPlace(ms, { x: 101, y: 100 }, 1, true)).toEqual({ point: { x: 101, y: 100 } }) })
})

describe('对象详情属性清单', () => {
  const layer = { fields: { name: 'label', category: 'kind' } }
  it('剔除保留键、手画外观、头栏已显示的名称 / 类型字段、空值和嵌套值；常见字段排前；最多 12 条', () => {
    const props = { label: '旅店', kind: '酒馆', _style: { color: '#000' }, pop: 268, owner: '', note: ['N1'], nested: { a: 1 }, summary: '好住', tags: ['a', 'b'], 'x': 1 }
    const rows = detailProps(layer, { properties: props })
    expect(rows.map((r) => r.key)).toEqual(['summary', 'pop', 'tags', 'x'])
    expect(rows.find((r) => r.key === 'tags')!.text).toBe('a、b')
  })
  it('超过 120 字省略可展开；参数全部列出，不封顶', () => {
    const long = 'x'.repeat(130)
    const r = detailProps(layer, { properties: { desc: long } })[0]!
    expect(r.long).toBe(true); expect(r.short.length).toBe(121); expect(r.text).toBe(long)
    const many = Object.fromEntries(Array.from({ length: 20 }, (_, i) => [`k${i}`, i + 1]))
    expect(detailProps(layer, { properties: many }).length).toBe(20)
  })
})

describe('半径最大值 = 整张图（12-17 修正）', () => {
  it('最大半径 = 图对角线 ÷ 图宽；没给高 = 旧口径半张图宽', () => {
    expect(maxRadius(800, 600)).toBeCloseTo(1.25) // 4:3 → 对角线 1000
    expect(maxRadius(1000, 1000)).toBeCloseTo(Math.SQRT2)
    expect(maxRadius(800)).toBe(RADIUS_MAX)
  })
  it('未校准：% 图宽范围到整张图；超出的夹回对角线', () => {
    expect(radiusRange(800, null, 600)).toEqual({ unit: 'pct', lo: 1, hi: 125 })
    expect(displayToRadius(999, 800, null, 600)).toBeCloseTo(1.25)
    expect(radiusToDisplay(1.25, 800, null, 600)).toBe(125)
    expect(radiusOf(9, 800, null, 600)).toBeCloseTo(1.25)
    expect(radiusOf(1.0, 800, null, 600)).toBeCloseTo(1.0) // 以前会被夹到 0.5
  })
  it('已校准：格数范围到整张图对角线折合', () => {
    expect(radiusRange(800, 50, 600)).toEqual({ unit: 'cell', lo: 1, hi: 20 }) // 1000 ÷ 50
    expect(defaultRadius(800, 50, 600)).toBeCloseTo(0.0625 * 1) // 8% = 64 像素 → 1.28 格 → 1 格 = 50 像素
  })
  it('拉满 = 整张图：滑到最右 t=1 就是上限', () => {
    const r = radiusRange(800, null, 600)
    expect(sliderToValue(1, r)).toBe(125)
  })
})

describe('没有名称的对象：类型加「未命名」，不拿编号、序号充数', () => {
  it('有分类用分类名，没有就看是点、线还是面', () => {
    const geo = (type: string, coordinates: unknown) => ({ type, coordinates })
    const f = (id: string, geometry: unknown, properties = {}) => ({ type: 'Feature', id, properties, geometry })
    const l = readLayers({ layers: [{ id: 'L', name: 'L', kind: 'place', scene: 's', space: 'px', fields: { category: 'kind' }, data: { type: 'FeatureCollection', features: [f('152', geo('Point', [0, 0])), f('7', geo('LineString', [[0, 0], [1, 1]])), f('8', geo('Polygon', [[[0, 0], [1, 0], [1, 1], [0, 0]]])), f('9', null, { kind: '商店' })] } }] }).layers[0]!
    expect(l.features.map((x) => featureName(l, x))).toEqual(['地点（未命名）', '线（未命名）', '区域（未命名）', '商店（未命名）'])
  })
})

// ───── 12-18 驾驶员反馈批次 1：点能拖 / 改上级候选 ─────
import { withVertex } from '../../src/ui/map-next/tool-select'
import { noParentChoice, parentChoices } from '../../src/core/map/tree'
describe('点拖动：withVertex 对点（路径为空）也要换位置', () => {
  it('点：返回新坐标，不改原对象', () => {
    const g: Geometry = { type: 'Point', coordinates: [700, 700] }
    const out = withVertex(g, [], [760, 740]) as { coordinates: number[] }
    expect(out.coordinates).toEqual([760, 740])
    expect((g as { coordinates: number[] }).coordinates).toEqual([700, 700])
  })
  it('线 / 面照旧', () => {
    expect((withVertex({ type: 'LineString', coordinates: [[0, 0], [10, 0]] }, [1], [10, 5]) as { coordinates: number[][] }).coordinates).toEqual([[0, 0], [10, 5]])
    const ring: Geometry = { type: 'Polygon', coordinates: [[[0, 0], [10, 0], [10, 10], [0, 0]]] }
    expect((withVertex(ring, [0, 0], [1, 1]) as { coordinates: number[][][] }).coordinates[0]).toEqual([[1, 1], [10, 0], [10, 10], [1, 1]])
  })
})
describe('改上级的候选', () => {
  const sc = (id: string, parent: string | null) => ({ _id: id, name: id, flags: parent ? { 'trpg-assistant': { parent } } : {} }) as never
  it('集里只有 1 张图、已在顶层：没有能选的上级', () => { expect(noParentChoice([sc('a', null)], 'a')).toBe(true) })
  it('已在顶层、其余的图全是它的子孙：也没有', () => { expect(noParentChoice([sc('a', null), sc('b', 'a'), sc('c', 'b')], 'a')).toBe(true) })
  it('已在顶层、集里还有一张不相干的图：可以挂到它下面', () => { expect(noParentChoice([sc('a', null), sc('x', null)], 'a')).toBe(false) })
  it('不在顶层：至少能退回集顶层', () => {
    expect(noParentChoice([sc('a', null), sc('b', 'a')], 'b')).toBe(false)
    expect(parentChoices([sc('a', null), sc('b', 'a')], 'b')[0]).toMatchObject({ id: null, why: '' })
  })
})
