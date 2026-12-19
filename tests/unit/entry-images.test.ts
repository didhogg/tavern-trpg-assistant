// 条目的图片说明（P8-ASSET-1 步骤 2）：角色只信作者声明的；棋子图三种情况分开；条目页和素材库读同一份。
import { describe, expect, it } from 'vitest'
import { describeEntryImages, imageBlocksOf, ROLE_ORDER } from '../../src/library/entry-images'

const art = (path: string, extra: Record<string, unknown> = {}) => ({ type: 'image', href: { type: 'internal', path }, ...extra })
const base = { set: 'cn-official', prop: 'monster', entry: 'h1' }

describe('describeEntryImages', () => {
  it('官方怪物：棋子图（作者算出的路径）+ 插图，按 棋子图 → 肖像 → 插图 分组，没有的组不出', () => {
    const r = describeEntryImages({ ...base, item: {}, fluff: { images: [art('bestiary/MM/A.webp', { title: '图一', credit: '某人' })] }, token: { state: 'ok', path: 'bestiary/tokens/MM/A.webp' } })
    expect(r.groups.map((g) => g.role)).toEqual(['token', 'art'])
    expect(r.groups[0]!.items[0]!.urls[0]).toContain('bestiary/tokens/MM/A.webp')
    expect(r.groups[1]!.items[0]).toMatchObject({ title: '图一', credit: '某人', role: 'art' })
    expect(ROLE_ORDER).toEqual(['token', 'portrait', 'art', 'map'])
  })
  it('只有插图：没有棋子图组；自制包外链的棋子图只有它自己一个地址', () => {
    const only = describeEntryImages({ ...base, prop: 'item', item: {}, fluff: { images: [art('items/BMT/x.webp')] }, token: { state: 'none' } })
    expect(only.groups.map((g) => g.role)).toEqual(['art'])
    const brew = describeEntryImages({ set: 'cn-brew', prop: 'monster', entry: 'b1', item: {}, fluff: null, token: { state: 'ok', path: 'https://x.example/t.webp' } })
    expect(brew.images[0]).toMatchObject({ role: 'token', href: { type: 'external', url: 'https://x.example/t.webp' }, urls: ['https://x.example/t.webp'] })
  })
  it('棋子图三种情况分开：没有 / 声明了但算不出（带原因，不是「没有」）/ 有；失败不影响其他图', () => {
    const failed = describeEntryImages({ ...base, item: {}, fluff: { images: [art('a/b.webp')] }, token: { state: 'failed', reason: '作者程序没能算出棋子图地址（x）' } })
    expect(failed.token).toEqual({ state: 'failed', reason: '作者程序没能算出棋子图地址（x）' })
    expect(failed.groups.map((g) => g.role)).toEqual(['art'])
    expect(describeEntryImages({ ...base, item: {}, token: { state: 'none' } }).token.state).toBe('none')
  })
  it('地图类图片（imageType）单独一组放最后，不当插图', () => {
    const r = describeEntryImages({ ...base, item: { entries: [art('maps/a.webp', { imageType: 'map' }), art('maps/p.webp', { imageType: 'mapPlayer' }), art('x.webp')] }, token: { state: 'none' } })
    expect(r.groups.map((g) => [g.role, g.items.length])).toEqual([['art', 1], ['map', 2]])
  })
  it('同一张图（地址、标题、署名都一样）只出一次；key 稳定且带来源身份', () => {
    const blocks = [art('a/b.webp', { title: 't' }), art('a/b.webp', { title: 't' })]
    expect(imageBlocksOf([{ entries: blocks }])).toHaveLength(1)
    const a = describeEntryImages({ ...base, item: { entries: blocks }, token: { state: 'none' } })
    const b = describeEntryImages({ ...base, item: { entries: blocks }, token: { state: 'none' } })
    expect(a.images[0]!.key).toBe(b.images[0]!.key)
    expect(a.images[0]!.key).toContain('cn-official|monster|h1')
  })
})
