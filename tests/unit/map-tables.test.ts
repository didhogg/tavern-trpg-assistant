// 资料表（P8-rendering 支线 2）：分隔表怎么读、按形状认地点数据、对上地点、关系两头查、改格子、换文件、复制。预期照开发指令和自造的原文写，不照代码。
import { describe, expect, it } from 'vitest'
import { bench } from './map-tables-bench'
import { hasGeometryColumn, readDelimited } from '../../src/core/map/sources/readers/delimited'
import { columnNames, hasPlaces, readPlaces, recordRows } from '../../src/core/map/sources/readers/places'
import { placeImages } from '../../src/core/map/sources/builders/tables'
import { linkedNames, urlLinks, wikiTargets } from '../../src/core/map/content/place-text'
import { plainWiki } from '../../src/core/map/wiki-text'
import { deleteFeatures, putRawFeature, resetFeatureProp, setFeatureProps } from '../../src/core/map/content/write'
import { flippedPlace, flipsOf, setFlip } from '../../src/core/map/content/plan-flip'
import { planTables, tableFiles } from '../../src/core/map/content/plan-tables'
import { unassign } from '../../src/core/map/content/plan-edit'
import { sourceViews } from '../../src/core/map/content/views'
import { liveExtra, tableViews } from '../../src/core/map/content/tables'
import { readSources, setLayerSettings, setTableRef, withLinks, type SourceDoc } from '../../src/core/map/sources/records'
import { chosenLinks } from '../../src/core/map/content/table-links'
import { docsOfMap } from '../../src/core/map/library/docs'
import { placeCopies } from '../../src/core/map/library/place'
import { sliceForExport } from '../../src/core/map/library/export'
import { notesWithTable, readTableBlock } from '../../src/core/map/note-table'
import { carryOver, defaultDecisions, heldObjects, objectFact, planReplace, replaceData } from '../../src/core/map/file-replace'
import { entriesText } from '../../src/core/map/journal'
import { docToEntries, entriesToDoc } from '../../src/core/map/note-doc'
import { cutDead, deadBetween, lossOf, swapCut } from '../../src/core/map/cut'
import { deleteScene } from '../../src/core/map/ops'
import { aliveIn } from '../../src/core/map/rel-edit'
import { handTo, joinExisting } from '../../src/core/map/content/join-existing'
import { featureName, nameText } from '../../src/core/map/layers'
import { guessedNaming } from '../../src/core/map/sources/readers/name-column'
import type { TableQuery } from '../../src/core/map/content/table-query'
import type { OriginalFile } from '../../src/core/map/sources/types'

type Doc = Record<string, unknown>
const bytes = (s: string): Uint8Array => new TextEncoder().encode(s)
const HOMES = 'id,name\n1,学堂\n2,磨坊\n3,磨坊\n'
const PEOPLE = 'id,firstName,lastName,工作的屋,住的屋,上学的屋,childInFamilies,parentInFamilies,strength\n7,"阿","甲",1,2,"","\\"\\"","\\"5,6\\"",3\n8,"阿","乙","",2,1,"\\"5\\"","\\"\\"",1\n9,"阿","丙",1,3,"","\\"\\"","\\"5\\"",2\n'
const GEO = JSON.stringify({ type: 'FeatureCollection', features: ([[1, '学堂'], [2, '磨坊'], [3, '磨坊']] as const).map(([id, name], i) => ({ type: 'Feature', properties: { id, name }, geometry: { type: 'Polygon', coordinates: [[[i, 0], [i + 0.5, 0], [i, 1], [i, 0]]] } })) })
const town = (more: Record<string, string> = {}) => ({ '镇.geojson': GEO, '镇-屋.csv': HOMES, '镇-人.csv': PEOPLE, ...more })
const all = async (q: TableQuery) => { const t = await q.tables(); return { homes: t.find((x) => x.count === 3 && /屋|建筑/.test(x.name))!, people: t.find((x) => /人/.test(x.name))! } }
const who = async (q: TableQuery, layer: string, id: string, role: string): Promise<string[]> => (await q.back({ kind: 'feature', layer, feature: id }, { role }))[0]?.rows.map((x) => x.name) ?? []

describe('分隔表', () => {
  it('两种转义各读一遍，选错得少的；格子原样，不转数字、不去空格、不拆数组', () => {
    const r = readDelimited(bytes('编号,名,族\n007," 甲 ","\\"4,5\\""\n8,"乙, 二","\\"\\""\n'))
    expect(r.how.escape).toBe('\\'); expect(r.rows).toEqual([{ 编号: '007', 名: ' 甲 ', 族: '"4,5"' }, { 编号: '8', 名: '乙, 二', 族: '""' }])
    expect(readDelimited(bytes('a;b\n"他说""好""";null\n')).rows).toEqual([{ a: '他说"好"', b: 'null' }])
  })
  it('重名、没名字的表头按位置区分；格数不齐的行报文件里的第几行，内容不丢', () => {
    const r = readDelimited(bytes('名,名,,值\n"两\n行",b,c,d\n短\n长,1,2,3,多\n'))
    expect(r.columns.map((c) => c.key)).toEqual(['名', '名（2）', '列 3', '值', '列 5']); expect(r.columns.map((c) => c.name)).toEqual(['名', '名', '', '值', ''])
    expect(r.bad).toEqual([{ line: 4, cells: 1 }, { line: 5, cells: 5 }]); expect(r.rows[2]!['列 5']).toBe('多')
  })
  it('不是 UTF-8 的写明按什么读的，不悄悄换成问号', () => { const r = readDelimited(new Uint8Array([0xc3, 0xfb, 0x2c, 0x61, 0x0a, 0xbc, 0xd7, 0x2c, 0x31])); expect([r.how.encoding, r.rows]).toEqual(['GB18030', [{ 名: '甲', a: '1' }]]) })
  it('带几何列的归 GDAL', () => { expect([hasGeometryColumn('id,WKT\n1,x'), hasGeometryColumn('id,形\n1,"POLYGON ((0 0,1 1,1 0,0 0))"'), hasGeometryColumn('id,名\n1,Point of view')]).toEqual([true, true, false]) })
})

describe('名字列看内容', () => {
  const rows = (n: number, f: (i: number) => Record<string, unknown>) => Array.from({ length: n }, (_, i) => f(i)), pick = (r: Record<string, unknown>[]) => guessedNaming(Object.keys(r[0]!), undefined, r).naming?.field
  it('一整列都是同一句的不当名字，往下找内容像名字的那一列', () => {
    expect(pick(rows(6, (i) => ({ 种类: i % 2 ? '店' : '庙', 色: `#a0b1c${i}`, lat: `4${i}.5`, 图: `i${i}.png`, 牌子: `第${i}家`, description: '点开看详情' })))).toBe('牌子')
    expect(pick(rows(6, (i) => ({ title: '同一个', label: `门${i}` })))).toBe('label')
  })
  it('说明全一样，只有一行多了逗号挤错一格：照样不当名字；不到九成一样的还是名字', () => {
    const csv = ['种类,lat,long,text,description', ...Array.from({ length: 40 }, (_, i) => `${i % 2 ? '店' : '庙'},4${i % 9}.5,-7${i % 9}.25,${i === 17 ? '第17家, 分号' : `第${i}家`},点开看详情`)].join('\n')
    const t: Record<string, unknown>[] = readDelimited(new TextEncoder().encode(csv)).rows, said = t.map((r) => r.description)
    expect([t.length, new Set(said).size, said.filter((x) => x === '点开看详情').length]).toEqual([40, 2, 39]); expect(pick(t)).toBe('text')
    expect(pick(rows(10, (i) => ({ name: i < 2 ? `别的${i}` : '民居', 牌子: `第${i}家` })))).toBe('name')
  })
  it('只有一行、名字只写了几个的照旧；编号、网址、长文、大半重复的都不算', () => {
    expect(pick([{ name: '独一份' }])).toBe('name'); expect(pick(rows(5, (i) => ({ name: i ? '' : '甲', 牌子: `第${i}家` })))).toBe('name')
    expect(pick(rows(5, (i) => ({ 号: String(i), 网: `https://a.b/${i}`, 文: `很长${i}`.repeat(40), 类: i % 2 ? '甲' : '乙' })))).toBeUndefined()
  })
})

