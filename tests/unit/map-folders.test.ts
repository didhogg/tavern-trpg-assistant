// 左栏的文件夹和默认勾选（P8-rendering 规划 §3「左栏的文件夹」「只看一个勾」）。夹具手写，不取自样本；预期照规划的规则写，不照代码。
import { describe, expect, it } from 'vitest'
import { folderLabel, folderOf, foldersOf, type Folder } from '../../src/core/map/folders'
import { sourceViews, type LoadedSource } from '../../src/core/map/content/views'
import { drawItems, featureKey, isFeatureHidden } from '../../src/core/map/layer-draw'
import { featureName, type MapLayer } from '../../src/core/map/layers'
import { defaultHidden, hideNode, onlyNode, showNode, triOfLayer } from '../../src/core/map/visibility'
import { behindOf, catHiddenKey, flatRows, type FlatRow } from '../../src/ui/map-next/feature-model'
import { sanitizeUi } from '../../src/stores/map-view'
import type { SourceDoc } from '../../src/core/map/sources/records'
import { svgPlaces } from '../../src/core/map/sources/builders/svg-places'
import type { CatalogItem } from '../../src/core/map/sources/types'

type P = Record<string, unknown>
const line = { type: 'LineString', coordinates: [[0, 0], [5, 5]] }, area = { type: 'Polygon', coordinates: [[[0, 0], [4, 0], [4, 4], [0, 0]]] }, point = { type: 'Point', coordinates: [1, 1] }
const feat = (geometry: unknown, properties: P = {}): P => ({ type: 'Feature', geometry, properties })
/** 一份来源（一个子层）→ 统一视图；set = 用户在这张图上的设置，edits = 用户的修改。 */
function view(objs: P[], detail: P = {}, more: { set?: P; edits?: Record<string, P>; root?: unknown; kind?: string; name?: string; file?: string; extra?: Record<number, unknown[]> } = {}): MapLayer {
  const item: CatalogItem = { key: 'k', name: more.name ?? 'k', kind: more.kind ?? 'FeatureCollection', what: 'thing', count: objs.length, detail: { naming: { field: 'name', by: 'format' }, ...detail } } as CatalogItem
  const s = { id: 's1', name: more.file ?? 'x.dat', batch: 'b', reader: 'geojson', entry: 'x.dat', deps: [], open: {}, view: {}, files: [], uses: [{ as: 'data', scene: 'sc', view: { k: more.set ?? {} } }], ...(more.edits ? { edits: more.edits } : {}) } as unknown as SourceDoc
  const loaded: LoadedSource = { key: 'c', problems: [], items: [item], root: more.root, objects: new Map([['k', objs.map((value, i) => ({ item: 'k', id: `#${i}`, value, ...(more.extra?.[i] ? { extra: more.extra[i] } : {}) }) as never)]]) }
  return sourceViews(s, loaded)[0]!
}
const shape = (fs: readonly Folder[]): unknown[] => fs.map((f) => (f.children.length ? [f.name, f.count, shape(f.children)] : [f.name, f.count]))
const always = (): boolean => true
/** 一座小镇：有名字的屋子分两种，没名字的墙分两种，没名字的草地不再分。 */
const town = (): P[] => [
  ...Array.from({ length: 8 }, (_, i) => feat(area, { kind: 'house', houseType: i < 5 ? 'shop' : 'inn', name: `屋${i}` })),
  ...Array.from({ length: 6 }, (_, i) => feat(line, { kind: 'wall', wallType: i % 2 ? 'stone' : 'hedge' })),
  ...Array.from({ length: 4 }, () => feat(area, { kind: 'grass' })),
]
const hiddenNames = (l: MapLayer, h: ReadonlySet<string>): string[] => [...new Set(l.features.filter((f) => isFeatureHidden(h, l, f)).map((f) => String(f.properties.kind)))]

