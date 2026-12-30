// 棋子朝向与绕路认门纯逻辑单测（P8-6C 后）：最后一段方向、artLocked 默认不变、walk-explore 按段转向、
//   crossedDoors 顺序与去重、map-movement 真实写入（移动+转向一步撤销、关门停门前、开门接着走、两扇门停两次、
//   优先走开着的路、锁门、限知下暗门与未探过的门不泄露）。
import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { artLocked, facingOf } from '../../src/core/map/facing'
import { blockersOf, crossedDoors } from '../../src/core/map/wall-collision'
import { walk } from '../../src/core/map/walk-explore'
import { memoryOf } from '../../src/core/map/explored'
import { ViewCache } from '../../src/core/map/sight-visibility'
import { bench as makeBench } from '../helpers/map-bench'
import { useMapMovementStore } from '../../src/stores/map-movement'
import { useMapTokensStore } from '../../src/stores/map-tokens'

const plainWall = (id: string, c: [number, number, number, number]) => ({ _id: id, c, door: 0, ds: 0, move: 20, sight: 20, light: 20 })
const doorWall = (id: string, c: [number, number, number, number], ds: 0 | 1 | 2 = 0, door: 1 | 2 = 1) => ({ _id: id, c, door, ds, move: 20, sight: 20, light: 20 })

describe('棋子朝向纯函数与探索转向', () => {
  it('artLocked 默认不锁（含带框头像），只认用户关闭或导入原件锁定', () => {
    expect(artLocked({ lockRotation: false })).toBe(false)
    expect(artLocked({ lockRotation: true, flags: { 'trpg-assistant': { appearance: { shape: 'round', base: { appearance: null } } } } })).toBe(true)
    expect(artLocked({ lockRotation: true, flags: { 'trpg-assistant': { appearance: { shape: 'round' } } } })).toBe(false)
    expect(artLocked({ lockRotation: true, flags: { 'trpg-assistant': { turnSet: true } } })).toBe(true)
  })

  it('facingOf 与路线方向一致（0° 朝下、90° 朝左、270° 朝右）', () => {
    expect(Math.round(facingOf({ x: 0, y: 0 }, { x: 0, y: 100 }))).toBe(0)
    expect(Math.round(facingOf({ x: 0, y: 0 }, { x: -100, y: 0 }))).toBe(90)
    expect(Math.round(facingOf({ x: 0, y: 0 }, { x: 100, y: 0 }))).toBe(270)
    expect(Math.round(facingOf({ x: 0, y: 0 }, { x: 0, y: -100 }))).toBe(180)
  })

  it('walk-explore：窄视野的人边走边转身；起步就朝着要走的方向；关了自动转向的一直朝原来的方向', () => {
    const run = (turns: boolean, points: Array<{ x: number; y: number }>) => {
      const mem = memoryOf({ width: 800, height: 800 })
      const facts = { width: 800, height: 800, cell: 100, unit: 5, darkness: 0, baked: false, global: null, walls: [], lights: [], zones: [] }
      const gen = walk({ facts, definitions: [], reach: { px: 200, ignoreLight: true }, memory: mem, walkers: [{ viewer: { id: 'v1', x: 400, y: 400, eye: 5, senses: [], angle: 90, rotation: 0 }, lamp: 'token:v1', points, ...(turns ? { turns } : {}) }] }, new ViewCache())
      while (!gen.next().done) { /* 走完 */ }
      return (x: number, y: number) => mem.bytes[Math.floor(y * mem.scale) * mem.width + Math.floor(x * mem.scale)]! > 0
    }
    // 先往右两格，再往下两格（原来朝下 = 0）
    const path = [{ x: 200, y: 200 }, { x: 400, y: 200 }, { x: 400, y: 400 }]
    const turned = run(true, path), still = run(false, path)
    expect([turned(330, 200), turned(400, 550)]).toEqual([true, true])
    expect(turned(200, 330)).toBe(false) // 起步时脸朝右，正下方没看过
    expect([still(330, 200), still(200, 330)]).toEqual([false, true])
  })
})

describe('crossedDoors 穿过门序', () => {
  it('按行进顺序返回穿过的关门和锁门，忽略已开的门', () => {
    const raw = [
      doorWall('d1', [200, 0, 200, 400], 0),
      doorWall('dOpen', [300, 0, 300, 400], 1),
      doorWall('d2', [400, 0, 400, 400], 2),
      plainWall('w', [0, 500, 600, 500]),
    ]
    const hard = blockersOf(raw, null, false)
    const list = crossedDoors(hard, [{ x: 100, y: 200 }, { x: 500, y: 200 }])
    expect(list.map((d) => d.id)).toEqual(['d1', 'd2'])
  })
})