describe('按形状认地点数据', () => {
  const raw = { 图: { title: '某城' }, corners: { top_left: [0, 100], bottom_right: [200, 0], order: 'xy' }, kinds: [{ id: 1, name: '店', icon: 'shop' }, { id: 2, name: '庙', icon: 'temple.svg' }], areas: [{ id: 10, name: '东区', shape: { type: 'Polygon', coordinates: [[[0, 0], [1, 0], [1, 1], [0, 0]]] } }], spots: [{ id: 5, name: '甲店', kind_type: 1, area_id: 10, x: 20, y: 90 }, { id: 6, name: '乙庙', kind_type: 2, area_id: null, x: 200, y: 0 }, { id: 7, name: '丙店', kind_type: 1, area_id: 10, x: 0, y: 100 }] }
  it('分类、区域、图幅和方向、别的编号列', () => {
    expect(hasPlaces(raw)).toBe(true)
    const r = readPlaces(raw), by = new Map(r.items.map((i) => [i.key, i])), pts = r.objects.get('spots')!.map((o) => (o.value as { geometry: { coordinates: number[] } }).geometry.coordinates)
    expect(pts).toEqual([[20, 10], [200, 100], [0, 0]]); expect(by.get('spots')!.detail.pixelFrame).toEqual({ width: 200, height: 100 })
    expect(by.get('spots')!.detail.category).toMatchObject({ field: 'kind_type', list: [{ id: '1', name: '店', icon: 'shop' }, { id: '2', name: '庙' }] })
    expect(by.get('spots')!.detail.refs).toEqual([{ col: 'area_id', to: 'areas', role: 'area_id', back: 'spots（area_id）' }])
    expect((r.objects.get('areas')![0]!.value as { geometry: { type: string } }).geometry.type).toBe('Polygon'); expect(r.root.title).toBe('某城')
  })
  it('两个角横竖都反着写：只说明上面大下面小，不左右翻', () => { const r = readPlaces({ box: { topLeft: [100, 100], bottomRight: [0, 0] }, marks: { 甲: [{ name: 'a', lat: 90, lon: 10 }], 乙: [{ name: 'b', lat: 0, lon: 100 }] } }); expect(r.objects.get('marks')!.map((o) => (o.value as { geometry: { coordinates: number[] } }).geometry.coordinates)).toEqual([[10, 10], [100, 100]]) })
  it('名字列的叫法认不出：照内容认，地点照样上图；只带坐标和数字、状态字的数据表不当地图', () => {
    const raw = { 楼: [{ 去处: '听雨楼', x: 1, y: 2, desc: '临河的三层木楼，檐下常年挂着雨帘，掌柜不爱说话。' }, { 去处: '铁匠铺', x: 3, y: 4, desc: '炉火整夜不灭，门口堆着没人来取的犁头和马掌。' }] }
    expect(hasPlaces(raw)).toBe(true)
    expect(readPlaces(raw).items[0]!.detail.naming).toMatchObject({ field: '去处' })
    expect(hasPlaces({ samples: [{ x: 1, y: 2, v: 3 }, { x: 2, y: 5, v: 1 }] })).toBe(false)
    expect(hasPlaces({ samples: [1, 2, 3, 4, 5].map((x) => ({ x, y: x, 状态: '正常' })) })).toBe(false)
    expect(hasPlaces({ samples: [1, 2, 3].map((x) => ({ x, y: x, 代号: `F0${x}`, v: x })) })).toBe(false)
  })
  it('名字带问号句号、分组里只有一个地点、类目排在前面：照样认出名字列', () => {
    const spot = (去处: string, 类目: string, x: number) => ({ 类目, 编码: `spot-${x}-x`, 去处, x, y: x })
    const raw = { kinds: [{ id: '客舍', color: '#111' }, { id: '水源', color: '#222' }], marks: { 东: [spot('谁的塔？', '客舍', 1), spot('Lt. Mower', '客舍', 2), spot('Delamain No. 21', '水源', 3)], 西: [spot('老井', '水源', 4)] } }
    const read = readPlaces(raw), item = read.items.find((i) => i.key === 'marks')!
    expect(item.detail.naming).toMatchObject({ field: '去处' })
    expect(item.count).toBe(4)
  })
  it('不到两行、像分类、随机编号：不当名字，状态表、单行表不变成地图', () => {
    expect(hasPlaces({ shapes: [{ shape: 'rectangle', x: 1, y: 2 }] })).toBe(false)
    expect(hasPlaces({ walls: Array.from({ length: 12 }, (_, i) => ({ x: i, y: i, state: i % 2 ? 'ok' : 'bad' })) })).toBe(false)
    expect(hasPlaces({ tiles: [{ x: 1, y: 2, ref: 'aB3dE6gH9jK2mN5p' }, { x: 3, y: 4, ref: 'qR8sT1uV4wX7yZ0a' }] })).toBe(false)
  })
  it('底图怎么摆的那一组不为它放笔记', () => {
    const r = readPlaces({ layers: [{ name: '地面', image: 'a.png', at: [[0, 0], [9, 9]] }, { name: '地下', image: 'b.png' }], list: [{ title: 'a', x: 1, y: 2 }] })
    expect(r.items.find((i) => i.key === 'layers')!.detail.usedAsCategory).toBe(true)
  })
  it('没写图幅：标明方向没写', () => { const r = readPlaces({ list: [{ title: 'a', x: 1, y: 2 }, { title: 'b', x: 3, y: 4 }] }); expect(r.items[0]!.detail.direction).toBe('unknown'); expect(r.problems.join()).toMatch(/没写图幅/) })
  it('列名和表名要对得上，光取值找得到不算', () => { expect([columnNames('region_id', 'regions'), columnNames('parentRegionId', 'regions'), columnNames('category_id', 'categories'), columnNames('strength', 'regions'), columnNames('region', 'regions'), columnNames('order_id', 'regions')]).toEqual([true, true, true, false, false, false]) })
  it('写着完整瓦片网址的是在线底图，级别照写的用；没写网站的不替它补', () => {
    const r = readPlaces({ ...raw, conf: { sets: [{ name: '日', pattern: 'https://t.example/{z}/{y}/{x}.jpg', min_zoom: 3, max_zoom: 7 }, { name: '夜', pattern: 'https://t.example/n/{z}/{x}/{-y}.png' }, { pattern: 'tiles/{z}/{x}/{y}.png' }] } }), pics = r.items.filter((i) => i.what === 'picture')
    expect(pics.map((i) => [i.name, (i.detail.service as { minzoom: number }).minzoom, (i.detail.service as { maxzoom: number }).maxzoom, (i.detail.service as { scheme: string }).scheme])).toEqual([['日', 3, 7, 'xyz'], ['夜', 0, 30, 'tms']])
    expect(pics.map((i) => [i.problems, i.detail.baseOrder])).toEqual([[undefined, undefined], [undefined, undefined]]); expect(r.problems.join()).toMatch(/底图网址不完整/); expect(r.problems.join()).toMatch(/没写署名/); expect(r.items.some((i) => i.key === 'conf.sets')).toBe(false)
  })
  it('没有名字、没有坐标列的：不认识；一行行的记录能当表', () => { expect([hasPlaces({ A: ['名', [1, 2], 3], B: ['名', [3, 4], 5] }), recordRows({ A: ['名', [1, 2], 3] }).length, recordRows({ v: 1, 列: [{ 号: 1, 名: 'a' }, { 号: 2, 名: 'b' }] }).length, recordRows({ 设置: { a: 1 } }).length]).toEqual([false, 0, 1, 0]) })
  it('图标：可以不写扩展名、大小写不计较；同名的地点不算图标', () => { const f = (name: string) => ({ name, path: `图/${name}` }) as OriginalFile; expect(placeImages({ ...raw, bg: '底.png', spots: [{ ...raw.spots[0], name: 'bar', note: '看 门牌.PNG' }] }, ['Shop.svg', 'temple.svg', 'bar.svg', '门牌.png', '底.png', '无关.png'].map(f))).toEqual(['图/Shop.svg', '图/temple.svg', '图/门牌.png']) })
})