describe('文件夹：作者分了几层就几层，没分就不分', () => {
  it('只有属性表的：选一列当文件夹，每一类里再选一次；选不出就不套', () => {
    const l = view(town())
    expect(shape(foldersOf(l).top)).toEqual([['house', 8, [['shop', 5], ['inn', 3]]], ['wall', 6, [['hedge', 3], ['stone', 3]]], ['grass', 4]])
    expect(folderLabel(folderOf(l, l.features[0]!))).toBe('house › shop')
    expect(featureName(l, l.features[8]!)).toBe('hedge（未命名）')
  })
  it('用户选过分类列的照用户的，下面照样再选；选「不用」= 不分', () => {
    const rows = town().map((f, i) => ({ ...f, properties: { ...(f.properties as P), side: i % 2 ? 'east' : 'west' } }))
    expect(shape(foldersOf(view(rows, {}, { set: { category: 'side' } })).top)).toEqual([['west', 9, [['house', 4], ['wall', 3], ['grass', 2]]], ['east', 9, [['house', 4], ['wall', 3], ['grass', 2]]]])
    const none = view(rows, {}, { set: { category: '' } })
    expect([foldersOf(none).top.length, foldersOf(none).loose.length]).toEqual([0, 18])
  })
  it('用户把一个对象的分类改空，别的对象的分法不变，它自己进「未分类」', () => {
    const l = view(town(), {}, { edits: { '["k","#0"]': { properties: { houseType: '' } } } })
    expect(shape(foldersOf(l).top)[0]).toEqual(['house', 8, [['shop', 4], ['inn', 3], ['未分类', 1]]])
  })
  it('作者写了分类表的照表来，只有一层', () => {
    const l = view([feat(point, { c: '1', type: 'a', name: '甲' }), feat(point, { c: '2', type: 'b', name: '乙' }), feat(point, { c: '1', type: 'b', name: '丙' }), feat(point, { c: '1', type: 'a', name: '丁' })], { category: { field: 'c', list: [{ id: '2', name: '客栈', order: 0 }, { id: '1', name: '街道', order: 1 }] } })
    expect(shape(foldersOf(l).top)).toEqual([['客栈', 1], ['街道', 3]])
  })
  it('SVG：分组套分组就是文件夹套子文件夹，套几层都行；大家都一样的外层去掉，那一级就是层名', () => {
    const at = (group: string): P => feat(area, { group, _label: group })
    const l = view([at('map / towns / big'), at('map / towns / small'), at('map / ice'), at('map / towns'), at('map / towns / small / port')], { paintedByBase: true, naming: { field: '_label', by: 'format' } }, { name: '以前起的名字' })
    expect(shape(foldersOf(l).top)).toEqual([['towns', 4, [['big', 1], ['small', 2, [['port', 1]]]]], ['ice', 1]])
    expect(l.name).toBe('map')
    // 以前存下的勾选和图标用的是整串分组名：编号不变，不用重来
    expect(foldersOf(l).byId.has('map / towns / small')).toBe(true)
  })
  it('SVG 全在一个分组里 = 没分类，层名就是那个分组；没有共同的分组用文件名', () => {
    const one = view([feat(area, { group: 'features', _label: '甲' }), feat(area, { group: 'features', _label: '乙' })], { paintedByBase: true })
    expect([one.name, foldersOf(one).top.length, foldersOf(one).loose.length]).toEqual(['features', 0, 2])
    expect(view([feat(area, { group: 'a' }), feat(area, { group: 'b' })], { paintedByBase: true }, { file: '海岸.svg' }).name).toBe('海岸.svg')
  })
  it('KML：照作者的文件夹，文件夹套文件夹也认；直接放在外面的不塞进别的文件夹', () => {
    const p = (name: string): P => ({ ...feat(point, { name, type: 'x' }) })
    const objs = [p('甲'), p('乙'), p('丙'), p('丁')]
    const root = { folders: { type: 'root', children: [{ type: 'folder', meta: { name: '北边' }, children: [objs[0], { type: 'folder', meta: { name: '山里' }, children: [objs[1]] }] }, { type: 'folder', meta: { name: '南边' }, children: [objs[2]] }, objs[3]] } }
    const l = view(objs, {}, { root })
    expect(shape(foldersOf(l).top)).toEqual([['北边', 2, [['山里', 1]]], ['南边', 1]])
    expect(foldersOf(l).loose.map((f) => f.properties.name)).toEqual(['丁'])
  })
})

