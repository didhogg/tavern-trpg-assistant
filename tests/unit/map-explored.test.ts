/* eslint-disable @typescript-eslint/no-explicit-any -- 存档原样读，不套类型 */
// 探索记忆（6C-3 §2、§3）：纯数据 + 走真实 store 的存盘（浏览器编解码换成原样字节）。
import 'fake-indexeddb/auto'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { getActivePinia, setActivePinia } from 'pinia'
import { bench } from '../helpers/map-bench'
import { alongPath, applyDiff, edit, isExploredAt, memoryOf, remember } from '../../src/core/map/explored'
import { collectAssetHashes } from '../../src/core/files/assets'
import { deleteUnreferencedBlobs } from '../../src/core/files/blob-refs'

const square = (x: number, y: number, size: number) => [{ x, y }, { x: x + size, y }, { x: x + size, y: y + size }, { x, y: y + size }]

describe('记忆本身', () => {
  it('最长边 2048；只记多边形里面、又在限定范围里的', () => {
    const m = memoryOf({ width: 4096, height: 1024 })
    expect([m.width, m.height, m.scale]).toEqual([2048, 512, 0.5])
    expect(remember(m, { polygons: [square(100, 100, 400)], clip: [square(0, 0, 300)] })).toBe(true)
    expect([isExploredAt(m, 200, 200), isExploredAt(m, 400, 400), isExploredAt(m, 50, 50), isExploredAt(m, -1, 0)]).toEqual([true, false, false, false])
    expect(remember(m, { polygons: [square(100, 100, 100)], clip: null })).toBe(false)
  })
  it('揭开、遮盖、全部：撤销逐字节回到原样，重做一样', () => {
    const m = memoryOf({ width: 400, height: 300 }), size = { width: 400, height: 300 }
    remember(m, { polygons: [square(10, 10, 50)], clip: null })
    for (const what of [{ mode: 'reveal', area: { type: 'rectangle', x: 100, y: 100, width: 60, height: 40 } }, { mode: 'forget', area: 'everything' }, { mode: 'reveal', area: 'everything' }] as const) {
      const before = m.bytes.slice(), diff = edit(m, what as never, size)!, after = m.bytes.slice()
      applyDiff(m, diff, true); expect(m.bytes).toEqual(before)
      applyDiff(m, diff, false); expect(m.bytes).toEqual(after)
    }
  })
  it('沿路取点：间隔不超过半格，含拐点', () => {
    const got = alongPath([{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 30 }], 50)
    expect(got).toEqual([{ x: 50, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 30 }])
  })
})

const A = 'sceneaaaaaaaaaaa'
/** 收场：停掉这一台的监听，免得它在下一条里接着跑（那时结算服务的替身已经撤了）。 */
const running: Array<{ stop(): void }> = []
afterEach(() => { for (const x of running.splice(0)) x.stop() })
async function table() {
  const b = await bench({})
  let puts = 0
  const app = (await import('../../src/stores/app')).useAppStore(), svc = app.svc() as any
  svc.campaign = new Proxy({}, { get: (_t, k) => (k === 'then' ? undefined : async () => { if (String(k).startsWith('put')) puts++; return null }) })
  svc.rules = { get: () => ({ family: 'dnd5e' }) }
  b.load({ scenes: [{ _id: A, name: '洞', width: 1000, height: 800, padding: 0, grid: { type: 1, size: 100, distance: 5, units: 'ft' }, environment: { darknessLevel: 0 }, levels: [{ _id: 'defaultLevel0000', name: '地面', background: { src: 'a.png' } }], walls: [{ _id: 'wallaaaaaaaaaaaa', c: [500, 0, 500, 800], sight: 20, light: 20, move: 20 }], tokens: [{ _id: 'friendaaaaaaaaaa', x: 100, y: 350, width: 1, height: 1, elevation: 0, disposition: 1, sight: { enabled: true }, flags: {} }] }], layers: [], folders: [], journal: [], sources: [], positions: [], groups: [], noteLinks: [], relLinks: [] })
  b.map.open(A)
  const pinia = getActivePinia()!
  running.push((pinia as unknown as { _e: { stop(): void } })._e)
  const { useMapExploredStore } = await import('../../src/stores/map-explored')
  setActivePinia(pinia)
  const explored = useMapExploredStore()
  explored.setCodec({ encode: async (m) => m.bytes.slice(), decode: async (bytes, m) => { m.bytes.set(bytes) } })
  const ref = (): string | undefined => (b.data().map.scenes[0].levels[0].flags?.['trpg-assistant'] ?? {}).explored
  const settle = async (): Promise<void> => { await vi.waitFor(async () => { await explored.flush(); expect(ref()).toBeTruthy() }) }
  const move = async (x: number): Promise<void> => { const t = (b.map.current as any).tokens[0]; await b.map.writeTokens([{ scene: A, id: t._id, token: { ...t, x } }]) }
  return { b, explored, ref, settle, move, svc, puts: () => puts }
}

