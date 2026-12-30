// 视野只算一份（6C-2 §2）：纯函数。五种看法加失明、隐形、矮墙、地形墙、明暗区、全局照明、距离默认、没观察者。
import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { systemExplore } from '../../src/rules/system-modules'
import { computeView, fogDefaultOf, fogOn, reachOf, ViewCache, type Viewer } from '../../src/core/map/sight-visibility'
import { parseSenseLines, sensesFor, sheetSenses } from '../../src/core/map/vision-senses'
import type { SceneLightingFacts } from '../../src/core/map/scene-view'

const explore = systemExplore('dnd5e')!, defs = explore.senses
// 100 像素 = 5 尺
const facts = (patch: Partial<SceneLightingFacts> = {}): SceneLightingFacts => ({ width: 4000, height: 2000, cell: 100, unit: 5, darkness: 1, baked: false, global: null, walls: [], lights: [], zones: [], ...patch })
const wall = (x: number, doc: Record<string, unknown> = {}, id = `w${x}`) => ({ id, c: [x, 0, x, 2000] as [number, number, number, number], doc: { c: [x, 0, x, 2000], sight: 20, light: 20, move: 20, ...doc } })
const lamp = (x: number, y: number, dim = 40, doc: Record<string, unknown> = {}) => ({ id: `l${x}`, x, y, doc: { walls: true, config: { bright: dim / 2, dim }, ...doc } })
const who = (senses: Viewer['senses'] = [], more: Partial<Viewer> = {}): Viewer => ({ id: 'me', x: 200, y: 1000, eye: 5, senses, ...more })
const sense = (key: string, range?: number) => ({ id: `dnd5e-${key}`, ...(range ? { range } : {}) })
const see = (f: SceneLightingFacts, viewers: Viewer[], x: number, target = {}, y = 1000) => computeView({ facts: f, viewers, definitions: defs, reach: { px: Infinity, ignoreLight: false } }).at({ x, y }, target)

describe('谁看得见', () => {
  it('没有在看的 = 什么都看不见', () => {
    const view = computeView({ facts: facts({ darkness: 0 }), viewers: [], definitions: defs, reach: { px: Infinity, ignoreLight: false } })
    expect([view.sight.all, view.sight.regions, view.at({ x: 10, y: 10 }), view.areas]).toEqual([false, [], 'unseen', []])
  })
  it('普通视觉：黑里看不见，灯照到的看得见，墙后看不见', () => {
    const f = facts({ lights: [lamp(600, 1000, 20)], walls: [wall(900)] })
    expect([see(f, [who()], 150), see(f, [who()], 700), see(f, [who()], 950)]).toEqual(['unseen', 'seen', 'unseen'])
    expect(see(facts({ darkness: 0, walls: [wall(900)] }), [who()], 700)).toBe('seen')
  })
  it('黑暗视觉、盲视、震颤、真实视觉、魔鬼视界各看各的', () => {
    const f = facts(), magic = facts({ lights: [lamp(600, 1000, 30, { config: { bright: 0, dim: 30, negative: true } })] })
    expect([see(f, [who([sense('darkvision', 60)])], 700), see(f, [who([sense('darkvision', 60)])], 1600), see(magic, [who([sense('darkvision', 60)])], 700)]).toEqual(['seen', 'unseen', 'unseen'])
    expect([see(magic, [who([sense('devils-sight', 60)])], 700), see(magic, [who([sense('truesight', 60)])], 700), see(magic, [who([sense('blindsight', 60)])], 700)]).toEqual(['seen', 'seen', 'seen'])
    const behind = facts({ walls: [wall(500)] }), tremor = [who([sense('tremorsense', 60)])]
    expect([see(behind, tremor, 700), see(behind, tremor, 700, { airborne: true }), see(behind, [who([sense('blindsight', 60)])], 700)]).toEqual(['sensed', 'unseen', 'unseen'])
  })
  it('失明：眼睛的都没了，盲视和震颤还在', () => {
    const f = facts({ darkness: 0 })
    expect([see(f, [who([], { blinded: true })], 300), see(f, [who([sense('darkvision', 60)], { blinded: true })], 300), see(f, [who([sense('blindsight', 10)], { blinded: true })], 300)]).toEqual(['unseen', 'unseen', 'seen'])
  })
  it('隐形：只有盲视、真实视觉、识破隐形看得见', () => {
    const f = facts({ darkness: 0 }), invisible = { invisible: true }
    expect([[], [sense('darkvision', 60)], [sense('blindsight', 60)], [sense('truesight', 60)], [sense('see-invisibility')]].map((s) => see(f, [who(s)], 500, invisible))).toEqual(['unseen', 'unseen', 'seen', 'seen', 'seen'])
  })
  it('普通视觉“此范围外目盲”（sight = 0）只剩感官', () => {
    const f = facts({ darkness: 0 })
    expect([see(f, [who([sense('blindsight', 30)], { sight: 0 })], 500), see(f, [who([sense('blindsight', 30)], { sight: 0 })], 1400)]).toEqual(['seen', 'unseen'])
  })
})

