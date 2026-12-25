/* eslint-disable @typescript-eslint/no-explicit-any -- 存档原样数据，测试里按需读 */
import { describe, expect, it } from 'vitest'
import { deleteNoteFolderIn, deleteNoteIn, newFolderData, newNoteData, readNoteFolders, readNotes } from '../../src/core/map/journal'
import { boxData, boxUnder, duplicateBoxIn, headBoxes, settleKids } from '../../src/core/map/note-kids'
import { noteOrderIn, placeBox, placeNote } from '../../src/core/map/note-order'
import { flatRows, noteModel, type NoteModel } from '../../src/core/map/note-rows'
import { planMove } from '../../src/core/map/note-moves'
import { migrateRecord } from '../../src/core/migrate'

type Raw = Record<string, any>
const note = (id: string, folder: string | null, sort: number, name = id): Raw => newNoteData(id, `${id}p`, name, { folder, sort, entries: [`${name}的正文`], ...(folder ? {} : { flags: { top: true } }) })
const base = (): Raw => ({ journal: [note('E1', 'area', 100), note('E5', 'area', 200), note('E5a', null, 300), note('E5f', null, 400)], folders: [newFolderData('area', '村庄区域', null, 100)] })
const nest = (raw: Raw, head: string, id = `box-${head}`): Raw => boxUnder(raw, head, boxData(raw.journal.find((n: Raw) => n._id === head), id)).raw as Raw
/** E5 带着 E5a、E5f。 */
const church = (): Raw => { let raw = nest(base(), 'E5'); for (const id of ['E5a', 'E5f']) raw = placeNote(raw, id, { folder: 'box-E5', before: null }); return raw }
const model = (raw: Raw, o: { limited?: boolean; order?: 'manual' | 'name' } = {}): NoteModel => {
  const all = readNotes(raw.journal), seen = readNotes(raw.journal, { sight: o.limited ? 'limited' : 'full' })
  return noteModel({ groups: { maps: [], people: [], items: [], entries: [] }, notes: seen, folders: readNoteFolders(raw.folders), books: new Set(), placed: new Set(), order: o.order ?? 'manual', limited: !!o.limited, exists: (id) => all.some((n) => n.id === id) })
}
const lines = (raw: Raw, o: Parameters<typeof model>[1] & { query?: string } = {}): string[] => {
  const notes = new Map(readNotes(raw.journal).map((n) => [n.id, n]))
  return flatRows(model(raw, o).roots, { open: () => true, notes, ...(o.query ? { query: o.query } : {}) }).map((r) => `${'  '.repeat(r.depth)}${r.name}${r.count !== undefined && r.kind === 'note' ? ` ${r.count}` : ''}`)
}
const mine = (raw: Raw) => model(raw).roots.at(-1)!
const find = (raw: Raw, name: string) => { const walk = (x: any): any => (x.name === name ? x : x.kids.map(walk).find(Boolean)); return walk(mine(raw)) }
const C = { order: 'manual' as const, searching: false }

