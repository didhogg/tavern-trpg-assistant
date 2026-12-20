// P8-5B1：瓦片底图的坐标框架（core/map/tile-frame.ts）。预期值按 OSM Slippy map tilenames 的公式在测试里独立写出，不从被测函数反推。
import { describe, expect, it } from 'vitest'
import { fromScenePx, toScenePx } from '../../src/core/map/base'
import { geoToPx, pxToGeo } from '../../src/core/map/georef'
import { MERC_C, frameForRanges, frameFromGeoref, isWebMercatorCrs, layerStatesAt, lngLatToPixel, metersToLngLat, pixelToLngLat, sceneTileToXyz, tileOrigin } from '../../src/core/map/tile-frame'

/** OSM 官方公式：经纬度 → 瓦片编号。 */
const osmTile = (lng: number, lat: number, z: number): { x: number; y: number } => {
  const n = 2 ** z, r = (lat * Math.PI) / 180
  return { x: Math.floor(((lng + 180) / 360) * n), y: Math.floor(((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * n) }
}
/** OSM 官方公式：瓦片左上角 → 经纬度。 */
const osmNw = (x: number, y: number, z: number): [number, number] => {
  const n = 2 ** z
  return [(x / n) * 360 - 180, (Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / n))) * 180) / Math.PI]
}

describe('框架：范围 → 场景大小 + 配准', () => {
  it('范围正好是 z2 的一格（x=1,y=1）：zRef=3、zAlign=2 → 场景 512×512，左上角在那一格的左上角', () => {
    const [w, n] = osmNw(1, 1, 2), [e, s] = osmNw(2, 2, 2)
    const r = frameForRanges([{ minZoom: 2, maxZoom: 3, bounds: [w, s, e, n] }])!
    expect(r.frame).toEqual({ zRef: 3, zAlign: 2, ox: 1, oy: 1 })
    expect([r.width, r.height]).toEqual([512, 512])
    const [lng0, lat0] = pxToGeo(r.georef)(0, 0)
    expect(r.georef.crs).toBe('EPSG:3857')
    expect(lng0).toBeCloseTo((1 / 4 - 0.5) * MERC_C, 3)
    expect(lat0).toBeCloseTo((0.5 - 1 / 4) * MERC_C, 3)
  })
  it('范围不在整格上：向外扩到 zAlign 级的整格；几份的范围取并集', () => {
    const r = frameForRanges([{ minZoom: 6, maxZoom: 10, bounds: [-122.4, 36.0, -120.1, 37.9] }, { minZoom: 11, maxZoom: 12, bounds: [-121.9, 36.5, -121.0, 37.2] }])!
    expect(r.frame.zRef).toBe(12)
    expect(r.frame.zAlign).toBe(6)
    const a = osmTile(-122.4, 37.9, 6), b = osmTile(-120.1, 36.0, 6)
    expect([r.frame.ox, r.frame.oy]).toEqual([a.x, a.y])
    expect(r.width).toBe((b.x - a.x + 1) * 256 * 2 ** 6)
    expect(r.height).toBe((b.y - a.y + 1) * 256 * 2 ** 6)
  })
  it('范围不合理（东 ≤ 西、不是数、没有来源）= null', () => {
    expect(frameForRanges([])).toBeNull()
    expect(frameForRanges([{ minZoom: 1, maxZoom: 2, bounds: [10, 0, 5, 1] }])).toBeNull()
    expect(frameForRanges([{ minZoom: 1, maxZoom: 2, bounds: [Number.NaN, 0, 5, 1] }])).toBeNull()
    expect(frameForRanges([{ minZoom: 3, maxZoom: 2, bounds: [0, 0, 5, 1] }])).toBeNull()
  })
})

