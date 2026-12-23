// P8-5B 位置修复（stores/map-files.ts repairPlan / applyRepair，执行规划 §2.3 C）：先试算、能证明才提、有手画像素对象 / 队伍不擅自挪、失败整体退回、修好后重复执行不再平移。
// 底图范围取真实天际 PMTiles 头里的瓦片范围（z6–10 的 x 32–34、y 30–31；z11–12 的 x 1024–1093、y 966–1023 ）；地图空间长边 4096，不跟着瓦片级别走。
import { beforeEach, describe, expect, it } from 'vitest'
import { computed, ref, shallowRef } from 'vue'
import { createPinia, setActivePinia } from 'pinia'
import { useMapFiles } from '../../src/stores/map-files'
import type { SourceDoc } from '../../src/core/map/sources/records'
import { tileBox } from '../../src/core/map/content/tiles'
import type { LoadedSource } from '../../src/core/map/content/views'
import type { CatalogItem } from '../../src/core/map/sources/types'
import type { MapLayer } from '../../src/core/map/layers'

const f = (p: string) => ({ hash: p, name: p, path: p, size: 1, mime: 'x', asset: `a/${p}` })
const src = (id: string): SourceDoc => ({ id, reader: 'pmtiles', entry: `${id}.pmtiles`, deps: [], open: {}, uses: [{ as: 'base', scene: 'M', level: 'L1' }], view: {}, name: `${id}.pmtiles`, batch: 'B', files: [f(id)] })
const Z = (z: number, x0: number, x1: number, y0: number, y1: number) => { const a = tileBox({ z, x: x0, y: y0 }), b = tileBox({ z, x: x1, y: y1 }); return [a.west, b.south, b.east, a.north] as const }
const pm = (min: number, max: number, b: readonly [number, number, number, number]): LoadedSource => ({ key: 'k', problems: [], objects: new Map(), items: [{ key: 'tiles', name: 'tiles', kind: 'PMTiles 瓦片类型 3', what: 'picture', count: 1, detail: { header: { tileType: 3, minZoom: min, maxZoom: max, minLon: b[0], minLat: b[1], maxLon: b[2], maxLat: b[3] } } } as CatalogItem] })
const BAD = { kind: 'affine', a: 0.003, b: 0, c: 0, d: 0, e: -0.003, f: 10.14, source: 'data-extent', crs: 'EPSG:4326' }

function setup(opts: { georef?: Record<string, unknown>; layers?: Array<Partial<MapLayer>>; party?: boolean; failSet?: boolean } = {}) {
  setActivePinia(createPinia())
  const raw = shallowRef<Record<string, unknown>>({ scenes: [{ _id: 'M', name: '天际', width: 4096, height: 2671, levels: [{ _id: 'L1', name: '地面', flags: { 'trpg-assistant': { georef: opts.georef ?? BAD } } }] }], layers: [], positions: [], folders: [], sources: [src('A'), src('B')] })
  const loaded = new Map<string, LoadedSource>([['A', pm(6, 10, Z(6, 32, 34, 30, 31))], ['B', pm(11, 12, Z(12, 2048, 2187, 1932, 2047))]])
  const sc = () => (raw.value.scenes as Array<Record<string, unknown>>)[0]!
  const files = useMapFiles({
    raw: computed(() => raw.value), readOnly: computed(() => false),
    write: (fn) => { raw.value = fn(raw.value) as Record<string, unknown> },
    settle: async (m) => m, addLevel: async () => 'N', renameLevel: async () => undefined, removeLevel: async () => undefined,
    sceneOrThrow: () => sc() as never, setLevelGeoref: async () => undefined,
    setSceneFrame: async (_id, lv, size, g) => {
      if (opts.failSet) { raw.value = { ...raw.value, scenes: [{ ...sc(), width: 1 }] }; throw new Error('写入失败') }
      raw.value = { ...raw.value, scenes: [{ ...sc(), width: size.width, height: size.height, levels: (sc().levels as Array<Record<string, unknown>>).map((l) => (l._id === lv ? { ...l, flags: { 'trpg-assistant': { georef: g } } } : l)) }] }
    },
    partyOn: () => !!opts.party, ensureSources: async () => undefined,
    importApi: undefined as never, svc: () => undefined, loadedSources: () => loaded, sources: () => raw.value.sources as SourceDoc[],
    allLayers: computed(() => (opts.layers ?? []) as MapLayer[]), sourcePage: async () => [], openCatalog: async () => undefined, dataExtent: async () => null, setSpatial: () => undefined,
    preview: ref(null) as never, guide: ref(null) as never, rekeyLocal: () => undefined, assetBytes: async () => null,
  })
  const georef = () => ((sc().levels as Array<{ flags: { 'trpg-assistant': { georef: Record<string, unknown> } } }>)[0]!.flags['trpg-assistant'].georef)
  return { files, raw, sc, georef }
}
const dataLayer = { id: 'D', scene: 'M', name: 'places', space: 'lnglat', features: [], caps: { coords: true } } as unknown as MapLayer

