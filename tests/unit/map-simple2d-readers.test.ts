// 普通二维地图的读法（P8-rendering 单元 1）：Fandom 互动地图、uMap、省略外壳的 GeoJSON、MBTiles、附属资料核对、名字列。
//   夹具按各格式的公开说明手写，不取自任何一份样本；预期从夹具里写的内容数，不由被测代码算。
import initSqlJs from 'sql.js'
import { describe, expect, it } from 'vitest'
import { readFandom, fandomFrame, sameFile } from '../../src/core/map/sources/readers/fandom'
import { readUmap } from '../../src/core/map/sources/readers/umap'
import { readGeoJson } from '../../src/core/map/sources/readers/json'
import { guessedNaming } from '../../src/core/map/sources/readers/name-column'
import { closeRings } from '../../src/core/map/content/views'
import { openMbtiles, sqliteTables } from '../../src/core/map/sources/mbtiles-read'
import { matchRecords, scaleRows, type Figure, type Row } from '../../src/core/map/sources/match-records'
import { recordLists } from '../../src/core/map/sources/readers/record-lists'

type F = { geometry: { type: string; coordinates: number[] } | null; properties: Record<string, unknown> }
const feat = (r: { objects: Map<string, Array<{ id: string | number; value: unknown }>> }, key: string): Array<{ id: string; value: F }> => r.objects.get(key) as Array<{ id: string; value: F }>

describe('Fandom 互动地图', () => {
  const doc = (more: Record<string, unknown>, position: [number, number]) => ({ mapImage: 'City Map.png', mapBounds: [[0, 0], [200, 100]], origin: 'top-left', coordinateOrder: 'xy', categories: [{ id: '1', name: '酒馆', color: '#aa0000', symbol: '酒' }], markers: [{ id: 'm', categoryId: '1', position, popup: { title: '跃马', description: "''老店''", link: { url: 'Inn', label: '看' } } }], ...more })
  const at = (more: Record<string, unknown>, p: [number, number]) => feat(readFandom(doc(more, p)), 'markers')[0]!.value.geometry!.coordinates
  it('四种坐标写法指同一个地方时，换出来一样', () => {
    // 图幅宽 200、高 100；这个点离左边 30、离上边 10
    expect(at({}, [30, 10])).toEqual([30, 10])
    expect(at({ origin: 'bottom-left' }, [30, 90])).toEqual([30, 10])
    expect(at({ coordinateOrder: 'yx', mapBounds: [[0, 0], [100, 200]] }, [10, 30])).toEqual([30, 10])
    expect(at({ coordinateOrder: 'yx', origin: 'bottom-left', mapBounds: [[0, 0], [100, 200]] }, [90, 30])).toEqual([30, 10])
  })
  it('图幅不从 0 开始、两个角倒着写：照两个角算', () => {
    expect(at({ mapBounds: [[500, 400], [700, 500]] }, [530, 410])).toEqual([30, 10])
    expect(fandomFrame(doc({ mapBounds: [[700, 500], [500, 400]] }, [0, 0]))).toMatchObject({ width: 200, height: 100 })
  })
  it('分类、图钉上的字、说明都在；底图文件名空格和下划线算一样', () => {
    const r = readFandom(doc({}, [1, 1]))
    expect((r.items[0]!.detail.category as { list: unknown[] }).list[0]).toMatchObject({ id: '1', name: '酒馆', color: '#aa0000', symbol: '酒' })
    expect(feat(r, 'markers')[0]).toMatchObject({ id: 'm', value: { properties: { title: '跃马', description: "''老店''" } } })
    expect(sameFile('City Map.png', 'city_map.PNG')).toBe(true)
    expect(sameFile('City Map.png', 'City Map.jpg')).toBe(false)
  })
  it('没写位置的标记说出来，不编位置', () => {
    const r = readFandom({ ...doc({}, [1, 1]), markers: [{ id: 'a', position: [1, 2] }, { id: 'b' }] })
    expect(feat(r, 'markers')).toHaveLength(1); expect(r.problems.join('')).toContain('1 个标记没写位置')
  })
})