describe('从保存的配准读回框架', () => {
  const r = frameForRanges([{ minZoom: 6, maxZoom: 12, bounds: [-122.4, 36.0, -120.1, 37.9] }])!
  it('自己写出来的配准能读回等价的框架（每一级的瓦片起点一样；对齐级别可能更低，因为左上角恰好也落在更低一级的整格上）', () => {
    const back = frameFromGeoref(r.georef)!
    expect(back.zRef).toBe(r.frame.zRef)
    expect(back.zAlign).toBeLessThanOrEqual(r.frame.zAlign)
    for (const z of [6, 8, 12]) expect(tileOrigin(back, z)).toEqual(tileOrigin(r.frame, z))
  })
  it('不是网墨卡托 / 旋转 / x y 不一样大 / 每像素米数不是某一级 / 左上角不在整格上 = null（不硬画）', () => {
    expect(frameFromGeoref({ ...r.georef, crs: 'EPSG:4326' })).toBeNull()
    expect(frameFromGeoref({ ...r.georef, crs: undefined })).toBeNull()
    expect(frameFromGeoref({ ...r.georef, b: r.georef.a * 0.01 })).toBeNull()
    expect(frameFromGeoref({ ...r.georef, e: -r.georef.a * 1.5 })).toBeNull()
    expect(frameFromGeoref({ ...r.georef, a: r.georef.a * 1.3, e: -r.georef.a * 1.3 })).toBeNull()
    expect(frameFromGeoref({ ...r.georef, c: r.georef.c + 1 })).toBeNull()
    expect(frameFromGeoref(null)).toBeNull()
  })
  it('认得几种网墨卡托写法', () => {
    for (const s of ['EPSG:3857', 'epsg:900913', 'PROJCS["WGS 84 / Pseudo-Mercator",GEOGCS[...]]', 'PROJCS["WGS_1984_Web_Mercator_Auxiliary_Sphere"]']) expect(isWebMercatorCrs(s)).toBe(true)
    for (const s of ['EPSG:4326', 'EPSG:32610', undefined]) expect(isWebMercatorCrs(s)).toBe(false)
  })
})

describe('瓦片 z/x/y 与场景像素', () => {
  const r = frameForRanges([{ minZoom: 6, maxZoom: 12, bounds: [-122.4, 36.0, -120.1, 37.9] }])!
  const f = r.frame
  it('场景左上角那一格在每一级都是整数瓦片编号：zm 级 = ox·2^(zm−zAlign)；低于 zAlign 没有', () => {
    expect(tileOrigin(f, 6)).toEqual({ x: f.ox, y: f.oy })
    expect(tileOrigin(f, 12)).toEqual({ x: f.ox * 64, y: f.oy * 64 })
    expect(tileOrigin(f, 5)).toBeNull()
    expect(tileOrigin(f, 7.5)).toBeNull()
    expect(sceneTileToXyz(f, 9, 3, 2)).toEqual({ z: 9, x: f.ox * 8 + 3, y: f.oy * 8 + 2 })
  })
  it('某个经纬度在各级的瓦片号，等于它的场景像素按「像素 / (256·2^(zRef−z))」算出的格号 + 场景左上角的瓦片号（和 OSM 公式一致）', () => {
    const lng = -121.3, lat = 36.9
    const [px, py] = lngLatToPixel(f, lng, lat)
    for (const z of [6, 8, 10, 12]) {
      const cell = 256 * 2 ** (f.zRef - z)
      const o = tileOrigin(f, z)!
      expect({ x: o.x + Math.floor(px / cell), y: o.y + Math.floor(py / cell) }).toEqual(osmTile(lng, lat, z))
    }
  })
  it('正逆往返：场景像素 → 经纬度 → 场景像素，四角、中心和不对称点在 z12 分辨率下误差远小于 1 像素', () => {
    for (const [x, y] of [[0, 0], [r.width, 0], [0, r.height], [r.width, r.height], [r.width / 2, r.height / 2], [12345.5, 987.25]] as const) {
      const [lng, lat] = pixelToLngLat(f, x, y)
      const [bx, by] = lngLatToPixel(f, lng, lat)
      expect(Math.abs(bx - x)).toBeLessThan(1e-3)
      expect(Math.abs(by - y)).toBeLessThan(1e-3)
    }
  })
  it('和 georef 仿射一致：geoToPx(米) 与 lngLatToPixel 同一个点', () => {
    const [lng, lat] = pixelToLngLat(f, 4000, 3000)
    const [mx, my] = pxToGeo(r.georef)(4000, 3000)
    expect(geoToPx(r.georef)(mx, my).map((v) => Math.round(v * 1e3) / 1e3)).toEqual([4000, 3000])
    expect([lng, lat]).toEqual(metersToLngLat(mx, my))
  })
})

