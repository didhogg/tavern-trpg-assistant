// 合并到其他楼层作为版本（2V）：被合并层的底图变成目标层的版本，数据改挂目标层，旧编号处处换新，原块不被改动。
import { describe, expect, it } from 'vitest'
import { mergeBlocker, mergeImpact, mergeLevelAsVersion, versionNameOfLevel } from '../../src/core/map/version-merge'
import { sourceLayerId } from '../../src/core/map/content/views'
import { currentVersionOf, versionsOf } from '../../src/core/map/versions'
import { playerImageOf, backgroundOf, type LevelData } from '../../src/core/map/data'

const S = '11111111-2222-3333-4444-555555555555'
const oldId = sourceLayerId(S, 'data:A:N1', 'towns')
const block = () => ({
  scenes: [{ _id: 'A', name: '酒馆', width: 100, height: 100, initialLevel: 'N1', levels: [
    { _id: 'D1', name: '第 1 层 · 白天', sort: 0, background: { src: 'trpg-asset/day.png' }, flags: { 'trpg-assistant': { playerImage: 'trpg-asset/dayp.png' } } },
    { _id: 'N1', name: '第 1 层 · 夜晚', sort: 0, background: { src: 'trpg-asset/night.png' } },
    { _id: 'U2', name: '第 2 层', sort: 1, background: { src: 'trpg-asset/up.png' } },
    { _id: 'T1', name: '瓦片层', sort: 2, background: { src: null }, flags: { 'trpg-assistant': { tiles: { projection: 'webmercator' } } } },
  ], walls: [{ _id: 'w1', c: [0, 0, 1, 1], levels: ['N1'] }, { _id: 'w2', c: [0, 0, 2, 2], levels: ['D1', 'N1'] }, { _id: 'w3', c: [0, 0, 3, 3], levels: [] }], flags: { 'trpg-assistant': { relatedPlaces: [`${oldId}/1`] } } }],
  layers: [{ id: 'hand', scene: 'A', level: 'N1', name: '手画' }, { id: 'keep', scene: 'A', level: 'U2', name: '二楼' }],
  positions: [{ who: 'party', scene: 'A', level: 'N1', point: { x: 1, y: 1 } }],
  journal: [{ _id: 'n1', pages: [{ text: { content: `{@area 店|${oldId}/1}` } }] }], folders: [], groups: [],
  sources: [{ id: S, uses: [{ as: 'data', scene: 'A', level: 'N1' }, { as: 'notes' }], edits: {} }],
})
type B = ReturnType<typeof block>
const level = (b: { scenes: Array<{ levels: unknown[] }> }, id: string): LevelData => b.scenes[0]!.levels.find((l) => (l as { _id: string })._id === id) as LevelData

describe('合并到其他楼层作为版本', () => {
  it('夜晚层并进白天层：版本 = 白天 + 夜晚，显示仍是白天；被合并层删掉；数据改挂目标层；旧编号处处换新', () => {
    const before = JSON.stringify(block())
    const r = mergeLevelAsVersion(block(), 'A', 'N1', 'D1')
    const m = r.map as unknown as B
    const d1 = level(m, 'D1')
    expect(versionsOf(d1).map((v) => [v.name, v.src])).toEqual([['白天', 'trpg-asset/day.png'], ['夜晚', 'trpg-asset/night.png']])
    expect(currentVersionOf(d1)?.name).toBe('白天')
    expect(backgroundOf(d1)).toBe('trpg-asset/day.png')
    expect(playerImageOf(d1)).toBe('trpg-asset/dayp.png')
    expect(r.added).toEqual(['夜晚'])
    expect(m.scenes[0]!.levels.map((l) => (l as { _id: string })._id)).toEqual(['D1', 'U2', 'T1'])
    expect(m.scenes[0]!.initialLevel).toBe('D1')
    expect((m.scenes[0] as unknown as { walls: unknown[] }).walls).toEqual([{ _id: 'w1', c: [0, 0, 1, 1], levels: ['D1'] }, { _id: 'w2', c: [0, 0, 2, 2], levels: ['D1'] }, { _id: 'w3', c: [0, 0, 3, 3], levels: [] }])
    expect(m.layers).toEqual([{ id: 'hand', scene: 'A', level: 'D1', name: '手画' }, { id: 'keep', scene: 'A', level: 'U2', name: '二楼' }])
    expect(m.positions[0]).toMatchObject({ level: 'D1' })
    expect(m.sources[0]!.uses[0]).toMatchObject({ scene: 'A', level: 'D1' })
    const newId = sourceLayerId(S, 'data:A:D1', 'towns')
    expect(JSON.stringify(m)).not.toContain(oldId)
    expect(JSON.stringify(m.journal)).toContain(`${newId}/1`)
    expect(JSON.stringify(m.scenes[0]!.flags)).toContain(`${newId}/1`)
    expect(JSON.stringify(block())).toBe(before) // 输入没被改
  })
  it('目标层现在显示的是第二版本：合并后仍显示它；被合并层自己带版本 = 全带过来；重名自动加序号', () => {
    const b = block()
    const first = mergeLevelAsVersion(b, 'A', 'N1', 'D1').map as unknown as B
    // 再把另一层并进来：名字撞了「夜晚」
    first.scenes[0]!.levels.push({ _id: 'N2', name: '第 1 层 · 夜晚', sort: 0, background: { src: 'trpg-asset/night2.png' } })
    const r = mergeLevelAsVersion(first, 'A', 'N2', 'D1')
    expect(versionsOf(level(r.map as unknown as B, 'D1')).map((v) => v.name)).toEqual(['白天', '夜晚', '夜晚 2'])
    // 把带版本的 D1 并进 U2：全部三个版本都过去
    const r2 = mergeLevelAsVersion(r.map, 'A', 'D1', 'U2')
    expect(versionsOf(level(r2.map as unknown as B, 'U2')).map((v) => v.name)).toEqual(['第 2 层', '白天', '夜晚', '夜晚 2'].map((n) => n === '第 2 层' ? versionNameOfLevel('第 2 层') : n))
  })
  it('不能合并：自己、瓦片层、没有底图、不存在；原因写明', () => {
    expect(mergeBlocker(block(), 'A', 'D1', 'D1')).toContain('自己')
    expect(mergeBlocker(block(), 'A', 'T1', 'D1')).toContain('瓦片')
    expect(mergeBlocker(block(), 'A', 'D1', 'T1')).toContain('瓦片')
    expect(mergeBlocker(block(), 'A', 'D1', 'ZZ')).toContain('不存在')
    expect(() => mergeLevelAsVersion(block(), 'A', 'T1', 'D1')).toThrow('瓦片')
    expect(mergeBlocker(block(), 'A', 'N1', 'D1')).toBeNull()
  })
  it('摆放 / 配准不同如实提示；合并前统计两边各有多少东西会变共用', () => {
    const b = block()
    ;(b.scenes[0]!.levels[1] as { background: Record<string, unknown> }).background.offsetX = 50
    expect(mergeLevelAsVersion(b, 'A', 'N1', 'D1').warnings.join()).toContain('摆放位置不同')
    expect(mergeImpact(block(), 'A', 'N1', 'D1')).toEqual({ fromOwn: 2, intoOwn: 0 }) // 墙 w1 + 图层 hand；w2 属于两层不算
  })
  it('楼层名取版本名：「第 1 层 · 夜晚」→ 夜晚；没有分隔 = 整个名字', () => {
    expect(versionNameOfLevel('第 1 层 · 夜晚')).toBe('夜晚')
    expect(versionNameOfLevel('阁楼')).toBe('阁楼')
  })
})