describe('存盘', () => {
  it('全知下什么都不记；限知下记全队看见的，文件先落、引用写在这一层上', async () => {
    const t = await table()
    await new Promise((r) => setTimeout(r, 30))
    expect([t.ref(), await t.b.blobs()]).toEqual([undefined, []])
    t.b.map.setSight('limited')
    await t.settle()
    const hash = [...collectAssetHashes(t.b.data())]
    expect(await t.b.blobs()).toEqual(hash)
    expect((await t.b.db.blobs.get(hash[0]!))!.tag).toBe('explored')
    const m = t.explored.current!.memory
    expect([isExploredAt(m, 200, 400), isExploredAt(m, 800, 400)]).toEqual([true, false]) // 墙后没记
  })
  it('清理不删在用的那张', async () => {
    const t = await table()
    t.b.map.setSight('limited'); await t.settle()
    await t.b.campaign.flush()
    const [hash] = await t.b.blobs()
    t.svc.campaign = null
    await t.b.db.workspaces.put(JSON.parse(JSON.stringify(t.b.campaign.workspace)))
    expect(await deleteUnreferencedBlobs(t.b.db, [hash!])).toEqual([])
  })
  it('身份变了（读档 / 换聊天）：这次结果不写', async () => {
    const t = await table()
    let release = (): void => undefined
    const gate = new Promise<void>((r) => { release = r })
    let calls = 0 // 只放行换身份之前那一次；之后新身份下的编码挂着
    t.explored.setCodec({ encode: async (m) => { if (calls++) return new Promise<Uint8Array>(() => undefined); await gate; return m.bytes.slice() }, decode: async () => undefined })
    t.b.map.setSight('limited')
    await new Promise((r) => setTimeout(r, 30))
    t.b.campaign.contextVersion++
    release()
    await new Promise((r) => setTimeout(r, 60))
    expect(t.ref()).toBeUndefined()
  })
  it('手动遮住进全图同一条撤销', async () => {
    const t = await table()
    t.b.map.setSight('limited'); await t.settle()
    const m = t.explored.current!.memory, before = m.bytes.slice()
    await t.explored.stroke({ mode: 'forget', area: 'everything' })
    expect(isExploredAt(m, 200, 400)).toBe(false) // 记忆清了；眼前的仍看得见，下次视野变了再记
    await t.explored.flush()
    await new Promise((r) => setTimeout(r, 50))
    expect(isExploredAt(m, 200, 400)).toBe(false) // 写引用那次改动不把刚遮住的记回来
    await t.explored.stroke({ mode: 'reveal', area: 'everything' })
    expect(isExploredAt(m, 800, 400)).toBe(true)
    await t.b.map.undoDraw()
    await t.explored.flush()
    expect(isExploredAt(m, 800, 400)).toBe(false)
    expect(before.length).toBe(m.bytes.length)
  })
  it('重置探索再撤销：逐字节回到原样', async () => {
    const t = await table()
    t.b.map.setSight('limited'); await t.settle()
    await t.explored.stroke({ mode: 'reveal', area: 'everything' })
    const m = t.explored.current!.memory, before = m.bytes.slice()
    await t.explored.reset()
    expect(isExploredAt(m, 800, 400)).toBe(false) // 只剩现在看得见的
    expect(isExploredAt(m, 200, 400)).toBe(true)
    await t.b.map.undoDraw(); await t.explored.flush()
    expect(Buffer.from(m.bytes).equals(Buffer.from(before))).toBe(true)
  })
  it('仅看此人：记的仍是全队看见的', async () => {
    const t = await table()
    const one = (t.b.map.current as any).tokens[0]
    await t.b.map.writeTokens([{ scene: A, id: 'secondaaaaaaaaaa', token: { ...one, _id: 'secondaaaaaaaaaa', x: 800 } }])
    const { useMapSightStore } = await import('../../src/stores/map-sight')
    useMapSightStore().focus = one._id
    t.b.map.setSight('limited'); await t.settle()
    await vi.waitFor(() => expect([isExploredAt(t.explored.current!.memory, 200, 400), isExploredAt(t.explored.current!.memory, 850, 400)]).toEqual([true, true]))
  })
  it('走十格：写盘次数不比不记探索时多', async () => {
    const count = async (limited: boolean): Promise<number> => {
      const t = await table()
      if (limited) { t.b.map.setSight('limited'); await t.settle() }
      await t.b.campaign.flush()
      const from = t.puts()
      for (let i = 1; i <= 10; i++) { await t.move(100 + i * 20); await new Promise((r) => setTimeout(r, 700)) }
      await t.explored.flush(); await t.b.campaign.flush()
      return t.puts() - from
    }
    const plain = await count(false), explored = await count(true)
    expect(plain).toBeGreaterThan(0)
    expect(explored).toBe(plain)
  }, 40_000)
})