describe('默认不勾：画图用的底子', () => {
  const hiddenOf = (l: MapLayer, others: MapLayer[] = [], pictured = always): Set<string> => defaultHidden([l, ...others], false, pictured)
  it('最里面那层文件夹里一个有自己内容的都没有的线和面，有底图时不勾；画布上就没有它们', () => {
    const l = view(town()), h = hiddenOf(l)
    expect(hiddenNames(l, h)).toEqual(['wall', 'grass'])
    const t = triOfLayer(l, h)
    expect([t.layer, ...foldersOf(l).top.map((f) => t.of(f))]).toEqual(['mixed', 'on', 'off', 'off'])
    const drawn = drawItems([{ layer: l, toPx: (x, y) => [x, y] }], h)
    expect([drawn.regions.length, drawn.streets.length]).toEqual([8, 0])
  })
  it('没有底图、用户自己画的：照画', () => {
    const l = view(town())
    expect(hiddenOf(l, [], () => false).size).toBe(0)
    expect(hiddenOf({ ...l, origin: { type: 'drawn' } }).size).toBe(0)
  })
  it('一类里有一个写了名字，整类照画；点永远照画；点和线混着的只关线', () => {
    const roads = view([...town(), ...Array.from({ length: 4 }, (_, i) => feat(line, { kind: 'road', ...(i ? {} : { name: '国王大道' }) }))])
    expect(hiddenNames(roads, hiddenOf(roads))).toEqual(['wall', 'grass'])
    const mixed = view([...Array.from({ length: 3 }, () => feat(point, { kind: 'a' })), ...Array.from({ length: 3 }, () => feat(line, { kind: 'a' })), ...Array.from({ length: 3 }, () => feat(point, { kind: 'b' }))])
    expect([...hiddenOf(mixed)]).toEqual(['#3', '#4', '#5'].map((id) => featureKey(mixed.id, id)))
  })
  it('除了它们什么都没有（一张图配一份没写名字的省界）照画；用户自己画的不算「有别的」；多了有名字的地点才不勾；还没读完先不下结论', () => {
    const only = view(Array.from({ length: 5 }, () => feat(area)))
    expect(hiddenOf(only).size).toBe(0)
    expect(hiddenOf(only, [{ ...view([feat(point, { name: '我画的' })]), id: 'd', origin: { type: 'drawn' } }]).size).toBe(0)
    const places = { ...view([feat(point, { name: '城' })]), id: 'p' }
    expect(hiddenNames(only, hiddenOf(only, [places])).length).toBe(1)
    expect(hiddenNames(only, hiddenOf(only, [{ ...places, features: [], pending: true }])).length).toBe(1)
  })
  it('整层都不勾的，层号自己不记成藏着：从笔记、搜索点过来照样有选中框', () => {
    const l = view(Array.from({ length: 3 }, () => feat(area)), {}, { name: 'fields' }), h = hiddenOf(l, [{ ...view([feat(point, { name: '城' })]), id: 'p' }])
    expect(h.has(l.id)).toBe(false)
    expect([triOfLayer(l, h).layer, l.features.every((f) => isFeatureHidden(h, l, f))]).toEqual(['off', true])
  })
  it('名字就是层名的不算它自己的名字；用户改的名字、挂的笔记不会让整类冒出来', () => {
    const other = { ...view([feat(point, { name: '城' })]), id: 'p' }
    const layerName = view([feat(area, { id: 'earth' })], { naming: { field: 'id', by: 'format' } }, { name: 'earth' })
    expect(isFeatureHidden(hiddenOf(layerName, [other]), layerName, layerName.features[0]!)).toBe(true)
    const noted = view(town(), {}, { edits: { '["k","#8"]': { properties: { note: ['n1'], name: '东墙' } } } })
    expect(hiddenNames(noted, hiddenOf(noted))).toEqual(['wall', 'grass'])
  })
  it('有自己内容的一样都不能默认取消：正文、作者的颜色、样式、说明、附属资料、SVG 自己的图形', () => {
    const other = { ...view([feat(point, { name: '城' })]), id: 'p' }
    const drawing = { _id: 'd1', x: 0, y: 0, strokeColor: '#ff0000', strokeWidth: 4, shape: { type: 'p', width: 9, height: 9, points: [0, 0, 9, 9] } }
    const kept: Array<[string, MapLayer]> = [
      ['没名字但指到正文的冒险区块', view([feat(area, { area: '1', libRef: { prop: 'adventure', corpus: 'X', area: '1' } })], { naming: { field: 'name', by: 'format' } }, { kind: 'mapRegions' })],
      ['作者写了颜色的绘图', view([drawing], { geometryFrom: 'fvtt-drawing' })],
      ['没名字但有样式的区域', view([feat(area, { _style: { color: '#ff0000' } })])],
      ['只写了说明', view([feat(area, { description: '沼泽' })])],
      ['作者自己的 note', view([feat(area, { note: '沼泽' })])],
      ['挂着附属资料', view([feat(area)], {}, { extra: { 0: [{ file: 'a.json', list: 'x', value: { a: 1 } }] } })],
      ['SVG 自己的图形', view([feat(area, { group: 'ice', _label: 'ice 0' })], { paintedByBase: true })],
    ]
    for (const [what, l] of kept) { expect(l.features[0]!.geometry, what).not.toBeNull(); expect(isFeatureHidden(hiddenOf(l, [other]), l, l.features[0]!), what).toBe(false) }
  })
})

