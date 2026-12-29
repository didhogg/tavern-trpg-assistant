// 放灯、改灯、换预设（6C-1 §4）：走真实写入路径；导入灯的别的字段一个不少。
import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { bench } from '../helpers/map-bench'
import { animationOf, newLight, presetIdOf, rangeOf, whenOf, withRange, withAnimation, withPreset, withReach } from '../../src/core/map/light-edits'
import { systemExplore } from '../../src/rules/system-modules'
import { toEngineScene } from '../../src/core/map/scene-lighting'
import { newZone, withOutline, withZone, zoneOf, zoneOutline } from '../../src/core/map/dark-zones'

const A = 'sceneaaaaaaaaaaa'
const presets = systemExplore('dnd5e')!.lights
const preset = (label: string) => presets.find((p) => p.label === label)!
const imported = { _id: 'lampaaaaaaaaaaaa', x: 300, y: 300, elevation: 10, rotation: 90, walls: false, vision: true, hidden: false, flags: { other: { a: 1 }, 'trpg-assistant': { kept: [1] } }, future: 'x', config: { bright: 5, dim: 10, color: '#ffffff', coloration: 3, saturation: 0.2, attenuation: 0.7, animation: { type: 'fog', speed: 7, intensity: 3 }, darkness: { min: 0, max: 1 } } }
async function table() {
  const b = await bench({})
  b.load({ scenes: [{ _id: A, name: A, width: 1000, height: 800, padding: 0.25, grid: { type: 1, size: 100, distance: 5, units: 'ft' }, environment: { darknessLevel: 1 }, levels: [{ _id: 'defaultLevel0000', name: '一层', background: { src: 'a.png' } }], tokens: [], walls: [], lights: [structuredClone(imported)] }], layers: [], folders: [], journal: [], sources: [], positions: [], groups: [], noteLinks: [], relLinks: [] })
  b.map.open(A)
  const lights = (): any[] => b.raw().scenes[0].lights // eslint-disable-line @typescript-eslint/no-explicit-any
  return { b, lights, facts: () => b.map.sceneObjects.lighting! }
}

