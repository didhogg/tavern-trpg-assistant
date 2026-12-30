// 笔记重构第 2 批单测：楼层说明挂接（embedded/levels）、层移动跟随、删层只去挂点、复制换键、挑点许可与插入入口合一。
import { describe, expect, it } from 'vitest'
import { settleGone } from '../../src/core/map/cut'
import { rekeyRefs } from '../../src/core/map/feature-keys'
import { newNoteData } from '../../src/core/map/journal'
import { moveLevel } from '../../src/core/map/level-move'
import { readNoteLinks } from '../../src/core/map/note-links'
import { insertItems } from '../../src/ui/map-next/notes/insert-items'
import { noPlace } from '../../src/ui/map-next/notes/pick-notes'
import { pillOf } from '../../src/ui/map-next/notes/ref-insert'

const NONE = new Map()
const base = () => ({
  scenes: [
    { _id: 'S1', name: '旅店', width: 100, height: 100, levels: [{ _id: 'L1', name: '一楼', sort: 0 }, { _id: 'L2', name: '二楼', sort: 1 }], flags: {} },
    { _id: 'S2', name: '城堡', width: 100, height: 100, levels: [{ _id: 'M1', name: '大厅', sort: 0 }], flags: {} },
  ],
  layers: [],
  positions: [],
  folders: [],
  groups: [],
  sources: [],
  journal: [
    newNoteData('N1', 'P1', '一楼说明', { entries: ['吧台有暗门'] }),
    newNoteData('N2', 'P2', '二楼说明', { entries: ['屋顶漏水'] }),
    newNoteData('N3', 'P3', '整图说明', { entries: ['旅店概况'] }),
  ],
  noteLinks: [
    { holder: { kind: 'scene', scene: 'S1' }, note: 'N3' },
    { holder: { kind: 'embedded', scene: 'S1', field: 'levels', id: 'L1' }, note: 'N1' },
    { holder: { kind: 'embedded', scene: 'S1', field: 'levels', id: 'L2' }, note: 'N2' },
  ],
  relLinks: [
    { holder: { kind: 'actor', actor: 'A1' }, type: 'entity', to: { kind: 'embedded', scene: 'S1', field: 'levels', id: 'L2' } },
  ],
})

describe('楼层说明挂接（embedded/levels）', () => {
  it('pick-notes 允许 embedded/levels，拒绝会丢层号的 scene+level；ref-insert 输出 embedded/levels', () => {
    expect(noPlace({ kind: 'embedded', scene: 'S1', field: 'levels', id: 'L2' })).toBeNull()
    expect(noPlace({ kind: 'scene', scene: 'S1', level: 'L2' })).toBe('放到这张地图上')
    expect(pillOf({ key: 'k', name: '旅店 › 二楼', to: { kind: 'embedded', scene: 'S1', field: 'levels', id: 'L2' } }).raw)
      .toBe('{@link 旅店 › 二楼|trpg:embedded/S1/levels/L2}')
  })

  it('搬走二楼时：二楼说明与人物关联一起跟到目标图和新层号，一楼和整图不动', () => {
    const r = moveLevel(base(), 'S1', 'L2', 'S2', NONE)
    const links = readNoteLinks(r.map.noteLinks)
    expect(links).toEqual([
      { holder: { kind: 'scene', scene: 'S1' }, note: 'N3' },
      { holder: { kind: 'embedded', scene: 'S1', field: 'levels', id: 'L1' }, note: 'N1' },
      { holder: { kind: 'embedded', scene: 'S2', field: 'levels', id: r.level }, note: 'N2' },
    ])
    expect(r.map.relLinks).toEqual([
      { holder: { kind: 'actor', actor: 'A1' }, type: 'entity', to: { kind: 'embedded', scene: 'S2', field: 'levels', id: r.level } },
    ])
  })

  it('删掉二楼时：只去掉指向二楼的挂接与关联，笔记正文完整保留', () => {
    const before = base()
    const after = {
      ...before,
      scenes: before.scenes.map((s) => (s._id === 'S1' ? { ...s, levels: s.levels.filter((l) => l._id !== 'L2') } : s)),
    }
    const cleaned = settleGone(before, after)
    expect(readNoteLinks(cleaned.noteLinks)).toEqual([
      { holder: { kind: 'scene', scene: 'S1' }, note: 'N3' },
      { holder: { kind: 'embedded', scene: 'S1', field: 'levels', id: 'L1' }, note: 'N1' },
    ])
    expect(cleaned.relLinks).toEqual([])
    expect((cleaned.journal as Array<{ _id: string }>).map((j) => j._id)).toEqual(['N1', 'N2', 'N3'])
  })

  it('整张图复制/换编号时：embedded/levels 的 scene 编号跟着换', () => {
    const remapped = rekeyRefs(base(), [['scene:S1', 'scene:S9']])
    const links = readNoteLinks(remapped.noteLinks)
    expect(links.map((l) => l.holder)).toEqual([
      { kind: 'scene', scene: 'S9' },
      { kind: 'embedded', scene: 'S9', field: 'levels', id: 'L1' },
      { kind: 'embedded', scene: 'S9', field: 'levels', id: 'L2' },
    ])
  })

  it('insert-items 已合并为单一「地图与地点…」并保留楼层/图块/图钉等搜索别名', () => {
    const mapRefs = insertItems(null).filter((it) => it.id === 'ref-map' || it.id === 'ref-marks')
    expect(mapRefs).toHaveLength(1)
    expect(mapRefs[0]!.label).toBe('地图与地点…')
    expect(mapRefs[0]!.also).toMatch(/楼层/)
    expect(mapRefs[0]!.also).toMatch(/图块/)
    expect(mapRefs[0]!.also).toMatch(/图钉/)
  })
})
