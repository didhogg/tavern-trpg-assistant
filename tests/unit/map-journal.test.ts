import { describe, expect, it } from 'vitest'
import { arrangeHeld, canMoveFolder, deleteNoteFolderIn, deleteNoteIn, entriesText, matchNote, newFolderData, newNoteData, newPageData, noteHolders, noteTags, readNoteFolders, readNotes, removePage, renameNote, setNoteFlags, setPageEntries } from '../../src/core/map/journal'
import { readLayers } from '../../src/core/map/layers'

const F = 'trpg-assistant'
const layer = (notes: unknown) => ({ id: 'L1', scene: 'S1', name: '地点', kind: 'place', data: { type: 'FeatureCollection', features: [{ type: 'Feature', id: 'a', geometry: null, properties: { name: '旅店', note: notes } }] } })

describe('笔记库（UNIT 7 core/map/journal）', () => {
  it('读出页、正文文字、标签、置顶、分组；FVTT 的 HTML 原样认', () => {
    const j = [
      { ...newNoteData('N1', 'P1', '呵欠门', { entries: ['老板 {@dice 1d20}', { type: 'table', rows: [['1', '打架']] }] }) },
      { _id: 'N2', name: 'FVTT 日志', pages: [{ _id: 'Q', name: '页', type: 'text', text: { content: '<p>秘密<b>门</b></p>' } }] },
      { name: '坏的' },
    ]
    const withFlags = setNoteFlags(j, 'N1', { tags: [' 线索 ', '线索', 'NPC'], pinned: true, group: '酒馆' })
    const [a, b] = readNotes(withFlags)
    expect(readNotes(withFlags)).toHaveLength(2)
    expect(a!.tags).toEqual(['线索', 'NPC'])
    expect(a!.pinned).toBe(true)
    expect(a!.group).toBe('酒馆')
    expect(a!.text).toContain('打架')
    expect(b!.pages[0]!.html).toContain('秘密')
    expect(b!.pages[0]!.entries).toBeNull()
    expect(matchNote(b!, '门')).toBe(true)
    expect(noteTags(readNotes(withFlags)).map((t) => t.tag).sort()).toEqual(['NPC', '线索'])
  })
  it('改正文、改名标手改（重导不盖）；页至少留一页', () => {
    let j: unknown[] = [newNoteData('N1', 'P1', '甲')]
    j = setPageEntries(j, 'N1', 'P1', ['新的'])
    j = renameNote(j, 'N1', '乙')
    const n = readNotes(j)[0]!
    expect(n.pages[0]!.entries).toEqual(['新的'])
    expect(n.name).toBe('乙')
    expect((j[0] as { flags: Record<string, { edited?: boolean }> }).flags[F]!.edited).toBe(true)
    expect(() => removePage(j, 'N1', 'P1')).toThrow('至少')
    expect(() => setPageEntries(j, 'NX', 'P1', [])).toThrow('笔记不存在')
    const two = [{ ...(j[0] as object), pages: [...(j[0] as { pages: unknown[] }).pages, newPageData('P2', '地下室', 'image', 1, 'https://x/y.png')] }]
    expect(readNotes(two)[0]!.pages.map((p) => [p.name, p.type, p.src])).toEqual([['甲', 'text', null], ['地下室', 'image', 'https://x/y.png']])
    expect(readNotes(removePage(two, 'N1', 'P2'))[0]!.pages).toHaveLength(1)
  })
  it('删笔记 = 从要素 note 和地图 journal 一起摘掉；反链现算', () => {
    const raw = { journal: [newNoteData('N1', 'P1', '甲'), newNoteData('N2', 'P2', '乙')], layers: [layer(['N1', 'N2'])], scenes: [{ _id: 'S1', name: '图', journal: 'N1' }] }
    const held = noteHolders(readLayers(raw).layers, raw.scenes)
    expect(held.get('N1')!.map((h) => h.kind)).toEqual(['feature', 'scene'])
    const next = deleteNoteIn(raw, 'N1') as typeof raw
    expect(next.journal).toHaveLength(1)
    expect(readLayers(next).layers[0]!.features[0]!.properties.note).toEqual(['N2'])
    expect(next.scenes[0]!.journal).toBeNull()
    const last = deleteNoteIn(next, 'N2') as typeof raw
    expect('note' in readLayers(last).layers[0]!.features[0]!.properties).toBe(false)
  })
  it('文件夹：只认 JournalEntry 型；删文件夹东西移上一级；不能挪进自己下级', () => {
    const raw = {
      folders: [{ _id: 'A0', name: '地图集', type: 'Scene', folder: null }, newFolderData('F1', '深水城', null, 100), newFolderData('F2', '码头区', 'F1', 100)],
      journal: [{ ...newNoteData('N1', 'P1', '甲'), folder: 'F2' }],
    }
    const folders = readNoteFolders(raw.folders)
    expect(folders.map((f) => f.id)).toEqual(['F1', 'F2'])
    expect(canMoveFolder(folders, 'F1', 'F2')).toBe(false)
    expect(canMoveFolder(folders, 'F2', null)).toBe(true)
    const next = deleteNoteFolderIn(raw, 'F2') as typeof raw
    expect(readNoteFolders(next.folders).map((f) => f.id)).toEqual(['F1'])
    expect(readNotes(next.journal)[0]!.folder).toBe('F1')
    expect(next.folders[0]).toEqual(raw.folders[0])
  })
  it('实体详情排法：置顶在前、未分组组在最前', () => {
    const j = setNoteFlags(setNoteFlags([newNoteData('N1', 'P', '乙'), newNoteData('N2', 'P', '甲'), newNoteData('N3', 'P', '丙')], 'N3', { group: '地下' }), 'N1', { pinned: true })
    const g = arrangeHeld(readNotes(j))
    expect(g.map((x) => [x.group, x.notes.map((n) => n.id)])).toEqual([[null, ['N1', 'N2']], ['地下', ['N3']]])
  })
  it('正文文字不收结构字段', () => {
    expect(entriesText([{ type: 'entries', name: '标题', entries: ['正文'], source: 'XGE' }])).toBe('标题\n正文')
  })
})
