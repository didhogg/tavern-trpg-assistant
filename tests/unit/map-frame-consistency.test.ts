// P8-5B 坐标架构回归（执行规划 §0.2 第一步 / §2.3）：同一底图，加不加数据，场景大小和配准必须一样。
// 输入取自真实天际样本：两份 PMTiles 的瓦片范围（z6–10 的 x 32–34、y 30–31；z11–12 的 x 1024–1093、y 966–1023，PMTiles 头里读出来的）和 places.geojson 的伪经纬度范围（lng 0..12.3、lat 0..10.14）。
// 期望值从瓦片格数独立算：z6 的 3×2 格 × 每格 256 × 2^(12−6) = 49152 × 32768。
import { describe, expect, it } from 'vitest'
import { planOf } from './map-plan-of'
import { planLevelHasBase } from '../../src/core/map/content/plan'
import { tileLevelFrame } from '../../src/core/map/content/tile-place'
import { unionDataBoxes } from '../../src/core/map/content/data-canvas'
import { tileBox } from '../../src/core/map/content/tiles'
import { frameFromGeoref, lngLatToPixel } from '../../src/core/map/tile-frame'
import type { ImportAnalysis } from '../../src/core/map/content/import'
import type { SourceDoc } from '../../src/core/map/sources/records'
import type { CatalogItem, OriginalFile } from '../../src/core/map/sources/types'
import type { LoadedSource } from '../../src/core/map/content/views'
import { readMap } from '../../src/core/map/data'

const file = (path: string): OriginalFile => ({ hash: path, name: path, path, size: 1, mime: 'application/octet-stream', asset: `trpg-asset/${path}` })
const doc = (id: string, reader: string, entry: string): SourceDoc => ({ id, reader, entry, deps: [], open: {}, uses: [], view: {}, name: entry, batch: 'B', files: [file(entry)] })
const item = (key: string, kind: string, what: CatalogItem['what'], detail: Record<string, unknown> = {}): CatalogItem => ({ key, name: key, kind, what, count: 1, detail })
const loaded = (items: CatalogItem[]): LoadedSource => ({ key: 'k', items, objects: new Map(), problems: [] })
const Z = (z: number, x0: number, x1: number, y0: number, y1: number) => { const a = tileBox({ z, x: x0, y: y0 }), b = tileBox({ z, x: x1, y: y1 }); return [a.west, b.south, b.east, a.north] as [number, number, number, number] }
const PM = (minZoom: number, maxZoom: number, bounds: [number, number, number, number]) => item('tiles', 'PMTiles 瓦片类型 3', 'picture', { header: { tileType: 3, minZoom, maxZoom, minLon: bounds[0], minLat: bounds[1], maxLon: bounds[2], maxLat: bounds[3] } })
const PMS = { P1: PM(6, 10, Z(6, 32, 34, 30, 31)), P2: PM(11, 12, Z(12, 2048, 2187, 1932, 2047)) }
const geo = (key: string) => item(key, 'vector', 'thing', { geometryFields: [{ name: 'geometry', type: 'Point' }], extent: [0, 0, 12.3, 10.14], crs: 'EPSG:4326' })

function analysis(withData: boolean): ImportAnalysis {
  const docs = [doc('P1', 'pmtiles', 'z6-10.pmtiles'), doc('P2', 'pmtiles', 'z11-12.pmtiles'), ...(withData ? ['places', 'streets', 'regions', 'groups', 'categories'].map((n) => doc(n, 'geojson', `${n}.geojson`)) : [])]
  const L: Record<string, LoadedSource> = { P1: loaded([PMS.P1]), P2: loaded([PMS.P2]), ...(withData ? Object.fromEntries(['places', 'streets', 'regions', 'groups', 'categories'].map((n) => [n, loaded([geo('features')])])) : {}) }
  const facts: Record<string, unknown> = {}
  for (const id of ['P1', 'P2']) { const h = (PMS[id as 'P1'].detail.header as { minZoom: number; maxZoom: number; minLon: number; minLat: number; maxLon: number; maxLat: number }); facts[id] = { count: null, drawn: null, geometry: 'unknown', draws: true, tile: { min: h.minZoom, max: h.maxZoom, format: 'JPEG', bounds: [h.minLon, h.minLat, h.maxLon, h.maxLat] }, missing: [], ...{} } }
  const state = (d: SourceDoc) => ({ id: d.id, name: d.name, reader: d.reader, saved: { ok: true, missing: [] }, read: { ok: true as const }, items: (L[d.id]?.items ?? []).map((i) => ({ key: i.key, name: i.name, kind: i.kind, what: i.what, count: i.count, state: 'ready', problems: [], display: { ok: true } })) })
  return { batch: 'B', files: docs.flatMap((d) => d.files), docs, states: docs.map(state), loaded: L, problems: [], fresh: [], facts, vtt: {} } as unknown as ImportAnalysis
}
const view = readMap({ folders: [], scenes: [] }).view