describe('说明里的词条、地点自带的链接', () => {
  it('去括号只管显示', () => { expect(wikiTargets({ 说明: '在 [[北门 (旧)#史|北门]]，近[[集市]]', _x: '[[不看]]' })).toEqual(['北门 (旧)', '集市']); expect(plainWiki('在 [[北门 (旧)|北门]]，近[[集市]]')).toBe('在 北门，近集市') })
  it('链接名：有页面名只认页面名', () => { expect([linkedNames({ link: '显示', _page: '页面' }), linkedNames({ article: '甲', link: 'https://a.b' })]).toEqual([['页面'], ['甲']]) })
  it('同一种网址写法整批核对：编号都找得到、过半标题就是目标名，才算', () => {
    const row = (id: string, name: string, links: Array<[string, string]>) => ({ id, name, value: { links: links.map(([title, q]) => ({ title, url: `https://e.example/m?at=${q}` })) } })
    const ok = [row('1', '甲', [['乙', '2'], ['这里', '3']]), row('2', '乙', [['丙', '3']]), row('3', '丙', [])]
    expect(urlLinks(ok)).toEqual([{ from: 0, to: 1 }, { from: 0, to: 2 }, { from: 1, to: 2 }])
    const many = [row('0', '总', Array.from({ length: 19 }, (_, i): [string, string] => [`店${i + 1}`, String(i + 1)])), ...Array.from({ length: 19 }, (_, i) => row(String(i + 1), `店${i + 1}`, []))]
    // 断了一条（二十条里）：其余照认，断的那条是普通网址；断得多了整批都不认
    expect(urlLinks([...many, row('99', '尾', [['没了', '404']])])).toHaveLength(19); expect(urlLinks([...many, row('99', '尾', [['没了', '404'], ['没了', '405'], ['没了', '406']])])).toEqual([])
    expect(urlLinks([...ok, row('4', '丁', [['戊', '99']])])).toEqual([]); expect(urlLinks([row('1', '甲', [['第二页', '2']]), row('2', '乙', [])])).toEqual([])
  })
})

