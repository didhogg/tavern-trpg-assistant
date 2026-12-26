/* eslint-disable @typescript-eslint/no-explicit-any -- 场景文档原样造 */
// sceneView：归层、版本、秘密、头顶、分类只算一次；限知下看不到的不在任何一份结果里。
import { describe, expect, it } from 'vitest'
import { categoryMark, hitObjects, sceneView, tileLayerList, underPictures, withAll, withItem } from '../../src/core/map/scene-view'

const W = (id: string, more: Record<string, unknown> = {}): any => ({ _id: id, c: [0, 0, 10, 0], ...more })
const trpg = (v: Record<string, unknown>) => ({ flags: { 'trpg-assistant': v } })
const scene = {
  width: 1000, height: 800, padding: 0, grid: { type: 1, size: 100, distance: 5 },
  levels: [
    { _id: 'L1', visibility: { levels: ['L2'] }, name: '一层', elevation: { bottom: 0, top: 10 }, background: { src: 'https://x/1.png' }, ...trpg({ versions: [{ id: 'day', name: '白天' }, { id: 'night', name: '夜晚', src: 'https://x/n.png' }], version: 'day' }) },
    { _id: 'L2', name: '二层', elevation: { bottom: 10, top: 20 } },
  ],
  walls: [W('plain'), W('door', { door: 1 }), W('secret', { door: 2 }), W('window', { light: 30, sight: 30, threshold: { attenuation: true } }), W('upstairs', { levels: ['L2'] }), W('night', trpg({ versions: ['night'] })), W('terrain', { sight: 10 })],
  lights: [{ _id: 'on', x: 1, y: 1, config: { dim: 20, bright: 10 } }, { _id: 'off', x: 2, y: 2, hidden: true, config: {} }, { _id: 'hush', x: 3, y: 3, config: {}, ...trpg({ secret: true }) }],
  tokens: [{ _id: 'gob', name: '哥布林', x: 100, y: 100, width: 1, height: 1, level: 'L1' }, { _id: 'spy', name: '密探', x: 1, y: 1, hidden: true, level: 'L1' }, { _id: 'up', name: '楼上的', x: 1, y: 1, level: 'L2' }],
  notes: [{ _id: 'pin', x: 5, y: 5, text: '大厅' }], regions: [{ _id: 'named', name: '楼梯', shapes: [] }, { _id: 'blank', name: '', shapes: [] }],
  tiles: [], drawings: [], sounds: [],
}
const view = (limited: boolean, marks: string[] = [], held: string[] = []) => sceneView(scene, { level: 'L1', limited, marks: new Set(marks), held: new Set(held) })
const ids = (xs: Array<{ id: string }>) => xs.map((x) => x.id).sort()