describe('uMap 工程', () => {
  const raw = (props: Record<string, unknown>) => ({ type: 'umap', uri: 'https://maps.example.org/x_1', geometry: { type: 'Point', coordinates: [2, 48] }, properties: { name: '工程', ...props }, layers: [
    { type: 'FeatureCollection', _umap_options: { name: '城堡', id: 'L1', color: 'red' }, features: [{ type: 'Feature', geometry: { type: 'Point', coordinates: [2.1, 48.1] }, properties: { name: 'Communs' } }, { type: 'Feature', geometry: { type: 'Point', coordinates: [2.2, 48.2] }, properties: { name: 'Communs', _umap_options: { color: 'blue', iconUrl: '/uploads/a.png' } } }] },
    { type: 'FeatureCollection', _umap_options: { name: '园林', id: 'L2' }, features: [] },
  ] })
  const tile = (name: string) => ({ name, url_template: `https://{s}.example.org/${name}/{z}/{x}/{y}.png`, minZoom: 0, maxZoom: 9 }), color = (c: string) => ({ red: '#ff0000', blue: '#0000ff' })[c] ?? null
  it('每个图层一个子层、用作者的编号；最外层的视野中心不是地点；同名的两个都在', () => {
    const r = readUmap(raw({ tilelayer: tile('old') }), color), things = r.items.filter((i) => i.what === 'thing')
    expect(things.map((i) => [i.key, i.name, i.count])).toEqual([['L1', '城堡', 2], ['L2', '园林', 0]])
    expect(feat(r, 'L1').map((o) => o.value.properties.name)).toEqual(['Communs', 'Communs'])
  })
  it('颜色先看对象自己、再看图层；图标的相对地址用工程的网址补全', () => {
    const [a, b] = feat(readUmap(raw({ tilelayer: tile('old') }), color), 'L1').map((o) => o.value.properties)
    expect(a!._style).toMatchObject({ color: '#ff0000' }); expect(b!._style).toMatchObject({ color: '#0000ff' })
    expect(b!._iconUrl).toBe('https://maps.example.org/uploads/a.png')
  })
  it('底图和叠加层各是一张；没写底图 = 说出来，不当成一张空底图', () => {
    const pics = (r: ReturnType<typeof readUmap>) => r.items.filter((i) => i.what === 'picture').map((i) => i.key)
    expect(pics(readUmap(raw({ tilelayer: tile('a'), overlay: tile('b') }), color))).toEqual(['overlay', 'tilelayer'])
    const none = readUmap(raw({ tilelayer: {} }), color)
    expect(pics(none)).toEqual([]); expect(none.problems.join('')).toContain('没写底图')
  })
})

it('省略外壳的 GeoJSON：features 里直接放图形，图层名和图形自带的名字都留着', () => {
  const r = readGeoJson({ type: 'FeatureCollection', features: [{ type: 'GeometryCollection', id: 'roads', geometries: [{ type: 'LineString', coordinates: [[0, 0], [1, 1]], width: 8 }, { type: 'LineString', coordinates: [[2, 2], [3, 3]] }] }, { type: 'GeometryCollection', id: 'districts', geometries: [{ type: 'Polygon', name: '老城', coordinates: [[[0, 0], [1, 0], [1, 1], [0, 0]]] }] }] })
  expect(r.items.map((i) => [i.name, i.count])).toEqual([['roads', 2], ['districts', 1]])
  expect(feat(r, 'districts')[0]!.value.properties.name).toBe('老城'); expect(feat(r, 'roads')[0]!.value.properties.width).toBe(8)
})