describe('带得走、清得掉', () => {
  it('导出战役地图包再导回：探索图和引用都在', async () => {
    const t = await table()
    t.b.map.setSight('limited'); await t.settle()
    const { sliceForExport } = await import('../../src/core/map/library/export'), { packMaps, unpackMaps } = await import('../../src/core/map/library/transfer')
    const { block } = sliceForExport(t.b.raw(), [{ id: A, base: false, state: true, notes: true }], () => undefined, undefined, undefined)
    const got = (await unpackMaps(await packMaps(t.b.db, block, { bases: [], versions: [], objects: [] }, 'test')))!
    const ref = (got.block as any).scenes[0].levels[0].flags['trpg-assistant'].explored
    expect([ref, got.images.has(ref.split('/')[1].split('.')[0])]).toEqual([t.ref(), true])
  })
  it('存进地图库不带探索、门态和范围模板', async () => {
    const { withoutPlayState } = await import('../../src/core/map/explored')
    const scene = {
      levels: [{ _id: 'a', flags: { 'trpg-assistant': { explored: 'trpg-asset/x.png', keep: 1 }, other: 2 } }],
      regions: [{ _id: 'r1', flags: { 'trpg-assistant': { template: true } } }, { _id: 'r2', name: '普通区' }],
    }
    expect(withoutPlayState({ walls: [{ _id: 'w', ds: 1, flags: { 'trpg-assistant': { seenAs: 0, keep: 1 } } }] } as never)).toEqual({ walls: [{ _id: 'w', ds: 1, flags: { 'trpg-assistant': { keep: 1 } } }] })
    expect(withoutPlayState(scene)).toEqual({ levels: [{ _id: 'a', flags: { 'trpg-assistant': { keep: 1 }, other: 2 } }], regions: [{ _id: 'r2', name: '普通区' }] })
  })
  it('清理：没人用的旧探索图删掉；在用的、用户导入的不动', async () => {
    const t = await table()
    const { sweepExploredMaps } = await import('../../src/core/files/blob-refs'), { fileStoreOf } = await import('../../src/core/files/file-store')
    const store = fileStoreOf(t.b.db), put = async (n: number, tag?: 'explored') => (await store.put(new Uint8Array([n, n, n]), 'image/png', tag ? { tag } : {})).hash
    const old = await put(1, 'explored'), used = await put(2, 'explored'), mine = await put(3)
    await t.b.db.saves.put({ id: 's1', ownerKey: 'bench', name: '旧', snapshot: { map: { x: `trpg-asset/${used}.png` } }, deletedAt: 1 } as never)
    expect(await sweepExploredMaps(t.b.db)).toEqual([]) // 刚存的不动：引用可能还没写进磁盘
    expect(await sweepExploredMaps(t.b.db, undefined, Date.now() + 3_600_000)).toEqual([old])
    expect((await t.b.blobs()).sort()).toEqual([used, mine].sort())
  })
})