describe('墙和光', () => {
  it('矮墙挡地面的眼睛，站得高看得过去', () => {
    const f = facts({ darkness: 0, walls: [wall(500, { flags: { 'wall-height': { bottom: 0, top: 6 } } })] })
    expect([see(f, [who([], { eye: 5 })], 700), see(f, [who([], { eye: 15 })], 700)]).toEqual(['unseen', 'seen'])
  })
  it('地形墙：看得见它这一侧过去的第一道，看不穿第二道', () => {
    const one = facts({ darkness: 0, walls: [wall(500, { sight: 10 })] }), two = facts({ darkness: 0, walls: [wall(500, { sight: 10 }), wall(700, { sight: 10 })] })
    expect([see(one, [who()], 600), see(two, [who()], 600), see(two, [who()], 800)]).toEqual(['seen', 'seen', 'unseen'])
    // 60 尺（1200 像素）以外的地形墙当实墙
    expect(see(facts({ darkness: 0, walls: [wall(1600, { sight: 10 })] }), [who()], 1700)).toBe('unseen')
  })
  it('明暗区里没光看不见；全局照明开着就看得见', () => {
    const zone = { polygons: [[[[400, 800], [800, 800], [800, 1200], [400, 1200], [400, 800]]]] as never, mode: 0, modifier: 1 }
    expect([see(facts({ darkness: 0, zones: [zone] }), [who()], 600), see(facts({ darkness: 0, zones: [zone] }), [who()], 900)]).toEqual(['unseen', 'seen'])
    expect(see(facts({ darkness: 1, global: { bright: false, min: 0, max: 1 } }), [who()], 700)).toBe('seen')
  })
  it('只重算动了的那一个', () => {
    const f = facts({ walls: [wall(500)] }), cache = new ViewCache(), input = (x: number) => ({ facts: f, viewers: [who(), who([], { id: 'other', x })], definitions: defs, reach: { px: Infinity, ignoreLight: false } })
    const a = computeView(input(100), cache), b = computeView(input(150), cache)
    expect([a.sight.regions[0] === b.sight.regions[0], a.sight.regions[1] === b.sight.regions[1]]).toEqual([true, false])
  })
})

