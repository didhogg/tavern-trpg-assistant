// P8-F3 数据地基修复：整张图的内容目录（content/catalog.ts）。预期按下面手写的存档样子逐项写，不拿目录自己的输出当答案。
import { describe, expect, it } from 'vitest'
import { featureTotal, mapCatalog, type CatalogInput } from '../../src/core/map/content/catalog'
import type { LoadedSource } from '../../src/core/map/content/views'
import type { SourceDoc } from '../../src/core/map/sources/records'
import type { CatalogItem, OriginalFile } from '../../src/core/map/sources/types'
import type { SceneData } from '../../src/core/map/data'

const H = (c: string) => c.repeat(64)
const file = (path: string, c: string): OriginalFile => ({ hash: H(c), name: path.split('/').pop()!, path, size: 10, mime: 'application/octet-stream', asset: `trpg-asset/${H(c)}.${path.split('.').pop()}` })
const pts = (n: number) => ({ type: 'FeatureCollection', features: Array.from({ length: n }, (_, i) => ({ type: 'Feature', id: `f${i}`, geometry: { type: 'Point', coordinates: [i, i] }, properties: { name: `p${i}` } })) })
const input = (scene: SceneData, over: Partial<CatalogInput> = {}): CatalogInput => ({ scene, scenes: [scene], layers: [], sources: [], loaded: () => undefined, error: () => undefined, fixedOf: () => [], ...over })

// 深水城那种：只有瓦片底图 + 存档里直接存的三层，来源记录为零
const waterdeep = {
  _id: 'WD', name: '深水城 Waterdeep',
  levels: [{ _id: 'L0', name: '层级', sort: 0, background: {}, flags: { 'trpg-assistant': { tiles: { name: '深水城 Waterdeep', projection: 'webmercator', url: 'https://tiles.example/{z}/{x}/{y}.png' } } } }],
} as unknown as SceneData
const wdLayers = [
  { id: 'P', scene: 'WD', name: '地点', kind: 'place', data: pts(716), source: { kind: 'mapgenie', key: 'wd' } },
  { id: 'R', scene: 'WD', name: '道路', kind: 'road', data: pts(312), source: { kind: 'mapgenie', key: 'wd' } },
  { id: 'B', scene: 'WD', name: '区块', kind: 'region', data: pts(8), source: { kind: 'mapgenie', key: 'wd' } },
  { id: 'X', scene: 'OTHER', name: '别的图', kind: 'place', data: pts(3) },
]