describe('几份底图按缩放级别怎么叠（真实级别优先）', () => {
  const sky = [{ id: 'A', minZoom: 6, maxZoom: 10, order: 1 }, { id: 'B', minZoom: 11, maxZoom: 12, order: 0 }]
  const at = (z: number, src = sky) => Object.fromEntries(layerStatesAt(src, z).map((s) => [s.id, s]))
  it('z10：只有 A 有真实瓦片；B 不画（不能把 z11 缩小了盖住 A 的真实瓦片）', () => {
    const s = at(10)
    expect(s.A).toMatchObject({ native: true, show: true })
    expect(s.B!.show).toBe(false)
  })
  it('z11：B 有真实瓦片在上；A 的 z10 放大着留在下面补位，永远不盖住 B', () => {
    const s = at(11)
    expect(s.B).toMatchObject({ native: true, show: true })
    expect(s.A).toMatchObject({ native: false, show: true })
    expect(s.B!.z).toBeGreaterThan(s.A!.z)
  })
  it('用户把 A 排在 B 上面也一样：z11 时 B 的真实瓦片仍在 A 的放大图上面', () => {
    const s = at(11, [{ id: 'A', minZoom: 6, maxZoom: 10, order: 0 }, { id: 'B', minZoom: 11, maxZoom: 12, order: 1 }])
    expect(s.B!.z).toBeGreaterThan(s.A!.z)
  })
  it('超过所有最高级（z14）：最高级那份放大着画，别的做补位；低于所有最低级（z4）：最低级那份缩小着画，别的不画', () => {
    expect(at(14).B).toMatchObject({ show: true }); expect(at(14).B!.z).toBeGreaterThan(at(14).A!.z)
    expect(at(4).A!.show).toBe(true); expect(at(4).B!.show).toBe(false)
  })
  it('有空档（6–8 与 11–12，z9/z10）：取级别最近的那份；z9 用 A 放大，z10 离 B 更近也只在 A 之后（A 距 2、B 距 1 → B 缩小）', () => {
    const gap = [{ id: 'A', minZoom: 6, maxZoom: 8, order: 1 }, { id: 'B', minZoom: 11, maxZoom: 12, order: 0 }]
    expect(at(9, gap).A!.show).toBe(true); expect(at(9, gap).B!.show).toBe(false)
    expect(at(10, gap).B!.show).toBe(true)
  })
  it('只有一份、没有来源：不出错', () => {
    expect(layerStatesAt([], 5)).toEqual([])
    expect(layerStatesAt([{ id: 'X', minZoom: 3, maxZoom: 5, order: 0 }], 9)[0]).toMatchObject({ show: true })
  })
})

describe('经纬度数据落在瓦片层上（core/map/base.ts 的换算）', () => {
  const r = frameForRanges([{ minZoom: 6, maxZoom: 12, bounds: [-122.4, 36.0, -120.1, 37.9] }])!
  const base = { kind: 'canvas' as const, georef: r.georef }
  it('经纬度的数据 → 场景像素 = 框架里的同一个换算；再逆回来是原来的经纬度；像素坐标的数据原样', () => {
    const to = toScenePx(base, { space: 'lnglat' })!, back = fromScenePx(base, { space: 'lnglat' })!
    const p = to(-121.3, 36.9)
    expect(p[0]).toBeCloseTo(lngLatToPixel(r.frame, -121.3, 36.9)[0], 6)
    expect(p[1]).toBeCloseTo(lngLatToPixel(r.frame, -121.3, 36.9)[1], 6)
    const g = back(p[0], p[1])
    expect(g[0]).toBeCloseTo(-121.3, 9); expect(g[1]).toBeCloseTo(36.9, 9)
    expect(toScenePx(base, { space: 'px' })!(5, 6)).toEqual([5, 6])
  })
  it('度数配准（普通图片的经纬度配准）不受影响：仍然按度数仿射', () => {
    const deg = { kind: 'canvas' as const, georef: { kind: 'affine' as const, a: 0.001, b: 0, c: -122, d: 0, e: -0.001, f: 38 } }
    const q = toScenePx(deg, { space: 'lnglat' })!(-121, 37)
    expect(q[0]).toBeCloseTo(1000, 6); expect(q[1]).toBeCloseTo(1000, 6)
  })
})