describe('勾选：父文件夹带着下面一起变，下面一部分 = 半勾', () => {
  const l = view(town()), t = foldersOf(l), by = (label: string): Folder => t.all.find((f) => folderLabel(f) === label)!
  const drawn = (h: Iterable<string>): string[] => { const s = new Set(h); return [...new Set(l.features.filter((f) => !isFeatureHidden(s, l, f)).map((f) => folderLabel(folderOf(l, f))))] }
  const start = [...defaultHidden([l], false, always)]
  it('默认不勾的里面单勾一小类：只多出它；父文件夹半勾；再取消回到原样', () => {
    const on = showNode(l, by('wall › stone'), start)
    expect(drawn(on)).toEqual(['house › shop', 'house › inn', 'wall › stone'])
    expect(triOfLayer(l, new Set(on)).of(by('wall'))).toBe('mixed')
    expect(drawn(hideNode(l, by('wall › stone'), on))).toEqual(drawn(start))
  })
  it('勾父文件夹 = 下面全勾，连单独取消过的对象也回来；取消父文件夹 = 下面全没有', () => {
    const one = [...start, featureKey(l.id, '#8')], all = showNode(l, by('wall'), one)
    expect(drawn(all)).toEqual(['house › shop', 'house › inn', 'wall › hedge', 'wall › stone'])
    expect(triOfLayer(l, new Set(all)).of(by('wall'))).toBe('on')
    expect(drawn(hideNode(l, by('house'), all))).toEqual(['wall › hedge', 'wall › stone'])
  })
  it('整层关着时勾最里面一个：层和上级打开，只显示这一个；「只显示这一类」也一样', () => {
    expect(drawn(showNode(l, by('house › inn'), [l.id]))).toEqual(['house › inn'])
    expect(drawn(onlyNode(l, by('house › inn'), []))).toEqual(['house › inn'])
    expect(drawn(onlyNode(l, by('wall'), start))).toEqual(['wall › hedge', 'wall › stone'])
    expect(drawn(showNode(l, null, start)).length).toBe(5)
  })
})

describe('左栏往下排：几层都是同一种行', () => {
  const l = view(town()), base = { kind: 'image', src: '' } as never
  const rows = (open: string[], q = ''): string[] => flatRows([l], { q, open: new Set(open), hidden: new Set(), colors: new Map(), base }).map((r: FlatRow) => `${'-'.repeat('ind' in r ? r.ind : 0)}${r.kind === 'cat' ? `${r.cat.name} ${r.cat.count}` : r.kind === 'item' ? r.item.name : r.kind}`)
  const key = (id: string): string => catHiddenKey(l.id, id)
  it('一层层展开，每深一层缩一级；没有子文件夹的直接列对象', () => {
    expect(rows([l.id])).toEqual(['layer', '-house 8', '-wall 6', '-grass 4'])
    expect(rows([l.id, key('house'), key('["house","inn"]')])).toEqual(['layer', '-house 8', '--shop 5', '--inn 3', '---屋5', '---屋6', '---屋7', '-wall 6', '-grass 4'])
  })
  it('搜对象名、搜子文件夹名：上级自动展开；子文件夹名命中留整个，点开才列', () => {
    expect(rows([], '屋6')).toEqual(['layer', '-house 8', '--inn 3', '---屋6'])
    expect(rows([], 'stone')).toEqual(['layer', '-wall 6', '--stone 3', '---stone（未命名）', '---stone（未命名）', '---stone（未命名）'].slice(0, 3))
  })
})