describe('整张图的内容目录', () => {
  it('没有来源记录的图：底图（瓦片）和存档里的三层都在，同一个目录，数量是真实数量', () => {
    const c = mapCatalog(input(waterdeep, { layers: wdLayers }))
    // 这三层存档里没写层级 = 整张图共用；底图在唯一的层级上
    expect(c.groups.map((g) => g.level)).toEqual([null, 'L0'])
    expect(c.groups[1]!.entries.map((x) => [x.role, x.name, x.format])).toEqual([['base', '深水城 Waterdeep', 'tiles']])
    const e = c.groups[0]!.entries
    expect(e.map((x) => [x.role, x.name, x.format])).toEqual([['data', '地点', 'mapgenie'], ['data', '道路', 'mapgenie'], ['data', '区块', 'mapgenie']])
    expect(e.map((x) => x.parts[0]!.count)).toEqual([716, 312, 8])
    expect(e.every((x) => x.parts[0]!.layer && x.ops.includes('table'))).toBe(true)
    expect(featureTotal(c)).toBe(716 + 312 + 8)
  })
  it('本分支移除了的层不进目录，进 removed（能还原）', () => {
    const c = mapCatalog(input(waterdeep, { layers: [...wdLayers.slice(0, 2), { ...wdLayers[2], removed: true }] }))
    expect(c.groups[0]!.entries.map((x) => x.name)).toEqual(['地点', '道路'])
    expect(c.removed).toEqual(['B'])
  })

  // 混合图：一层图片底图（有来源记录）+ 玩家版；整张图一份 GeoJSON 来源；一层手画；场景里 2 面墙；另有一条旧的底图用途（原件在，但不是现在显示的底图）
  const png = file('town.png', 'a'), old = file('old.png', 'c'), gj = file('town.geojson', 'b')
  const mixed = {
    _id: 'M', name: '小镇',
    walls: [{ _id: 'w1' }, { _id: 'w2' }],
    levels: [
      { _id: 'G', name: '一楼', sort: 0, background: { src: png.asset }, flags: { 'trpg-assistant': { playerImage: 'trpg-asset/' + H('d') + '.png' } } },
      { _id: 'U', name: '二楼', sort: 1, background: {} },
    ],
  } as unknown as SceneData
  const sBase: SourceDoc = { id: 'SB', reader: 'image', entry: 'town.png', deps: [], open: {}, uses: [{ as: 'base', scene: 'M', level: 'G' }], view: {}, name: 'town.png', batch: 'B1', files: [png] }
  const sOld: SourceDoc = { id: 'SO', reader: 'image', entry: 'old.png', deps: [], open: {}, uses: [{ as: 'base', scene: 'M', level: 'G' }], view: {}, name: 'old.png', batch: 'B0', files: [old] }
  const sData: SourceDoc = { id: 'SD', reader: 'geojson', entry: 'town.geojson', deps: [], open: {}, uses: [{ as: 'data', scene: 'M' }], view: {}, name: 'town.geojson', batch: 'B1', files: [gj] }
  const drawn = { id: 'D', scene: 'M', level: 'U', name: '我画的', kind: 'custom', data: pts(2), source: { kind: 'drawn', key: 'd' } }
  const items: CatalogItem[] = [{ key: 'features', name: 'features', kind: 'vector', family: 'data', count: 5, detail: { geometryFields: [{}] } }]
  const lsd: LoadedSource = { key: 'k', items, objects: new Map(), problems: [] }

  it('混合图：整张图共用的只列一次，每层只列挂在这层的；底图和它的来源记录合成一行；物件按场景实际集合计数', () => {
    const c = mapCatalog(input(mixed, { layers: [drawn], sources: [sBase, sOld, sData], loaded: (id) => (id === 'SD' ? lsd : undefined), fixedOf: () => ['features'] }))
    expect(c.groups.map((g) => g.level)).toEqual([null, 'U', 'G'])
    expect(c.groups[0]!.entries.map((e) => [e.name, e.state, e.parts[0]?.count])).toEqual([['town.geojson', 'open', 5]])
    expect(c.groups[1]!.entries.map((e) => [e.role, e.name, e.format])).toEqual([['data', '我画的', 'drawn']])
    const g = c.groups[2]!.entries
    expect(g.map((e) => [e.role, e.name, e.source?.id ?? null, e.base?.active])).toEqual([['base', 'town.png', 'SB', true], ['base', 'old.png', 'SO', false], ['player', '一楼', null, true]])
    expect(c.objects).toEqual([{ kind: 'walls', count: 2 }])
  })
  it('来源目录还没打开：照样列出，数量未知、状态写明；打不开的写原因、给重新读取', () => {
    const c = mapCatalog(input(mixed, { sources: [sData], error: () => ({ message: '读取缓存不在了', needsBuild: true }) }))
    const e = c.groups[0]!.entries[0]!
    expect([e.state, e.error, e.parts.length, e.ops.includes('rebuild')]).toEqual(['needs-build', '读取缓存不在了', 0, true])
    expect(featureTotal(c)).toBeNull()
  })
  it('子地图单独列（只给跳转），不把它的内容混进来', () => {
    const kid = { _id: 'K', name: '地下室', levels: [], flags: { 'trpg-assistant': { parent: 'M' } } } as unknown as SceneData
    const c = mapCatalog(input(mixed, { scenes: [mixed, kid] }))
    expect(c.children).toEqual([{ id: 'K', name: '地下室' }])
  })
})

