// P8-5E 左栏笔记树：文件夹 → 笔记 → 页；搜索留住命中和它的上级；没挂在任何地方的单独筛出。
import { describe, expect, it } from 'vitest'
import { readNoteFolders, readNotes } from '../../src/core/map/journal'
import { noteRows } from '../../src/core/map/note-tree'

type Row = Record<string, unknown>
const F = 'trpg-assistant'
const n = (id: string, name: string, folder: string | null, pages: string[], flags: Row = {}): Row => ({ _id: id, name, folder, pages: pages.map((p) => ({ _id: `${id}-${p}`, name: p, type: 'text', flags: { [F]: { entries: [`${name}${p}`] } } })), flags: { [F]: { manual: true, ...flags } } })
const folders = readNoteFolders([{ _id: 'F1', name: '黑龙酒馆', type: 'JournalEntry', folder: null, sort: 1 }, { _id: 'F2', name: '二楼', type: 'JournalEntry', folder: 'F1', sort: 1 }, { _id: 'F3', name: '空的', type: 'JournalEntry', folder: null, sort: 2 }])
const notes = readNotes([n('A', '酒馆总览', 'F1', ['一', '二']), n('B', '客房', 'F2', ['x']), n('C', '散页', null, ['x']), n('D', '置顶', null, ['x'], { pinned: true })])
const base = { query: '', unattachedOnly: false, attached: new Map<string, number>(), closedFolders: new Set<string>(), openNotes: new Set<string>() }
const keys = (rows: ReturnType<typeof noteRows>): string[] => rows.map((r) => r.key)

describe('笔记树', () => {
  it('每一级先列下级文件夹，再列这一级的笔记，置顶在前；多页的笔记可展开到页', () => {
    expect(keys(noteRows(notes, folders, base))).toEqual(['f:F1', 'f:F2', 'n:B', 'n:A', 'f:F3', 'n:D', 'n:C'])
    const r = noteRows(notes, folders, { ...base, openNotes: new Set(['A']) })
    expect(keys(r)).toContain('p:A/A-二')
    expect(r.find((x) => x.key === 'n:C')).toMatchObject({ expandable: false })
  })
  it('收起文件夹藏住里面的行；搜索时忽略收起、留住命中和上级、没命中的文件夹不列', () => {
    expect(keys(noteRows(notes, folders, { ...base, closedFolders: new Set(['F1']) }))).toEqual(['f:F1', 'f:F3', 'n:D', 'n:C'])
    const r = noteRows(notes, folders, { ...base, query: '客房', closedFolders: new Set(['F1']) })
    expect(keys(r)).toEqual(['f:F1', 'f:F2', 'n:B'])
    expect(r.find((x) => x.key === 'n:B')).toMatchObject({ hit: true })
  })
  it('页名也能搜到（命中页展开）；只看没挂在任何地方的', () => {
    expect(keys(noteRows(notes, folders, { ...base, query: '二' }))).toContain('p:A/A-二')
    const r = noteRows(notes, folders, { ...base, unattachedOnly: true, attached: new Map([['A', 2], ['D', 1]]) })
    expect(keys(r)).toEqual(['f:F1', 'f:F2', 'n:B', 'n:C'])
  })
})