describe('预设和字段', () => {
  it('范围改过的换种类只换样子；位置、高度、别的字段原样；种类记下来，改范围也还是它', () => {
    const next = withPreset(structuredClone(imported), preset('牛眼提灯'), 'ft', presets)
    expect(next).toMatchObject({ x: 300, y: 300, elevation: 10, rotation: 90, walls: false, vision: true, future: 'x', config: { bright: 5, dim: 10, angle: 53, color: '#ffd28a', coloration: 3, saturation: 0.2, attenuation: 0.7, animation: { speed: 7, intensity: 3 } } })
    expect((next.flags as any)['trpg-assistant']).toEqual({ kept: [1], preset: 'dnd5e-bullseye-lantern' }) // eslint-disable-line @typescript-eslint/no-explicit-any
    expect(presetIdOf({ ...next, config: { ...(next.config as object), dim: 100, color: '#123456' } }, presets, 'ft')).toBe('dnd5e-bullseye-lantern')
  })
  it('没改过范围的跟着换成新种类的默认；改过的九种来回换逐字不变', () => {
    const range = (l: any) => [l.config.bright, l.config.dim] // eslint-disable-line @typescript-eslint/no-explicit-any
    let l: any = newLight('a', { x: 0, y: 0 }, preset('火把'), 'ft') // eslint-disable-line @typescript-eslint/no-explicit-any
    for (const p of presets) { l = withPreset(l, p, 'ft', presets); expect(range(l)).toEqual([p.bright, p.dim]) }
    l = withRange(l, { bright: 7, dim: 13 }, 'ft') as typeof l
    for (const p of [...presets, ...presets].reverse()) { l = withPreset(l, p, 'ft', presets); expect(range(l)).toEqual([7, 13]) }
  })
  it('没记过种类的灯按样子认，范围也对得上的优先；认不出是自定', () => {
    const torch = newLight('a', { x: 0, y: 0 }, preset('火把'), 'ft', { range: { bright: 20, dim: 40 } })
    const bare = { ...torch, flags: {} }
    expect(presetIdOf(bare, presets, 'ft')).toBe('dnd5e-torch')
    expect(presetIdOf({ ...bare, config: { ...((bare as Record<string, unknown>).config as object), color: '#010203' } }, presets, 'ft')).toBeNull()
  })
  it('新灯照给的范围，没给照默认；米制图换算', () => {
    const range = (l: any) => [l.config.bright, l.config.dim] // eslint-disable-line @typescript-eslint/no-explicit-any
    expect(range(newLight('a', { x: 0, y: 0 }, preset('蜡烛'), 'ft', { range: { bright: 15, dim: 30 } }))).toEqual([15, 30])
    expect(range(newLight('a', { x: 0, y: 0 }, preset('昼明术'), 'ft'))).toEqual([60, 120])
    expect(range(newLight('a', { x: 0, y: 0 }, preset('蜡烛'), 'm', { range: { bright: 15, dim: 30 } }))).toEqual([4.5, 9])
    expect(rangeOf({ config: { bright: 4.5, dim: 9 } }, 'm')).toEqual({ bright: 15, dim: 30 })
  })
  it('阴燃：官方字段写火焰，标记里记真身；换回别的就删标记', () => {
    const s = withAnimation(structuredClone(imported), 'smoulder') as any // eslint-disable-line @typescript-eslint/no-explicit-any
    expect([s.config.animation.type, s.flags['trpg-assistant'].animation, animationOf(s), s.flags['trpg-assistant'].kept]).toEqual(['flame', 'smoulder', 'smoulder', [1]])
    const t = withAnimation(s, 'torch') as any // eslint-disable-line @typescript-eslint/no-explicit-any
    expect([animationOf(t), 'animation' in t.flags['trpg-assistant']]).toEqual(['torch', false])
  })
  it('拖出半径：亮光按原比例跟着；什么时候亮读得出', () => {
    expect((withReach(newLight('a', { x: 0, y: 0 }, preset('火把'), 'ft'), 30).config as any)).toMatchObject({ dim: 30, bright: 15 }) // eslint-disable-line @typescript-eslint/no-explicit-any
    expect(whenOf({ config: { darkness: { min: 0.5, max: 1 } } })).toBe('dusk')
    expect(whenOf({ config: { darkness: { min: 0.2, max: 0.4 } } })).toBe('custom')
  })
})

describe('记住上次的范围', () => {
  it('改过的下一盏照它放，换画笔种类也不变；改回默认或用回默认就忘掉；撤销', async () => {
    const t = await table(), { useLightTool } = await import('../../src/ui/map-next/light-tool'), { useAppStore } = await import('../../src/stores/app'), { lightRange } = await import('../../src/ui/map-next/local-prefs')
    lightRange.last = null
    ;(useAppStore().svc() as any).rules = { get: () => ({ family: 'dnd5e' }) } // eslint-disable-line @typescript-eslint/no-explicit-any
    const tool = useLightTool(), only = () => tool.lights[0]!, range = (l: any) => [l.config.bright, l.config.dim] // eslint-disable-line @typescript-eslint/no-explicit-any
    tool.penId = 'dnd5e-torch'
    await tool.write([withPreset(only(), preset('火把'), 'ft', presets)])
    expect([lightRange.last, tool.rangeFacts(only()).changed]).toEqual([null, true])
    await tool.setRange(only()._id, { bright: 30, dim: 60 })
    expect([lightRange.last, range(tool.make({ x: 1, y: 1 }))]).toEqual([{ bright: 30, dim: 60 }, [30, 60]])
    tool.penId = 'dnd5e-candle'
    expect([range(tool.make({ x: 1, y: 1 })), tool.rangeFacts(null)]).toEqual([[30, 60], { bright: 30, dim: 60, fallback: { bright: 5, dim: 10 }, changed: true }])
    await tool.resetRange(only()._id)
    expect([range(only()), lightRange.last, range(tool.make({ x: 1, y: 1 }))]).toEqual([[20, 40], null, [5, 10]])
    await t.b.map.undoDraw()
    expect(range(only())).toEqual([30, 60])
    await tool.setRange(null, { dim: 25 })
    expect(lightRange.last).toEqual({ bright: 5, dim: 25 })
    await tool.setRange(null, { dim: 10 })
    expect(lightRange.last).toBeNull()
  })
})