describe('真实 store：移动转向一步撤销 & 绕路认门', () => {
  async function setup(walls: Array<Record<string, unknown>>) {
    const b = await makeBench({})
    const A = 'sceneaaaaaaaaaaa', L1 = 'level1level1leve', tokId = 'tokaaaaaaaaaaaaa'
    b.load({
      scenes: [{
        _id: A, name: '朝向与门', width: 1000, height: 800, padding: 0,
        grid: { type: 1, size: 100, distance: 5, units: 'ft' },
        levels: [{ _id: L1, name: '一层', sort: 0 }],
        walls,
        tokens: [{ _id: tokId, name: '爱丽丝', level: L1, x: 100, y: 200, width: 1, height: 1, rotation: 0, elevation: 0, disposition: 1, sight: { enabled: true } }],
        flags: { 'trpg-assistant': { gridCalibrated: true, gridVisible: true } },
      }],
      layers: [], folders: [], journal: [], sources: [], positions: [], groups: [], noteLinks: [], relLinks: [],
    })
    b.map.open(A)
    const mv = useMapMovementStore(), tokens = useMapTokensStore()
    b.map.clearDrawHistory()
    return { bench: b, mv, tokens, id: tokId }
  }

  it('战术移动同时转向并只占一步撤销；关了 autoTurn 不转；teleport 不转', async () => {
    const { bench, mv, tokens, id } = await setup([])
    const tok = () => (bench.map.current!.tokens as Array<Record<string, unknown>>).find((t) => t._id === id)!
    await mv.moveTokens([{ id, points: [{ x: 350, y: 250 }] }], { tactical: true, snap: false })
    expect([tok().x, tok().y, tok().rotation]).toEqual([300, 200, 270])
    expect(bench.map.drawHistory.past).toHaveLength(1)
    await bench.map.undoDraw()
    expect([tok().x, tok().y, tok().rotation ?? 0]).toEqual([100, 200, 0])

    // 传送不转
    await mv.teleport([{ id, at: { x: 150, y: 450 } }])
    expect(tok().rotation ?? 0).toBe(0)

    // 关闭移动时自动转向后不转
    await tokens.setFlags(bench.map.current!._id, id, '关自动转向', { autoTurn: false })
    await mv.moveTokens([{ id, points: [{ x: 350, y: 450 }] }], { tactical: true, snap: false })
    expect(tok().rotation ?? 0).toBe(0)
  })

  it('一扇关门：停门前 -> 点开门接着走完；两扇门停两次', async () => {
    const { bench, mv, id } = await setup([
      plainWall('w1a', [300, 0, 300, 200]), doorWall('d1', [300, 200, 300, 300], 0), plainWall('w1b', [300, 300, 300, 800]),
      plainWall('w2a', [500, 0, 500, 200]), doorWall('d2', [500, 200, 500, 300], 0), plainWall('w2b', [500, 300, 500, 800]),
    ])
    const tok = () => (bench.map.current!.tokens as Array<Record<string, unknown>>).find((t) => t._id === id)!
    const p = mv.plan(id, [{ x: 650, y: 250 }], { tactical: true, snap: false })!
    expect(p.by?.id).toBe('d1')
    expect(p.doorsToOpen).toBe(2)
    // 尺子写全程；账上只记真走到门前的那一段
    expect(p.distance).toBeGreaterThan(20)

    await mv.moveTokens([{ id, points: [{ x: 650, y: 250 }] }], { tactical: true, snap: false })
    expect(Number(tok().x) + 50).toBeLessThan(300) // 停在第一扇门前
    expect(mv.stuck?.text).toContain('前面的门关着')
    expect(mv.lastMove!.actors[0]!.cells).toBeLessThan(2)

    // 点第一扇门：门开后自动接着走到第二扇门前停下
    await mv.setDoor('d1', 1)
    expect(Number(tok().x) + 50).toBeGreaterThan(300)
    expect(Number(tok().x) + 50).toBeLessThan(500)
    expect(mv.stuck?.actions.some((a) => a.door === 'd2')).toBe(true)

    // 点第二扇门：走到终点
    await mv.setDoor('d2', 1)
    expect(Number(tok().x) + 50).toBe(650)
  })

  it('有开着的路就不走关着的门；锁门给解锁提示；限知下暗门当墙不泄露', async () => {
    const open = await setup([
      plainWall('wA', [300, 100, 300, 200]), doorWall('dClosed', [300, 200, 300, 300], 0), plainWall('wB', [300, 300, 300, 400]),
    ])
    const pOpen = open.mv.plan(open.id, [{ x: 450, y: 250 }], { tactical: true, snap: false })!
    expect(pOpen.by).toBeNull()
    expect(pOpen.doorsToOpen ?? 0).toBe(0)

    const locked = await setup([
      plainWall('w1a', [300, 0, 300, 200]), doorWall('dLock', [300, 200, 300, 300], 2), plainWall('w1b', [300, 300, 300, 800]),
    ])
    const pLock = locked.mv.plan(locked.id, [{ x: 450, y: 250 }], { tactical: true, snap: false })!
    expect(pLock.by?.id).toBe('dLock')
    expect(pLock.by?.ds).toBe(2)

    const secret = await setup([
      plainWall('w1a', [300, 0, 300, 200]), doorWall('dSec', [300, 200, 300, 300], 0, 2), plainWall('w1b', [300, 300, 300, 800]),
    ])
    secret.bench.map.setSight('limited')
    const pSec = secret.mv.plan(secret.id, [{ x: 450, y: 250 }], { tactical: true, snap: false })!
    expect(pSec.by?.door ?? 0).toBe(0)
    expect(pSec.doorsToOpen ?? 0).toBe(0)
  })

  it('限知下没探到的门：和墙一样说，不亮门、不说要开门；探到以后马上认得', async () => {
    const { bench, mv, id } = await setup([plainWall('w1a', [300, 0, 300, 200]), doorWall('d1', [300, 200, 300, 300], 0), plainWall('w1b', [300, 300, 300, 800])])
    bench.map.setSight('limited')
    let known = false
    const gate = () => ({ at: () => () => known, prepare: async () => {}, sees: () => known })
    bench.map.fogGate = gate() as never
    const go = [{ id, points: [{ x: 450, y: 250 }] }]
    expect(mv.plan(id, go[0]!.points, { tactical: true, snap: false })!.doorsToOpen ?? 0).toBe(0)
    await mv.moveTokens(go, { tactical: true, snap: false })
    expect(mv.stuck?.text).toContain('前方受阻')
    expect(mv.stuck?.actions.some((a) => a.door)).toBe(false)
    await bench.map.undoDraw()
    known = true; bench.map.fogGate = gate() as never
    expect(mv.plan(id, go[0]!.points, { tactical: true, snap: false })!.doorsToOpen).toBe(1)
  })
})
