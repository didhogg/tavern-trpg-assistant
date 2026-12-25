// P8-1 架构 §3 第 3、9 条：读取器登记、认领条件、读法实现一一对应；绘制能力另登记、不按读取器名单判断。
import { describe, expect, it } from 'vitest'
import { READERS, type Probe } from '../../src/core/map/sources/registry'
import { READER_IMPLS } from '../../src/core/map/sources/builders'
import { DRAWERS, drawerOf } from '../../src/core/map/content/drawing'
import type { CatalogItem } from '../../src/core/map/sources/types'

const probe = (name: string, content: string | Uint8Array, zip: Record<string, Uint8Array> | null = null): Probe => {
  const bytes = typeof content === 'string' ? new TextEncoder().encode(content) : content
  return {
    name, path: name, head: bytes.slice(0, 16),
    text: async () => new TextDecoder().decode(bytes.slice(0, 2048)),
    json: async () => { try { return JSON.parse(new TextDecoder().decode(bytes)) } catch { return undefined } },
    zip: async () => zip,
    tables: async () => new Set<string>(), beside: [], inProject: false,
  }
}
/** 按登记表顺序第一个认它的读取器（同认领的顺序规则）。 */
const firstReader = async (p: Probe): Promise<string | null> => {
  for (const r of READERS) if (r.detect?.test && await r.detect.test(p)) return r.id
  return null
}

describe('读取器登记与实现一一对应', () => {
  it('登记了认领条件的读取器都有读法，读法没有登记表外的', () => {
    const ids = new Set(READERS.map((r) => r.id))
    for (const r of READERS) if (r.detect) expect(READER_IMPLS[r.id], r.id).toBeTruthy()
    for (const k of Object.keys(READER_IMPLS)) expect(ids.has(k), k).toBe(true)
    expect(READER_IMPLS.none).toBeUndefined()
    expect(new Set(READERS.map((r) => r.id)).size).toBe(READERS.length)
  })
  it('GDAL 兜底排在最后', () => {
    expect(READERS.findIndex((r) => r.detect?.gdal === 'open')).toBe(READERS.length - 1)
  })
})

describe('认领条件按格式自己的标志', () => {
  const cases: Array<[string, Probe, string | null]> = [
    ['GeoJSON', probe('a.json', '{"type":"FeatureCollection","features":[]}'), 'geojson'],
    ['TopoJSON', probe('a.json', '{"type":"Topology","objects":{}}'), 'topojson'],
    ['不认识的 JSON', probe('a.json', '{"hello":1}'), null],
    ['坏 JSON', probe('a.geojson', '{"type":'), null],
    ['PDF', probe('a.bin', '%PDF-1.7\n'), 'pdf'],
    ['PNG', probe('x.dat', new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])), 'image'],
    ['SVG', probe('a.svg', '<?xml version="1.0"?><svg xmlns="http://www.w3.org/2000/svg"></svg>'), 'svg'],
    ['KML', probe('a.kml', '<?xml version="1.0"?><kml xmlns="http://www.opengis.net/kml/2.2"></kml>'), 'kml'],
    ['KMZ', probe('a.kmz', 'PK', { 'doc.kml': new TextEncoder().encode('<kml></kml>') }), 'kml'],
    ['不是 KMZ 的 zip', probe('a.kmz', 'PK', null), null],
    ['QGIS 工程', probe('p.qgz', 'PK'), 'qgis'],
    ['UVTT', probe('m.dd2vtt', '{"format":0.3}'), 'uvtt'],
    ['FVTT 场景', probe('s.json', JSON.stringify({ name: 'S', _id: 'a', grid: {}, background: { src: 'x.png' }, walls: [] })), 'fvtt'],
    ['PLY', probe('a.ply', 'ply\nformat ascii 1.0\n'), 'mesh'],
    ['WebM', probe('a.webm', new Uint8Array([0x1a, 0x45, 0xdf, 0xa3, 0, 0, 0, 0])), 'video'],
    ['同样的 GeoJSON 换个文件名', probe('随便.txt', '{"type":"Feature","geometry":null,"properties":{}}'), 'geojson'],
  ]
  for (const [what, p, want] of cases) it(what, async () => { expect(await firstReader(p)).toBe(want) })
})

describe('绘制能力单独登记', () => {
  const item = (over: Partial<CatalogItem>): CatalogItem => ({ key: 'k', name: 'k', kind: 'x', what: 'picture', count: null, detail: {}, ...over })
  it('浏览器能显示的图片能当楼层底图；地理栅格（GDAL 按视野取块）能画但不是楼层底图图片；PDF / 3D 读得出但现在不画', () => {
    expect(drawerOf(item({ kind: 'image/png' }))?.levelBackground).toBe(true)
    expect(drawerOf(item({ kind: 'image/svg+xml' }))?.levelBackground).toBe(true)
    expect(drawerOf(item({ kind: 'raster' }))?.id).toBe('raster-gdal')
    expect(drawerOf(item({ kind: 'raster' }))?.levelBackground).toBeUndefined()
    for (const kind of ['PDF 页', 'glTF mesh', '3DTiles']) expect(drawerOf(item({ kind }))).toBeNull()
    // 栅格瓦片（PMTiles / 瓦片目录 / 在线服务）和视频能画；矢量瓦片（MVT = 类型 1）不画
    expect(drawerOf(item({ kind: 'PMTiles 瓦片类型 3', detail: { header: { tileType: 3 } } }))?.id).toBe('tile-layers')
    expect(drawerOf(item({ kind: 'XYZ 瓦片目录', detail: { header: { tileType: 2 } } }))?.id).toBe('tile-layers')
    expect(drawerOf(item({ kind: 'XYZ 在线瓦片', detail: { service: { minzoom: 0 } } }))?.id).toBe('tile-layers')
    expect(drawerOf(item({ kind: 'PMTiles 瓦片类型 1', detail: { header: { tileType: 1 } } }))).toBeNull()
    expect(drawerOf(item({ key: 'video', kind: 'video/webm' }))?.id).toBe('video-element')
  })
  it('数据层有几何才画，没有几何照样保留（只是不画）', () => {
    expect(drawerOf(item({ what: 'thing', kind: 'FeatureCollection' }), true)?.id).toBe('vector')
    expect(drawerOf(item({ what: 'thing', kind: 'attributes' }), false)).toBeNull()
  })
  it('画法不引用读取器登记名', () => {
    for (const d of DRAWERS) expect(d.draws.toString()).not.toMatch(/reader/)
  })
})

describe('QGIS 工程附件包（官方 qgsproject.cpp：<工程名>_attachments.zip）', () => {
  const file = (path: string) => ({ path, name: path.split('/').pop()! }) as never
  const ctx = (paths: string[]) => ({ files: paths.map(file), has: (p: string) => paths.includes(p), bytes: async () => new Uint8Array(), json: async () => undefined }) as never
  it('展开后的附件包成员（样式库等）归工程，不是地图数据；别的 zip 和别的工程名不算', async () => {
    const { qgisAttachments } = await import('../../src/core/map/sources/builders')
    const paths = ['t/toril.qgs', 't/toril_attachments.zip/A_styles.db', 't/toril_attachments.zip/B_styles.db', 't/other_attachments.zip/C.db', 't/toril.gpkg', 'x/toril_attachments.zip/D.db']
    expect(qgisAttachments(ctx(paths), file('t/toril.qgs'))).toEqual(['t/toril_attachments.zip/A_styles.db', 't/toril_attachments.zip/B_styles.db'])
    expect(qgisAttachments(ctx(paths), file('t/toril.gpkg'))).toEqual([])
  })
})