describe('一座城：地点、两份分开的表', () => {
  it('建筑挂上地点，人跟着走；居住、工作、上学两头都查得到，从地点那头查也一样；数值列不连', async () => {
    const b = bench(), r = await b.bring({}, town()), q = b.query(() => r.map), { homes, people } = await all(q)
    expect([r.plan.maps.length, r.view.problems]).toEqual([1, []]); expect(readSources(r.map).problems).toEqual([])
    expect(await who(q, homes.layer, '2', '镇-人（住的屋）')).toEqual(['阿 甲', '阿 乙']); expect(await who(q, homes.layer, '1', '镇-人（工作的屋）')).toEqual(['阿 甲', '阿 丙'])
    const out = await q.out({ kind: 'feature', layer: people.layer, feature: '8' }); expect(out.map((x) => [x.role, x.to?.name])).toEqual([['住的屋', '磨坊'], ['上学的屋', '学堂']])
    const place = out[0]!.to!.places[0]!; expect((await q.back(place, { role: '镇-人（住的屋）' }))[0]!.total).toBe(2)
  })
  it('改一格，两头同时变；撤回去和原来一字不差；删掉的不再出现', async () => {
    const b = bench(), r = await b.bring({}, town()); let map: Doc = r.map
    const q = b.query(() => map), { homes, people } = await all(q), before = JSON.stringify(map)
    map = setFeatureProps(map, people.layer, ['8'], { 住的屋: '3' })
    expect([await who(q, homes.layer, '2', '镇-人（住的屋）'), await who(q, homes.layer, '3', '镇-人（住的屋）')]).toEqual([['阿 甲'], ['阿 乙', '阿 丙']])
    expect((await q.row({ kind: 'feature', layer: people.layer, feature: '8' }))!.edited).toEqual(['住的屋'])
    map = resetFeatureProp(map, people.layer, '8', '住的屋'); expect(JSON.stringify(map)).toBe(before)
    map = deleteFeatures(map, people.layer, ['7']); expect(await who(q, homes.layer, '2', '镇-人（住的屋）')).toEqual(['阿 乙'])
    map = setFeatureProps(map, people.layer, ['8'], { 工作的屋: '77' }); expect((await q.out({ kind: 'feature', layer: people.layer, feature: '8' })).find((x) => x.role === '工作的屋')).toMatchObject({ to: null, missing: '77' })
  })
  it('在表里改了建筑，图上那个地点挂着的资料跟着变', async () => {
    const b = bench(), r = await b.bring({}, town()), { homes } = await all(b.query(() => r.map)), map = setFeatureProps(r.map, homes.layer, ['1'], { name: '新学堂' }), docs = readSources(map).sources, host = docs.find((s) => s.reader === 'geojson')!, l = await b.svc.withItem(await b.svc.open(host, docs), 'features')
    const f = sourceViews(host, l, [], () => ({ width: 10, height: 10 }), undefined, (s, x) => liveExtra(docs, s, x))[0]!.features
    expect(f.map((x) => x.extra?.[0]?.value.name)).toEqual(['新学堂', '磨坊', '磨坊'])
  })
  it('JSON 和同名分隔表是同一批：只建分隔表那一套，JSON 默认不勾、写明多了哪几列', async () => {
    const json = JSON.stringify({ buildings: [{ id: 1, name: '学堂', 开门: 9 }, { id: 2, name: '磨坊', 开门: null }, { id: 3, name: '磨坊', 层数: 2 }] })
    const b = bench(), r = await b.bring({}, { '镇.geojson': GEO, '镇.json': json, '镇-屋.csv': 'id,name,开门\n1,学堂,"9"\n2,磨坊,7\n3,磨坊,\n' }), q = b.query(() => r.map)
    expect((await q.tables()).map((x) => [x.name, x.count])).toEqual([['镇-屋', 3]])
    const doc = r.a.docs.find((d) => d.name === '镇.json')!
    expect(r.a.relations!.twins).toEqual([{ source: doc.id, item: 'buildings', file: '镇-屋.csv', extra: ['层数'] }])
    expect(planTables(r.a, r.plan).map((t) => [t.name, t.on, t.bring, t.note])).toEqual([['buildings', false, true, '和《镇-屋.csv》是同一批，多了 层数'], ['镇-屋', true, false, '3 个都对上了']])
  })
  it('和地图一起选的、对不上任何地点的表：照样导入，挂在这张图上，不多出地图', async () => { const b = bench(), r = await b.bring({}, town({ '酒水单.csv': '名称,价格\n麦酒,4\n' })), t = await b.query(() => r.map).tables(); expect([r.plan.maps.length, t.length]).toEqual([1, 3]); expect(t.find((x) => x.name === '酒水单')!.scene).toBe(String((r.map.scenes as Doc[])[0]!._id)) })
  it('只有表：不建地图，各自独立；存了重开还在', async () => {
    const b = bench(), r = await b.bring({}, { '甲.csv': 'id,name\n1,a\n', '乙.csv': 'a_id,v\n1,x\n1,y\n' }); let map = JSON.parse(JSON.stringify(r.map)) as Doc
    const q = b.query(() => map), t = await q.tables(), left = t.find((x) => x.name === '乙')!, right = t.find((x) => x.name === '甲')!
    expect([r.plan.maps, r.plan.atlases, readSources(map).sources.map((s) => s.uses)]).toEqual([[], [], [[{ as: 'table' }], [{ as: 'table' }]]]); expect(await q.out({ kind: 'feature', layer: left.layer, feature: '#0' })).toEqual([])
    map = setTableRef(map, left.source, left.item, 'a_id', { source: right.source, item: right.item })
    expect((await q.back({ kind: 'feature', layer: right.layer, feature: '1' })).map((g) => [g.role, g.total])).toEqual([['乙（a_id）', 2]])
    map = setLayerSettings(map, [{ source: left.source, item: left.item, use: 'table::' }], { label: '新名' }); expect((readSources(map).sources.find((s) => s.id === left.source)!.view.rows as Doc).refs).toHaveLength(1)
    map = setTableRef(map, left.source, left.item, 'a_id', null); expect(await q.back({ kind: 'feature', layer: right.layer, feature: '1' })).toEqual([])
  })
  it('按条件找、排序、翻页；改过的按改过以后的算', async () => {
    const b = bench(), r = await b.bring({}, town()); let map: Doc = r.map
    const q = b.query(() => map), { people } = await all(q), ids = async (x: Parameters<TableQuery['rows']>[1]) => (await q.rows(people, x)).rows.map((y) => y.ref.feature)
    expect(await ids({ sort: [{ col: 'strength', desc: true }] })).toEqual(['7', '9', '8']); expect(await ids({ filter: [{ col: '工作的屋', is: '1' }] })).toEqual(['7', '9']); expect(await ids({ text: '乙' })).toEqual(['8']); expect(await ids({ offset: 1, limit: 1 })).toEqual(['8'])
    map = setFeatureProps(map, people.layer, ['7'], { lastName: '乙二' }); expect(await ids({ text: '乙' })).toEqual(['7', '8'])
  })
  it('限知：图上那个地点没给看，它的资料、名字、数目都不露', async () => {
    const b = bench(), r = await b.bring({}, town()), open = b.query(() => r.map), { homes, people } = await all(open), place = (await open.row({ kind: 'feature', layer: homes.layer, feature: '1' }))!.places[0]!
    const q = b.query(() => r.map, { hidden: () => new Set([`${place.layer}/${place.feature}`]) })
    expect(await q.row({ kind: 'feature', layer: homes.layer, feature: '1' })).toBeNull(); expect((await q.rows(homes)).total).toBe(2); expect((await q.out({ kind: 'feature', layer: people.layer, feature: '7' })).map((x) => x.role)).toEqual(['住的屋'])
  })
})

describe('以前当数据列着、没有位置的列表', () => {
  it('也算表：找得到、改得了，编号还是原来那个', async () => {
    const b = bench(), r = await b.bring({}, town()), d = readSources(r.map).sources.find((s) => /人/.test(s.name))!, scene = d.uses[0]!.scene!
    const old = { ...r.map, sources: (r.map.sources as SourceDoc[]).map((s) => (s.id === d.id ? { ...s, uses: [{ as: 'data', scene }] } : s)) } as Doc, t = (await b.query(() => old).tables()).find((x) => x.source === d.id)!
    expect([t.count, t.scene, t.layer.includes('table')]).toEqual([3, scene, false]); expect((await b.query(() => old).row({ kind: 'feature', layer: t.layer, feature: '8' }))!.name).toBe('阿 乙')
  })
})

describe('后来补的表放到已经有的图上', () => {
  it('和图上的地点核对，对得上就挂上；地点编号不变，路径撞了换个名字，同样的内容不重复加', async () => {
    const b = bench(), r = await b.bring({}, { '镇.geojson': GEO }), host = readSources(r.map).sources[0]!, l = await b.svc.open(host, [host]), a = await b.analyze({ '镇-屋.csv': HOMES, '镇-人.csv': PEOPLE })
    const vals = async (x: typeof l, k: string) => (await b.svc.withItem(x, k)).objects.get(k)!, got = await joinExisting(a, a.docs, [{ doc: host, items: l.items, read: async (k) => (await vals(l, k)).map((o) => o.value) }], async (id, k) => (await vals(a.loaded[id]!, k)).map((o) => o.value))
    const homes = a.docs.find((d) => /屋/.test(d.name))!, people = a.docs.find((d) => /人/.test(d.name))!; expect([got.pairs, [...got.matched.keys()]]).toEqual([[{ from: homes.id, to: host.id }], [homes.id]])
    const next = handTo(host, homes.files, [{ ...homes.files[0]!, hash: '别的' }]); expect(next.deps).toEqual(['镇-屋（2）.csv']); expect(handTo(next, homes.files, [])).toBe(next)
    const scene = host.uses[0]!.scene!, map = { ...r.map, sources: [next, ...withLinks([homes, people], chosenLinks(a.relations!.links!)).map((d) => ({ ...d, uses: [{ as: 'table', scene }] }))] } as Doc, again = await b.svc.open(next, readSources(map).sources, { build: true })
    expect((await vals(again, 'features')).map((o) => o.id)).toEqual((await vals(l, 'features')).map((o) => o.id))
    const q = b.query(() => map), t = await all(q); expect((await q.row({ kind: 'feature', layer: t.homes.layer, feature: '1' }))!.places).toHaveLength(1); expect(await who(q, t.homes.layer, '2', '镇-人（住的屋）')).toEqual(['阿 甲', '阿 乙'])
  })
  it('毫不相干的表：不挂', async () => {
    const b = bench(), r = await b.bring({}, { '镇.geojson': GEO }), host = readSources(r.map).sources[0]!, l = await b.svc.withItem(await b.svc.open(host, [host]), 'features'), a = await b.analyze({ '酒水单.csv': '名称,价格\n麦酒,4\n葡萄酒,10\n白水,0\n' })
    expect((await joinExisting(a, a.docs, [{ doc: host, items: l.items, read: async (k) => l.objects.get(k)!.map((o) => o.value) }], async (id, k) => (await b.svc.withItem(a.loaded[id]!, k)).objects.get(k)!.map((o) => o.value))).pairs).toEqual([])
  })
})

