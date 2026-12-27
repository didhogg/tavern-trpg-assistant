// P8-F F1：QGIS 数据源写法的读法（答案照 QGIS 自己的测试 tests/src/python/test_provider_ogr.py testDecodeEncodeUri*）、
//   原件入库空间不够时的处理。读取链路本身在 tests/e2e/map-sources/f1-run.mjs（两内核）和 f1-host.mjs（真机）验。
import { describe, expect, it } from 'vitest'
import { cleanSubset, decodeOgrUri, readPath, subsetIsSql } from '../../src/core/map/sources/readers/qgis-uri'
import { ingestFiles, StorageFullError } from '../../src/core/map/sources/worker-files'
import type { TrpgDatabase } from '../../src/core/db'

const pick = (u: ReturnType<typeof decodeOgrUri>) => Object.fromEntries(Object.entries(u).filter(([, v]) => v !== undefined && !(Array.isArray(v) && !v.length) && !(typeof v === 'object' && v && !Array.isArray(v) && !Object.keys(v).length)))

describe('decodeOgrUri（QGIS testDecodeEncodeUriVsizip / CredentialOptions 原例）', () => {
  it('/vsizip/ 前缀与后缀', () => {
    expect(pick(decodeOgrUri('/vsizip//my/file.zip/shapefile.shp'))).toEqual({ path: '/my/file.zip', vsiPrefix: '/vsizip/', vsiSuffix: '/shapefile.shp' })
    expect(pick(decodeOgrUri('/my/file.zip'))).toEqual({ path: '/my/file.zip' })
    expect(pick(decodeOgrUri('/vsizip//my/file.zip|layername=shapefile'))).toEqual({ path: '/my/file.zip', layerName: 'shapefile', vsiPrefix: '/vsizip/' })
    expect(pick(decodeOgrUri('/vsizip//my/file.zip|layername=shapefile|subset="field"=\'value\''))).toEqual({ path: '/my/file.zip', layerName: 'shapefile', subset: '"field"=\'value\'', vsiPrefix: '/vsizip/' })
  })
  it('打开选项与凭据选项', () => {
    expect(pick(decodeOgrUri('/my/vector.shp|option:AN=OPTION|credential:ANOTHER=BBB|credential:SOMEKEY=AAAAA'))).toEqual({ path: '/my/vector.shp', credentialOptions: { ANOTHER: 'BBB', SOMEKEY: 'AAAAA' }, openOptions: ['AN=OPTION'] })
  })
  it('筛选条件里有换行和 |：|subset= 到结尾整段', () => {
    const u = decodeOgrUri('./toril_gis_layers.gpkg|layername=core.polygons_v|subset="layer_id" = \'srf_nat_land_pg\'\n\nAND "feature_class" NOT LIKE \'Floating | Ice\'')
    expect(u.path).toBe('./toril_gis_layers.gpkg')
    expect(u.layerName).toBe('core.polygons_v')
    expect(u.subset).toBe('"layer_id" = \'srf_nat_land_pg\'\n\nAND "feature_class" NOT LIKE \'Floating | Ice\'')
  })
})

describe('cleanSubset / subsetIsSql（QgsOgrProviderUtils::cleanSubsetString / setSubsetString）', () => {
  it('去掉 -- 注释，字面量里的 -- 留着，首尾空白去掉', () => {
    expect(cleanSubset('-- 整行注释\n"a" = 1 -- 行尾注释\n AND "b" = \'x--y\'  ')).toBe('"a" = 1 \n AND "b" = \'x--y\'')
  })
  it('SELECT / WITH 开头走 SQL，其余走属性筛选', () => {
    expect(subsetIsSql('SELECT * FROM t')).toBe(true)
    expect(subsetIsSql('with x as (select 1) select * from x')).toBe(true)
    expect(subsetIsSql('"a" = 1')).toBe(false)
  })
})

