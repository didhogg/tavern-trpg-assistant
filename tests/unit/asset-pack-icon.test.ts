// 地图原件包（KMZ）里的图标用到自己的点上：提取被用的那一张原始图片存成哈希文件（驾驶员 12-20 裁决）；不转码、不批量解包、不自动收藏、同内容只存一份。
import { zipSync } from 'fflate'
import { describe, expect, it } from 'vitest'
import { AssetCenter } from '../../src/core/assets/center'
import { AssetUrls } from '../../src/core/files/asset-urls'
import { assetHashOf, packSrc, parsePackSrc } from '../../src/core/files/asset-ref'
import { ownIcons } from '../../src/core/map/icon-resolve'
import type { MapLayer } from '../../src/core/map/layers'
import { withDb } from '../helpers/fixtures'

const png = (n: number): Uint8Array => new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, n, n, n, n])
const H = 'a'.repeat(64)

describe('包内图标：用的时候才提取成按哈希的普通文件', () => {
  it('从 KMZ 包里取这一张原始字节；同内容再用一次不再多存；包里的别的图不动', async () => {
    await withDb(async (db) => {
      const kmz = zipSync({ 'doc.kml': new TextEncoder().encode('<kml/>'), 'icons/a.png': png(1), 'icons/b.png': png(2) })
      await db.blobs.put({ hash: H, bytes: kmz, mime: 'application/vnd.google-earth.kmz', size: kmz.length, createdAt: 1 })
      const center = new AssetCenter(db)
      const src = packSrc(`trpg-asset/${H}.kmz`, 'icons/a.png')
      expect(parsePackSrc(src)).toEqual({ asset: `trpg-asset/${H}.kmz`, path: 'icons/a.png' })
      expect(assetHashOf(src)).toBeNull() // 包内地址不是图片表地址，不会被当成整个包去显示
      const before = (await db.blobs.toArray()).length
      const r = await center.pick('icon', { kind: 'stored', src, name: 'a', origin: { kind: 'local', label: 'a.png' } })
      expect(r.ok).toBe(true)
      if (!r.ok) return
      expect(r.picked.src).toMatch(/^trpg-asset\/[0-9a-f]{64}\.png$/)
      const rec = await db.blobs.get(assetHashOf(r.picked.src)!)
      expect(Array.from(rec!.bytes!)).toEqual(Array.from(png(1))) // 原始字节，不转码
      const again = await center.pick('icon', { kind: 'stored', src, name: 'a', origin: { kind: 'local', label: 'a.png' } })
      expect(again.ok && again.picked.src).toBe(r.picked.src)
      expect((await db.blobs.toArray()).length).toBe(before + 1) // 只多一张，包里的 b.png 没被解出来
      expect((await center.store.all()).length).toBe(0) // 不自动收藏
      // 同一个包显示时：按包内路径取这一张，不是整个包
      const urls = new AssetUrls(db, () => 1)
      expect((await urls.packFile(src))!.bytes.length).toBe(png(1).length)
      expect(await urls.packFile(packSrc(`trpg-asset/${H}.kmz`, 'icons/none.png'))).toBeNull()
    })
  })
  it('本图自带清单：KMZ 包里的全部图片 + 同批依赖文件，按来源分组，同一张只列一次', () => {
    const info = { dir: '', files: [{ path: 'a.geojson', asset: `trpg-asset/${'1'.repeat(64)}.geojson` }, { path: 'icons/x.webp', asset: `trpg-asset/${'2'.repeat(64)}.webp` }], pack: `trpg-asset/${H}.kmz`, packNames: ['icons/p.png', 'icons/q.png'] }
    const l = (id: string) => ({ id, name: id, origin: { type: 'source', source: 's1' }, source: { label: '深水城.kmz' }, meta: { icons: info } }) as unknown as MapLayer
    const out = ownIcons([l('A'), l('B')])
    expect(out.map((o) => o.name)).toEqual(['x', 'p', 'q'])
    expect(new Set(out.map((o) => o.source))).toEqual(new Set(['深水城.kmz']))
    expect(out[1]!.icon.src).toBe(packSrc(`trpg-asset/${H}.kmz`, 'icons/p.png'))
  })
})