describe('名字里的词条括号', () => {
  it('显示去掉，原文留着：地点、关系里的名字都是', async () => {
    const b = bench(), r = await b.bring({}, { '图.geojson': GEO.replace('学堂', '[[Murdag|老穆]]') }), s = readSources(r.map).sources[0]!, l = await b.svc.withItem(await b.svc.open(s, [s]), 'features'), v = sourceViews(s, l, [], () => ({ width: 10, height: 10 }))[0]!
    expect([featureName(v, v.features[0]!), nameText(v, v.features[0]!)]).toEqual(['老穆', '[[Murdag|老穆]]']); const row = (await b.query(() => r.map).row({ kind: 'feature', layer: v.id, feature: v.features[0]!.id }))!; expect([row.name, row.values.name]).toEqual(['老穆', '[[Murdag|老穆]]'])
  })
})

describe('存档里跟着走', () => {
  const noted = (map: Doc, source: string, scene: string): Doc => ({ ...map, scenes: (map.scenes as Doc[]).map((s) => (s._id === scene ? { ...s, journal: 'N' } : s)), journal: [{ _id: 'N', name: '名册', pages: [{ _id: 'P', name: '页', type: 'text', flags: { 'trpg-assistant': { entries: ['开头', { type: 'trpgTable', source, item: 'rows', cols: ['firstName'] }] } } }] }] })
  /** 一张图：地点挂着笔记甲（只在这）、乙（图上也挂着别的图），一行人物连着地点和一个人；另一篇笔记里放着人物表；单独导入的表有一列指着人物表。 */
  async function full() {
    const b = bench(), r = await b.bring({}, town()), more = await b.bring(r.map, { '薪水.csv': '人,钱\n7,3\n' }), scene = String((more.map.scenes as Doc[])[0]!._id), q = b.query(() => more.map), t = await q.tables(), pay = t.find((x) => x.name === '薪水')!, people = t.find((x) => /人/.test(x.name))!, homes = t.find((x) => /屋/.test(x.name))!
    const place = (await q.row({ kind: 'feature', layer: homes.layer, feature: '1' }))!.places[0]!, row = { kind: 'feature', layer: people.layer, feature: '7' }, other = { kind: 'scene', scene: 'OTHER' }, page = (id: string, entries: unknown[]) => ({ _id: id, name: id, type: 'text', flags: { 'trpg-assistant': { entries } } })
    const base = setTableRef(more.map, pay.source, 'rows', '人', { source: people.source, item: 'rows' })
    const map: Doc = { ...setFeatureProps(base, place.layer, [place.feature], { note: ['甲', '乙'] }), scenes: [...base.scenes as Doc[], { _id: 'OTHER', name: '别的图', levels: [], journal: '乙' }],
      journal: [{ _id: '甲', name: '甲', pages: [page('a', ['一'])] }, { _id: '乙', name: '乙', pages: [page('b', ['二'])] }, { _id: '丙', name: '丙', pages: [page('c1', ['前', { type: 'trpgTable', source: people.source, item: 'rows' }, '后']), page('c2', ['第二页'])] }],
      relLinks: [{ type: 'entity', holder: { kind: 'actor', actor: 'X' }, to: place, say: '一' }, { type: 'entity', holder: row, to: other }, { type: 'entity', holder: { kind: 'actor', actor: 'X' }, to: other, say: '留' }], noteLinks: [{ holder: row, note: '丙', page: 'c2' }, { holder: { kind: 'actor', actor: 'X' }, note: '甲' }] }
    return { b, map, scene, pay, people, homes, place, row }
  }
  it('删地图：跟着它的表、断开的关联、挂接、笔记里那一块、别的表指着它的列都没了；单独导入的表和别的内容不动', async () => {
    const { b, map, scene, pay, people, homes, place } = await full(), now = deleteScene(map, scene).map, text = JSON.stringify(now)
    for (const gone of [scene, people.source, homes.source, place.layer]) expect(text).not.toContain(gone)
    expect((await b.query(() => now).tables()).map((t) => t.source)).toEqual([pay.source]); expect((now.relLinks as Doc[]).map((l) => l.say)).toEqual(['留']); expect(now.noteLinks).toEqual([{ holder: { kind: 'actor', actor: 'X' }, note: '甲' }])
    expect((now.journal as Doc[]).map((j) => j._id)).toEqual(['甲', '乙', '丙']); expect(JSON.stringify((now.journal as Doc[])[2])).toBe(JSON.stringify((map.journal as Doc[])[2]).replace(/,\{"type":"trpgTable"[^}]*\}/, ''))
  })
  it('上面的笔记也删：只删没放在别处的；只挂了一页的只删那一页；删之前问得到会动什么', async () => {
    const { map, scene } = await full(), alone = { ...map, noteLinks: [(map.noteLinks as Doc[])[0]] }, now = deleteScene(alone, scene, { withNotes: true }).map
    expect((now.journal as Doc[]).map((j) => [j._id, (j.pages as Doc[]).map((p) => p._id)])).toEqual([['乙', ['b']], ['丙', ['c1']]])
    expect((deleteScene(map, scene, { withNotes: true }).map.journal as Doc[]).map((j) => j._id)).toEqual(['甲', '乙', '丙']) // 甲还挂在一个人身上
    const loss = lossOf(alone, deleteScene(alone, scene).map); expect([loss.rels, loss.notes.map((n) => [n.name, n.elsewhere]), loss.tableNotes.map((n) => n.page), loss.sources.length]).toEqual([2, [['甲', false], ['乙', true], ['c2', false]], ['c1'], 3])
  })
  it('地点文件还放在别的地图上：表不删，改跟着那张图；连那张一起删就都没了', async () => {
    const { b, map, scene, people } = await full(), two = { ...map, sources: (map.sources as SourceDoc[]).map((s) => (s.reader === 'geojson' ? { ...s, uses: [...s.uses, { as: 'data', scene: 'OTHER' }] } : s)) }, now = deleteScene(two, scene).map
    expect((await b.query(() => now).tables()).find((t) => t.source === people.source)?.scene).toBe('OTHER'); expect(notesWithTable(now.journal, people.source)).toHaveLength(1)
    expect(JSON.stringify(deleteScene(now, 'OTHER').map)).not.toContain(people.source)
  })
  it('删表里的一行、删地点：两头断开，挂接去掉；撤销只还动过的几处，期间别的改动留着', async () => {
    const { map, people, place, row } = await full(), next = deleteFeatures(deleteFeatures(map, people.layer, ['7']), place.layer, [place.feature]), d = cutDead(map, next, deadBetween(map, next), { withNotes: true })
    expect((d.map.relLinks as Doc[]).map((l) => l.say)).toEqual(['留']); expect(d.map.noteLinks).toHaveLength(1); expect((d.map.journal as Doc[]).map((j) => (j.pages as Doc[]).map((p) => p._id))).toEqual([['a'], ['b'], ['c1']])
    expect(JSON.stringify(swapCut(d.map, d.patch!, 'before'))).toBe(JSON.stringify(next)); expect(aliveIn(map)(row as never)).toBe(true)
    const busy = { ...d.map, relLinks: [...d.map.relLinks as Doc[], { 新的: 1 }], journal: (d.map.journal as Doc[]).map((j) => (j._id === '丙' ? { ...j, name: '改名' } : j)) }, back = swapCut(busy, d.patch!, 'before')
    expect(back.relLinks).toHaveLength(4); expect((back.journal as Doc[]).find((j) => j._id === '丙')).toMatchObject({ name: '改名', pages: [{ _id: 'c1' }, { _id: 'c2' }] })
  })
  it('彻底删人物：他和他身上东西的关联、挂接都断开', async () => {
    const { map } = await full(), who = { ...map, relLinks: [...map.relLinks as Doc[], { type: 'entity', holder: { kind: 'item', actor: 'X', item: 'i' }, to: { kind: 'scene', scene: 'OTHER' } }] }, d = cutDead(who, who, deadBetween(who, who, [{ kind: 'actor', actor: 'X' }]))
    expect(JSON.stringify([d.map.relLinks, d.map.noteLinks])).not.toContain('"X"'); expect(d.map.relLinks).toHaveLength(1); expect(JSON.stringify(swapCut(d.map, d.patch!, 'before'))).toBe(JSON.stringify(who))
  })
  it('笔记里的表块：原样进出，不当正文字，删表前列得出来', () => {
    const block = { type: 'trpgTable', source: 'S', item: 'rows', cols: ['a'], filter: [{ col: 'a', has: 'x' }], sort: [{ col: 'a', desc: true }] }
    expect(readTableBlock(block)).toEqual(block); expect(readTableBlock({ type: 'trpgTable', item: 'rows' })).toBeNull(); expect(docToEntries(entriesToDoc(['甲', block, '乙']))).toEqual(['甲', block, '乙']); expect(entriesText(['甲', block])).toBe('甲')
    expect(notesWithTable([{ _id: 'N', name: '名', pages: [{ _id: 'P', flags: { 'trpg-assistant': { entries: [{ type: 'inset', entries: [block] }] } } }] }], 'S')).toEqual([{ note: 'N', name: '名', page: 'P' }])
  })
  it('复制一张图、导出再放进来：表、笔记里的块、用户指定的列、关系都接在新的一份上；笔记里放着的独立表一起带走', async () => {
    const b = bench(), r = await b.bring({}, town()), more = await b.bring(r.map, { '薪水.csv': '人,钱\n7,3\n8,4\n' }), scene = String((more.map.scenes as Doc[])[0]!._id), q0 = b.query(() => more.map), t0 = await q0.tables(), pay = t0.find((t) => t.name === '薪水')!, folk = t0.find((t) => /人/.test(t.name))!
    const map = setFeatureProps(noted(setTableRef(more.map, pay.source, 'rows', '人', { source: folk.source, item: 'rows' }), pay.source, scene), folk.layer, ['8'], { 住的屋: '3' })
    const cut = docsOfMap(map, scene)!; expect(cut.sources).toHaveLength(4)
    let n = 0
    const placed = placeCopies([{ map: scene, version: 'v', docs: cut }], { atlas: 'A', parent: null }, [], () => `n${++n}`)[0]!.docs, copy: Doc = { scenes: [placed.scene], sources: placed.sources, journal: placed.notes }
    const q = b.query(() => copy), t = await q.tables(), p2 = t.find((x) => x.name === '薪水')!, f2 = t.find((x) => /人/.test(x.name))!, h2 = t.find((x) => /屋/.test(x.name))!
    expect(readSources(copy).problems).toEqual([]); expect([p2.source === pay.source, p2.scene, f2.scene]).toEqual([false, null, String(placed.scene._id)])
    expect(notesWithTable(placed.notes, p2.source)).toHaveLength(1); expect((await q.back({ kind: 'feature', layer: f2.layer, feature: '7' })).map((g) => g.role)).toEqual(['薪水（人）'])
    expect(await who(q, h2.layer, '3', '镇-人（住的屋）')).toEqual(['阿 乙', '阿 丙']); expect((await q.row({ kind: 'feature', layer: h2.layer, feature: '1' }))!.places).toHaveLength(1)
    const pick = (notes: boolean) => (sliceForExport(map, [{ id: scene, base: true, notes, state: false }], () => undefined).block.sources as SourceDoc[]).map((s) => s.name)
    expect([pick(true).includes('薪水.csv'), pick(false).includes('薪水.csv')]).toEqual([true, false])
    // 同一批里两张图各放一份：两份互不串
    const two: Doc = { scenes: [...map.scenes as Doc[], placed.scene], sources: [...map.sources as Doc[], ...placed.sources], journal: [] }, both = b.query(() => two)
    expect([(await who(both, h2.layer, '3', '镇-人（住的屋）')).length, (await who(both, t0.find((x) => /屋/.test(x.name))!.layer, '3', '镇-人（住的屋）')).length]).toEqual([2, 2])
  })
  it('表里的一行挂着笔记、连着地点（哪头记着都算）：复制以后都接在新的一份上', async () => {
    const b = bench(), r = await b.bring({}, town()), scene = String((r.map.scenes as Doc[])[0]!._id), q = b.query(() => r.map), { homes, people } = await all(q), place = (await q.row({ kind: 'feature', layer: homes.layer, feature: '1' }))!.places[0]!
    const row = (feature: string) => ({ kind: 'feature', layer: people.layer, feature }), base = noted(r.map, people.source, scene)
    const map: Doc = { ...base, relLinks: [{ type: 'entity', holder: row('7'), to: place, say: '一' }, { type: 'entity', holder: place, to: row('8'), say: '二' }, { type: 'entity', holder: row('9'), to: { kind: 'actor', actor: 'X' }, say: '三' }], noteLinks: [{ holder: row('9'), note: 'N' }] }
    const cut = docsOfMap(map, scene)!; expect([cut.links?.rels.length, cut.links?.notes.length]).toEqual([3, 1])
    let n = 0
    const placed = placeCopies([{ map: scene, version: 'v', docs: cut }], { atlas: 'A', parent: null }, [], () => `n${++n}`)[0]!.docs, text = JSON.stringify(placed.links), layers = (await b.query(() => ({ scenes: [placed.scene], sources: placed.sources })).tables()).map((t) => t.layer)
    for (const old of [people.source, homes.source, scene, place.layer]) expect(text).not.toContain(old)
    expect(placed.links!.rels.filter((l) => layers.some((x) => JSON.stringify(l).includes(x)))).toHaveLength(3); expect(layers.some((x) => JSON.stringify(placed.links!.notes).includes(x))).toBe(true)
  })
  it('带走一张图：笔记里放着的独立表，它那几行上的笔记、关联也带上', async () => {
    const b = bench(), r = await b.bring({}, town()), more = await b.bring(r.map, { '薪水.csv': 'id,钱\n1,3\n' }), scene = String((more.map.scenes as Doc[])[0]!._id), pay = (await b.query(() => more.map).tables()).find((t) => t.name === '薪水')!, line = { kind: 'feature', layer: pay.layer, feature: '1' }
    const base = noted(more.map, pay.source, scene), map: Doc = { ...base, journal: [...base.journal as Doc[], { _id: 'M', name: '另一篇', pages: [{ _id: 'Q', name: '页', type: 'text' }] }], relLinks: [{ type: 'entity', holder: line, to: { kind: 'actor', actor: 'X' }, say: '一' }], noteLinks: [{ holder: line, note: 'M' }] }
    const cut = docsOfMap(map, scene)!; expect([cut.notes.map((x) => x._id), cut.links?.rels.length, cut.links?.notes.length]).toEqual([['N', 'M'], 1, 1])
  })
  it('换一份换了行序的表：挂着的东西跟着行走，地点和关系接着认；笔记里的块改认新文件', async () => {
    const b = bench(), r = await b.bring({}, town()), scene = String((r.map.scenes as Doc[])[0]!._id), { homes, people } = await all(b.query(() => r.map)), map = noted(setFeatureProps(r.map, homes.layer, ['1'], { note: ['N'], name: '改名' }), homes.source, scene)
    const a = await b.analyze({ '新.csv': 'id,name,层数\n3,磨坊,1\n1,学堂,2\n2,磨坊,1\n' }), old = readSources(map).sources.find((s) => s.id === homes.source)!, neu = a.docs[0]!
    const facts = async (d: SourceDoc, list: SourceDoc[]) => { const l = await b.svc.withItem(await b.svc.open(d, list), 'rows'); return [{ key: 'rows', kind: 'attributes', size: null, objects: l.objects.get('rows')!.map((o) => objectFact(o, 'name', false)) }] }
    const n = await facts(neu, a.docs), plan = planReplace(heldObjects(map, old, old.uses[0]!), await facts(old, readSources(map).sources), n)
    expect(plan.matched).toEqual({ '["rows","1"]': '1' })
    const now = replaceData(map, { source: old.id, use: 'table::' }, a.docs.map((d) => ({ ...d, uses: [] })), carryOver(old, plan, defaultDecisions(plan), () => new Set(n[0]!.objects.map((o) => o.id)), () => undefined, () => 'x'), ['rows']).map
    const docs = readSources(now).sources, host = docs.find((s) => s.reader === 'geojson')!; expect(readSources(now).problems).toEqual([]); await b.svc.open(host, docs, { build: true })
    const q = b.query(() => now), t = (await q.tables()).find((x) => x.source === neu.id)!, row = (await q.row({ kind: 'feature', layer: t.layer, feature: '1' }))!
    expect([row.name, row.values['层数'], row.places.length, t.scene]).toEqual(['改名', '2', 1, scene]); expect(await who(q, t.layer, '2', '镇-人（住的屋）')).toEqual(['阿 甲', '阿 乙']); expect(notesWithTable(now.journal, neu.id)).toHaveLength(1); expect(people.source).toBeTruthy()
  })
  it('以前导入的存档：读出来的来源和视图一字不变，不多出表', async () => {
    const b = bench(), r = await b.bring({}, { '镇.geojson': GEO }), old = JSON.parse(JSON.stringify(r.map)) as Doc, s = readSources(old).sources[0]!
    expect(await b.query(() => old).tables()).toEqual([])
    expect(s.open).toEqual({}); expect(JSON.stringify(readSources(old).sources)).toBe(JSON.stringify(old.sources)); expect(tableViews(s, await b.svc.open(s, [s]))).toEqual([])
  })
})

