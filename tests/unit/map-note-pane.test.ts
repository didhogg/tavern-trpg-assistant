// 【笔记】那一页里有哪几篇（稿 §5.1.5）：整本摊开、没了的还列着能拿掉、看不见的一字不提；搜索、换先后。
import { describe, expect, it } from 'vitest'
import { isBlankPage, paneHits, paneMove, paneNotes, pinsAt } from '../../src/core/map/note-pane'

const page = (id: string, name: string, ...entries: unknown[]) => ({ id, name, entries })
const all = new Map([
  ['A', { id: 'A', name: '仆人宿舍', pages: [page('a1', '随便', '床板后面有暗门。')] }],
  ['B', { id: 'B', name: '城堡', pages: [page('b1', '门厅', '很冷。'), page('b2', '', '暗门在左边。'), page('b3', '塔顶', '风大。')] }],
  ['S', { id: 'S', name: '真相', secret: true, pages: [page('s1', '真相', '暗门是假的。')] }],
])
const seen = new Map([['A', all.get('A')!], ['B', { ...all.get('B')!, pages: all.get('B')!.pages.slice(0, 2) }]])
const names = (l: ReturnType<typeof paneNotes>): string[] => l.map((n) => `${n.name}${n.gone ? '（没了）' : ''}`)

describe('有哪几篇', () => {
  it('只有一页的写笔记名，不写页；整本的一篇一块，没名字的说没名字', () => {
    const l = paneNotes([{ note: 'A', page: null }, { note: 'B', page: null }], all, all)
    expect(names(l)).toEqual(['仆人宿舍', '门厅', '没有名字的笔记', '塔顶']); expect(l.map((n) => n.unit.page)).toEqual([null, 'b1', 'b2', 'b3']); expect(l.map((n) => n.page)).toEqual(['a1', 'b1', 'b2', 'b3'])
  })
  it('整本和其中一篇都放着：不列两遍', () => { expect(names(paneNotes([{ note: 'B', page: 'b2' }, { note: 'B', page: null }], all, all))).toEqual(['没有名字的笔记', '门厅', '塔顶']) })
  it('笔记没了、那一篇没了：还列着，写得出是哪本', () => { const l = paneNotes([{ note: 'X', page: null }, { note: 'B', page: '没了' }, { note: 'A', page: null }], all, all); expect(names(l)).toEqual(['（没了）', '城堡（没了）', '仆人宿舍']); expect(l[1]!.unit).toEqual({ note: 'B', page: '没了' }) })
  it('限知：秘密的一篇、整本里秘密的一页都不列，也不冒充“没了”', () => { expect(names(paneNotes([{ note: 'S', page: null }, { note: 'B', page: 'b3' }, { note: 'B', page: null }, { note: 'S', page: '没了' }], all, seen))).toEqual(['门厅', '没有名字的笔记']) })
  it('全知下秘密的带记号', () => { expect(paneNotes([{ note: 'S', page: null }, { note: 'A', page: null }], all, all).map((n) => !!n.secret)).toEqual([true, false]) })
})
describe('搜、换先后', () => {
  const l = paneNotes([{ note: 'A', page: null }, { note: 'X', page: null }, { note: 'B', page: null }], all, all)
  it('标题和正文都搜，没了的不算；清空全回来', () => { expect(names(paneHits(l, ' 暗门 '))).toEqual(['仆人宿舍', '没有名字的笔记']); expect(names(paneHits(l, '宿舍'))).toEqual(['仆人宿舍']); expect(paneHits(l, '')).toHaveLength(5) })
  it('挪：给看得见的几篇新先后；原地不动、越界都稳', () => {
    const k = (n: number): string => l.filter((x) => !x.gone)[n]!.key
    expect(paneMove(l, k(3), 0)).toEqual([{ note: 'B', page: 'b3' }, { note: 'A', page: null }, { note: 'B', page: 'b1' }, { note: 'B', page: 'b2' }]); expect(paneMove(l, k(0), 99)!.at(-1)).toEqual({ note: 'A', page: null }); expect(paneMove(l, k(1), 1)).toBeNull(); expect(paneMove(l, '没有', 0)).toBeNull()
  })
  it('空着的一篇', () => { expect([isBlankPage([]), isBlankPage(['', ' ']), isBlankPage(['字']), isBlankPage([{ type: 'hr' }])]).toEqual([true, true, false, false]) })
})
it('底图图形插过的图钉：只列还插在它中心的，坐标取整后相等；拖走的、笔记没了的不列', () => {
  const p = (id: string, x: number, y: number, gone = false) => ({ id, x, y, gone })
  expect(pinsAt([p('在', 100, 50), p('差一点', 100.4, 49.6), p('拖走了', 101, 50), p('没了', 100, 50, true)], { x: 100.2, y: 50.1 }).map((x) => x.id)).toEqual(['在', '差一点'])
})