it('一圈首尾没接上的面：显示时补上首点，三角形不丢；接好的原样交回', () => {
  const tri = [[0, 0], [4, 0], [0, 3]], done = [[0, 0], [4, 0], [0, 3], [0, 0]]
  expect(closeRings({ type: 'Polygon', coordinates: [tri] })).toEqual({ type: 'Polygon', coordinates: [done] }); expect(tri).toHaveLength(3)
  expect(closeRings({ type: 'GeometryCollection', geometries: [{ type: 'MultiPolygon', coordinates: [[done], [tri]] }] })).toEqual({ type: 'GeometryCollection', geometries: [{ type: 'MultiPolygon', coordinates: [[done], [done]] }] })
  const whole = { type: 'Polygon' as const, coordinates: [done] }, line = { type: 'LineString' as const, coordinates: tri }
  expect(closeRings(whole)).toBe(whole); expect(closeRings(line)).toBe(line)
})

describe('MBTiles', () => {
  const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]
  /** 一份瓦片包；rows = [级, 列, 行（从南往北数）]。view = 照不少工具的做法，tiles 是视图不是表。 */
  async function pack(rows: number[][], meta: Record<string, string> = {}, o: { view?: boolean; data?: number[] } = {}): Promise<Uint8Array> {
    const db = new (await initSqlJs()).Database(), t = o.view ? 'map' : 'tiles'
    db.run('CREATE TABLE metadata (name text, value text)'); db.run(`CREATE TABLE ${t} (zoom_level integer, tile_column integer, tile_row integer, tile_data blob)`)
    for (const [k, v] of Object.entries(meta)) db.run('INSERT INTO metadata VALUES (?, ?)', [k, v])
    for (const [z, x, y] of rows) db.run(`INSERT INTO ${t} VALUES (?, ?, ?, ?)`, [z!, x!, y!, new Uint8Array([...(o.data ?? PNG), x!])])
    if (o.view) db.run('CREATE VIEW tiles AS SELECT * FROM map')
    try { return db.export() } finally { db.close() }
  }
  it('行号从南往北数：按通行的编号要块时翻过来；没有的块 = null', async () => {
    const m = await openMbtiles(await pack([[1, 0, 1], [1, 1, 0]]))
    expect(m.get(1, 0, 0)?.at(-1)).toBe(0); expect(m.get(1, 1, 1)?.at(-1)).toBe(1); expect(m.get(1, 1, 0)).toBeNull(); m.close()
  })
  it('元数据没写级别、范围：照实际有的瓦片算；写了范围就用写的', async () => {
    const m = await openMbtiles(await pack([[1, 0, 1], [2, 1, 2]]))
    // 最细一级（2 级）只有一块：第 1 列、从北数第 1 行 → 西经 90 到 0，赤道以北
    expect(m.header).toMatchObject({ minZoom: 1, maxZoom: 2, minLon: -90, maxLon: 0, tileType: 2 }); expect(m.header.minLat).toBeCloseTo(0, 6); m.close()
    const n = await openMbtiles(await pack([[1, 0, 1]], { bounds: '1,2,3,4' })); expect(n.header).toMatchObject({ minLon: 1, minLat: 2, maxLon: 3, maxLat: 4 }); n.close()
  })
  it('tiles 是视图也读得出；认不出是图片的 = 矢量瓦片；坏文件不抛错、当不是', async () => {
    const bytes = await pack([[0, 0, 0]], {}, { view: true, data: [0x1f, 0x8b, 8, 0] })
    expect([...(await sqliteTables(bytes))].sort()).toEqual(['map', 'metadata', 'tiles'])
    const m = await openMbtiles(bytes); expect(m.header.tileType).toBe(1); m.close()
    expect((await sqliteTables(new Uint8Array([1, 2, 3]))).size).toBe(0)
  })
})