describe('坐标系换算（core/map/crs.ts，proj4）', () => {
  it('EPSG:3857 / 3857 的 WKT：和手写公式一致；经纬度坐标系 = 度数；没写 = 度数；认不出 = unknown', async () => {
    const { crsConverter } = await import('../../src/core/map/crs')
    const m = crsConverter('EPSG:3857')
    expect(m.kind).toBe('projected')
    if (m.kind === 'projected') { const [x, y] = m.toCrs(10, 20); expect(x).toBeCloseTo(10 * (MERC_C / 360), 3); expect(y).toBeCloseTo(2273030.9269, 2) }
    expect(crsConverter('EPSG:4326').kind).toBe('degrees')
    expect(crsConverter(undefined).kind).toBe('degrees')
    expect(crsConverter('GEOGCS["WGS 84",DATUM["WGS_1984",SPHEROID["WGS 84",6378137,298.257223563]],PRIMEM["Greenwich",0],UNIT["degree",0.0174532925199433]]').kind).toBe('degrees')
    expect(crsConverter('这不是坐标系').kind).toBe('unknown')
    expect(crsConverter('GEOGCRS["Toril GCS",DATUM["Toril",ELLIPSOID["Toril",6410000,160.25]],CS[ellipsoidal,2]]').kind).toBe('degrees') // WKT2 的纯经纬度坐标系
    expect(crsConverter('PROJCRS["Some local grid",BASEGEOGCRS["X"]]').kind).toBe('unknown') // 投影坐标系但认不出：不猜
  })
  it('UTM 10N（WKT）：经度 −123（中央经线）、纬度 0 → x = 500000、y = 0；逆换算回到原来的经纬度', async () => {
    const { crsConverter } = await import('../../src/core/map/crs')
    const wkt = 'PROJCS["WGS 84 / UTM zone 10N",GEOGCS["WGS 84",DATUM["WGS_1984",SPHEROID["WGS 84",6378137,298.257223563]],PRIMEM["Greenwich",0],UNIT["degree",0.0174532925199433]],PROJECTION["Transverse_Mercator"],PARAMETER["latitude_of_origin",0],PARAMETER["central_meridian",-123],PARAMETER["scale_factor",0.9996],PARAMETER["false_easting",500000],PARAMETER["false_northing",0],UNIT["metre",1]]'
    const c = crsConverter(wkt)
    expect(c.kind).toBe('projected')
    if (c.kind === 'projected') {
      const [x, y] = c.toCrs(-123, 0)
      expect(x).toBeCloseTo(500000, 1); expect(Math.abs(y)).toBeLessThan(0.01)
      const [lng, lat] = c.fromCrs(...c.toCrs(-121.7, 37.2))
      expect(lng).toBeCloseTo(-121.7, 7); expect(lat).toBeCloseTo(37.2, 7)
    }
  })
})

describe('数据自己的坐标系（投影米）→ 场景像素：独立控制点按配准的仿射手算，不从被测函数反推', () => {
  // 配准：EPSG:3857 的米，原点 (1000000, 5100000)，每像素 100 米（向下为负）；数据层同样写 EPSG:3857
  const base = { kind: 'canvas' as const, georef: { kind: 'affine' as const, a: 100, b: 0, c: 1000000, d: 0, e: -100, f: 5100000, crs: 'EPSG:3857' } }
  it('数据是同一个投影（GeoPackage 里 3857 的点）：米直接换像素，(1025600, 5087200) → (256, 128)', () => {
    const p = toScenePx(base, { space: 'lnglat', crs: 'EPSG:3857' })!(1025600, 5087200)
    expect(p[0]).toBeCloseTo(256, 6); expect(p[1]).toBeCloseTo(128, 6)
    const q = fromScenePx(base, { space: 'lnglat', crs: 'EPSG:3857' })!(256, 128)
    expect(q[0]).toBeCloseTo(1025600, 4); expect(q[1]).toBeCloseTo(5087200, 4)
  })
  it('数据是经纬度、底图是投影米：先换成米再算像素（和 OSM 公式一致）；数据写的是 WKT 的 3857 也一样', () => {
    // 1025600 米 / 5087200 米 → 经纬度（Web 墨卡托逆公式，测试里独立写）
    const R = 6378137, lng = (1025600 / R) * 180 / Math.PI, lat = (2 * Math.atan(Math.exp(5087200 / R)) - Math.PI / 2) * 180 / Math.PI
    const p = toScenePx(base, { space: 'lnglat' })!(lng, lat)
    expect(p[0]).toBeCloseTo(256, 4); expect(p[1]).toBeCloseTo(128, 4)
    const wkt = 'PROJCRS["WGS 84 / Pseudo-Mercator",BASEGEOGCRS["WGS 84"],CONVERSION["Popular Visualisation Pseudo-Mercator"]]'
    const w = toScenePx(base, { space: 'lnglat', crs: wkt })!(1025600, 5087200)
    expect(w[0]).toBeCloseTo(256, 4); expect(w[1]).toBeCloseTo(128, 4)
  })
  it('数据写明是投影坐标系却认不出：不画并说原因（不把米当度数）', () => {
    const bad = 'PROJCS["Weird",GEOGCS["x"],PROJECTION["Some_Unknown_Projection"]]'
    expect(toScenePx(base, { space: 'lnglat', crs: bad })).toBeNull()
  })
})
