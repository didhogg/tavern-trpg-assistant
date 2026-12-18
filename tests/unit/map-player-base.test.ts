// 玩家底图管理（D08 页签①，12-18 定案）：互换、拿本战役别的楼层 / 地图当玩家底图（可选移除原层 / 原图）、原因提示、不改原块。
import { describe, expect, it } from 'vitest'
import { assignBlocker, assignImpact, assignPlayerFromLevel, swapBaseAndPlayer, swapBlocker } from '../../src/core/map/player-base'
import { backgroundOf, playerImageOf, type LevelData } from '../../src/core/map/data'
import { versionsOf } from '../../src/core/map/versions'

const F = 'trpg-assistant'
const block = () => ({
  scenes: [
    { _id: 'A', name: '酒馆', width: 100, height: 100, initialLevel: 'L1', flags: { [F]: { libraryMap: { set: 'cn', prop: 'adventure', corpus: 'WDH', map: 'x', urls: ['https://a/b.webp'], players: [{ map: 'p', level: 'L1' }] } } }, levels: [
      { _id: 'L1', name: '一层', sort: 0, background: { src: 'trpg-asset/1f.png' }, flags: { [F]: { playerImage: 'trpg-asset/1f-p.png' } } },
      { _id: 'L2', name: '二层', sort: 1, background: { src: 'trpg-asset/2f.png' } },
      { _id: 'L3', name: '瓦片层', sort: 2, background: { src: null }, flags: { [F]: { tiles: { projection: 'webmercator' } } } },
    ], walls: [{ _id: 'w', c: [0, 0, 1, 1], levels: ['L2'] }] },
    { _id: 'B', name: '码头（玩家版）', width: 100, height: 100, levels: [{ _id: 'B1', name: '主层', sort: 0, background: { src: 'trpg-asset/dock-p.png' } }] },
    { _id: 'C', name: '有下级的图', width: 100, height: 100, levels: [{ _id: 'C1', name: '主层', sort: 0, background: { src: 'trpg-asset/c.png' } }] },
    { _id: 'D', name: '下级', width: 100, height: 100, flags: { [F]: { parent: 'C' } }, levels: [{ _id: 'D1', name: '主层', sort: 0, background: { src: 'trpg-asset/d.png' } }] },
    { _id: 'V', name: '两个版本', width: 100, height: 100, levels: [
      { _id: 'V1', name: '一层', sort: 0, background: { src: 'trpg-asset/day.png' }, flags: { [F]: { playerImage: 'trpg-asset/day-p.png', version: 'v2', versions: [{ id: 'v1', name: '白天' }, { id: 'v2', name: '夜晚', src: 'trpg-asset/night.png', playerImage: 'trpg-asset/night-p.png' }] } } },
    ] },
  ],
  layers: [{ id: 'hand', scene: 'A', level: 'L2', name: '手画' }],
  positions: [], journal: [], folders: [], groups: [], sources: [],
})
type B = ReturnType<typeof block>
const sceneOf = (m: unknown, id: string) => (m as B).scenes.find((s) => s._id === id)
const lv = (m: unknown, s: string, l: string) => (sceneOf(m, s) as { levels: unknown[] } | undefined)?.levels.find((x) => (x as { _id: string })._id === l) as LevelData

describe('互换完整底图和玩家底图', () => {
  it('单层：src 与 playerImage 对调；库里记的玩家版身份和原底图候选地址一并去掉；原块不被改', () => {
    const b = block(); const before = JSON.stringify(b)
    const m = swapBaseAndPlayer(b, 'A', 'L1')
    expect(backgroundOf(lv(m, 'A', 'L1'))).toBe('trpg-asset/1f-p.png')
    expect(playerImageOf(lv(m, 'A', 'L1'))).toBe('trpg-asset/1f.png')
    expect(((sceneOf(m, 'A') as { flags: Record<string, Record<string, unknown>> }).flags[F]!.libraryMap as Record<string, unknown>)).toEqual({ set: 'cn', prop: 'adventure', corpus: 'WDH', map: 'x' })
    expect(JSON.stringify(b)).toBe(before)
  })
  it('再互换一次回到原样（图片字段）', () => {
    const m = swapBaseAndPlayer(swapBaseAndPlayer(block(), 'A', 'L1'), 'A', 'L1')
    expect(backgroundOf(lv(m, 'A', 'L1'))).toBe('trpg-asset/1f.png')
    expect(playerImageOf(lv(m, 'A', 'L1'))).toBe('trpg-asset/1f-p.png')
  })
  it('多版本：只对调指定版本（夜晚）的两张，别的版本不动', () => {
    const m = swapBaseAndPlayer(block(), 'V', 'V1', 'v2')
    const l = lv(m, 'V', 'V1')
    expect(versionsOf(l).map((v) => [v.name, v.src, v.player])).toEqual([['白天', 'trpg-asset/day.png', 'trpg-asset/day-p.png'], ['夜晚', 'trpg-asset/night-p.png', 'trpg-asset/night.png']])
  })
  it('没设玩家底图 / 瓦片底图 / 不存在的层：给出原因，不写', () => {
    expect(swapBlocker(block(), 'A', 'L2')).toMatch(/还没有设玩家底图/)
    expect(swapBlocker(block(), 'A', 'L3')).toMatch(/不是图片/)
    expect(swapBlocker(block(), 'A', 'nope')).toMatch(/不存在/)
    expect(() => swapBaseAndPlayer(block(), 'A', 'L2')).toThrow(/还没有设玩家底图/)
  })
})