describe('写进场景', () => {
  it('放、改、删各一步撤销；画布坐标换成存档坐标；导入的灯没动过', async () => {
    const t = await table(), before = JSON.stringify(t.lights())
    const made = newLight('newlampaaaaaaaaa', { x: 400, y: 200 }, preset('火把'), 'ft', { range: { bright: 20, dim: 40 } })
    await t.b.map.applySceneBatch('lights', { put: [made], remove: [] }, { canvas: true })
    expect(t.facts().lights.find((l) => l.id === made._id)).toMatchObject({ x: 400, y: 200 })
    expect(toEngineScene(t.facts()).lights.find((l) => l.key === 'light:newlampaaaaaaaaa')).toMatchObject({ dim: 800, bright: 400, animation: 'torch' })
    await t.b.map.undoDraw()
    expect(JSON.stringify(t.lights())).toBe(before)
    await t.b.map.redoDraw()
    await t.b.map.applySceneBatch('lights', { put: [], remove: [made._id] })
    expect(JSON.stringify(t.lights())).toBe(before)
  })
  it('高处的灯把高度交给引擎', async () => {
    const t = await table()
    expect(toEngineScene(t.facts()).lights[0]!.z).toBe(10)
  })
})

describe('明暗区', () => {
  const zone = (mode: number, modifier: number) => ({ _id: 'zoneaaaaaaaaaaaa', name: '导入的', color: '#000000', shapes: [{ type: 'rectangle', x: 100, y: 100, width: 200, height: 200 }], elevation: { bottom: 0, top: 10 }, behaviors: [{ _id: 'b1', type: 'other', system: {} }, { _id: 'b2', type: 'adjustDarknessLevel', disabled: false, system: { mode, modifier, keep: 1 } }] })
  it('改数只动那一个行为，方式和别的字段原样', () => {
    const before = zone(2, 0.5), next = withZone(before, { modifier: 0.25 })
    expect(next).toEqual({ ...before, behaviors: [before.behaviors[0], { ...before.behaviors[1], system: { mode: 2, modifier: 0.25, keep: 1 } }] })
    expect(zoneOf(next)).toEqual({ mode: 2, modifier: 0.25 })
    expect(zoneOf({ behaviors: [] })).toBeNull()
    // 改形状：长方形也能改，区域别的字段原样；圆和带洞的不给改
    const ring = zoneOutline(before)!, shaped = withOutline(before, ring.map(([x, y]) => [x + 10, y]))
    expect(ring).toEqual([[100, 100], [300, 100], [300, 300], [100, 300], [100, 100]])
    expect(shaped).toEqual({ ...before, shapes: [{ type: 'polygon', points: [110, 100, 310, 100, 310, 300, 110, 300] }] })
    expect(zoneOutline(shaped)).toEqual([[110, 100], [310, 100], [310, 300], [110, 300], [110, 100]])
    expect([zoneOutline({ shapes: [{ type: 'circle', x: 0, y: 0, radius: 5 }] }), zoneOutline({ shapes: [...shaped.shapes, { type: 'polygon', hole: true, points: [0, 0, 1, 0, 1, 1] }] })]).toEqual([null, null])
  })
  it('画一块：画布坐标换成存档坐标，光影拿得到，撤销就没了', async () => {
    const t = await table(), made = newZone({ region: 'zonebbbbbbbbbbbb', behavior: 'behaviorbbbbbbbb' }, [{ x: 0, y: 0 }, { x: 200, y: 0 }, { x: 200, y: 200 }], 1, '明暗区 1', null)
    await t.b.map.applySceneBatch('regions', { put: [made], remove: [] }, { canvas: true })
    expect((t.b.raw().scenes[0] as any).regions[0].shapes[0].points).not.toEqual(made.shapes && [0, 0, 200, 0, 200, 200]) // eslint-disable-line @typescript-eslint/no-explicit-any
    const [got] = t.facts().zones
    expect([got!.mode, got!.modifier, [...new Set(got!.polygons[0]![0]!.map(String))].sort()]).toEqual([0, 1, ['0,0', '200,0', '200,200']])
    await t.b.map.undoDraw()
    expect(t.facts().zones).toEqual([])
  })
})
