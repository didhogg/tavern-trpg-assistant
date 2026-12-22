// P8-5B 返工第二批：改底图（拆开 / 并入 / 旧数据改底图）共用组合规则和空间框架（stores/map-files.ts）。
//   拆开后的新一层必须有位置依据（以前新层没有配准，画布找不到位置、提示不支持显示）；画布画不出的组合在写入前拒绝，存档不变。
//   瓦片范围取真实天际 PMTiles 头（和 map-files-repair.test.ts 同一份数据）。
import { beforeEach, describe, expect, it } from 'vitest'
import { computed, ref, shallowRef } from 'vue'
import { createPinia, setActivePinia } from 'pinia'
import { useMapFiles } from '../../src/stores/map-files'
import { frameForRanges, frameFromGeoref } from '../../src/core/map/tile-frame'
import type { SourceDoc } from '../../src/core/map/sources/records'
import { tileBox } from '../../src/core/map/content/tiles'
import type { LoadedSource } from '../../src/core/map/content/views'
import type { CatalogItem } from '../../src/core/map/sources/types'

const f = (p: string) => ({ hash: p, name: p, path: p, size: 1, mime: 'x', asset: `a/${p}` })
const src = (id: string, reader: string, level: string, as: 'base' | 'data' = 'base'): SourceDoc => ({ id, reader, entry: `${id}.x`, deps: [], open: {}, uses: [{ as, scene: 'M', level }], view: {}, name: `${id}.x`, batch: 'B', files: [f(id)] })
const Z = (z: number, x0: number, x1: number, y0: number, y1: number) => { const a = tileBox({ z, x: x0, y: y0 }), b = tileBox({ z, x: x1, y: y1 }); return [a.west, b.south, b.east, a.north] as const }
const pm = (min: number, max: number, b: readonly [number, number, number, number]): LoadedSource => ({ key: 'k', problems: [], objects: new Map(), items: [{ key: 'tiles', name: 'tiles', kind: 'PMTiles 瓦片类型 3', what: 'picture', count: 1, detail: { header: { tileType: 3, minZoom: min, maxZoom: max, minLon: b[0], minLat: b[1], maxLon: b[2], maxLat: b[3] } } } as CatalogItem] })
const FLAGS = 'trpg-assistant'

function setup(opts: { sources: SourceDoc[]; georef?: Record<string, unknown> | null; levels?: string[]; loaded?: Map<string, LoadedSource>; svc?: unknown }) {
  setActivePinia(createPinia())
  const lvls = (opts.levels ?? ['L1']).map((id, i) => ({ _id: id, name: id, flags: { [FLAGS]: i === 0 && opts.georef ? { georef: opts.georef } : {} } }))
  const raw = shallowRef<Record<string, unknown>>({ scenes: [{ _id: 'M', name: '天际', width: 4096, height: 2671, levels: lvls }], layers: [], positions: [], sources: opts.sources })
  const loaded = opts.loaded ?? new Map<string, LoadedSource>([['A', pm(6, 10, Z(6, 32, 34, 30, 31))], ['B', pm(11, 12, Z(12, 2048, 2187, 1932, 2047))]])
  const sc = () => (raw.value.scenes as Array<Record<string, unknown>>)[0]!
  const levels = () => sc().levels as Array<{ _id: string; flags: Record<string, { georef?: Record<string, unknown> }> }>
  const setSc = (next: Record<string, unknown>) => { raw.value = { ...raw.value, scenes: [{ ...sc(), ...next }] } }
  const files = useMapFiles({
    raw: computed(() => raw.value), readOnly: computed(() => false),
    write: (fn) => { raw.value = fn(raw.value) as Record<string, unknown> },
    settle: async (m) => m,
    addLevel: async () => { setSc({ levels: [...levels(), { _id: 'N', name: '新层', flags: { [FLAGS]: {} } }] }); return 'N' },
    renameLevel: async () => undefined, removeLevel: async (_s, l) => { setSc({ levels: levels().filter((x) => x._id !== l) }) },
    sceneOrThrow: () => sc() as never,
    setLevelGeoref: async (_id, lv, g) => { setSc({ levels: levels().map((l) => (l._id === lv ? { ...l, flags: { [FLAGS]: { ...(g ? { georef: g } : {}) } } } : l)) }) },
    setSceneFrame: async (_id, lv, size, g) => { setSc({ width: size.width, height: size.height, levels: levels().map((l) => (l._id === lv ? { ...l, flags: { [FLAGS]: { georef: g } } } : l)) }) },
    partyOn: () => false, ensureSources: async () => undefined,
    importApi: undefined as never, svc: () => opts.svc as never, loadedSources: () => loaded, sources: () => structuredClone(raw.value.sources) as SourceDoc[], // 真实仓库交回的是读出来的副本，不是存档里的同一个对象
    allLayers: computed(() => []), sourcePage: async () => [], openCatalog: async () => undefined, dataExtent: async () => null, setSpatial: () => undefined,
    preview: ref(null) as never, guide: ref(null) as never,
  })
  const georefOf = (lv: string) => levels().find((l) => l._id === lv)?.flags[FLAGS]?.georef
  return { files, raw, sc, georefOf }
}
// 两份天际瓦片合起来的真实框架（和导入落地同一个算法）
const union = frameForRanges([{ minZoom: 6, maxZoom: 10, bounds: [...Z(6, 32, 34, 30, 31)] }, { minZoom: 11, maxZoom: 12, bounds: [...Z(12, 2048, 2187, 1932, 2047)] }])!
const TILES = union.georef as unknown as Record<string, unknown>

