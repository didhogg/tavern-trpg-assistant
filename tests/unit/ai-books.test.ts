import { describe, expect, it } from 'vitest'
import { bookNodeId, bookNodes, bookOutline, booksInSettings, bookTitle, chapterOutline } from '../../src/ai/books'
import { defaultAiSettings } from '../../src/ai/settings'
import { effectiveMode, makeTree, nodeState, setNode } from '../../src/ai/tree'
import { readerChapters, readerSections } from '../../src/library/reader-content'

const chapter = (name: string, entries: unknown[]) => ({ type: 'section', name, entries })
const data = [
  chapter('第 1 章：哥布林伏击', [
    '开场白',
    { type: 'entries', name: '岩喉洞穴', entries: ['沿着溪流向北……', { type: 'entries', name: '1. 洞口哨位', entries: ['两只哥布林'] }, '洞穴收尾'] },
    { type: 'inset', name: '岩喉洞穴', entries: ['同名的第二个'] },
    { type: 'list', items: ['不是小节的列表'] },
  ]),
  chapter('第 2 章：凡达林镇', [{ type: 'entries', name: 'Enlarge/Reduce 旅店', entries: ['旅店'] }]),
]
const book = { set: 'cn-official', prop: 'adventure', id: 'LMoP' }

/** 一段正文里所有的字（按先序）。 */
const leaves = (x: unknown): string[] => {
  if (typeof x === 'string') return [x]
  if (Array.isArray(x)) return x.flatMap(leaves)
  if (!x || typeof x !== 'object') return []
  const o = x as Record<string, unknown>
  return [...leaves(o.entries), ...leaves(o.items)]
}

describe('书按章 / 小节拆块（和阅读器同一套）', () => {
  it('小节的名字、编号、顺序和阅读器目录一致', () => {
    const toc = readerChapters(data)
    data.forEach((ch, i) => {
      const { sections } = readerSections(ch)
      expect(sections.map((s) => [s.name, s.index, s.depth])).toEqual(toc[i].headings.map((h) => [h.name, h.index, h.depth]))
    })
  })

  it('章首 + 各小节拼起来正好是整章的字，不漏不重', () => {
    for (const ch of data) {
      const { intro, sections } = readerSections(ch)
      const got = [...leaves(intro), ...sections.flatMap((s) => leaves(s.block.entries))].sort()
      expect(got).toEqual(leaves(ch.entries).sort())
    }
  })

  it('块编号：书 / 章 / 小节名#第几个同名；小节名里的斜杠不会搞乱层级', () => {
    const o = bookOutline(book, '凡戴尔的失落矿坑', data)
    expect(o.nodeId).toBe(bookNodeId(book))
    const ids = o.chapters.flatMap((c) => c.blocks.map((b) => b.nodeId.slice(o.nodeId.length + 1)))
    expect(ids).toEqual(['0/_intro', '0/%E5%B2%A9%E5%96%89%E6%B4%9E%E7%A9%B4#0', '0/1.%20%E6%B4%9E%E5%8F%A3%E5%93%A8%E4%BD%8D#0', '0/%E5%B2%A9%E5%96%89%E6%B4%9E%E7%A9%B4#1', `1/${encodeURIComponent('enlarge/reduce 旅店')}#0`])
    expect(booksInSettings({ [`${o.nodeId}/1/x#0`]: {}, [`${o.nodeId}/0`]: {}, 'actor/a1': {} })).toEqual([book])
  })

  it('标题行与目录大纲', () => {
    const o = bookOutline(book, '凡戴尔的失落矿坑', data)
    expect(bookTitle(o, o.chapters[0].blocks[0])).toBe('【书·《凡戴尔的失落矿坑》› 第 1 章：哥布林伏击】')
    expect(bookTitle(o, o.chapters[0].blocks[1])).toBe('【书·《凡戴尔的失落矿坑》› 第 1 章：哥布林伏击 › 岩喉洞穴】')
    expect(chapterOutline(o, 1, ['Enlarge/Reduce 旅店'])).toBe('《凡戴尔的失落矿坑》第 2 章：凡达林镇（含：Enlarge/Reduce 旅店）')
  })
})

describe('书在开关树里', () => {
  const o = bookOutline(book, '凡戴尔的失落矿坑', data)
  const tree = makeTree(bookNodes([o]))

  it('默认不送；整章设一次下面全跟；单个小节再改 → 章变半选', () => {
    const first = o.chapters[0].blocks[1].nodeId
    expect(effectiveMode(tree.byId.get(first)!, defaultAiSettings(), {}).mode).toBe('off')
    let s = setNode(defaultAiSettings(), tree, undefined, o.chapters[0].nodeId, 'mention')
    for (const b of o.chapters[0].blocks) expect(effectiveMode(tree.byId.get(b.nodeId)!, s, {}).mode).toBe('mention')
    expect(nodeState(tree, o.nodeId, s, {}).check).toBe('mixed')
    s = setNode(s, tree, undefined, first, 'off')
    expect(nodeState(tree, o.chapters[0].nodeId, s, {}).check).toBe('mixed')
    s = setNode(s, tree, undefined, o.nodeId, 'constant')
    expect(nodeState(tree, o.nodeId, s, {})).toMatchObject({ check: 'on', mode: 'constant' })
  })
})
