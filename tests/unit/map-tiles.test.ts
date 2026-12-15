// P8-2 第二步：在线瓦片按范围取。编号照 OSM Slippy map 约定，预期值按该约定手算（不拿实现自己的结果当答案）。
import { describe, expect, it } from 'vitest'
import { latToTileY, lngToTileX, tileBox, tilesIn, tileUrl } from '../../src/core/map/content/tiles'
import { describeTiles, expandSubdomains } from '../../src/core/map/sources/builders/tiles'
import { checkLocation, shownUrl } from '../../src/core/map/sources/records'
import { serviceReader } from '../../src/core/map/content/locations'

const svc = (over: Record<string, unknown> = {}, tpl = ['https://t.example.test/{z}/{x}/{y}.png']) => describeTiles('xyz', { attribution: '© 测试', ...over }, tpl).service

describe('瓦片编号（OSM Slippy map 约定）', () => {
  it('缩放 0 只有一块；缩放 1 四块，西北是 0/0、东南是 1/1', () => {
    expect([lngToTileX(-180, 0), latToTileY(85, 0)]).toEqual([0, 0])
    expect([lngToTileX(-90, 1), latToTileY(45, 1)]).toEqual([0, 0])
    expect([lngToTileX(90, 1), latToTileY(-45, 1)]).toEqual([1, 1])
  })
  it('伦敦（-0.1278, 51.5074）在缩放 10 是 511/340（OSM wiki 公式手算）', () => {
    expect([lngToTileX(-0.1278, 10), latToTileY(51.5074, 10)]).toEqual([511, 340])
  })
  it('一块瓦片的经纬范围：缩放 1 的 0/0 是西半球北半边', () => {
    const b = tileBox({ z: 1, x: 0, y: 0 })
    expect(b.west).toBe(-180); expect(b.east).toBe(0); expect(b.south).toBeCloseTo(0, 9); expect(b.north).toBeCloseTo(85.0511, 3)
  })
})

describe('按范围取哪些瓦片', () => {
  it('整个世界缩放 1 = 4 块，行列顺序按 y 再 x', () => {
    const { tiles } = tilesIn(svc(), { west: -180, south: -85, east: 180, north: 85 }, 1)
    expect(tiles.map((t) => `${t.x}/${t.y}`)).toEqual(['0/0', '1/0', '0/1', '1/1'])
  })
  it('只要东北一角 = 只取那一块', () => {
    expect(tilesIn(svc(), { west: 10, south: 10, east: 20, north: 20 }, 1).tiles).toEqual([{ z: 1, x: 1, y: 0 }])
  })
  it('与服务范围求交；不相交、缩放越界写原因；太大报错（不整站抓）', () => {
    const s = svc({ bounds: [0, 0, 180, 85], minzoom: 2, maxzoom: 4 })
    expect(tilesIn(s, { west: -180, south: -85, east: 180, north: 85 }, 2).tiles.every((t) => t.x >= 2 && t.y <= 1)).toBe(true)
    expect(tilesIn(s, { west: -50, south: -50, east: -10, north: -10 }, 2).problems[0]).toMatch(/不在服务范围/)
    expect(tilesIn(s, { west: 0, south: 0, east: 10, north: 10 }, 5).problems[0]).toMatch(/不在服务提供/)
    expect(() => tilesIn(svc(), { west: -180, south: -85, east: 180, north: 85 }, 10)).toThrow(/上限/)
  })
})

describe('瓦片地址', () => {
  it('XYZ 原样；TMS 的 y 从南往北；{-y} 也是翻过来的 y', () => {
    expect(tileUrl(svc(), { z: 3, x: 2, y: 1 })).toBe('https://t.example.test/3/2/1.png')
    expect(tileUrl(describeTiles('tms', {}, ['https://t/{z}/{x}/{y}.png']).service, { z: 3, x: 2, y: 1 })).toBe('https://t/3/2/6.png')
    expect(tileUrl(svc({}, ['https://t/{z}/{x}/{-y}.png']), { z: 3, x: 2, y: 1 })).toBe('https://t/3/2/6.png')
  })
  it('子域名模板按 subdomains 展开、按 x + y 轮换', () => {
    const s = svc({}, expandSubdomains('https://{s}.t.example.test/{z}/{x}/{y}.png', ['a', 'b']))
    expect([tileUrl(s, { z: 1, x: 0, y: 0 }), tileUrl(s, { z: 1, x: 1, y: 0 })]).toEqual(['https://a.t.example.test/1/0/0.png', 'https://b.t.example.test/1/1/0.png'])
  })
  it('模板地址能过存档检查、显示时占位原样；带令牌的模板拒收', () => {
    expect(() => checkLocation({ kind: 'service', protocol: 'xyz', url: 'https://{s}.tile.example.test/{z}/{x}/{y}.png' })).not.toThrow()
    expect(shownUrl('https://{s}.tile.example.test/{z}/{x}/{-y}.png?token=SECRET')).toBe('https://{s}.tile.example.test/{z}/{x}/{-y}.png?…')
    expect(() => checkLocation({ kind: 'service', protocol: 'xyz', url: 'https://t/{z}/{x}/{y}.png?access_token=SECRET' })).toThrow(/临时授权/)
  })
})

describe('服务描述（TileJSON 3.0.0 字段与默认值）', () => {
  it('没写的按规范默认值；没署名写明', () => {
    const { service, problems } = describeTiles('xyz', {}, ['https://t/{z}/{x}/{y}.png'])
    expect(service).toMatchObject({ scheme: 'xyz', minzoom: 0, maxzoom: 30, tileSize: 256, attribution: null, crs: 'EPSG:3857' })
    expect(problems.join()).toMatch(/署名/)
  })
  it('xyz / tms / tilejson 都登记到同一个瓦片读取器', () => {
    expect(['xyz', 'tms', 'tilejson'].map(serviceReader)).toEqual(['tiles', 'tiles', 'tiles'])
  })
})