describe('上下翻过来', () => {
  const raw = { bounds: [[0, 0], [200, 100]], spots: [{ id: 1, name: '甲', x: 20, y: 10 }, { id: 2, name: '乙', x: 40, y: 70 }] }
  const ys = async (b: ReturnType<typeof bench>, map: unknown): Promise<number[]> => { const s = readSources(map).sources[0]!, l = await b.svc.withItem(await b.svc.open(s, [s]), 'spots'); return sourceViews(s, l, [], () => ({ width: 400, height: 200 }))[0]!.features.map((f) => (f.geometry as { coordinates: number[] }).coordinates[1]!) }
  it('图幅写了、没写哪边朝上的才给选；翻了只翻画的位置，原件不动；用户挪过的点不跟着翻；没写的照旧', async () => {
    const b = bench(), r = await b.bring({}, { '城.json': JSON.stringify(raw) }), [flip] = flipsOf(r.a, r.plan)
    expect([flip!.frame, flip!.flipped, flip!.why]).toEqual([{ width: 200, height: 100 }, false, ''])
    const on = setFlip(r.plan, flip!, true)
    expect(flipsOf(r.a, on)[0]!.flipped).toBe(true); expect(setFlip(on, flip!, false).puts).toEqual(r.plan.puts)
    expect(await ys(b, r.map)).toEqual([20, 140])
    const map = JSON.parse(JSON.stringify(r.map)) as { sources: Array<{ uses: Array<Record<string, unknown>>; edits?: unknown }> }
    map.sources[0]!.uses[0]!.place = flippedPlace(flip!.frame)
    expect(await ys(b, map)).toEqual([180, 60])
    const l = sourceViews(readSources(map).sources[0]!, await b.svc.withItem(await b.svc.open(readSources(map).sources[0]!, [readSources(map).sources[0]!]), 'spots'), [], () => ({ width: 400, height: 200 }))[0]!
    const moved = putRawFeature(map, l.id, '1', { type: 'Feature', id: '1', $edit: { geometry: { type: 'Point', coordinates: [5, 7] } } })
    expect(await ys(b, moved)).toEqual([7, 60])
    // 换了尺寸的底图、复制到别处、导出成包：方向都还在
    const src = readSources(map).sources[0]!, opened = await b.svc.withItem(await b.svc.open(src, [src]), 'spots'), big = sourceViews(src, opened, [], () => ({ width: 800, height: 400 }))[0]!.features
    expect(big.map((f) => (f.geometry as { coordinates: number[] }).coordinates[1])).toEqual([360, 120])
    const scene = src.uses[0]!.scene!, cut = docsOfMap(map, scene)!; let n = 0
    const placed = placeCopies([{ map: scene, version: 'v', docs: cut }], { atlas: 'A', parent: null }, [], () => `n${++n}`)[0]!.docs
    expect((placed.sources as unknown as SourceDoc[])[0]!.uses[0]!.place).toEqual(flippedPlace(flip!.frame))
    expect((sliceForExport(map, [{ id: scene, base: true, notes: true, state: false }], () => undefined).block.sources as unknown as SourceDoc[])[0]!.uses[0]!.place).toEqual(flippedPlace(flip!.frame))
  })
})