describe('笔记能带下级', () => {
  it('左栏：一篇一行，带箭头和含自己的数；和普通的篇按先后排在一起', () => {
    expect(lines(church())).toEqual(['我的文件夹', '  村庄区域', '    E1', '    E5 3', '      E5a', '      E5f'])
    expect(readNoteFolders(church().folders).find((f) => f.id === 'box-E5')).toMatchObject({ note: 'E5', name: 'E5', parent: 'area', sort: 200 })
  })
  it('拖到一篇身上 = 变成它的下级；两行之间还是排先后；不能放进自己的下级里', () => {
    const raw = church(), m = mine(raw), at = (name: string) => { const walk = (x: any): any => (x.name === name ? x : x.kids.map(walk).find(Boolean)); return walk(m) }
    expect(planMove(C, at('E1'), at('E5'), 'into')).toMatchObject({ ok: true, hint: '变成「E5」的下级', move: { do: 'file', into: { kind: 'note', id: 'E5' } } })
    expect(planMove(C, at('E5'), at('E5a'), 'into')).toMatchObject({ ok: false, why: '不能放进自己里面' })
    expect(planMove(C, at('E5'), at('E1'), 'before')).toMatchObject({ ok: true, move: { do: 'file', into: { kind: 'folder', id: 'area' }, before: { note: 'E1' } } })
    expect(planMove(C, at('E1'), at('E5a'), 'before')).toMatchObject({ ok: true, move: { do: 'file', into: { kind: 'note', id: 'E5' }, before: { note: 'E5a' } } })
  })
  it('拖走：下级跟着走；排先后只挪那个文件夹', () => {
    let raw = church()
    expect(noteOrderIn(raw, 'area')).toEqual(['E1', 'E5'])
    raw = placeNote(raw, 'E5', { folder: 'area', before: 'E1' })
    expect(lines(raw).slice(2)).toEqual(['    E5 3', '      E5a', '      E5f', '    E1'])
    raw = placeNote(raw, 'E5', { folder: null, before: null })
    expect(lines(raw)).toEqual(['我的文件夹', '  村庄区域', '    E1', '  E5 3', '    E5a', '    E5f'])
    expect(() => placeNote(raw, 'E5', { folder: 'box-E5', before: null })).toThrow('不能放进自己的下级里')
  })
  it('最后一个下级拿走 = 变回普通的一篇，文件夹跟着没了，位置不变', () => {
    let raw = church()
    for (const id of ['E5a', 'E5f']) raw = placeNote(raw, id, { folder: 'area', before: null })
    raw = settleKids(raw) as Raw
    expect(raw.folders.map((f: Raw) => f._id)).toEqual(['area'])
    expect(raw.journal.find((n: Raw) => n._id === 'E5')).toMatchObject({ folder: 'area', sort: expect.any(Number) })
    expect(noteOrderIn(raw, 'area')).toEqual(['E1', 'E5', 'E5a', 'E5f'])
    expect(settleKids(raw)).toBe(raw)
  })
  it('改名：文件夹跟着改，只有一个名字', () => {
    const raw = church(), renamed = settleKids({ ...raw, journal: raw.journal.map((n: Raw) => (n._id === 'E5' ? { ...n, name: '教堂' } : n)) }) as Raw
    expect(renamed.folders.find((f: Raw) => f._id === 'box-E5').name).toBe('教堂')
  })
  it('删：只删这篇，下级提一层；连下级删', () => {
    expect(lines(deleteNoteIn(church(), 'E5') as Raw)).toEqual(['我的文件夹', '  村庄区域', '    E1', '    E5a', '    E5f'])
    expect(lines(deleteNoteFolderIn(church(), 'box-E5', true) as Raw)).toEqual(['我的文件夹', '  村庄区域', '    E1'])
  })
  it('设秘密只管这一篇：限知下它不出现，没设秘密的下级提到上一层，名字不漏', () => {
    const raw = church()
    raw.journal.find((n: Raw) => n._id === 'E5').flags['trpg-assistant'].secret = true
    expect(lines(raw, { limited: true })).toEqual(['我的文件夹', '  村庄区域', '    E1', '    E5a', '    E5f'])
    expect(lines(raw)[3]).toBe('    E5 3')
  })
  it('记着的那一篇没了、挪走了：当普通文件夹，不丢东西', () => {
    const raw = church()
    raw.journal = raw.journal.filter((n: Raw) => n._id !== 'E5')
    expect(lines(raw)).toEqual(['我的文件夹', '  村庄区域', '    E5', '      E5a', '      E5f', '    E1'])
    expect(headBoxes(raw).size).toBe(0)
  })
  it('搜索：下级搜得到，上面那一篇留着路', () => {
    expect(lines(church(), { query: 'E5f的正文' })).toEqual(['我的文件夹', '  村庄区域', '    E5', '      E5f'])
    expect(lines(church(), { query: 'E5的正文' })).toEqual(['我的文件夹', '  村庄区域', '    E5 3'])
  })
  it('按名称排：带下级的和普通的篇一起按名字', () => {
    const raw = placeNote(church(), 'E1', { folder: 'area', before: null })
    expect(lines(raw, { order: 'name' }).slice(2, 4)).toEqual(['    E1', '    E5 3'])
  })
  it('复制：下级一起复制，放在原来那篇旁边', () => {
    let n = 0
    const got = duplicateBoxIn(church(), 'E5', () => `new${++n}`, (row, id) => ({ ...structuredClone(row), _id: id }))
    expect(lines(got.raw as Raw).slice(2)).toEqual(['    E1', '    E5 3', '      E5a', '      E5f', '    E5（副本） 3', '      E5a', '      E5f'])
    expect(headBoxes(got.raw as Raw).size).toBe(2)
  })
  it('文件夹拖到一篇身上；文件夹排序不数装下级的那一个', () => {
    const raw = { ...church(), folders: [...church().folders, newFolderData('other', '别的', null, 200)] }
    expect(planMove(C, find(raw, '别的'), find(raw, 'E5'), 'into')).toMatchObject({ ok: true, move: { do: 'box', into: { kind: 'note', id: 'E5' } } })
    const moved = placeBox(raw, { kind: 'folder', id: 'other' }, { parent: 'box-E5', before: null }) as Raw
    expect(lines(moved)).toContain('      别的')
  })
  it('旧存档打开，内容一个字不改', () => {
    const data = { map: base() }
    const old = { schemaVersion: 16, data: structuredClone(data) }
    expect(migrateRecord('workspace', old).data).toEqual(data)
  })
})