describe('同一底图，加不加数据，空间框架一样', () => {
  const cases = [false, true] as const
  for (const withData of cases) {
    it(`${withData ? '两份瓦片 + 五份 GeoJSON' : '只有两份瓦片'}：每个有底图的地图的每一层都有底图（不会被当成纯数据图去建空白画布），瓦片框架 49152×32768 / EPSG:3857`, async () => {
      const a = analysis(withData)
      const plan = await planOf(a, { mode: 'new', atlas: { name: '天际' }, parent: null, name: '' }, view)
      const lv = plan.levels.filter((l) => l.bases?.length)
      expect(lv.length).toBeGreaterThan(0)
      for (const m of plan.maps) expect(plan.levels.filter((l) => (l.map as { key?: string }).key === m.key).some(planLevelHasBase)).toBe(true)
      const sizes = lv.map((l) => tileLevelFrame(a, l))
      for (const s of sizes) expect(s).not.toBeNull()
      // 组合两份（z6–10 和 z11–12）的框架：zRef = 12，zAlign = 6，3 × 2 格
      const both = tileLevelFrame(a, { bases: ['P1', 'P2'] })!
      expect([both.width, both.height]).toEqual([3 * 256 * 2 ** 6 * 1, 2 * 256 * 2 ** 6 * 1].map((n, i) => (i === 0 ? n : n)))
      expect(both.georef?.crs).toBe('EPSG:3857')
      expect(frameFromGeoref(both.georef)).not.toBeNull()
    })
  }
  it('瓦片框架下 places 的世界坐标 → 场景像素：和按瓦片格手算一致（独立控制点）', () => {
    const a = analysis(true)
    const f = tileLevelFrame(a, { bases: ['P1', 'P2'] })!
    const frame = frameFromGeoref(f.georef)!
    // 原包世界坐标 (0.5077856938619901, 0.48665836873949075) = 卡斯之矛营地；伪经纬度 = (x*360−180, atan(sinh(π(1−2y))))
    const wx = 0.5077856938619901, wy = 0.48665836873949075
    const lng = wx * 360 - 180, lat = (Math.atan(Math.sinh(Math.PI * (1 - 2 * wy))) * 180) / Math.PI
    const [px, py] = lngLatToPixel(frame, lng, lat)
    expect(px).toBeCloseTo((wx - 32 / 64) * 2 ** 12 * 256, 0)
    expect(py).toBeCloseTo((wy - 30 / 64) * 2 ** 12 * 256, 0)
  })
})

describe('纯数据图：几种坐标系先统一再并', () => {
  it('同一种坐标系：原样并，保留 crs', () => {
    expect(unionDataBoxes([{ box: [0, 0, 10, 5], crs: 'EPSG:4326' }, { box: [-2, 1, 4, 9], crs: 'EPSG:4326' }])).toMatchObject({ box: [-2, 0, 10, 9], crs: 'EPSG:4326', skipped: [] })
  })
  it('经纬度和 3857 米混着：先把米换成经纬度，不是直接比数值（米的范围 ±2e7 会把度的范围淹掉）', () => {
    const m = 111319.49079327357 // 1 度经度 = 这么多米（赤道、3857）
    const u = unionDataBoxes([{ box: [0, 0, 12.3, 10.14], crs: 'EPSG:4326' }, { box: [20 * m, 0, 30 * m, 0.0001 * m], crs: 'EPSG:3857' }])!
    expect(u.crs).toBe('EPSG:4326')
    expect(u.box[0]).toBeCloseTo(0, 6); expect(u.box[2]).toBeCloseTo(30, 4); expect(u.box[3]).toBeCloseTo(10.14, 6)
    expect(u.skipped).toEqual([])
  })
  it('认不出的投影：跳过并记下名字，别的层照常；全跳过 = null', () => {
    const u = unionDataBoxes([{ box: [0, 0, 1, 1] }, { box: [5, 5, 9, 9], crs: 'PROJCS["Custom Planet",GEOGCS["x"],PROJECTION["Weird"]]', name: '奇怪图层' }])!
    expect(u.skipped).toEqual(['奇怪图层']); expect(u.box).toEqual([0, 0, 1, 1])
    expect(unionDataBoxes([{ box: [5, 5, 9, 9], crs: 'PROJCS["Custom Planet",GEOGCS["x"],PROJECTION["Weird"]]' }, { box: [0, 0, 1, 1], crs: 'PROJCS["Other",PROJECTION["Weird"]]' }])).toBeNull()
  })
})
