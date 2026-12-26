// 一份原件挂在几张图上（整本导入的图钉）：取一张图时只带它自己那几颗钉的笔记，不然存进地图库会按张数复制。
import { describe, expect, it } from 'vitest'
import { docsOfMap } from '../../src/core/map/library/docs'
import { editKey } from '../../src/core/map/sources/records'

describe('几张图共用一份原件', () => {
  it('每张图只带自己的笔记', () => {
    const scene = (id: string) => ({ _id: id, name: id })
    const block = {
      scenes: [scene('a'), scene('b')], layers: [], folders: [],
      journal: [{ _id: 'na', name: '甲', pages: [] }, { _id: 'nb', name: '乙', pages: [] }],
      sources: [{ id: 's', uses: [{ as: 'data', scene: 'a', part: 'a' }, { as: 'data', scene: 'b', part: 'b' }], edits: { [editKey('a/notes', '1')]: { properties: { note: ['na'] } }, [editKey('b/notes', '1')]: { properties: { note: ['nb'] } } } }],
    }
    expect(docsOfMap(block, 'a')!.notes.map((n) => n._id)).toEqual(['na'])
    expect(docsOfMap(block, 'b')!.notes.map((n) => n._id)).toEqual(['nb'])
  })
})