describe('拿本战役别的楼层 / 地图的底图当玩家底图', () => {
  it('只复用：目标层的玩家底图 = 那一层的底图；原层原图都还在', () => {
    const r = assignPlayerFromLevel(block(), { scene: 'A', level: 'L2' }, { scene: 'B', level: 'B1' }, false)
    expect(r.removed).toBe('none')
    expect(playerImageOf(lv(r.map, 'A', 'L2'))).toBe('trpg-asset/dock-p.png')
    expect(sceneOf(r.map, 'B')).toBeTruthy()
    expect(backgroundOf(lv(r.map, 'B', 'B1'))).toBe('trpg-asset/dock-p.png')
  })
  it('同一张图的别的楼层 + 移除：只移除那一层，初始层、层数跟着对；数据不丢给别层', () => {
    const r = assignPlayerFromLevel(block(), { scene: 'A', level: 'L1' }, { scene: 'A', level: 'L2' }, true)
    expect(r.removed).toBe('level')
    expect((sceneOf(r.map, 'A') as { levels: Array<{ _id: string }> }).levels.map((l) => l._id)).toEqual(['L1', 'L3'])
    expect(playerImageOf(lv(r.map, 'A', 'L1'))).toBe('trpg-asset/2f.png')
  })
  it('别的地图只有一层 + 移除：整张地图移除', () => {
    const r = assignPlayerFromLevel(block(), { scene: 'A', level: 'L2' }, { scene: 'B', level: 'B1' }, true)
    expect(r.removed).toBe('scene')
    expect(sceneOf(r.map, 'B')).toBeUndefined()
    expect(playerImageOf(lv(r.map, 'A', 'L2'))).toBe('trpg-asset/dock-p.png')
  })
  it('原图有下级地图时不能连图移除，但仍能只复用', () => {
    expect(assignBlocker(block(), { scene: 'A', level: 'L2' }, { scene: 'C', level: 'C1' }, true)).toMatch(/下级地图/)
    expect(assignBlocker(block(), { scene: 'A', level: 'L2' }, { scene: 'C', level: 'C1' }, false)).toBeNull()
    expect(() => assignPlayerFromLevel(block(), { scene: 'A', level: 'L2' }, { scene: 'C', level: 'C1' }, true)).toThrow(/下级地图/)
  })
  it('不能拿本层自己的、没有图片底图的层；目标版本可指定', () => {
    expect(assignBlocker(block(), { scene: 'A', level: 'L1' }, { scene: 'A', level: 'L1' }, false)).toMatch(/本层自己/)
    expect(assignBlocker(block(), { scene: 'A', level: 'L1' }, { scene: 'A', level: 'L3' }, false)).toMatch(/没有图片底图/)
    const r = assignPlayerFromLevel(block(), { scene: 'V', level: 'V1', version: 'v1' }, { scene: 'B', level: 'B1' }, false)
    expect(versionsOf(lv(r.map, 'V', 'V1')).map((v) => [v.name, v.player])).toEqual([['白天', 'trpg-asset/dock-p.png'], ['夜晚', 'trpg-asset/night-p.png']])
  })
  it('影响说明：只属于那一层的东西个数、会移除一层还是整张图', () => {
    expect(assignImpact(block(), { scene: 'A', level: 'L2' })).toMatchObject({ removes: 'level', own: 2, children: 0, levelName: '二层' })
    expect(assignImpact(block(), { scene: 'B', level: 'B1' })).toMatchObject({ removes: 'scene', own: 0 })
    expect(assignImpact(block(), { scene: 'C', level: 'C1' })).toMatchObject({ removes: 'scene', children: 1 })
  })
})