describe('拆开：新一层要有位置依据', () => {
  beforeEach(() => setActivePinia(createPinia()))
  it('原来那一层有配准：新层沿用同一份（同一张图里各层位置对得上），画布能算出瓦片框架', async () => {
    const h = setup({ sources: [src('A', 'pmtiles', 'L1'), src('B', 'pmtiles', 'L1')], georef: TILES })
    const created = await h.files.splitBase('M', 'L1', 'B', 'b.pmtiles')
    expect(created).toBe('N')
    expect(h.georefOf('N')).toEqual(TILES)
    expect(frameFromGeoref(h.georefOf('N'))).not.toBeNull()
    expect(h.files.basesOn('M', 'N').map((s) => s.id)).toEqual(['B'])
    expect(h.files.basesOn('M', 'L1').map((s) => s.id)).toEqual(['A'])
  })
  it('原来那一层没有配准：新层按这份底图自己的头算出来（场景只增不减），不是空着', async () => {
    const h = setup({ sources: [src('A', 'pmtiles', 'L1'), src('B', 'pmtiles', 'L1')], georef: null })
    await h.files.splitBase('M', 'L1', 'B', 'b.pmtiles')
    expect(h.georefOf('N')).toMatchObject({ source: 'tiles', crs: 'EPSG:3857' })
    expect(frameFromGeoref(h.georefOf('N'))).not.toBeNull()
    expect(h.sc().width as number).toBeGreaterThanOrEqual(4096)
  })
})

describe('并入 / 改当底图：画布画不出的组合写入前拒绝，存档不变', () => {
  it('视频 + 瓦片：并入被拒绝，原因写明哪一份是视频', async () => {
    const h = setup({ sources: [src('A', 'pmtiles', 'L1'), src('V', 'video', 'L2')], georef: TILES, levels: ['L1', 'L2'] })
    const before = JSON.stringify(h.raw.value)
    expect(h.files.combineWhy('M', 'L1', 'V')).toContain('视频')
    await expect(h.files.joinBase('M', 'L2', 'L1', 'V', 'v.mp4')).rejects.toThrow(/视频.*不能和/)
    expect(JSON.stringify(h.raw.value)).toBe(before)
  })
  it('在线瓦片服务 + 离线瓦片包：拒绝；两份离线瓦片包：允许', async () => {
    const online = setup({ sources: [src('A', 'pmtiles', 'L1'), src('S', 'tiles', 'L2')], georef: TILES, levels: ['L1', 'L2'] })
    expect(online.files.combineWhy('M', 'L1', 'S')).toContain('在线瓦片服务')
    const offline = setup({ sources: [src('A', 'pmtiles', 'L1'), src('B', 'pmtiles', 'L2')], georef: TILES, levels: ['L1', 'L2'] })
    expect(offline.files.combineWhy('M', 'L1', 'B')).toBeNull()
  })
  it('旧数据里误挂成数据的瓦片改当底图：层上已有视频时拒绝；层上没有位置依据时按头补上', async () => {
    const withVideo = setup({ sources: [src('V', 'video', 'L1'), src('A', 'pmtiles', 'L1', 'data')], georef: TILES })
    await expect(withVideo.files.adoptAsBase('A', { scene: 'M', level: 'L1' }, 'a.pmtiles')).rejects.toThrow(/视频/)
    const plain = setup({ sources: [src('A', 'pmtiles', 'L1', 'data')], georef: null })
    await plain.files.adoptAsBase('A', { scene: 'M', level: 'L1' }, 'a.pmtiles')
    expect(plain.georefOf('L1')).toMatchObject({ source: 'tiles' })
    expect(plain.files.basesOn('M', 'L1').map((s) => s.id)).toEqual(['A'])
  })
})

