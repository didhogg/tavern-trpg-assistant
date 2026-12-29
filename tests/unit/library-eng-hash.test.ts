// 作者某一页的英文编号函数会交回一个函数（cn 2.42 的自制工艺页）：只认文字，不然整批结果传不出小窗。
import { describe, expect, it } from 'vitest'
import { engSiteHashOf } from '../../src/library/runtime/frame/author'

const g = globalThis as Record<string, unknown>
describe('英文站编号', () => {
  it('交回文字照用，交回别的当没有', () => {
    const generic = (it: { ENG_name: string }): string => it.ENG_name
    g.UrlUtil = { URL_TO_ENG_HASH_BUILDER: { a: generic, b: () => generic } }
    g.DataLoader = { getPropPage: (p: string) => p }
    expect([engSiteHashOf('a', { ENG_name: 'x' }), engSiteHashOf('b', { ENG_name: 'x' })]).toEqual(['x', null])
  })
})