describe('SVG 里标出的地点：层名、名字写没写过', () => {
  const place = (id: string, name: string, path: string[], number = ''): P => ({ id, tag: 'g', name, description: '', number, batch: 0, path, drawnText: false, geometry: area, reach: 1, at: [0, 0], attrs: {} })
  const read = async (places: P[], words = ''): Promise<{ name: string; label: unknown[]; drawn: unknown[] }> => {
    const got = await svgPlaces({ hints: { s: { places, size: { width: 9, height: 9 }, words } } } as never, { id: 's', entry: 'a/海岸.svg', deps: [] } as never), props = got.objects.get('places')!.map((o) => (o.value as { properties: P }).properties)
    return { name: got.items[0]!.name, label: props.map((x) => x._label), drawn: props.map((x) => x._drawnName === true) }
  }
  it('层名用大家共同的那个分组；没有共同的分组用文件名', async () => {
    expect((await read([place('1', '甲', ['features']), place('2', '乙', ['features'])])).name).toBe('features')
    expect((await read([place('1', '甲', ['a']), place('2', '乙', ['b'])])).name).toBe('海岸.svg')
  })
  it('一个字母一段的名字也认得出图上已经写过，不再写一遍；图上没写的照写', async () => {
    expect((await read([place('1', 'White Landing', ['f']), place('2', 'Old Mill', ['f'])], 'WhiteLandingStarshield')).drawn).toEqual([true, false])
  })
  it('作者没起名字、只写了编号的：叫「分组加编号」，不写到图上', async () => {
    const r = await read([place('#ice:0', '', ['map', 'ice'], '0'), place('t1', '城', ['map', 'towns'], '1')])
    expect([r.label, r.drawn]).toEqual([['ice 0', '城'], [true, false]])
  })
})

describe('只看：画出来当背景，点不中', () => {
  const l = view(town()), t = foldersOf(l), px = (x: number, y: number): [number, number] => [x, y], houses = t.all.find((f) => f.children.length > 0)!, one = houses.children[0]!
  it('自己勾了、上一层勾了、没勾', () => {
    expect(behindOf(l, null, new Set())).toBeNull(); expect(behindOf(l, null, new Set([l.id]))).toBe('own'); expect(behindOf(l, houses, new Set([l.id]))).toBe('above')
    const k = new Set([catHiddenKey(l.id, houses.id)]); expect(behindOf(l, houses, k)).toBe('own'); expect(behindOf(l, one, k)).toBe('above'); expect(behindOf(l, null, k)).toBeNull()
  })
  it('点得中的 = 画着的去掉只看的；画的一个不少', () => {
    const drawn = drawItems([{ layer: l, toPx: px }], new Set()), pick = drawItems([{ layer: l, toPx: px }], new Set([catHiddenKey(l.id, houses.id)])), n = (d: typeof drawn): number => d.regions.length + d.streets.length + d.markers.length
    expect(n(drawn) - n(pick)).toBe(8)
  })
  it('只在本机记：读回来还在，写坏的不要', () => { expect(sanitizeUi({ behind: { s1: ['a', 'b|c'], s2: '坏' } }).behind).toEqual({ s1: ['a', 'b|c'] }); expect(sanitizeUi({}).behind).toEqual({}) })
})
describe('搜索时也能收、能开', () => {
  const l = view(town()), base = { kind: 'none' } as never, rows = (found: Array<[string, boolean]>, q = '屋1') => flatRows([l], { q, open: new Set(), hidden: new Set(), colors: new Map(), base, found: new Map(found) })
  it('搜到的自动展开；收了那一层，下面的不列，行还在', () => { expect(rows([]).at(-1)).toMatchObject({ kind: 'item' }); const r = rows([[l.id, false]]); expect(r).toHaveLength(1); expect(r[0]).toMatchObject({ kind: 'layer', open: false }) })
})