describe('sceneView', () => {
  it('归层、版本和默认勾选', () => {
    const v = view(false)
    expect(ids(v.items)).toEqual(['L2', 'blank', 'door', 'gob', 'hush', 'named', 'off', 'on', 'pin', 'plain', 'secret', 'spy', 'terrain', 'window'])
    // 墙、光源、区域、头顶默认不画
    expect(ids(v.paint)).toEqual(['door', 'gob', 'pin', 'secret', 'spy', 'window'])
    expect(v.items.find((i) => i.id === 'terrain')!.kind).toBe('terrain')
    expect(v.items.find((i) => i.id === 'off')).toMatchObject({ off: true, secret: false })
    expect(v.items.find((i) => i.id === 'on')).toMatchObject({ radius: 400, bright: 200 })
  })
  it('限知：暗门就是一段普通墙，秘密的东西任何一份结果里都没有，关着的灯不藏', () => {
    const v = view(true, [], ['walls:secret', 'walls:door'])
    const door = v.items.find((i) => i.id === 'secret')!
    expect([door.category, door.name.startsWith('普通墙'), door.checked]).toEqual(['wall', true, false])
    for (const list of [v.items, v.paint, v.narrative]) expect(list.some((i) => i.id === 'spy' || i.id === 'hush' || i.category === 'secret')).toBe(false)
    expect(v.items.some((i) => i.id === 'off')).toBe(true)
  })
  it('附近和搜索只收图钉、有名区域、棋子和挂了笔记的东西；勾选不影响它', () => {
    expect(ids(view(false).narrative)).toEqual(['gob', 'named', 'pin', 'spy'])
    expect(ids(view(false, [], ['walls:door']).narrative)).toEqual(['door', 'gob', 'named', 'pin', 'spy'])
    expect(ids(view(false, [categoryMark('token')]).narrative)).toContain('gob')
  })
  it('点选：只点画出来的，门优先于墙；区域的孔洞点不中', () => {
    const v = view(false, [categoryMark('wall')])
    expect(hitObjects(v.paint, 5, 1, 3).map((i) => i.category)).toEqual(['token', 'pin', 'door', 'secret', 'window', 'wall', 'wall'])
    expect(hitObjects(view(false).paint, 600, 600, 3)).toEqual([])
    const holed: any = { key: 'regions:r', category: 'region', shape: { type: 'area', polygons: [[[[0, 0], [100, 0], [100, 100], [0, 100], [0, 0]], [[40, 40], [60, 40], [60, 60], [40, 60], [40, 40]]]] } }
    expect(hitObjects([holed], 10, 10, 1).length).toBe(1)
    expect(hitObjects([holed], 50, 50, 1).length).toBe(0)
  })
  it('全显不带头顶、全隐连头顶；单件开关在整类开着和关着时都对', () => {
    const all = sceneView(scene, { level: 'L1', limited: false, marks: new Set(withAll(new Set(), view(false).items, true, 'L1')) })
    expect(ids(all.items.filter((i) => !i.checked))).toEqual(['L2'])
    const none = sceneView(scene, { level: 'L1', limited: false, marks: new Set(withAll(new Set(), view(false).items, false, 'L1')) })
    expect(none.paint).toEqual([])
    const wall = view(false).items.find((i) => i.id === 'plain')!
    expect(ids(view(false, withItem(new Set(), wall, true)).paint)).toContain('plain')
    const door = view(false).items.find((i) => i.id === 'door')!
    expect(ids(view(false, withItem(new Set(), door, false)).paint)).not.toContain('door')
  })
  it('单件和整类开关', () => {
    const on = (marks: string[]) => ids(view(false, marks).paint)
    expect(on([categoryMark('wall')])).toEqual(expect.arrayContaining(['plain', 'terrain']))
    expect(on([categoryMark('door'), '+walls:door'])).toContain('door')
    expect(on(['walls:door'])).not.toContain('door')
    expect(on(['+walls:plain'])).toContain('plain')
  })
})

describe('图块那一层画哪些', () => {
  const scene = {
    width: 1000, height: 1000, padding: 0, grid: { size: 100 },
    levels: [{ _id: 'a', name: '一层', elevation: { bottom: 0, top: 10 }, foreground: { src: 'fg.webp' }, visibility: { levels: ['b', 'b', 'a', '没有这层'] } }, { _id: 'b', name: '二层', elevation: { bottom: 10, top: 20 }, background: { src: 'up.webp' } }],
    tiles: [{ _id: 'floor', x: 0, y: 0, width: 100, height: 100, elevation: 0, levels: ['a'] }, { _id: 'roof', x: 0, y: 0, width: 100, height: 100, elevation: 10, levels: ['a'] }],
  }
  const list = (marks: string[]) => tileLayerList(scene, sceneView(scene, { level: 'a', limited: false, marks: new Set(marks) }).items).map((t) => t.id)
  it('默认不盖屋顶、前景和上层；勾上头顶才画；图块整类关掉只剩勾上的头顶', () => {
    expect(list([])).toEqual(['floor'])
    expect(list([categoryMark('head', 'a')]).sort()).toEqual(['floor', 'foreground:a', 'level:b', 'roof'])
    expect(list([categoryMark('head', 'a'), categoryMark('tile')]).sort()).toEqual(['foreground:a', 'level:b', 'roof'])
  })
})

describe('点名看得见的楼层', () => {
  const level = (id: string, bottom: number, see: string[] = []): unknown => ({ _id: id, elevation: { bottom, top: bottom + 10 }, background: { src: `${id}.webp` }, visibility: { levels: see } })
  const scene = { width: 100, height: 100, padding: 0, grid: { size: 100 }, levels: [level('cellar', -10), level('ground', 0), level('up', 10, ['ground', 'cellar', 'roof', 'up', 'gone']), level('roof', 20)] }
  it('矮的从最低垫起，高的归头顶；没点名的、点错的、点自己的跳过', () => {
    expect(underPictures(scene, 'up').map((p) => p.src)).toEqual(['cellar.webp', 'ground.webp'])
    expect(sceneView(scene, { level: 'up', limited: false, marks: new Set() }).items.filter((i) => i.collection === 'levels').map((i) => i.id)).toEqual(['roof'])
    expect(underPictures(scene, 'ground')).toEqual([])
  })
})
