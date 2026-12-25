import { describe, expect, it } from 'vitest'
import { docsOfMap } from '../../src/core/map/library/docs'

const note = (id: string, folder: string | null) => ({ _id: id, name: id, folder, pages: [{ _id: `${id}p`, name: id, type: 'text', text: { content: '' } }] })
const folder = (id: string, up: string | null, head?: string) => ({ _id: id, name: id, type: 'JournalEntry', folder: up, ...(head ? { flags: { 'trpg-assistant': { note: head } } } : {}) })

describe('地图带着笔记走', () => {
  it('带下级的那篇跟着走时，下级整棵一起带', () => {
    const block = {
      scenes: [{ _id: 'S', name: 's', journal: 'head' }],
      journal: [note('head', 'box'), note('kid', 'box'), note('grandkid', 'sub'), note('other', null)],
      folders: [folder('box', null, 'head'), folder('sub', 'box', undefined)],
    }
    const got = docsOfMap(block, 'S')!
    expect(got.notes.map((n) => n._id).sort()).toEqual(['grandkid', 'head', 'kid'])
    expect(got.nfolders.map((f) => f._id).sort()).toEqual(['box', 'sub'])
  })
})
