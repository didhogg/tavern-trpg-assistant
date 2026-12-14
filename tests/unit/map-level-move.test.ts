// 搬层级（驾驶员 12-15）：一层连同只属于它的物件、图层、位置、来源用途一起搬；整张图都有的留下；旧图层编号处处换新。
import { describe, expect, it } from 'vitest'
import { moveLevel, pinToOnlyLevel } from '../../src/core/map/level-move'
import { sourceLayerId } from '../../src/core/map/content/views'

const S = '11111111-2222-3333-4444-555555555555'
const oldId = sourceLayerId(S, 'data:A:L2', 'towns')
const wholeId = sourceLayerId(S, 'data:A:', 'towns')
const block = () => ({
  scenes: [
    { _id: 'A', name: '旅店', width: 100, height: 100, initialLevel: 'L2', levels: [{ _id: 'L1', name: '一楼', sort: 0 }, { _id: 'L2', name: '二楼', sort: 1, background: { src: 'trpg-asset/x.png' } }],
      walls: [{ _id: 'w1', c: [0, 0, 1, 1], levels: ['L2'] }, { _id: 'w2', c: [0, 0, 2, 2], levels: ['L1', 'L2'] }, { _id: 'w3', c: [0, 0, 3, 3], levels: [] }], flags: {} },
    { _id: 'B', name: '城堡', width: 200, height: 200, levels: [{ _id: 'M1', name: '大厅', sort: 3 }], flags: { 'trpg-assistant': { relatedPlaces: [`${oldId}/1`] } } },
  ],
  layers: [{ id: 'old', scene: 'A', level: 'L2', name: '旧层' }, { id: 'keep', scene: 'A', name: '整张' }],
  positions: [{ who: 'party', scene: 'A', level: 'L2', point: { x: 1, y: 1 } }],
  journal: [{ _id: 'n1', name: '笔记', pages: [{ text: { content: `<p>{@area 店|${oldId}/1} {@area 全城|${wholeId}/2}</p>` } }] }],
  folders: [], groups: [],
  sources: [{ id: S, uses: [{ as: 'data', scene: 'A', level: 'L2', view: { towns: { visible: false } } }, { as: 'data', scene: 'A' }, { as: 'notes' }], edits: {} }],
})

describe('搬层级', () => {
  it('一层搬到另一张图：层级、只属于它的墙、旧图层、位置、来源用途一起走；属于几层的拆开；整张图都有的留下；旧编号处处换新', () => {
    const r = moveLevel(block(), 'A', 'L2', 'B')
    const m = r.map as ReturnType<typeof block>
    const [a, b] = [m.scenes.find((s) => s._id === 'A')!, m.scenes.find((s) => s._id === 'B')!]
    expect(a.levels.map((l) => l._id)).toEqual(['L1'])
    expect(a.initialLevel).toBeNull()
    expect(b.levels.map((l) => [l._id, l.sort])).toEqual([['M1', 3], ['L2', 4]])
    expect(a.walls).toEqual([{ _id: 'w2', c: [0, 0, 2, 2], levels: ['L1'] }, { _id: 'w3', c: [0, 0, 3, 3], levels: [] }])
    expect((b as { walls?: unknown }).walls).toEqual([{ _id: 'w1', c: [0, 0, 1, 1], levels: ['L2'] }, { _id: 'w2', c: [0, 0, 2, 2], levels: ['L2'] }])
    expect(m.layers).toEqual([{ id: 'old', scene: 'B', level: 'L2', name: '旧层' }, { id: 'keep', scene: 'A', name: '整张' }])
    expect(m.positions[0]).toMatchObject({ scene: 'B', level: 'L2' })
    expect(m.sources[0]!.uses).toEqual([{ as: 'data', scene: 'B', level: 'L2', view: { towns: { visible: false } } }, { as: 'data', scene: 'A' }, { as: 'notes' }])
    const newId = sourceLayerId(S, 'data:B:L2', 'towns')
    expect((b.flags as Record<string, { relatedPlaces: string[] }>)['trpg-assistant']!.relatedPlaces).toEqual([`${newId}/1`])
    expect(JSON.stringify(m.journal)).toContain(`${newId}/1`)
    expect(JSON.stringify(m)).not.toContain(oldId)
    expect(JSON.stringify(m)).toContain(wholeId) // 整张图的那个用途没动
    expect(r.warnings.length).toBe(1) // 两张图尺寸不同
  })
  it('不能搬：最后一层、搬给自己', () => {
    expect(() => moveLevel(block(), 'B', 'M1', 'A')).toThrow(/只有这一层/)
    expect(() => moveLevel(block(), 'A', 'L2', 'A')).toThrow(/它自己/)
  })
  it('目标图里已有同编号的层（官方新建场景自带的第一层同号）：换新编号，物件、图层、位置、来源用途和图层编号一起换', () => {
    const dup = block(); dup.scenes[1]!.levels.push({ _id: 'L2', name: '重号', sort: 9 })
    const r = moveLevel(dup, 'A', 'L2', 'B')
    const m = r.map as ReturnType<typeof block>
    expect(r.level).not.toBe('L2')
    const b = m.scenes.find((s) => s._id === 'B')!
    expect(b.levels.map((l) => l._id)).toEqual(['M1', 'L2', r.level])
    expect((b as { walls?: Array<{ levels: string[] }> }).walls!.map((w) => w.levels)).toEqual([[r.level], [r.level]])
    expect(m.layers[0]).toMatchObject({ scene: 'B', level: r.level })
    expect(m.positions[0]).toMatchObject({ scene: 'B', level: r.level })
    expect(m.sources[0]!.uses[0]).toMatchObject({ scene: 'B', level: r.level })
    expect(JSON.stringify(m.journal)).toContain(sourceLayerId(S, `data:B:${r.level}`, 'towns'))
  })
  it('单层图并入前：整张图都有的改成只属于唯一那一层，指着这张图的关联改指目标图', () => {
    const raw = { scenes: [{ _id: 'C', name: '地窖', levels: [{ _id: 'K' }], walls: [{ _id: 'w', c: [0, 0, 1, 1], levels: [] }], flags: {} }, { _id: 'B', name: '城堡', levels: [{ _id: 'M1' }], flags: { 'trpg-assistant': { relatedPlaces: ['scene:C'] } } }],
      layers: [{ id: 'l', scene: 'C' }], positions: [{ who: 'p', scene: 'C' }], journal: [], folders: [], groups: [], sources: [{ id: S, uses: [{ as: 'data', scene: 'C' }] }] }
    const m = pinToOnlyLevel(raw, 'C', 'B') as typeof raw
    expect(m.scenes[0]!.walls?.[0]?.levels).toEqual(['K'])
    expect(m.layers[0]).toEqual({ id: 'l', scene: 'C', level: 'K' })
    expect(m.positions[0]).toEqual({ who: 'p', scene: 'C', level: 'K' })
    expect(m.sources[0]!.uses).toEqual([{ as: 'data', scene: 'C', level: 'K' }])
    expect(JSON.stringify(m.scenes[1])).toContain('scene:B')
    const after = moveLevel(m, 'C', 'K', 'B', true).map as typeof raw
    expect(after.scenes[1]!.levels.map((l) => l._id)).toEqual(['M1', 'K'])
    expect(after.sources[0]!.uses).toEqual([{ as: 'data', scene: 'B', level: 'K' }])
    expect(() => pinToOnlyLevel({ ...raw, scenes: [{ ...raw.scenes[0]!, levels: [{ _id: 'K' }, { _id: 'K2' }] }, raw.scenes[1]!] }, 'C', 'B')).toThrow(/只有一层/)
  })
})