describe('readPath（工程相对路径）', () => {
  it('./ 与 ../ 相对工程文件所在目录；其他原样标成绝对', () => {
    expect(readPath('toril/toril_gis.qgs', './data/dem_v4.tif')).toEqual({ path: 'toril/data/dem_v4.tif', absolute: false })
    expect(readPath('a/b/p.qgs', '../x.gpkg')).toEqual({ path: 'a/x.gpkg', absolute: false })
    expect(readPath('p.qgs', '/abs/x.gpkg')).toEqual({ path: '/abs/x.gpkg', absolute: true })
  })
})

describe('原件入库', () => {
  it('任何类型都收：扩展名照原名，类型认不出 = 通用二进制', async () => {
    const rows = new Map<string, unknown>()
    const db = { blobs: { where: () => ({ equals: (h: string) => ({ count: async () => (rows.has(h) ? 1 : 0) }) }), get: async (h: string) => rows.get(h), put: async (r: { hash: string }) => { rows.set(r.hash, r) } } } as unknown as TrpgDatabase
    const out = await ingestFiles(db, [{ path: 'x/toril.qgs', file: new Blob(['<qgis/>']) }, { path: 'a.weird', file: new Blob([new Uint8Array([1, 2, 3])]) }], 0)
    expect(out.files.map((f) => [f.path, f.mime, f.asset.split('.').pop()])).toEqual([['x/toril.qgs', 'application/x-qgis-project', 'qgs'], ['a.weird', 'application/octet-stream', 'weird']])
    expect(rows.size).toBe(2)
    // 新存的才算这一批的：再存一次同样的内容 = 原来就有，不算新存
    expect(out.added.length).toBe(2)
    expect((await ingestFiles(db, [{ path: 'again.qgs', file: new Blob(['<qgis/>']) }], 1)).added).toEqual([])
  })
  it('读不到字节的文件（浏览器报 NotFoundError 之类）：单独列成访问失败，其余照常入库，不拖垮整批', async () => {
    const rows = new Map<string, unknown>()
    const db = { blobs: { where: () => ({ equals: (h: string) => ({ count: async () => (rows.has(h) ? 1 : 0) }) }), get: async (h: string) => rows.get(h), put: async (r: { hash: string }) => { rows.set(r.hash, r) } } } as unknown as TrpgDatabase
    const gone = { size: 1, slice: () => gone, arrayBuffer: async () => { throw Object.assign(new Error('The object can not be found here.'), { name: 'NotFoundError' }) } } as unknown as Blob
    const out = await ingestFiles(db, [{ path: 'dir/.DS_Store', file: gone }, { path: 'dir/map.png', file: new Blob([new Uint8Array([1])]) }], 0)
    expect(out.files.map((f) => f.path)).toEqual(['dir/map.png'])
    expect(out.unreadable).toEqual([{ path: 'dir/.DS_Store', reason: 'NotFoundError：The object can not be found here.' }])
  })
  it('空间不够：明确报错，不改存别的东西', async () => {
    const db = { blobs: { where: () => ({ equals: () => ({ count: async () => 0 }) }), get: async () => undefined, put: async () => { throw Object.assign(new Error('quota'), { name: 'QuotaExceededError' }) } } } as unknown as TrpgDatabase
    await expect(ingestFiles(db, [{ path: 'big.gpkg', file: new Blob([new Uint8Array(10)]) }], 0)).rejects.toBeInstanceOf(StorageFullError)
  })
})

describe('统一写入入口的编号核对（所有格式共用）', () => {
  it('重号、精度丢失、没编号都拒收；正常编号原样', async () => {
    const { checkedIds } = await import('../../src/core/map/sources/worker-build')
    expect(checkedIds([1, '2', 'a'], 't')).toEqual(['1', '2', 'a'])
    expect(() => checkedIds([1, '1'], 't')).toThrow(/互相覆盖/)
    expect(() => checkedIds([2 ** 53 + 2], 't')).toThrow(/精度/)
    expect(() => checkedIds([undefined], 't')).toThrow(/没有编号/)
    expect(() => checkedIds([1.5], 't')).toThrow()
  })
})
