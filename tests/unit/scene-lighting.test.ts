// 单元 3C §5.1：换算表逐行。期望值手算写死。
import { describe, expect, it } from 'vitest'
import { toEngineScene } from '../../src/core/map/scene-lighting'
import { sceneView } from '../../src/core/map/scene-view'

const SIZE = 100
type Over = Record<string, unknown>
const lamp = (id: string, over: Over = {}, config: Over = {}) => ({ _id: id, x: 200, y: 200, ...over, config: { dim: 30, bright: 15, ...config } })
const wall = (id: string, over: Over = {}) => ({ _id: id, c: [100, 0, 100, 400], light: 20, sight: 20, ...over })
const scene = (over: Over = {}, level: Over = {}) => ({
  width: 1000, height: 800, padding: 0, grid: { size: SIZE, distance: 5 }, environment: { darknessLevel: 1 },
  levels: [{ _id: 'L1', name: '一层', ...level }], walls: [], lights: [], regions: [], tiles: [], tokens: [], ...over,
})
const facts = (s: unknown, limited = false, marks: string[] = []) => sceneView(s, { level: 'L1', limited, marks: new Set(marks) }).lighting
const engine = (over: Over) => toEngineScene(facts(scene(over))!)
const light = (over: Over = {}, config: Over = {}) => engine({ lights: [lamp('a', over, config)] }).lights[0]!
const oneWall = (over: Over) => engine({ lights: [lamp('a')], walls: [wall('w', over)] }).walls.find((w) => w.id === 'w')!

describe('哪些灯亮、哪些墙挡：scene-view', () => {
  it('有画布大小就交出来，要不要叠光另看；图里画好的那一版照常交出、记着已画好', async () => {
    const { needsLight } = await import('../../src/core/map/scene-view')
    expect(needsLight(facts(scene({ environment: { darknessLevel: 0 } }))!)).toBe(false)
    expect(needsLight(facts(scene({ environment: { darknessLevel: 0.5 } }))!)).toBe(true)
    expect(facts(scene({ width: 0 }))).toBeNull()
    expect(facts(scene({ environment: { darknessLevel: 0 }, lights: [lamp('a')] }))).not.toBeNull()
    expect(facts(scene({ lights: [lamp('a')] }, { flags: { 'trpg-assistant': { versions: [{ id: 'v1', name: '夜', environment: { darkness: 0.5, baked: true } }] } } }))!.baked).toBe(true)
    expect(facts(scene({ lights: [lamp('a')] }))!.baked).toBe(false)
    expect(needsLight(facts(scene({}, { flags: { 'trpg-assistant': { versions: [{ id: 'v1', name: '画好', environment: { darkness: 0, baked: true } }] } } }))!)).toBe(false)
  })
  it('当前版本的暗度盖过场景的', () => {
    expect(facts(scene({}, { flags: { 'trpg-assistant': { versions: [{ id: 'v1', name: '昏', environment: { darkness: 0.25, baked: false } }] } } }))!.darkness).toBe(0.25)
  })
  it('关着、angle 0、暗度不在范围、没有半径的灯不交出去；关着的名单里照列写关着', () => {
    const s = scene({ lights: [lamp('off', { hidden: true }), lamp('zero', {}, { angle: 0 }), lamp('day', {}, { darkness: { min: 0, max: 0.5 } }), lamp('none', {}, { dim: 0, bright: 0 }), lamp('on')] })
    expect(facts(s)!.lights.map((l) => l.id)).toEqual(['on'])
    const items = sceneView(s, { level: 'L1', limited: false, marks: new Set() }).items
    expect(items.filter((i) => i.off).map((i) => i.id)).toEqual(['off', 'zero'])
    expect(items.some((i) => 'doc' in i)).toBe(false)
  })
  it('左栏勾不勾、全知限知：灯和墙都一样（暗门照样挡、秘密灯照样亮），秘密区域的局部明暗限知不算', () => {
    const secret = { flags: { 'trpg-assistant': { secret: true } } }
    const zone = { _id: 'r', ...secret, shapes: [{ type: 'rectangle', x: 0, y: 0, width: 200, height: 200 }], behaviors: [{ type: 'adjustDarknessLevel', system: { mode: 0, modifier: 0 } }] }
    const s = scene({ lights: [lamp('a', secret)], walls: [wall('w', { door: 2, ...secret })], regions: [zone] })
    for (const [limited, marks] of [[false, []], [true, []], [true, ['lights:a', 'obj:secret']]] as const) {
      const f = facts(s, limited, [...marks])!
      expect([f.lights.map((l) => l.id), f.walls.map((w) => w.id), f.zones.length]).toEqual([['a'], ['w'], limited ? 0 : 1])
    }
  })
  it('别的层、别的版本的不算', () => {
    const s = scene({ levels: [{ _id: 'L1' }, { _id: 'L2' }], lights: [lamp('here', { levels: ['L1'] }), lamp('there', { levels: ['L2'] })] })
    expect(facts(s)!.lights.map((l) => l.id)).toEqual(['here'])
  })
})

