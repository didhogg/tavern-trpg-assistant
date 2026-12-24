// 阅读器按作者编号找一章、一节（稿 §5.9.16：关联着书里某一节，点了停在那一节）。
import { describe, expect, it } from 'vitest'
import { findPart, headingBlock, readerChapters } from '../../src/library/reader-content'

const data = [
  { type: 'section', id: '000', name: '导言', entries: ['开头。', { type: 'entries', id: '001', name: '怎么用这本书', entries: ['…'] }] },
  { type: 'section', id: '0a0', name: '额外维度空间的乐趣', entries: [{ type: 'entries', name: '没有编号的', entries: [{ type: 'entries', id: '0a7', name: '{@b 宅邸}的钥匙', entries: ['…'] }] }, { entries: [{ type: 'entries', id: '0a9', name: '外壳里的一节', entries: ['…'] }] }] },
]
describe('按作者编号找', () => {
  const ch = readerChapters(data)
  it('一章：没有第几个标题', () => expect(findPart(ch, '0a0')).toEqual({ chapter: 1, heading: null, name: '额外维度空间的乐趣', within: '' }))
  it('一节：第几章、章里第几个标题，名字去掉标签', () => { expect(findPart(ch, '001')).toEqual({ chapter: 0, heading: 0, name: '怎么用这本书', within: '导言' }); expect(findPart(ch, '0a7')).toEqual({ chapter: 1, heading: 1, name: '宅邸的钥匙', within: '额外维度空间的乐趣' }); expect(findPart(ch, '0a9')?.heading).toBe(2) })
  it('目录里第几个标题，拿到的就是那一块；章里没有标题 = null', () => { for (const c of ch) c.headings.forEach((h, n) => expect((headingBlock(c.entry, n) as { name: string }).name).toBe(h.name)); expect(headingBlock({ name: '空', entries: ['字'] }, 0)).toBeNull(); expect(headingBlock(data[0], 9)).toBeNull() })
  it('没有这个编号 = null', () => expect(findPart(ch, 'zzz')).toBeNull())
})
