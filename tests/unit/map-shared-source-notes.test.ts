// 一份原件挂在几张图上（整本导入的图钉）：取一张图时只带它自己那几颗钉的笔记，不然存进地图库会按张数复制。
import { describe, expect, it } from 'vitest'
import { docsOfMap } from '../../src/core/map/library/docs'
import { editKey } from '../../src/core/map/sources/records'

const scene = (id: string) => ({ _id: id, name: id })
const block = (uses: Array<[string, string]>) => ({
  scenes: uses.map(([id]) => scene(id)), layers: [], folders: [],
  journal: [{ _id: 'na', name: '甲', pages: [] }, { _id: 'nb', name: '乙', pages: [] }],
  sources: [{ id: 's', uses: uses.map(([id, part]) => ({ as: 'data', scene: id, part })), edits: { [editKey('a/notes', '1')]: { properties: { note: ['na'] } }, [editKey('b/notes', '1')]: { properties: { note: ['nb'] } } } }],
})
const notesOf = (uses: Array<[string, string]>, id: string) => docsOfMap(block(uses), id)!.notes.map((n) => n._id)

describe('几张图共用一份原件', () => {
  it('每张图只带自己的笔记', () => {
    expect(notesOf([['a', 'a'], ['b', 'b']], 'a')).toEqual(['na'])
    expect(notesOf([['a', 'a'], ['b', 'b']], 'b')).toEqual(['nb'])
  })
  it('战役图编号和原件里的编号不一样（放进过别的战役）：照原件里的认', () => {
    expect(notesOf([['x', 'a'], ['y', 'b']], 'x')).toEqual(['na'])
    expect(notesOf([['x', 'a'], ['y', 'b']], 'y')).toEqual(['nb'])
  })
  it('两张战役图用同一张原图：副本也带得上', () => {
    expect(notesOf([['a', 'a'], ['a2', 'a']], 'a2')).toEqual(['na'])
    expect(notesOf([['a', 'a'], ['a2', 'a']], 'a')).toEqual(['na'])
  })
})