describe('位置修复', () => {
  beforeEach(() => setActivePinia(createPinia()))
  it('配准来源是数据范围、层上有瓦片底图：算出按底图的位置（长边 4096、EPSG:3857），不写存档', () => {
    const { files, sc } = setup({ layers: [dataLayer] })
    const p = files.repairPlan('M', 'L1')!
    expect(p.after.size).toEqual({ width: 4096, height: 2731 })
    expect(p.after.georef).toMatchObject({ crs: 'EPSG:3857', source: 'map-space' })
    expect(p.before.georef).toMatchObject({ source: 'data-extent' })
    expect(p.dataLayers).toBe(1); expect(p.blocker).toBeNull()
    expect(sc().width).toBe(4096) // 试算不写
  })
  it('确认后一次写入；修好后配准来源变成 tiles，再算一次没有可修的（不会重复平移）', async () => {
    const { files, sc, georef } = setup({ layers: [dataLayer] })
    await files.applyRepair('M', 'L1')
    expect([sc().width, sc().height]).toEqual([4096, 2731]); expect(georef()).toMatchObject({ crs: 'EPSG:3857' })
    expect(files.repairPlan('M', 'L1')).toBeNull()
    await expect(files.applyRepair('M', 'L1')).rejects.toThrow(/不需要修复/)
  })
  it('用户手动对齐过的（来源不是数据范围）不碰', () => {
    expect(setup({ georef: { ...BAD, source: 'user' } }).files.repairPlan('M', 'L1')).toBeNull()
    expect(setup({ georef: { ...BAD, source: 'tiles', crs: 'EPSG:3857' } }).files.repairPlan('M', 'L1')).toBeNull()
  })
  it('有手画 / 像素坐标的内容：不擅自挪，写明是哪几份；applyRepair 拒绝且什么都不改', async () => {
    const hand = { id: 'H', scene: 'M', name: '手画', space: 'px', features: [{ id: 'a', geometry: { type: 'Point', coordinates: [1, 2] }, properties: {} }], caps: { coords: true } } as unknown as MapLayer
    const { files, sc } = setup({ layers: [dataLayer, hand] })
    const p = files.repairPlan('M', 'L1')!
    expect(p.blocker).toMatch(/手画/); expect(p.pixelLayers).toEqual([{ id: 'H', name: '手画', count: 1 }])
    await expect(files.applyRepair('M', 'L1')).rejects.toThrow(/手画/)
    expect(sc().width).toBe(4096)
  })
  it('队伍放在这张图上：不擅自挪，写明原因', () => {
    expect(setup({ party: true }).files.repairPlan('M', 'L1')!.blocker).toMatch(/队伍/)
  })
  it('写入中途失败：整体退回原样', async () => {
    const { files, sc } = setup({ failSet: true })
    await expect(files.applyRepair('M', 'L1')).rejects.toThrow('写入失败')
    expect(sc().width).toBe(4096)
  })
})