describe('没写图幅的', () => {
  it('不出翻转选项，但预览里写明去对齐页对，不悄悄没了', async () => {
    const b = bench(), r = await b.bring({}, { '城.json': JSON.stringify({ spots: [{ id: 1, name: '甲', x: 20, y: 10 }, { id: 2, name: '乙', x: 40, y: 70 }] }) })
    expect(flipsOf(r.a, r.plan).map((f) => [f.why, f.items.length])).toEqual([['没写图幅，位置要在对齐页里对', 0]])
  })
})

describe('对方按哪一列对，从内容现算（不问表头叫什么、不存）', () => {
  const load = async (factions: string, people: string) => {
    const b = bench(), r = await b.bring({}, { '势力.csv': factions, '人手.csv': people })
    let map = r.map
    const q = b.query(() => map), t = await q.tables(), 势 = t.find((x) => x.name === '势力')!, 人 = t.find((x) => x.name === '人手')!
    const out = async (id: string) => (await q.out({ kind: 'feature', layer: 人.layer, feature: id })).filter((x) => x.col === '所属').map((x) => x.to?.name ?? `找不到 ${x.missing}`)
    return { q, 势, 人, out, get: () => map, set: (m: Record<string, unknown>) => { map = m } }
  }
  const 点 = async (x: Awaited<ReturnType<typeof load>>) => x.set(setTableRef(x.get(), x.人.source, x.人.item, '所属', { source: x.势.source, item: x.势.item }))
  const 势力 = '编号,名称,旗色,人口\nF01,灰手,灰,30\nF02,红帮,红,30\nF03,盐会,白,7\n'

  it('编号列叫「编号」：行照旧按次序编；指得过去，写明按哪一列；反查、筛选单子、写回用同一列', async () => {
    const x = await load(势力, '谁,所属\n老周,F02\n阿青,F01\n老梁,F02\n过客,F09\n')
    expect((await x.q.rows(x.势)).rows.map((r) => r.ref.feature)).toEqual(['#0', '#1', '#2'])
    const c = await x.q.refCandidates(x.人, '所属')
    expect(c.map((y) => [y.name, y.hits, y.total, y.by, y.example])).toEqual([['势力', 3, 4, '编号', { value: 'F02', name: '红帮' }]])
    await 点(x)
    expect((await x.q.refsOf(x.人)).map((y) => [y.col, y.by])).toEqual([['所属', '编号']])
    expect([await x.out('#0'), await x.out('#3')]).toEqual([['红帮'], ['找不到 F09']])
    expect(await who(x.q, x.势.layer, '#1', '人手（所属）')).toEqual(['老周', '老梁'])
    expect((await x.q.values(x.人, '所属')).map((v) => [v.value, v.label, v.count])).toEqual([['F02', '红帮', 2], ['F01', '灰手', 1], ['F09', 'F09', 1]])
    expect(await x.q.refValues(x.人, '所属', ['#2', '#0'])).toEqual(['F03', 'F01'])
  })
  it('不写编号、直接写名字：一样指得过去；写回写名字', async () => {
    const x = await load(势力, '谁,所属\n老周,红帮\n阿青,灰手\n老梁,红帮\n')
    await 点(x)
    expect([(await x.q.refsOf(x.人))[0]!.by, await x.out('#0'), await who(x.q, x.势.layer, '#1', '人手（所属）'), await x.q.refValues(x.人, '所属', ['#2'])]).toEqual(['名称', ['红帮'], ['老周', '老梁'], ['盐会']])
  })
  it('改对方那一格：按原件定的列不换，原来写的照样指得过去；写回用现在写的值，新写法也认', async () => {
    const x = await load(势力, '谁,所属\n老周,F02\n阿青,F01\n')
    await 点(x)
    x.set(setFeatureProps(x.get(), x.势.layer, ['#1'], { 编号: 'F22' }))
    expect([(await x.q.refsOf(x.人))[0]!.by, await x.out('#0'), await x.q.refValues(x.人, '所属', ['#1'])]).toEqual(['编号', ['红帮'], ['F22']])
    x.set(setFeatureProps(x.get(), x.人.layer, ['#1'], { 所属: 'F22' }))
    expect([await x.out('#1'), await who(x.q, x.势.layer, '#1', '人手（所属）')]).toEqual([['红帮'], ['老周', '阿青']])
  })
  it('一样多时行编号优先，再按列的次序；有空、有重的列不拿来对', async () => {
    const x = await load('id,序,名,组\n1,1,甲,x\n2,2,乙,x\n', '谁,所属\n老周,1\n阿青,2\n')
    expect((await x.q.refCandidates(x.人, '所属')).map((y) => [y.name, y.hits, y.by])).toEqual([['势力', 2, null]])
    const y = await load('序,号,名,组,缺\n2,1,甲,x,1\n1,2,乙,x,\n', '谁,所属\n老周,1\n阿青,2\n')
    expect((await y.q.refCandidates(y.人, '所属')).map((z) => z.by)).toEqual(['序'])
    const z = await load('名,组,缺\n甲,x,1\n乙,x,\n', '谁,所属\n老周,x\n阿青,1\n')
    expect(await z.q.refCandidates(z.人, '所属')).toEqual([])
  })
})