describe('怎么走的', () => {
  async function corridor() {
    const t = await table()
    t.b.load({ scenes: [{ _id: A, name: '长廊', width: 3000, height: 400, padding: 0, grid: { type: 1, size: 100, distance: 5, units: 'ft' }, environment: { darknessLevel: 1 }, levels: [{ _id: 'defaultLevel0000', name: '地面', background: { src: 'a.png' } }], walls: [{ _id: 'wallaaaaaaaaaaaa', c: [0, 0, 3000, 0], sight: 20, light: 20, move: 20 }], tokens: [{ _id: 'friendaaaaaaaaaa', x: 100, y: 150, width: 1, height: 1, elevation: 0, disposition: 1, sight: { enabled: true }, light: { bright: 5, dim: 10 }, flags: {} }] }], layers: [], folders: [], journal: [], sources: [], positions: [], groups: [], noteLinks: [], relLinks: [] })
    t.b.map.setSight('limited'); await t.settle()
    const { useMapMovementStore } = await import('../../src/stores/map-movement')
    return { t, movement: useMapMovementStore() }
  }
  it('带着火把战术移动：沿路都记下', async () => {
    const { t, movement } = await corridor(), from = t.explored.tick
    const { session } = await t.svc.backend.kernel.session(), call = session.call, sent: any[] = []
    session.call = async (cmd: string, op: any) => { if (cmd === 'mapScene') sent.push(op.data); return call(cmd, op) }
    const walls = (t.b.map.current as any).walls
    await movement.moveTokens([{ id: 'friendaaaaaaaaaa', points: [{ x: 2550, y: 200 }] }], { tactical: true, snap: false })
    expect(sent.map((d) => [d.walls.length, d.tokens.map((x: any) => x._id)])).toEqual([[0, ['friendaaaaaaaaaa']]]) // 只送动的那枚去检查，墙不跟着
    expect([walls.length > 0, (t.b.map.current as any).walls]).toEqual([true, walls])
    await vi.waitFor(() => expect(isExploredAt(t.explored.current!.memory, 1400, 200)).toBe(true), { timeout: 5000 })
    await vi.waitFor(() => expect(isExploredAt(t.explored.current!.memory, 2500, 200)).toBe(true), { timeout: 5000 }) // 长路分段算：走完再收场
    await new Promise((r) => setTimeout(r, 800))
    expect(t.explored.tick - from).toBeLessThanOrEqual(3) // 几十个落脚点，画面只跟着变落点一次、沿途一次
  })
  it('传送只掀落点', async () => {
    const { t, movement } = await corridor()
    await movement.teleport([{ id: 'friendaaaaaaaaaa', at: { x: 2550, y: 200 } }])
    await vi.waitFor(() => expect(isExploredAt(t.explored.current!.memory, 2550, 200)).toBe(true), { timeout: 5000 })
    expect(isExploredAt(t.explored.current!.memory, 1400, 200)).toBe(false)
  })
})