describe('能看多远', () => {
  it('有挡视线的墙 = 不限、迷雾默认开；没有的按格子和单位', () => {
    expect([reachOf(facts({ walls: [wall(1)] }), 'ft', explore), fogDefaultOf({ walls: [{ sight: 20 }] }, null), fogDefaultOf({ walls: [{ sight: 0 }] }, null)]).toEqual([{ px: Infinity, ignoreLight: false }, true, false])
    expect([reachOf(facts(), 'ft', explore), reachOf(facts({ unit: 100 }), 'ft', explore), reachOf(facts({ unit: 1 }), 'mi', explore), reachOf(facts({ unit: 10 }), 'mi', explore), reachOf(facts(), '', explore), reachOf(facts(), 'ft', null)])
      .toEqual([{ px: 1200, ignoreLight: false }, { px: 300, ignoreLight: true }, { px: 200, ignoreLight: true }, { px: 100, ignoreLight: true }, { px: 320, ignoreLight: true }, { px: 320, ignoreLight: true }])
  })
  it('迷雾只有一个判断：按层算；用户改过的最大', () => {
    const tiered = { walls: [{ sight: 20, levels: ['a'] }] }, all = { walls: [{ sight: 20, levels: [] }] }, mine = (flags: object) => ({ ...all, flags: { 'trpg-assistant': flags } })
    expect([fogOn(tiered, 'a'), fogOn(tiered, 'b'), fogOn(tiered, null), fogOn(all, 'b')]).toEqual([true, false, true, true])
    expect([fogOn(mine({ fog: false }), 'a'), fogOn({ walls: [], flags: { 'trpg-assistant': { fog: true } } }, 'a'), fogOn({ walls: [] }, 'a')]).toEqual([false, true, false])
  })
  it('没校准网格：默认图宽的 8%；按百分比定的，校准后还是那么大；有墙照样不限', () => {
    const at = (set: any, scaled: boolean, walls: any[] = []) => reachOf(facts({ walls }), 'ft', explore, set, scaled).px
    expect([at(undefined, false), at(undefined, true), at('20%', false), at('20%', true), at('any', false), at(undefined, false, [wall(1)])]).toEqual([320, 1200, 800, 800, Infinity, Infinity])
  })
  it('探索距离以外感官也不生效', () => {
    const view = computeView({ facts: facts(), viewers: [who([sense('darkvision', 60)])], definitions: defs, reach: { px: 500, ignoreLight: false } })
    expect([view.at({ x: 600, y: 1000 }), view.at({ x: 900, y: 1000 })]).toEqual(['seen', 'unseen'])
  })
})

describe('感官从哪来', () => {
  it('资料里的中文行认得出名字和尺数；此范围外目盲', () => {
    expect(parseSenseLines(['黑暗视觉 60 尺', '盲视30尺（此范围外则视为目盲）', '别的'], defs)).toEqual({ senses: [sense('darkvision', 60), sense('blindsight', 30)], sightFt: 0 })
  })
  it('用户改过的优先，其次人物卡、资料，都没有 = 普通视觉', () => {
    const sheet = sheetSenses({ darkvision: 120, truesight: 0, passive: 12 }, defs)
    expect(sheet).toEqual([sense('darkvision', 120)])
    expect([sensesFor({ user: [], sheet }).from, sensesFor({ sheet }).from, sensesFor({ entry: parseSenseLines(['黑暗视觉 30 尺'], defs) }).from, sensesFor({}).from]).toEqual(['user', 'sheet', 'entry', 'none'])
  })
})

// 快慢只记录不设线：DOTMM（单元 3 样本，只读）墙最多的一层，一枚棋子走一步重算视野花多久。样本不在就跳过。
const DOTMM = '/Users/xxx/DND- reference（DO NO DELETE！）/地图数据/tychmaps-dotmm-VTT/assets/level03/vtt-data/scenes/SkullIsland.scene.json'
describe.skipIf(!existsSync(DOTMM))('快慢记录', () => {
  it('DOTMM 墙最多层走一步', () => {
    const scene = JSON.parse(readFileSync(DOTMM, 'utf8')) as { width: number; height: number; grid: { size: number; distance: number }; walls: Array<{ _id: string; c: [number, number, number, number] }> }
    const f = facts({ width: scene.width, height: scene.height, cell: scene.grid.size, unit: scene.grid.distance, walls: scene.walls.map((w) => ({ id: w._id, c: w.c, doc: w as never })) })
    const cache = new ViewCache(), ms: number[] = []
    for (let step = 0; step < 6; step++) {
      const from = performance.now()
      computeView({ facts: f, viewers: [who([sense('darkvision', 60)], { x: scene.width / 2 + step * scene.grid.size, y: scene.height / 2 })], definitions: defs, reach: { px: Infinity, ignoreLight: false } }, cache)
      ms.push(Math.round(performance.now() - from))
    }
    console.log(`DOTMM 墙 ${scene.walls.length} 段，逐步视野毫秒：${ms.join(' / ')}`)
    expect(ms.length).toBe(6)
  })
})