describe('地图笔记链接目录', () => {
  it('笔记链接：地图自己的笔记、存档图层要素上的笔记、来源图层要素在修改里挂的笔记、场景里的地图笔记标记，都在目录里', () => {
    const scene = { _id: 'M', name: '小镇', journal: 'N-map', notes: [{ _id: 'mk1', entryId: 'N-mark' }, { _id: 'mk2' }], levels: [{ _id: 'G', name: '一楼', sort: 0, background: {} }] } as unknown as SceneData
    const sData: SourceDoc = { id: 'SD', reader: 'geojson', entry: 'town.geojson', deps: [], open: {}, uses: [{ as: 'data', scene: 'M' }], view: {}, name: 'town.geojson', batch: 'B1', files: [file('town.geojson', 'b')] }
    const withNote = { id: 'D', scene: 'M', level: 'G', name: '我画的', kind: 'custom', source: { kind: 'drawn', key: 'd' }, data: { type: 'FeatureCollection', features: [{ type: 'Feature', id: 'f0', geometry: { type: 'Point', coordinates: [1, 1] }, properties: { name: 'p0', note: ['N-a', 'N-b'] } }] } }
    const edited: SourceDoc = { ...sData, edits: { '["features","7"]': { properties: { note: ['N-src'] } }, '["features","8"]': { $deleted: true, properties: { note: ['N-gone'] } } } }
    const c = mapCatalog(input(scene, { layers: [withNote], sources: [edited] }))
    expect(c.notes).toEqual(expect.arrayContaining([
      { note: 'N-map', on: 'map' },
      { note: 'N-a', on: 'feature', layer: 'D', feature: 'f0' },
      { note: 'N-b', on: 'feature', layer: 'D', feature: 'f0' },
      { note: 'N-mark', on: 'object', kind: 'notes', id: 'mk1' },
    ]))
    const src = c.notes.filter((n) => n.on === 'feature' && n.note === 'N-src')
    expect(src).toHaveLength(1)
    expect(src[0]).toMatchObject({ feature: '7' })
    expect(c.notes.some((n) => n.note === 'N-gone')).toBe(false) // 删掉的对象上的笔记不算
    expect(c.notes).toHaveLength(5)
  })
})

// ───────── 5B0：需要处理的历史异常 ─────────
describe('目录：需要处理（旧 none、指着已删层级、读取缓存不在 / 出错）', () => {
  const scene = { _id: 'M', name: '小镇', levels: [{ _id: 'G', name: '一楼', sort: 0, background: {} }] } as unknown as SceneData
  const f1 = file('a.xyz', 'a'), f2 = file('t.geojson', 'b'), f3 = file('ok.geojson', 'c'), f4 = file('bad.geojson', 'd')
  const src = (id: string, reader: string, f: OriginalFile, uses: SourceDoc['uses']): SourceDoc => ({ id, reader, entry: f.path, deps: [], open: {}, uses, view: {}, name: f.name, batch: 'B', files: [f] })
  const sources = [
    src('NONE', 'none', f1, [{ as: 'data', scene: 'M' }]),
    src('STALE', 'geojson', f2, [{ as: 'data', scene: 'M', level: 'GONE' }]),
    src('OK', 'geojson', f3, [{ as: 'data', scene: 'M', level: 'G' }]),
    src('BAD', 'geojson', f4, [{ as: 'data', scene: 'M' }]),
  ]
  const err = (id: string) => (id === 'BAD' ? { message: '读取缓存不在', needsBuild: true } : undefined)
  it('各自指出原因；正常的不进；指着已删层级的数据以前整个从目录里消失，现在照样列出', () => {
    const c = mapCatalog(input(scene, { sources, error: err, loaded: (id) => (id === 'OK' ? { key: 'k', items: [], objects: new Map(), problems: [] } : undefined) }))
    expect(c.attention.map((a) => [a.entry.split(':')[1], a.kind]).sort()).toEqual([['BAD', 'needs-build'], ['NONE', 'no-purpose'], ['STALE', 'stale-level']])
    const all = c.groups.flatMap((g) => g.entries.map((e) => e.source?.id))
    expect(all).toContain('STALE')
    expect(c.attention.find((a) => a.kind === 'needs-build')!.reason).toBe('需要重新读取才能显示')
  })
  it('一切正常 = 没有需要处理的', () => {
    expect(mapCatalog(input(scene, { sources: [sources[2]!] })).attention).toEqual([])
  })
})