// 一个 GeoPackage 里两张内容不同的栅格表：每一项带自己的尺寸、地理变换和打开选项（TABLE=表名）
const rasterItem = (key: string, table: string, size: [number, number], gt: number[]): CatalogItem => ({ key, name: table, kind: 'raster', what: 'picture', count: null, detail: { size, geoTransform: gt, coordinateSystem: { wkt: 'EPSG:3857' }, openOptions: [`TABLE=${table}`] } } as CatalogItem)
const GPKG: LoadedSource = { key: 'g', problems: [], objects: new Map(), items: [rasterItem('raster', 'dem_a', [400, 300], [100, 10, 0, 500, 0, -10]), rasterItem('raster:dem_b', 'dem_b', [800, 200], [900, 5, 0, 700, 0, -5])] }
const gpkgSource = (): SourceDoc => ({ ...src('G', 'gdal', 'L1'), name: 'toril.gpkg' })

describe('多栅格 GeoPackage：这一层画哪一张', () => {
  const part = (h: ReturnType<typeof setup>) => h.files.basesOn('M', 'L1')[0]!.uses.find((u) => u.as === 'base')?.part
  it('选另一张：这一层的底图用途记下它，位置按它自己的尺寸和地理变换重算；换回第一张 = 不记 part', async () => {
    const h = setup({ sources: [gpkgSource()], georef: { kind: 'affine', a: 10, b: 0, c: 100, d: 0, e: -10, f: 500, source: 'gdal', crs: 'EPSG:3857' }, loaded: new Map([['G', GPKG]]) })
    await h.files.setBaseItem('M', 'L1', 'G', 'raster:dem_b', 'dem_b')
    expect(part(h)).toBe('raster:dem_b')
    expect(h.georefOf('L1')).toMatchObject({ a: 5, c: 900, f: 700, source: 'gdal' })
    expect(h.sc().width as number).toBeGreaterThanOrEqual(800)
    await h.files.setBaseItem('M', 'L1', 'G', 'raster', 'dem_a')
    expect(part(h)).toBeUndefined()
    expect(h.georefOf('L1')).toMatchObject({ a: 10, c: 100, f: 500 })
  })
  it('用户手动对齐过的位置不被覆盖；不在这一层的、不存在的表都拒绝；存档不变', async () => {
    const manual = { kind: 'affine', a: 1, b: 0, c: 0, d: 0, e: -1, f: 0, source: 'points' }
    const h = setup({ sources: [gpkgSource()], georef: manual, loaded: new Map([['G', GPKG]]) })
    await h.files.setBaseItem('M', 'L1', 'G', 'raster:dem_b', 'dem_b')
    expect(part(h)).toBe('raster:dem_b')
    expect(h.georefOf('L1')).toEqual(manual)
    const before = JSON.stringify(h.raw.value)
    await expect(h.files.setBaseItem('M', 'L1', 'G', 'raster:没有这张', 'x')).rejects.toThrow(/没有这张栅格/)
    await expect(h.files.setBaseItem('M', 'L2', 'G', 'raster', 'x')).rejects.toThrow()
    expect(JSON.stringify(h.raw.value)).toBe(before)
  })
})

describe('补上图标文件（5A §4A）', () => {
  const ingest = async (inputs: Array<{ path: string; file: File }>) => ({ files: inputs.map((i) => ({ hash: `h-${i.path}`, name: i.path.split('/').pop()!, path: i.path, size: 1, mime: 'image/png', asset: `trpg-asset/${i.path.replace(/\W/g, '')}.png` })), added: inputs.map((i) => `h-${i.path}`), unreadable: [] })
  const setupIcons = () => {
    const geo: SourceDoc = { ...src('J', 'geojson', 'L1', 'data'), entry: 'maps/places.geojson', files: [f('maps/places.geojson')] }
    const h = setup({ sources: [geo], georef: null, svc: { reader: () => ({ ingest }) } })
    return h
  }
  const file = (n: string): File => new File([new Uint8Array([1])], n)
  const filesOf = (h: ReturnType<typeof setup>) => (h.raw.value.sources as SourceDoc[])[0]!
  it('按完整路径、文件夹结尾、唯一同名三种写法对上缺口；放到来源目录下的相对路径上；依赖里也记上', async () => {
    const h = setupIcons()
    const r = await h.files.attachFiles('J', [{ path: 'icons/inn.png', file: file('inn.png') }, { path: 'myicons/icons/shop.png', file: file('shop.png') }, { path: 'tower.png', file: file('tower.png') }], ['icons/inn.png', 'icons/shop.png', 'icons/tower.png', 'icons/gone.png'])
    expect(r.added).toBe(3)
    expect(r.stillMissing).toEqual(['icons/gone.png'])
    expect(filesOf(h).files.map((x) => x.path).sort()).toEqual(['maps/icons/inn.png', 'maps/icons/shop.png', 'maps/icons/tower.png', 'maps/places.geojson'])
    expect(filesOf(h).deps).toEqual(expect.arrayContaining(['maps/icons/inn.png', 'maps/icons/shop.png', 'maps/icons/tower.png']))
  })
  it('对不上缺口的文件一个都不收（不留孤件）；同名有两处缺口时不猜；已有的路径不重复收', async () => {
    const h = setupIcons()
    const none = await h.files.attachFiles('J', [{ path: 'other.png', file: file('other.png') }], ['icons/inn.png'])
    expect(none).toEqual({ added: 0, stillMissing: ['icons/inn.png'] })
    const two = await h.files.attachFiles('J', [{ path: 'a.png', file: file('a.png') }], ['x/a.png', 'y/a.png'])
    expect(two.added).toBe(0)
    expect(filesOf(h).files.length).toBe(1)
  })
})

