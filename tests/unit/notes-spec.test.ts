import { describe, expect, it } from 'vitest'
import { DAY, NOTE_FILTERS, NOTE_SORTS, arrange, dateText, matches, passes, previewOf, titleOf, type Note } from '../../src/ui/person/notes-spec'

// 笔记页的搜索 / 排序 / 筛选 / 日期写法（12-08）。笔记数据：{ id, title, date, text, updated?, pinned? }，旧笔记没有 updated / pinned。
const NOW = new Date('2026-12-08T12:00:00').getTime()
const n = (id: string, over: Partial<Note> = {}): Note => ({ id, title: id, date: NOW - 10 * DAY, text: '', ...over })

describe('笔记：日期与预览', () => {
  it('今天 / 昨天 / 同年写月日 / 往年带年份', () => {
    expect(dateText(NOW - 1000, NOW)).toBe('今天')
    expect(dateText(NOW - DAY, NOW)).toBe('昨天')
    expect(dateText(new Date('2026-11-03T08:00:00').getTime(), NOW)).toBe('11月3日')
    expect(dateText(new Date('2025-11-03T08:00:00').getTime(), NOW)).toBe('2025年11月3日')
  })
  it('标题留空显示「未命名笔记」；预览取正文第一行有字的', () => {
    expect(titleOf(n('a', { title: '  ' }))).toBe('未命名笔记')
    expect(previewOf(n('a', { text: '\n\n  先到了矿坑口\n第二行' }))).toBe('先到了矿坑口')
    expect(previewOf(n('a'))).toBe('')
  })
})

describe('笔记：搜索与筛选', () => {
  it('搜索同时看标题和正文，不分大小写；空搜索全过', () => {
    expect(matches(n('矿坑', { text: 'Goblin 伏击' }), 'goblin')).toBe(true)
    expect(matches(n('矿坑'), '矿')).toBe(true)
    expect(matches(n('矿坑', { text: '龙' }), '海')).toBe(false)
    expect(matches(n('矿坑'), '  ')).toBe(true)
  })
  it('筛选：置顶 / 今天 / 近 7 天 / 空白；没有 updated 的旧笔记按创建时间算', () => {
    expect(passes(n('a', { pinned: true }), 'pinned', NOW)).toBe(true)
    expect(passes(n('a'), 'pinned', NOW)).toBe(false)
    expect(passes(n('a', { date: NOW - 3000 }), 'today', NOW)).toBe(true)
    expect(passes(n('a', { date: NOW - 3 * DAY }), 'today', NOW)).toBe(false)
    expect(passes(n('a', { date: NOW - 3 * DAY }), 'week', NOW)).toBe(true)
    expect(passes(n('a', { date: NOW - 3 * DAY, updated: NOW - 9 * DAY }), 'week', NOW)).toBe(false)
    expect(passes(n('a', { text: '  \n' }), 'blank', NOW)).toBe(true)
    expect(passes(n('a', { text: '有字' }), 'blank', NOW)).toBe(false)
    expect(passes(n('a'), 'all', NOW)).toBe(true)
  })
})

describe('笔记：排序', () => {
  const list = [n('b', { title: '丙', date: 100, updated: 500 }), n('a', { title: '甲', date: 300, updated: 200 }), n('c', { title: '乙', date: 200 })]
  const ids = (sort: (typeof NOTE_SORTS)[number]['key'], extra: Partial<Parameters<typeof arrange>[1]> = {}): string[] => arrange(list, { query: '', filter: 'all', sort, now: NOW, ...extra }).map((x) => x.id)
  it('最近修改：没有 updated 的用创建时间', () => { expect(ids('recent')).toEqual(['b', 'a', 'c']) })
  it('最新创建 / 最早创建', () => { expect(ids('newest')).toEqual(['a', 'c', 'b']); expect(ids('oldest')).toEqual(['b', 'c', 'a']) })
  it('按标题（中文拼音序）', () => { expect(ids('title')).toEqual(['b', 'a', 'c']) })
  it('置顶的永远排最前，不管排序方式', () => {
    const l = [n('x', { date: 1 }), n('y', { date: 9, pinned: true })]
    expect(arrange(l, { query: '', filter: 'all', sort: 'oldest', now: NOW }).map((x) => x.id)).toEqual(['y', 'x'])
  })
  it('快照：给了 stamp 就按它排（打字时刚改的那条先不跳到最上面）', () => {
    expect(ids('recent', { stamp: { a: 10, b: 20, c: 900 } })).toEqual(['c', 'b', 'a'])
  })
  it('搜索 + 筛选先过滤再排序', () => {
    expect(arrange(list, { query: '乙', filter: 'all', sort: 'recent', now: NOW }).map((x) => x.id)).toEqual(['c'])
  })
  it('排序和筛选的登记不重复、都有中文名', () => {
    expect(new Set(NOTE_SORTS.map((s) => s.key)).size).toBe(NOTE_SORTS.length)
    expect(new Set(NOTE_FILTERS.map((s) => s.key)).size).toBe(NOTE_FILTERS.length)
    expect([...NOTE_SORTS, ...NOTE_FILTERS].every((s) => /[一-龥]/.test(s.label))).toBe(true)
  })
})