describe('灯的换算', () => {
  it('半径按格换像素：5 尺一格时 30 尺照 6 格', () => {
    expect([light().dim, light().bright, light().x, light().y]).toEqual([600, 300, 200, 200])
  })
  it('锥光朝向加 180；360 不带锥', () => {
    expect(light().cone).toBeUndefined()
    const down = light({ rotation: 0 }, { angle: 90 }).cone!, left = light({ rotation: 90 }, { angle: 90 }).cone!
    expect(JSON.stringify(down)).not.toBe(JSON.stringify(left))
    // 官方 0 度朝下、顺时针：屏幕弧度里下 = π/2，左 = π
    expect([down.facing, Math.abs(left.facing)].map((r) => Math.round((r * 180) / Math.PI))).toEqual([90, 180])
  })
  it('手画的墙角差一两个像素：补一段接上，光漏不过去', () => {
    const { walls } = engine({ lights: [lamp('a')], walls: [wall('v', { c: [100, 0, 100, 400] }), wall('h', { c: [101, 400, 500, 400] })] })
    expect(walls.length).toBeGreaterThan(2)
  })
  it('alpha 0 是白光，默认 0.5 保留原色；没写颜色用白', () => {
    const red = light({}, { color: '#ff0000' }).color, white = light({}, { color: '#ff0000', alpha: 0 }).color
    expect(white).toEqual([1, 1, 1])
    expect(red[0]).toBeCloseTo(1, 5)
    expect(red[1]).toBeLessThan(1)
    expect(light().color).toEqual([1, 1, 1])
  })
  it('luminosity：0.5 正常，0 全灭，0.25 一半，1 是 1.5 倍', () => {
    expect([0.5, 0, 0.25, 1].map((luminosity) => light({}, { luminosity }).intensity)).toEqual([1, 0, 0.5, 1.5])
  })
  it('动画名、黑暗光、优先级', () => {
    expect(['torch', 'flame', 'pulse', 'energy', 'fog'].map((type) => light({}, { animation: { type } }).animation)).toEqual(['torch', 'candle', 'pulse', 'magic', 'none'])
    expect([light({}, { negative: true }).darkness, light({}, { priority: 3 }).priority]).toEqual([true, 3])
  })
  it('walls: false 的灯带上记号和一圈范围', () => {
    const open = light({ walls: false })
    expect([open.noWalls, open.area!.length, open.area![0]]).toEqual([true, 64, { x: 800, y: 200 }])
    expect(light().noWalls).toBeUndefined()
  })
})

describe('墙的换算', () => {
  it('挡什么：都挡不写；只挡光、只挡视线、都不挡', () => {
    expect([[20, 20], [20, 0], [0, 20], [0, 0]].map(([l, s]) => oneWall({ light: l, sight: s }).blocks)).toEqual([undefined, 'light', 'sight', 'movement'])
  })
  it('10（地形墙）当普通挡光墙；30、40 按距离（换成像素）；没写距离一直挡', () => {
    expect([oneWall({ light: 10 }).limited, oneWall({ light: 10 }).blocks]).toEqual([undefined, undefined])
    expect(oneWall({ light: 30, threshold: { light: 10 } }).seeThrough).toEqual({ near: true, distance: 200 })
    expect(oneWall({ light: 40, threshold: { light: 5 } }).seeThrough).toEqual({ near: false, distance: 100 })
    expect([oneWall({ light: 30 }).seeThrough, oneWall({ light: 30, threshold: { light: 0 } }).seeThrough]).toEqual([undefined, undefined])
  })
  it('单向墙：官方 1 → right，2 → left；挡光的那一边和官方 orientPoint 一致', async () => {
    const { blocksFrom } = await import('../../src/core/map/vendor/atlas-lighting/app/vision/wallReach')
    for (const [dir, name] of [[1, 'right'], [2, 'left']] as const) {
      const w = oneWall({ dir })
      expect(w.direction).toBe(name)
      // 官方：orient2d(a, b, p) < 0 = LEFT(1)；墙的 dir 和光源所在的一边相同才挡（Edge / PointSourcePolygon 的单向规则）
      for (const p of [{ x: 40, y: 100 }, { x: 180, y: 300 }]) {
        const orient = (w.p1.y - p.y) * (w.p2.x - p.x) - (w.p1.x - p.x) * (w.p2.y - p.y)
        expect(blocksFrom(w, p, 'light')).toBe((orient < 0 ? 1 : 2) !== dir)
      }
    }
  })
  it('门：1 门、2 暗门，只有 ds = 1 算开', () => {
    expect([oneWall({ door: 1 }).type, oneWall({ door: 2 }).type, oneWall({}).type]).toEqual(['door', 'secret-door', 'solid'])
    expect([0, 1, 2].map((ds) => oneWall({ door: 1, ds }).closed)).toEqual([true, false, true])
  })
})

