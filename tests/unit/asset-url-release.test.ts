// 图片地址的借用与释放：大图借的人都还了才释放；url() 拿走过的永远不放；原件包最多留 2 份。
import { describe, expect, it, vi } from 'vitest'
import { zipSync } from 'fflate'
import { AssetUrls, RELEASE_MIN } from '../../src/core/files/asset-urls'
import { packSrc } from '../../src/core/files/asset-ref'
import { TrpgDatabase } from '../../src/core/db'

const src = (c: string): string => `trpg-asset/${c.repeat(64)}.png`
async function run(fn: (urls: AssetUrls, db: TrpgDatabase, revoked: string[]) => Promise<void>): Promise<void> {
  const db = new TrpgDatabase(`urls-${crypto.randomUUID()}`)
  const revoked: string[] = []
  let n = 0
  const made = vi.spyOn(URL, 'createObjectURL').mockImplementation(() => `blob:${++n}`)
  const gone = vi.spyOn(URL, 'revokeObjectURL').mockImplementation((u) => { revoked.push(u) })
  const put = (c: string, size: number): Promise<string> => db.blobs.put({ hash: c.repeat(64), bytes: new Uint8Array(size), mime: 'image/png', size, createdAt: 0 })
  try {
    for (const c of 'abcd') await put(c, RELEASE_MIN)
    await put('e', 10)
    await fn(new AssetUrls(db, () => 0), db, revoked)
  } finally { made.mockRestore(); gone.mockRestore(); await db.delete() }
}

describe('AssetUrls.borrow', () => {
  it('借两次还一次不释放；还清后离开地图才放大图，小图不放', () => run(async (urls, _db, revoked) => {
    const a = urls.borrow(src('a')), b = urls.borrow(src('a')), small = urls.borrow(src('e'))
    const first = await a.url; await small.url
    a.release(); a.release(); urls.releaseUrls()
    expect(revoked).toEqual([])
    b.release(); small.release(); urls.releaseUrls()
    expect(revoked).toEqual([first])
    const again = urls.borrow(src('a'))
    expect(await again.url).not.toBe(first)
  }))
  it('最近归还的留 2 份，第 3 份挤掉最早的', () => run(async (urls, _db, revoked) => {
    const got: string[] = []
    for (const c of 'abc') { const l = urls.borrow(src(c)); got.push((await l.url)!); l.release() }
    expect(revoked).toEqual([got[0]])
  }))
  it('还两张、切楼层还在，离开地图才放', () => run(async (urls, _db, revoked) => {
    const got: string[] = []
    for (const c of 'ab') { const l = urls.borrow(src(c)); got.push((await l.url)!); l.release() }
    urls.releaseBytes()
    expect(revoked).toEqual([])
    expect(await urls.borrow(src('a')).url).toBe(got[0])
    urls.releaseUrls()
    expect(revoked).toEqual([got[1]])
  }))
  it('url() 拿过的不释放（先拿后借、先借后拿都一样）', () => run(async (urls, _db, revoked) => {
    const kept = await urls.url(src('a'))
    const a = urls.borrow(src('a')); a.release()
    const b = urls.borrow(src('b')); await urls.url(src('b')); b.release()
    urls.releaseUrls()
    expect(revoked).toEqual([])
    expect(await urls.url(src('a'))).toBe(kept)
  }))
  it('取地址途中就还了，取到以后照样能释放', () => run(async (urls, _db, revoked) => {
    const a = urls.borrow(src('a'))
    a.release()
    const url = await a.url
    urls.releaseUrls()
    expect(revoked).toEqual([url])
  }))
  it('原件包解开的最多留 2 份', () => run(async (urls, db) => {
    for (const c of '123') { const bytes = zipSync({ 'x.png': new Uint8Array([1]) }); await db.blobs.put({ hash: c.repeat(64), bytes, mime: 'application/zip', size: bytes.length, createdAt: 0 }); await urls.packFile(packSrc(src(c), 'x.png')) }
    expect((urls as unknown as { packs: Map<string, unknown> }).packs.size).toBe(2)
  }))
})