describe('不剧透', () => {
  it('known：点线面各有一处探到就算有；面里只中间探到也算', async () => {
    const { knownGeometry, knownShape } = await import('../../src/core/map/fog-known')
    const at = (x: number, y: number) => x >= 400 && x <= 600 && y >= 400 && y <= 600
    expect([knownShape({ type: 'point', x: 500, y: 500 }, at), knownShape({ type: 'point', x: 100, y: 100 }, at)]).toEqual([true, false])
    expect([knownShape({ type: 'segment', c: [0, 500, 1000, 500] }, at), knownShape({ type: 'segment', c: [0, 0, 1000, 0] }, at)]).toEqual([true, false])
    expect(knownShape({ type: 'rect', x: 0, y: 0, width: 1000, height: 1000 }, at)).toBe(true)
    const ring = [[0, 0], [1000, 0], [1000, 1000], [0, 1000]] as const, hole = [[300, 300], [700, 300], [700, 700], [300, 700]] as const
    expect([knownShape({ type: 'area', polygons: [[ring]] }, at), knownShape({ type: 'area', polygons: [[ring, hole]] }, at)]).toEqual([true, false])
    expect([knownGeometry({ type: 'LineString', coordinates: [[0, 0], [1000, 1000]] }, at), knownGeometry({ type: 'Point', coordinates: [1, 1] }, at)]).toEqual([true, false])
  })
  it('粗格子先排除：整块没探过的不逐点试，探过的一个不漏', async () => {
    const { knownGeometry } = await import('../../src/core/map/fog-known'), { blocksOf, isExploredAt, edit, memoryOf } = await import('../../src/core/map/explored')
    const size = { width: 4000, height: 3000 }, m = memoryOf(size)
    edit(m, { mode: 'reveal', area: { type: 'rectangle', x: 1500, y: 1000, width: 40, height: 40 } }, size)
    let asked = 0
    const at = Object.assign((x: number, y: number) => { asked++; return isExploredAt(m, x, y) }, { any: blocksOf(m) })
    const box = (x: number, y: number, w: number) => ({ type: 'Polygon', coordinates: [[[x, y], [x + w, y], [x + w, y + w], [x, y + w], [x, y]]] })
    expect([knownGeometry(box(3000, 2000, 300), at), asked]).toEqual([false, 0])
    expect(knownGeometry(box(1510, 1010, 20), at)).toBe(true)
  })
  it('刚揭开的门和墙：人走开以后还在（正好压在边上）', async () => {
    const t = await table()
    t.b.load({ ...t.b.raw(), scenes: [{ ...(t.b.raw().scenes[0]), walls: [{ _id: 'wallaaaaaaaaaaaa', c: [500, 0, 500, 800], sight: 20, light: 20, move: 20, door: 1 }] }] })
    t.b.map.open(A); t.b.map.setSight('limited'); await t.settle()
    const gate = t.explored.gate(A, 'defaultLevel0000')!
    expect([gate(500, 400), gate(600, 400)]).toEqual([true, false])
  })
  it('要现读的探索图：读好了再判断', async () => {
    const t = await table()
    t.b.map.setSight('limited'); await t.settle()
    t.b.campaign.contextVersion++ // 内存里那份作废，得从文件读
    await t.explored.prepare([A])
    expect(t.explored.gate(A, 'defaultLevel0000')!(200, 400)).toBe(true)
  })
  it('限知下画布和名单里只有探到过的墙；全知照旧', async () => {
    const t = await table()
    const walls = (): string[] => t.b.map.sceneObjects.items.filter((i) => i.collection === 'walls').map((i) => i.id)
    t.b.load({ ...t.b.raw(), scenes: [{ ...(t.b.raw().scenes[0]), walls: [{ _id: 'wallaaaaaaaaaaaa', c: [500, 0, 500, 800], sight: 20, light: 20, move: 20 }, { _id: 'wallfarfarfarfar', c: [900, 0, 900, 800], sight: 20, light: 20, move: 20 }] }] })
    t.b.map.open(A)
    expect(walls().length).toBe(2)
    t.b.map.setSight('limited'); await t.settle()
    await vi.waitFor(() => expect(walls()).toEqual(['wallaaaaaaaaaaaa']))
    expect(t.b.map.knownAt({ x: 800, y: 400 })).toBe(false)
    t.b.map.setSight('full')
    await vi.waitFor(() => expect(walls().length).toBe(2))
  })
})

