/* eslint-disable @typescript-eslint/no-explicit-any -- 场景文档原样造 */
// sceneView：归层、版本、秘密、头顶、分类只算一次；限知下看不到的不在任何一份结果里。
import { describe, expect, it } from 'vitest'
import { categoryMark, doorBadgeSize, hitObjects, sceneView, tileLayerList, underPictures, withAll, withItem } from '../../src/core/map/scene-view'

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
    // 窗、墙、光源、区域、头顶默认不画
    expect(ids(v.paint)).toEqual(['door', 'gob', 'pin', 'secret', 'spy'])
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

describe('画线、门标、门扇图（单元 3C §3 的两张表）', () => {
  const leaf = { texture: 'https://x/leaf.png' }
  const two = { ...scene, walls: [W('plain'), W('door', { door: 1, animation: leaf }), W('secret', { door: 2, animation: leaf }), W('window', { sight: 30 })], lights: [], tokens: [], notes: [], regions: [], drawings: [{ _id: 'under', x: 0, y: 0, shape: { type: 'r', width: 9, height: 9 } }, { _id: 'over', x: 0, y: 0, shape: { type: 'r', width: 9, height: 9 }, interface: true }] }
  /** 每段：画线 / 门标 / 门扇图；不在画布名单里 = 空串。 */
  const drawn = (limited: boolean, marks: string[]): Record<string, string> => {
    const v = sceneView(two, { level: 'L1', limited, marks: new Set(marks) })
    return Object.fromEntries(['plain', 'door', 'secret', 'window'].map((id) => { const i = v.paint.find((x) => x.id === id); return [id, i ? [i.line && '线', i.badge && '标', i.art && '扇'].filter(Boolean).join('') : ''] }))
  }
  const off = ['door', 'secret'].map((c) => categoryMark(c as never)), on = (...c: string[]): string[] => c.map((x) => categoryMark(x as never))
  it('都没勾只有门扇图；门、暗门只画门标；窗默认不勾；勾墙四种线一起画、门标仍看自己', () => {
    expect(drawn(false, off)).toEqual({ plain: '', door: '扇', secret: '扇', window: '' })
    expect(drawn(false, [])).toEqual({ plain: '', door: '标扇', secret: '标扇', window: '' })
    expect(drawn(false, [...off, ...on('window')])).toEqual({ plain: '', door: '扇', secret: '扇', window: '线' })
    expect(drawn(false, [...off, ...on('wall')])).toEqual({ plain: '线', door: '线扇', secret: '线扇', window: '线' })
    expect(drawn(false, on('wall'))).toEqual({ plain: '线', door: '线标扇', secret: '线标扇', window: '线' })
  })
  it('墙自己看自己的勾；门、窗的线要「墙」整类开着或墙一段不落都勾着', () => {
    const walls = { ...two, walls: [...two.walls, W('plain2'), W('oneway', { dir: 1 })] }
    const lines = (marks: string[]) => sceneView(walls, { level: 'L1', limited: false, marks: new Set(marks) }).paint.filter((i) => i.line).map((i) => i.id).sort()
    const all = sceneView(walls, { level: 'L1', limited: false, marks: new Set() }).items, mark = (id: string) => all.find((i) => i.id === id)!.mark
    expect(lines([...on('wall'), mark('plain')])).toEqual(['door', 'oneway', 'plain2', 'secret', 'window'])
    expect(lines([...on('wall'), mark('oneway')])).not.toContain('oneway')
    // 整类没开、墙逐段都勾上 = 勾了墙
    expect(lines(['plain', 'plain2', 'oneway'].map((id) => `+${mark(id)}`))).toEqual(['door', 'oneway', 'plain', 'plain2', 'secret', 'window'])
    expect(lines(['plain', 'plain2'].map((id) => `+${mark(id)}`))).toEqual(['plain', 'plain2'])
  })
  it('限知：暗门当普通墙，没有门扇图和门标', () => {
    expect(drawn(true, [])).toEqual({ plain: '', door: '标扇', secret: '', window: '' })
    expect(drawn(true, on('wall'))).toEqual({ plain: '线', door: '线标扇', secret: '线', window: '线' })
  })
  it('点得中的只有画出来的：没画线时点门标或门扇图，什么都没画点不中', () => {
    const v = sceneView(two, { level: 'L1', limited: false, marks: new Set() }), by = (id: string) => v.items.find((i) => i.id === id)!
    expect(hitObjects([by('window')], 5, 0, 2)).toEqual([])
    const bare = { ...by('door'), art: undefined }
    // 这里 1 场景像素 = 4 屏幕像素：门标直径顶到 28，加 4 像素手指余量 = 半径 4.5
    expect([hitObjects([bare as never], 5, 4, 2).length, hitObjects([bare as never], 5, 5, 2).length]).toEqual([1, 0])
    expect(hitObjects([by('door')], 9.5, 0, 2)).toHaveLength(1)
    // 跟地图缩放：0.4 格，屏幕上最小 10、最大 28
    expect([doorBadgeSize(40, 0.1), doorBadgeSize(40, 0.5), doorBadgeSize(40, 3)]).toEqual([10, 20, 28])
  })
  it('认窗：视线近距就算（不要求勾渐弱、光不限）；远距和门不算；绘图带 interface', () => {
    const kind = (w: Record<string, unknown>) => sceneView({ ...two, walls: [W('w', w)] }, { level: 'L1', limited: false, marks: new Set() }).items[0]!.category
    expect([kind({ sight: 30 }), kind({ sight: 30, light: 0 }), kind({ light: 30, sight: 30, threshold: { attenuation: true } }), kind({ sight: 40 }), kind({ sight: 30, door: 1 })]).toEqual(['window', 'window', 'window', 'wall', 'door'])
    const d = sceneView(two, { level: 'L1', limited: false, marks: new Set() }).items.filter((i) => i.category === 'drawing')
    expect(d.map((i) => [i.id, !!i.interface])).toEqual([['under', false], ['over', true]])
  })
})

describe('区域和棋子的画面字段', () => {
  it('区域带作者颜色和自己的名字；棋子带染色和透明度；没写的不带', () => {
    const v = sceneView({ ...scene, walls: [], lights: [], notes: [], regions: [{ _id: 'r', name: '楼梯', color: '#ff0000', shapes: [] }, { _id: 'r2', name: '', shapes: [] }],
      tokens: [{ _id: 't', x: 0, y: 0, alpha: 0.4, level: 'L1', texture: { src: 'https://x/t.png', tint: '#00ff00' } }, { _id: 't2', x: 0, y: 0, alpha: 1, level: 'L1' }] }, { level: 'L1', limited: false, marks: new Set() })
    const by = (id: string) => v.items.find((i) => i.id === id)!
    expect([by('r').color, by('r').label, by('r2').color, by('r2').label]).toEqual(['#ff0000', '楼梯', undefined, undefined])
    expect([by('t').alpha, by('t').art!.tint, by('t2').alpha]).toEqual([0.4, '#00ff00', undefined])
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