describe('明暗', () => {
  const at = (environment: Over) => { const e = engine({ environment, lights: [lamp('a')] }); return [Math.round(e.ambient * 1000) / 1000, e.ambientColor] }
  it('亮度 = 1 − 暗度，暗度 1 时正好是 0、颜色给黑；颜色从白天到夜晚过渡', () => {
    expect([0, 0.5, 0.85].map((d) => at({ darknessLevel: d })[0])).toEqual([1, 0.5, 0.15])
    expect(at({ darknessLevel: 0 })).toEqual([1, '#ffffff'])
    expect(at({ darknessLevel: 0.85 })[1]).not.toBe('#ffffff')
    expect(at({ darknessLevel: 1 })).toEqual([0, '#000000'])
  })
  it('全局照明：bright = 1 全亮，不然至少 0.35；区间外不起作用；关着照昼夜', () => {
    expect(at({ darknessLevel: 1, globalLight: { enabled: true, bright: true } })).toEqual([1, '#ffffff'])
    expect(at({ darknessLevel: 1, globalLight: { enabled: true } })[0]).toBe(0.35)
    expect(at({ darknessLevel: 0.2, globalLight: { enabled: true } })[0]).toBe(0.8)
    expect(at({ darknessLevel: 1, globalLight: { enabled: true, bright: true, darkness: { min: 0, max: 0.5 } } })).toEqual([0, '#000000'])
    expect(at({ darknessLevel: 1, globalLight: { enabled: false, bright: true } })).toEqual([0, '#000000'])
  })
  const square = (id: string, mode: number, modifier: number, extra: Over = {}) => ({ _id: id, shapes: [{ type: 'rectangle', x: 0, y: 0, width: 300, height: 300 }], behaviors: [{ type: 'adjustDarknessLevel', system: { mode, modifier }, ...extra }] })
  const zones = (regions: unknown[]) => engine({ environment: { darknessLevel: 0.5 }, regions }).zones ?? []
  const same = (darkness: number) => Math.round(engine({ environment: { darknessLevel: darkness }, lights: [lamp('a')] }).ambient * 1e6)
  it('改成、变亮、变暗都按整图暗度算；后面的排后面；停用的不算', () => {
    const made = zones([square('o', 0, 0.2), square('b', 1, 0.5), square('d', 2, 0.5), square('x', 0, 1, { disabled: true })])
    expect(made.map((z) => Math.round(z.ambient * 1e6))).toEqual([same(0.2), same(0.25), same(0.75)])
    expect(made[0]!.soft).toBe(50)
  })
  it('有洞的：洞再补一块整图明暗，排在它后面', () => {
    const holed = { ...square('h', 0, 1), shapes: [{ type: 'rectangle', x: 0, y: 0, width: 300, height: 300 }, { type: 'rectangle', x: 100, y: 100, width: 50, height: 50, hole: true }] }
    const made = zones([holed])
    expect(made.map((z) => Math.round(z.ambient * 1e6))).toEqual([same(1), same(0.5)])
  })
  it('超过 64 角抽稀、超过 64 块只画前 64，并记一句', () => {
    const many = Array.from({ length: 70 }, (_, i) => square(`r${i}`, 0, 1))
    const round = { _id: 'c', shapes: [{ type: 'polygon', points: Array.from({ length: 100 }, (_, i) => [500 + 300 * Math.cos(i / 100 * 2 * Math.PI), 400 + 300 * Math.sin(i / 100 * 2 * Math.PI)]).flat() }], behaviors: many[0]!.behaviors }
    const e = engine({ environment: { darknessLevel: 0.5 }, regions: [round, ...many] })
    expect([e.zones!.length, e.zones![0]!.polygon.length]).toEqual([64, 64])
    expect(e.notes.join()).toContain('只画前 64')
    expect(e.notes.join()).toContain('抽稀')
  })
})