describe('6C 盲审第 1 轮', () => {
  const L0 = 'defaultLevel0000', L1 = 'level2aaaaaaaaaa'
  type T = Awaited<ReturnType<typeof table>>
  const scene0 = (t: T): any => t.b.raw().scenes[0]
  /** 换掉这张图的几样东西，重新打开。 */
  const reload = (t: T, patch: object, more: object = {}): void => { t.b.load({ ...t.b.raw(), scenes: [{ ...scene0(t), ...patch }], ...more }); t.b.map.open(A) }
  const at = (t: T, x: number, y = 400): boolean => isExploredAt(t.explored.current!.memory, x, y)

  it('没墙的那层：限知下不遮，图钉也不从名单里消失', async () => {
    const t = await table(), pins = (): string[] => t.b.map.sceneObjects.items.filter((i) => i.collection === 'notes').map((i) => i.id)
    reload(t, { levels: [scene0(t).levels[0], { _id: L1, name: '二楼', background: { src: 'b.png' } }], walls: [{ ...scene0(t).walls[0], levels: [L0] }], notes: [{ _id: 'noteaaaaaaaaaaaa', x: 900, y: 700, text: '书房', levels: [L1] }] })
    t.b.map.openLevel(L1); t.b.map.setSight('limited')
    const { useMapSightStore } = await import('../../src/stores/map-sight')
    await vi.waitFor(() => expect([useMapSightStore().on, t.b.map.knownAt({ x: 900, y: 700 }), pins()]).toEqual([false, true, ['noteaaaaaaaaaaaa']]))
    t.b.map.openLevel(L0)
    await vi.waitFor(() => expect([useMapSightStore().on, t.b.map.knownAt({ x: 900, y: 700 })]).toEqual([true, false]))
  })
  it('自己画的墙和导入的墙一样：画上迷雾就默认开，删掉就关', async () => {
    const t = await table(), id = 'drawnaaaaaaaaaaa'
    reload(t, { walls: [] }); expect(t.b.map.fogDefault).toBe(false)
    await t.b.map.applyWallBatch({ create: [{ _id: id, c: [300, 0, 300, 800], sight: 20, light: 20, move: 20 }] as never, update: [], remove: [] })
    expect(t.b.map.fogDefault).toBe(true)
    await t.b.map.applyWallBatch({ create: [], update: [], remove: [id] })
    expect(t.b.map.fogDefault).toBe(false)
  })
  it('编码和别的写入交错：连着走，前面走过的一处不丢，存进去的就是内存这份', async () => {
    const t = await table()
    reload(t, { width: 6000, walls: [], environment: { darknessLevel: 1 }, flags: { 'trpg-assistant': { fog: true } }, tokens: [{ ...scene0(t).tokens[0], light: { bright: 5, dim: 10 } }] })
    t.explored.setCodec({ encode: async (m) => { const b = m.bytes.slice(); await new Promise((r) => setTimeout(r, 60)); return b }, decode: async (bytes, m) => { m.bytes.set(bytes) } })
    t.b.map.setSight('limited'); await t.settle()
    // 结算小窗洗一遍整张图也要时间：洗之前拿的是旧样子，洗完才写回
    const { session } = await t.svc.backend.kernel.session(), call = session.call
    session.call = async (...a: unknown[]) => { const got = await call(...a); await new Promise((r) => setTimeout(r, 50)); return got }
    t.svc.backend.kernel.session = async () => ({ session })
    const spots = [100, 900, 1700, 2500, 3300, 4100, 4900]
    for (const x of spots) { await t.move(x) }
    await vi.waitFor(() => expect(at(t, 4950)).toBe(true))
    await t.explored.flush(); await t.explored.flush()
    expect(spots.map((x) => at(t, x + 50))).toEqual(spots.map(() => true))
    const { fileStoreOf } = await import('../../src/core/files/file-store')
    const got = await fileStoreOf(t.b.db).get(t.ref()!.split('/')[1]!.split('.')[0]!)
    expect(Buffer.compare(Buffer.from(got!.bytes), Buffer.from(t.explored.current!.memory.bytes))).toBe(0)
  }, 20_000)
  it('整张图拿旧样子写回：探索图引用留最新的；撤销把旧图放回来也一样', async () => {
    const { keepExplored } = await import('../../src/core/map/explored')
    const lv = (ref?: string) => ({ _id: 'a', name: '层', flags: { other: 1, ...(ref ? { 'trpg-assistant': { explored: ref, keep: 2 } } : {}) } }), map = (ref?: string, name = '图') => ({ scenes: [{ _id: 's', name, levels: [lv(ref)] }] })
    const out = keepExplored(map('新'), map('旧', '改名')) as any
    expect([out.scenes[0].name, out.scenes[0].levels[0].flags]).toEqual(['改名', { other: 1, 'trpg-assistant': { explored: '新', keep: 2 } }])
    expect((keepExplored(map('新'), map()) as any).scenes[0].levels[0].flags['trpg-assistant'].explored).toBe('新')
    const same = map('旧'); expect(keepExplored({ scenes: [] }, same)).toBe(same)
  })
  it('改明暗区：人没动，亮了的地方记下', async () => {
    const t = await table(), zone = (modifier: number) => ({ _id: 'zoneaaaaaaaaaaaa', name: '暗', shapes: [{ type: 'rectangle', x: 200, y: 200, width: 250, height: 400, rotation: 0, hole: false }], behaviors: [{ _id: 'behavaaaaaaaaaaa', type: 'adjustDarknessLevel', disabled: false, system: { mode: 0, modifier } }] })
    reload(t, { environment: { darknessLevel: 1 }, regions: [zone(1)] })
    t.b.map.setSight('limited')
    const { useMapSightStore } = await import('../../src/stores/map-sight')
    await vi.waitFor(() => expect(useMapSightStore().partyView).toBeTruthy())
    await t.explored.current!.ready
    expect(at(t, 300)).toBe(false)
    await t.b.map.applySceneBatch('regions', { put: [zone(0)] as never, remove: [] })
    await vi.waitFor(() => expect(at(t, 300)).toBe(true))
  })
  it('全知下重置：回到限知把眼前补上，走开也还在；全知下遮住的不记回来', async () => {
    const t = await table()
    t.b.map.setSight('limited'); await t.settle()
    t.b.map.setSight('full'); t.explored.editing = true; await t.explored.current!.ready
    await t.explored.reset(); expect(at(t, 200)).toBe(false)
    t.explored.editing = false; t.b.map.setSight('limited')
    await vi.waitFor(() => expect(at(t, 200)).toBe(true))
    t.b.map.setSight('full'); t.explored.editing = true
    await t.explored.stroke({ mode: 'forget', area: 'everything' })
    t.explored.editing = false; t.b.map.setSight('limited'); await new Promise((r) => setTimeout(r, 60))
    expect(at(t, 200)).toBe(false)
  })
  it('看不见的门被打开：照最后看见时的样子画；走过去看见才变', async () => {
    const t = await table(), door = { _id: 'dooraaaaaaaaaaaa', c: [700, 300, 700, 500], sight: 20, light: 20, move: 20, door: 1, ds: 0 }
    reload(t, { walls: [scene0(t).walls[0], door] })
    t.b.map.setSight('limited'); await t.settle()
    await t.explored.stroke({ mode: 'reveal', area: 'everything' })
    const shown = () => t.b.map.sceneObjects.items.find((i) => i.id === door._id)?.doorState, real = () => (t.b.map.current as any).walls.find((w: any) => w._id === door._id).ds
    await vi.waitFor(() => expect(shown()).toBe(0))
    const { useMapMovementStore } = await import('../../src/stores/map-movement')
    await useMapMovementStore().setDoor(door._id, 1)
    expect([real(), shown()]).toEqual([1, 0])
    await t.move(550)
    await vi.waitFor(() => expect(shown()).toBe(1))
    await t.move(100) // 走开：记着刚看见的“开着”
    await vi.waitFor(() => expect([real(), shown()]).toEqual([1, 1]))
    t.b.map.setSight('full'); expect(shown()).toBe(1)
  })
  it('手上的灯：离脚下多高看体系登记的身高，收拢的队伍加本层地面，米制换算', async () => {
    const t = await table(), light = { bright: 20, dim: 40 }, party = (n: string) => ({ who: 'party', scene: A, level: n, point: { x: 100, y: 400 }, folded: [{ _id: 'x' }], vision: { light } })
    const levels = [{ ...scene0(t).levels[0], elevation: { bottom: 0, top: 20 } }, { _id: L1, name: '二楼', elevation: { bottom: 20, top: 40 }, background: { src: 'b.png' } }]
    const heights = (): unknown[] => t.b.map.seenObjects.lighting!.lights.map((l) => [l.id, l.doc.elevation])
    reload(t, { levels, tokens: [{ ...scene0(t).tokens[0], level: L1, elevation: 20, width: 2, height: 2, light }] }, { positions: [party(L1)] })
    t.b.map.openLevel(L1)
    expect(heights()).toEqual([['token:friendaaaaaaaaaa', 30], ['party:party', 25]])
    reload(t, { levels: levels.map((l, i) => ({ ...l, elevation: { bottom: i * 6, top: i * 6 + 6 } })), grid: { type: 1, size: 100, distance: 1.5, units: 'm' }, tokens: [{ ...scene0(t).tokens[0], level: L1, elevation: 6, width: 1, height: 1, light }] }, { positions: [party(L1)] })
    t.b.map.openLevel(L1)
    expect(heights()).toEqual([['token:friendaaaaaaaaaa', 7.5], ['party:party', 7.5]])
  })
  it('队伍里没有人物卡：标记放下就看得见', async () => {
    const t = await table()
    reload(t, { tokens: [] }, { positions: [{ who: 'party', scene: A, level: L0, point: { x: 100, y: 400 } }] })
    t.b.map.setSight('limited')
    const { useMapSightStore } = await import('../../src/stores/map-sight')
    await vi.waitFor(() => expect([useMapSightStore().anyone, useMapSightStore().view?.at({ x: 200, y: 400 }) !== 'unseen', useMapSightStore().view?.at({ x: 800, y: 400 })]).toEqual([true, true, 'unseen']))
  })
})
