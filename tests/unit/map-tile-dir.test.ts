// P8-5B1：瓦片目录（readers/tile-dir.ts）：认目录、认方向声明、按实际瓦片算范围、TMS 翻行。
import { describe, expect, it } from 'vitest'
import { TileDirSource, describeDir, dirHeader, tileGroups } from '../../src/core/map/sources/readers/tile-dir'

describe('认瓦片目录', () => {
  it('{z}/{x}/{y}.ext 按所在目录分组；零散的数字名图片、不是图片的不算', () => {
    const g = tileGroups(['a/b/0/0/0.png', 'a/b/1/0/1.png', 'a/b/1/1/0.jpg', 'a/b/readme.txt', 'x/1/1/1.png', 'c/3/4/5.webp', 'c/3/4/6.webp'])
    expect(g.map((x) => [x.root, x.tiles.length])).toEqual([['a/b', 3], ['c', 2]])
    expect(tileGroups(['0/0/0.png', '1/0/0.png']).map((x) => x.root)).toEqual(['']) // 根目录也行
  })
})
describe('方向只认目录自己的声明', () => {
  const xml = (profile: string, srs = 'EPSG:3857') => `<?xml version="1.0"?><TileMap version="1.0.0"><SRS>${srs}</SRS><TileSets profile="${profile}"><TileSet href="0" order="0"/></TileSets></TileMap>`
  it('tilemapresource.xml = TMS；非网墨卡托说明原因；不是 TileMap = 不认', () => {
    expect(describeDir('d/tilemapresource.xml', xml('mercator'))).toMatchObject({ ok: { scheme: 'tms' } })
    expect(describeDir('d/tilemapresource.xml', xml('geodetic', 'EPSG:4326'))).toMatchObject({ problem: expect.stringContaining('geodetic') })
    expect(describeDir('d/x.xml', '<foo/>')).toBeNull()
  })
  it('JSON 带 scheme（xyz / tms）才认；没写 scheme 的 metadata.json、带 tiles 地址的在线描述都不认', () => {
    expect(describeDir('metadata.json', '', { scheme: 'xyz', minzoom: 0 })).toMatchObject({ ok: { scheme: 'xyz' } })
    expect(describeDir('metadata.json', '', { scheme: 'tms' })).toMatchObject({ ok: { scheme: 'tms' } })
    expect(describeDir('metadata.json', '', { name: 'x', format: 'png', minzoom: '0' })).toBeNull()
    expect(describeDir('tile.json', '', { scheme: 'xyz', tiles: ['https://x/{z}/{x}/{y}.png'] })).toBeNull()
    expect(describeDir('tile.json', '', { scheme: 'zxy' })).toBeNull()
  })
})
describe('范围和级别按目录里实际有的瓦片算', () => {
  const t = (z: number, x: number, y: number, ext = 'png') => ({ path: `${z}/${x}/${y}.${ext}`, z, x, y, ext })
  it('范围用最细一级算；最细一级只有一小块时，粗一级确定有内容的部分也算进去', () => {
    // 1 级一块盖住四分之一个世界，2 级只有其中一块：图就是 2 级那一块大
    expect(dirHeader([t(1, 0, 0), t(2, 1, 1)], 'xyz')).toMatchObject({ minLon: -90, maxLon: 0, minLat: 0 })
    // 2 级 4×4 铺满，3 级只有一块细的：2 级中间的 2×2 块一定是满的，不能只剩那一小块
    const all = [0, 1, 2, 3].flatMap((x) => [0, 1, 2, 3].map((y) => t(2, x, y)))
    expect(dirHeader([...all, t(3, 3, 3)], 'xyz')).toMatchObject({ minLon: -90, maxLon: 90 })
  })
  it('XYZ：z1 的 (0,0) 是西北角；TMS：同一个文件名翻成南半球', () => {
    const xyz = dirHeader([t(1, 0, 0)], 'xyz'), tms = dirHeader([t(1, 0, 0)], 'tms')
    expect([xyz.minLon, xyz.maxLon, xyz.minZoom, xyz.maxZoom, xyz.tileType]).toEqual([-180, 0, 1, 1, 2])
    expect(xyz.maxLat).toBeCloseTo(85.0511, 3); expect(xyz.minLat).toBeCloseTo(0, 6)
    expect(tms.maxLat).toBeCloseTo(0, 6); expect(tms.minLat).toBeCloseTo(-85.0511, 3)
  })
  it('级别取头尾，范围取最细一级；编码按多数', () => {
    const h = dirHeader([t(0, 0, 0, 'jpg'), t(2, 1, 1, 'jpg'), t(2, 2, 1, 'png')], 'xyz')
    expect([h.minZoom, h.maxZoom, h.tileType, h.numAddressedTiles]).toEqual([0, 2, 3, 3])
    expect(h.minLon).toBeCloseTo(-90, 6); expect(h.maxLon).toBeCloseTo(90, 6)
  })
})
describe('取块', () => {
  it('TMS 目录：画布问 XYZ 的 (z,x,y)，翻成文件名里的 y；缺块 = undefined', async () => {
    const tiles = [{ path: 'd/2/1/3.png', z: 2, x: 1, y: 3, ext: 'png' }]
    const asked: string[] = []
    const s = new TileDirSource(tiles, 'tms', async (p) => { asked.push(p); return new Uint8Array([1, 2, 3]) })
    expect((await s.getZxy(2, 1, 0))?.data.byteLength).toBe(3) // XYZ y=0 ↔ TMS y=3
    expect(await s.getZxy(2, 1, 3)).toBeUndefined()
    expect(asked).toEqual(['d/2/1/3.png'])
    const x = new TileDirSource(tiles, 'xyz', async () => new Uint8Array(1))
    expect(await x.getZxy(2, 1, 0)).toBeUndefined(); expect(await x.getZxy(2, 1, 3)).toBeDefined()
  })
})