describe('附属资料：是不是同一批东西', () => {
  const fig = (id: string, name = '', at?: [number, number]): Figure => ({ key: `k${id}`, id, names: name ? [name] : [], ...(at ? { at, reach: 1 } : {}) })
  const row = (id: string, names: string[], at?: [number, number]): Row => ({ id, names, ...(at ? { at } : {}), value: { id } })
  it('编号和名字全对才挂；换行当空格、简称也算', () => {
    expect(matchRecords([fig('1', 'Kingdom of\nMercia'), fig('2', 'Wessex')], [row('1', ['Kingdom of Mercia', 'Mercia']), row('2', ['Kingdom of Wessex', 'Wessex']), row('3', ['x'])])).toMatchObject({ ok: true, by: 'name' })
  })
  it('只有编号相同：不挂', () => expect(matchRecords([fig('1'), fig('2')], [row('1', ['甲']), row('2', ['乙'])])).toMatchObject({ ok: false }))
  it('有一个名字对不上：整个列表不挂，说出是哪一个；只有一两个对象也不放宽', () => {
    expect(matchRecords([fig('1', '甲'), fig('2', '乙')], [row('1', ['甲']), row('2', ['丙'])])).toEqual({ ok: false, why: '编号「2」图上叫「乙」，资料里叫「丙」' })
    expect(matchRecords([fig('1', '甲')], [row('1', ['丙'])]).ok).toBe(false)
  })
  it('没有名字看位置：落在图形自己的大小里、而且旁边没有别的行才算', () => {
    expect(matchRecords([fig('1', '', [10, 10])], [row('1', ['甲'], [10.4, 10]), row('2', ['乙'], [30, 30])])).toMatchObject({ ok: true, by: 'place' })
    expect(matchRecords([fig('1', '', [10, 10])], [row('1', ['甲'], [13, 10]), row('2', ['乙'], [30, 30])]).ok).toBe(false)
    expect(matchRecords([fig('1', '', [10, 10])], [row('1', ['甲'], [10.4, 10]), row('2', ['乙'], [10.5, 10.5])]).ok).toBe(false)
  })
  it('列表里编号重复：不猜是哪一条', () => expect(matchRecords([fig('1', '甲')], [row('1', ['甲']), row('1', ['甲'])]).ok).toBe(false))
  it('记录列表按形状认：占位的 0 不算行、图幅照 width/height、大小不同按比例换', () => {
    const raw = { info: { width: 100, height: 50 }, pack: { places: [0, { i: 1, name: '甲', x: 10, y: 5 }, { i: 2, name: '乙', x: 1, y: 1 }] } }
    const read = recordLists(raw), t = read.tables[0]!
    expect([t.list.path, t.list.label, t.rows.map((r) => r.id), t.rows[0]!.names]).toEqual(['pack.places', 'places', ['1', '2'], ['甲']])
    expect(read.frame).toEqual({ width: 100, height: 50 })
    expect(scaleRows(t.rows, read.frame, { width: 200, height: 100 })[0]!.at).toEqual([20, 10])
    expect(scaleRows(t.rows, read.frame, { width: 200, height: 300 })[0]!.at).toBeUndefined()
  })
  it('姓和名两列拼成名字；坐标有落在外面的就不认图幅', () => {
    const read = recordLists({ meta: { width: 5, height: 5 }, list: [{ id: 1, firstName: 'A', lastName: 'B', x: 9, y: 9 }] })
    expect([read.tables[0]!.rows[0]!.names, read.frame]).toEqual([['A B'], null])
  })
})

describe('名字列', () => {
  const name = (rows: Array<Record<string, unknown>>) => guessedNaming(Object.keys(rows[0]!), new Map(), rows).naming?.field
  it('整列是网址的不当名字，退到写着文字的 id；乱码编号、数字编号不当名字', () => {
    expect(name([{ id: 'Teana', label: 'https://x.org/?s=Teana' }, { id: 'Ar', label: 'https://x.org/?s=Ar' }])).toBe('id')
    expect(name([{ id: 'a1b2c3d4e5f60718' }, { id: 'ffb2c3d4e5f60718' }])).toBeUndefined()
    expect(name([{ id: '12' }, { id: '13' }])).toBeUndefined()
  })
  it('有正经名字列的不受影响', () => expect(name([{ id: 'Teana', name: '堤亚纳', url: 'https://x.org' }])).toBe('name'))
})
