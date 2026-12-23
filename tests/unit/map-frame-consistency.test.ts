// 地图空间（P8-rendering 单元 1，规划 §3）：一张图自己的坐标定一次，和底图有几级、是本地还是链接无关。
//   期望值按网墨卡托公式独立算（巴黎城堡的经纬度、地球一圈 40,075,016.68 米）。
import { describe, expect, it } from 'vitest'
import { unionDataBoxes } from '../../src/core/map/content/data-canvas'
import { spaceOfFrame, spaceOfRange, type MapSpace } from '../../src/core/map/content/map-space'
import { geoToPx } from '../../src/core/map/georef'

const C = 40075016.685578488
const meters = (lng: number, lat: number): [number, number] => [(lng / 360) * C, (Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) / (2 * Math.PI)) * C]
const place = (s: MapSpace, lng: number, lat: number): [number, number] => geoToPx(s.georef!)(...meters(lng, lat))

describe('地图空间', () => {
  it('长边 4096、EPSG:3857、不旋转；范围的四角正好在图的四角', () => {
    const s = spaceOfRange([2, 48, 3, 49])!
    expect([Math.max(s.width, s.height), s.georef!.crs, s.georef!.b, s.georef!.d]).toEqual([4096, 'EPSG:3857', 0, 0])
    const [x0, y0] = place(s, 2, 49), [x1, y1] = place(s, 3, 48)
    expect([x0, y0]).toEqual([expect.closeTo(0, 6), expect.closeTo(0, 6)])
    expect([x1, y1]).toEqual([expect.closeTo(s.width, 0), expect.closeTo(s.height, 0)])
  })
  it('地点的范围四周留一圈；只有一个点也有大小；全世界不超出网墨卡托', () => {
    const s = spaceOfRange([2, 48, 3, 49], { margin: true })!, [x, y] = place(s, 2, 49)
    expect(x).toBeGreaterThan(100); expect(y).toBeGreaterThan(100)
    expect(spaceOfRange([2.4, 48.8, 2.4, 48.8], { margin: true })).toMatchObject({ width: 4096, height: 4096 })
    const world = spaceOfRange([-180, -90, 180, 90])!
    expect([world.width, world.height]).toEqual([4096, 4096])
  })
  it('用户建的空白图：尺寸不改，范围居中放进去', () => {
    const s = spaceOfRange([0, 0, 10, 10], { size: { width: 2000, height: 1000 } })!
    expect([s.width, s.height]).toEqual([2000, 1000])
    const [x0] = place(s, 0, 10), [x1] = place(s, 10, 0)
    expect(x0 + x1).toBeCloseTo(2000, 3)
  })
  it('作者写的图幅（不是像素也行）：按长宽比，不带地球坐标', () => {
    expect(spaceOfFrame({ width: 3000, height: 4524 })).toMatchObject({ width: 2716, height: 4096, georef: { a: 1, e: 1, source: 'map-space' } })
    expect(spaceOfFrame({ width: 72, height: 76.5 })).toMatchObject({ width: 3855, height: 4096 })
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