describe('名字列：中文表头、代号不当名字', () => {
  const pick = (csv: string) => { const r = readDelimited(new TextEncoder().encode(csv)); return guessedNaming(r.columns.map((c) => c.key), undefined, r.rows).naming?.field }
  it('名称、名字、姓名、标题认得出；带「类」的不算', () => {
    expect(['编号,名称\n1,甲\n2,乙\n', '代号,姓名\nF01,甲\nF02,乙\n', 'id,名字\n1,甲\n2,乙\n', '号,标题\n1,甲\n2,乙\n', '类型名称,名称\n店,甲\n店,乙\n'].map(pick)).toEqual(['名称', '姓名', '名字', '标题', '名称'])
  })
  it('过半是几个字母加数字的列不当名字：往下找说话的那一列；id 列是这种代号也不当', () => {
    expect(pick('代号,叫法\nF01,灰手\nF02,红帮\nF03,盐会\n')).toBe('叫法')
    expect(pick('id,v\nNPC-12,1\nNPC-13,2\n')).toBeUndefined()
    expect(pick('id,v\n白石村,1\n黑木镇,2\n')).toBe('id')
  })
})

describe('战役里已经有同一份文件的表', () => {
  const sheets = (map: unknown) => tableFiles(readSources(map).sources)
  const shown = (l: ReturnType<typeof planTables>) => l.map((t) => [t.name, t.dup, t.bring, t.included, t.on, t.note])
  it('单独的表：默认写明已经有、不勾；从计划里拿掉以后清单里还在', async () => {
    const b = bench(), files = { '酒水.csv': 'id,name\n1,麦酒\n' }, first = await b.bring({}, files)
    const again = await b.bring(first.map, files), have = sheets(first.map)
    expect(shown(planTables(again.a, again.plan, undefined, have))).toEqual([['酒水', true, true, true, true, '战役里已经有这张表']])
    const source = again.plan.puts.find((p) => p.as === 'table')!.source
    expect(shown(planTables(again.a, unassign(again.plan, source), undefined, have))).toEqual([['酒水', true, true, false, false, '战役里已经有这张表']])
  })
  it('跟着新地图一起进来的：表照样跟着新图，只是默认不放笔记', async () => {
    const b = bench(), first = await b.bring({}, town()), again = await b.bring(first.map, town())
    const l = planTables(again.a, again.plan, undefined, sheets(first.map))
    expect(l.map((t) => [t.dup, t.bring, t.included, t.on])).toEqual([[true, false, true, false], [true, false, true, false]])
  })
  it('没有那份的战役里：照旧勾着', async () => {
    const b = bench(), r = await b.bring({}, town())
    expect(planTables(r.a, r.plan, undefined, new Set()).map((t) => [t.dup, t.on])).toEqual([[false, true], [false, true]])
  })
})