describe('补上图标文件：同名候选不擅自选一个，明确的完整路径优先，和挑文件的先后无关', () => {
  const ingest = async (inputs: Array<{ path: string; file: File }>) => ({ files: inputs.map((i) => ({ hash: `h-${i.path}`, name: i.path.split('/').pop()!, path: i.path, size: 1, mime: 'image/png', asset: `trpg-asset/${i.path.replace(/\W/g, '')}.png` })), added: inputs.map((i) => `h-${i.path}`), unreadable: [] })
  const file = (n: string): File => new File([new Uint8Array([1])], n)
  const run = async (picked: string[], hrefs: string[]) => {
    const geo: SourceDoc = { ...src('J', 'geojson', 'L1', 'data'), entry: 'maps/places.geojson', files: [f('maps/places.geojson')] }
    const h = setup({ sources: [geo], georef: null, svc: { reader: () => ({ ingest }) } })
    const r = await h.files.attachFiles('J', picked.map((p) => ({ path: p, file: file(p) })), hrefs)
    return { r, files: (h.raw.value.sources as SourceDoc[])[0]!.files.map((x) => x.path).sort() }
  }
  it('缺 icons/inn.png，挑了 a/inn.png 和 b/inn.png：一个都不收，保留缺失（两种先后一样）', async () => {
    for (const order of [['a/inn.png', 'b/inn.png'], ['b/inn.png', 'a/inn.png']]) {
      const { r, files } = await run(order, ['icons/inn.png'])
      expect(r).toEqual({ added: 0, stillMissing: ['icons/inn.png'] })
      expect(files).toEqual(['maps/places.geojson'])
    }
  })
  it('完整路径的明确匹配优先，不被同名弱匹配盖掉（两种先后一样）', async () => {
    for (const order of [['icons/inn.png', 'a/inn.png'], ['a/inn.png', 'icons/inn.png']]) {
      const { r, files } = await run(order, ['icons/inn.png'])
      expect(r.added).toBe(1)
      expect(files).toEqual(['maps/icons/inn.png', 'maps/places.geojson'])
    }
  })
  it('一个文件对上两处缺口时不收；两个文件各自唯一对上两处缺口都收', async () => {
    expect((await run(['inn.png'], ['x/inn.png', 'y/inn.png'])).r.added).toBe(0)
    expect((await run(['x/inn.png', 'y/inn.png'], ['x/inn.png', 'y/inn.png'])).r.added).toBe(2)
  })
})

describe('拆开再并回：腾空的新层（只剩自动算出的位置依据）要能去掉；手动对齐过的不能丢', () => {
  it('拆开后并回：新层被去掉，回到一层', async () => {
    const h = setup({ sources: [src('A', 'pmtiles', 'L1'), src('B', 'pmtiles', 'L1')], georef: TILES })
    await h.files.splitBase('M', 'L1', 'B', 'b.pmtiles')
    await h.files.joinBase('M', 'N', 'L1', 'B', 'b.pmtiles')
    expect((h.sc().levels as unknown[]).length).toBe(1)
  })
  it('腾空那层带着用户手动对齐的位置：不去掉', async () => {
    const h = setup({ sources: [src('A', 'pmtiles', 'L1'), src('B', 'pmtiles', 'L1')], georef: TILES })
    await h.files.splitBase('M', 'L1', 'B', 'b.pmtiles')
    h.raw.value = { ...h.raw.value, scenes: [{ ...h.sc(), levels: (h.sc().levels as Array<Record<string, unknown>>).map((l) => (l._id === 'N' ? { ...l, flags: { 'trpg-assistant': { georef: { ...TILES, source: 'points' } } } } : l)) }] }
    await h.files.joinBase('M', 'N', 'L1', 'B', 'b.pmtiles')
    expect((h.sc().levels as unknown[]).length).toBe(2)
  })
})
