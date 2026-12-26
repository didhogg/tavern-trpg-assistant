/* eslint-disable @typescript-eslint/no-explicit-any -- 原件和存档原样读，不套类型 */
// 单元 3A §5.7「来源归属」：17 条连续操作，走真的 store。预期从原件和操作前状态算，比内容不比条数。
import { afterEach, describe, expect, it, vi } from 'vitest'
import { getActivePinia, setActivePinia, type Pinia } from 'pinia'
import { nextTick } from 'vue'
import { bench } from '../helpers/map-bench'
import { planVtt } from '../../src/core/map/content/vtt-plan'
import { readSources } from '../../src/core/map/sources/records'
import { useToastStore } from '../../src/stores/toast'

vi.mock('../../src/core/map/image-read', async (real) => ({ ...(await real<object>()), readImageInfo: async (b: Blob) => { const v = new DataView(await b.arrayBuffer()); return { width: v.getUint32(16), height: v.getUint32(20) } } }))

type Row = Record<string, any>
type B = Awaited<ReturnType<typeof bench>>
type In = { path: string; file: Blob }
const id = (tag: string): string => `${tag}${'0'.repeat(16)}`.slice(0, 16)
const PINIA = new WeakMap<object, Pinia>()
const mine = (b: B): void => { setActivePinia(PINIA.get(b)!) }
const LIVE: B[] = []
const started = async (): Promise<B> => { const b = await bench({}); PINIA.set(b, getActivePinia()!); LIVE.push(b); return b }
// 台子的假服务在每条测试结束时撤掉：先等这条里顺手发起的来源读取做完
afterEach(async () => { for (const b of LIVE.splice(0)) { mine(b); await b.map.ensureSources('') } })
const file = (name: string, data: unknown): In => ({ path: name, file: new Blob([typeof data === 'string' ? data : JSON.stringify(data)]) })

// ───── 原件：两层，每层墙灯图块图钉绘图各一，外加一段跨两层的墙 ─────
const lv = (k: string, name: string): Row => ({ _id: k, name, background: { src: `https://img.test/${k}.png` } })
const pieces = (k: string, n: number): Row => ({
  walls: [{ _id: id(`w${k}`), c: [n, n, n + 90, n], levels: [k] }],
  lights: [{ _id: id(`l${k}`), x: n + 5, y: n + 6, levels: [k], config: { dim: 20 } }],
  tiles: [{ _id: id(`t${k}`), x: n + 7, y: n + 8, width: 50, height: 60, levels: [k], texture: { src: `https://img.test/t${k}.png` } }],
  notes: [{ _id: id(`p${k}`), x: n + 100, y: n + 100, text: `图钉${k}`, levels: [k] }],
  drawings: [{ _id: id(`d${k}`), x: n + 200, y: n + 200, shape: { type: 'r', width: 100, height: 40 }, text: `绘图${k}`, fontSize: 30, levels: [k] }],
})
const COLS = ['walls', 'lights', 'tiles', 'notes', 'drawings'] as const
const hall = (opts: { key?: string; name?: string; shift?: number; bare?: boolean; flat?: boolean } = {}): Row => {
  const d = opts.shift ?? 0, a = pieces('a', 10 + d), c = pieces('b', 400 + d)
  // bare：第二层只有墙、灯、图块
  if (opts.bare) { c.notes = []; c.drawings = [] }
  return {
    _id: opts.key ?? 'sceneHall0000001', name: opts.name ?? '大厅', width: 1000, height: 1000, padding: 0, grid: { type: 1, size: 100, distance: 5, units: 'ft' }, levels: [lv('a', '一层'), lv('b', '二层')],
    ...Object.fromEntries(COLS.map((k) => [k, [...a[k], ...c[k]]])),
    walls: [...a.walls, ...c.walls, ...(opts.flat ? [] : [{ _id: id('wx'), c: [600 + d, 600, 700 + d, 600], levels: ['a', 'b'] }])],
    sounds: [], tokens: [], regions: [],
  }
}

async function put(b: B, inputs: In[], choose?: 'overwrite' | 'copy' | ((name: string) => string)): Promise<any> {
  mine(b)
  const a = (await b.map.analyzeBatch(inputs as never)).analysis!
  const plan = b.map.buildPlan(a, { mode: 'new', atlas: b.map.atlasList[0] ? { id: b.map.atlasList[0]._id } : { name: '测' }, parent: null, name: '' } as never)
  if (choose) plan.vtt = Object.fromEntries(plan.maps.map((m: Row) => [m.key, typeof choose === 'function' ? choose(m.name) : choose])) as never
  return b.map.placePlan(a, plan, { open: false })
}
/** 再导这批文件时，预览认哪张图、能不能覆盖。 */
async function preview(b: B, inputs: In[]): Promise<{ targets: Array<string | null>; blocked: string[] }> {
  mine(b)
  const a = (await b.map.analyzeBatch(inputs as never)).analysis!
  const plan = b.map.buildPlan(a, { mode: 'new', atlas: { id: b.map.atlasList[0]!._id }, parent: null, name: '' } as never)
  const entries = planVtt(a, plan, readSources(b.raw()).sources, new Set((b.map.scenes as Row[]).map((s) => s._id as string)))
  plan.vtt = Object.fromEntries(entries.map((e) => [e.map, 'overwrite']))
  const limits = await b.map.overwriteLimits(a, plan) as Record<string, { blocked?: string }>
  await b.map.discardAnalysis(a)
  return { targets: entries.map((e) => e.existing), blocked: Object.values(limits).flatMap((x) => (x.blocked ? [x.blocked] : [])) }
}
/** 覆盖，再验「撤销后逐字还原」。 */
async function overwrite(b: B, inputs: In[]): Promise<void> {
  const before = b.raw()
  const undo = b.map.beforeImport()
  await put(b, inputs, 'overwrite')
  const after = b.raw()
  undo.rollback()
  expect(b.raw(), '覆盖后撤销要逐字还原').toEqual(before)
  await put(b, inputs, 'overwrite')
  expect(b.raw().scenes.length).toBe(after.scenes.length)
}

const scenes = (b: B): Row[] => b.raw().scenes as Row[]
const sceneOf = (b: B, sid: string): Row => scenes(b).find((s) => s._id === sid)!
const idOfName = (b: B, name: string): string => scenes(b).find((s) => s.name === name)!._id
/** 一张图里的东西，按层名写（层编号允许换）。 */
function contents(s: Row): Row {
  const name = new Map((s.levels as Row[]).map((l) => [l._id, l.name]))
  const pick: Record<string, (x: Row) => unknown[]> = { walls: (x) => x.c, lights: (x) => [x.x, x.y], tiles: (x) => [x.x, x.y, x.width, x.height], notes: (x) => [x.x, x.y, x.text], drawings: (x) => [x.x, x.y, x.text] }
  return { levels: (s.levels as Row[]).map((l) => l.name).sort(), ...Object.fromEntries(COLS.map((c) => [c, ((s[c] ?? []) as Row[]).map((x) => JSON.stringify([x._id, pick[c]!(x), ((x.levels ?? []) as string[]).map((l) => name.get(l)).sort()])).sort()])) }
}
/** 一张图的全部存档：图本身和指着它的来源记录。 */
const whole = (b: B, sid: string): string => JSON.stringify([sceneOf(b, sid), (b.raw().sources as Row[]).filter((s) => s.uses.some((u: Row) => u.scene === sid))])

async function stand(b: B, sid: string): Promise<void> { mine(b); await b.map.ensureSources(sid); b.map.open(sid); await nextTick(); await new Promise((r) => setTimeout(r, 30)) }
type Kind = 'notes' | 'drawings'
/** 这一件现在改到哪（界面用的同一处解析）。改不了就把原因当失败抛出来。 */
async function keyOf(b: B, sid: string, kind: Kind, oid: string): Promise<string> {
  await stand(b, sid)
  const w = b.map.sceneObject({ scene: sid, collection: kind, id: oid }).write as Row
  if (w.to !== 'source') throw new Error(`改不到来源（${w.to}）：${w.why ?? ''}`)
  return w.key
}
const nameOf = async (b: B, sid: string, kind: Kind, oid: string): Promise<string | undefined> => { await stand(b, sid); return b.map.thingsOf(sid).byKey.get(`${kind}:${oid}`)?.name }
const rename = async (b: B, sid: string, kind: Kind, oid: string, name: string): Promise<void> => { const k = await keyOf(b, sid, kind, oid); b.map.renameFeature(k, name); await nextTick() }
/** 只改一次：存档里恰好一条来源记录的改动变了。 */
async function onlyOneRecord(b: B, run: () => Promise<void>): Promise<void> {
  const edits = (): Map<string, string> => new Map((b.raw().sources as Row[]).map((s) => [s.id, JSON.stringify(s.edits ?? {})]))
  const before = edits()
  await run()
  expect([...edits()].filter(([k, v]) => before.get(k) !== v), '恰好改一条来源记录').toHaveLength(1)
}

const split = async (b: B, from: string, level = 'b', name = '楼上'): Promise<string> => { mine(b); return (await b.map.splitLevel(from, level, { name })).id }
const merge = async (b: B, from: string, into: string): Promise<void> => { mine(b); await b.map.mergeMap(from, into) }
/** 用户自己的图：一层「我的层」，上面有一段自己的墙。 */
async function ownMap(b: B): Promise<string> {
  mine(b)
  const sid = await b.map.create({ name: '我的大图', parent: null, size: { width: 1000, height: 1000 } })
  b.touch((m) => { const s = m.scenes.find((x: Row) => x._id === sid); s.levels[0].name = '我的层'; s.walls = [{ _id: id('mywall'), c: [1, 1, 2, 2], levels: [s.levels[0]._id] }] })
  return sid
}
/** 单测台的内核不会真加层：直接补一层空的（搬走唯一的一层要求图上还有别的层）。 */
const spare = (b: B, sid: string): void => b.touch((m) => { m.scenes.find((x: Row) => x._id === sid).levels.push({ _id: id('spare'), name: '空层', sort: 9 }) })
const move = async (b: B, from: string, level: string, to: string): Promise<string> => { mine(b); return (await b.map.moveLevelTo(from, level, to)).level }
const H = (o?: Parameters<typeof hall>[0]): In[] => [file('hall.json', hall(o))]
async function imported(o?: Parameters<typeof hall>[0]): Promise<{ b: B; A: string }> { const b = await started(); await put(b, H(o)); return { b, A: idOfName(b, '大厅') } }
/** 图上来源数据的那条记录。 */
const sourceOn = (b: B, sid: string): string => (b.raw().sources as Row[]).find((s) => s.uses.some((u: Row) => u.scene === sid && u.as === 'data'))!.id
/** 把 from 图上的场景来源只当数据再放到别处（目录里的「同时放到」）。 */
async function alsoData(b: B, from: string, to: string): Promise<void> { mine(b); await b.map.ensureSources(from); await b.map.putFileTo(`source:${sourceOn(b, from)}:data:${from}:`, { scene: from, level: null }, { scene: to, level: null, as: 'data' }, 'also', 'hall.json') }

describe('场景 JSON', () => {
  it('1 导入、拆层、再导覆盖：只换原图，拆出的那张不变', async () => {
    const { b, A } = await imported(), B2 = await split(b, A), other = whole(b, B2)
    expect.soft((await preview(b, H({ shift: 3 }))).targets).toEqual([A])
    await overwrite(b, H({ shift: 3 }))
    expect.soft(whole(b, B2)).toBe(other)
    expect(contents(sceneOf(b, A))).toEqual(contents(hall({ shift: 3 })))
  }, 30_000)
  it('2 导入、搬进自己的图、再导覆盖：自己的图逐字节不变', async () => {
    const { b, A } = await imported(), own = await ownMap(b)
    await move(b, A, 'b', own)
    const keep = whole(b, own)
    expect.soft((await preview(b, H({ shift: 3 }))).targets).toEqual([A])
    await overwrite(b, H({ shift: 3 }))
    expect.soft(whole(b, own)).toBe(keep)
    expect(contents(sceneOf(b, A))).toEqual(contents(hall({ shift: 3 })))
  }, 30_000)
  it('3 导入、拆层、删原图、再导：新建一张', async () => {
    const { b, A } = await imported(), B2 = await split(b, A), other = whole(b, B2)
    mine(b); await b.map.remove(A)
    expect.soft((await preview(b, H())).targets).toEqual([null])
    await put(b, H())
    expect.soft(whole(b, B2)).toBe(other)
    const fresh = scenes(b).filter((s) => s._id !== B2)
    expect(fresh.map((s) => contents(s))).toEqual([contents(hall())])
  }, 30_000)
  it.each([['层名不同', '外来层'], ['层名和原件一样', '二层']])('4 别处的楼层搬进来、再导覆盖：外来楼层和内容都在（%s）', async (_n, label) => {
    const { b, A } = await imported(), own = await ownMap(b)
    const mineLevel = sceneOf(b, own).levels[0]._id
    b.touch((m) => { m.scenes.find((x: Row) => x._id === own).levels[0].name = label })
    spare(b, own)
    await move(b, own, mineLevel, A)
    const foreign = (sceneOf(b, A).levels as Row[]).find((l) => !['一层', '二层'].includes(l.name) || (label === '二层' && l.name !== '一层' && l._id !== 'b'))!
    const wallBefore = (sceneOf(b, A).walls as Row[]).find((w) => w._id === id('mywall'))
    await overwrite(b, H({ shift: 3 }))
    const after = sceneOf(b, A)
    expect((after.levels as Row[]).find((l) => l._id === foreign._id), '外来楼层原样还在').toEqual(foreign)
    expect((after.walls as Row[]).find((w) => w._id === id('mywall'))).toEqual(wallBefore)
    expect((after.walls as Row[]).find((w) => w._id === id('wb'))!.c).toEqual(hall({ shift: 3 }).walls[1].c)
  }, 30_000)
  it('4c 用户删掉原件的「二层」后，搬进一层自己的、也叫「二层」的：再导覆盖，自己的那层还在', async () => {
    const { b, A } = await imported(), own = await ownMap(b)
    b.touch((m) => { const x = m.scenes.find((v: Row) => v._id === A); x.levels = x.levels.filter((l: Row) => l._id !== 'b'); for (const c of ['walls', 'lights', 'tiles', 'notes', 'drawings']) x[c] = x[c].filter((o: Row) => !(o.levels.length === 1 && o.levels[0] === 'b')); for (const w of x.walls) w.levels = w.levels.filter((l: string) => l !== 'b') })
    const mineLevel = sceneOf(b, own).levels[0]._id
    b.touch((m) => { m.scenes.find((x: Row) => x._id === own).levels[0].name = '二层' })
    spare(b, own)
    const at = await move(b, own, mineLevel, A)
    const foreign = (sceneOf(b, A).levels as Row[]).find((l) => l._id === at)!
    const wall = (sceneOf(b, A).walls as Row[]).find((w) => w._id === id('mywall'))
    expect.soft((await preview(b, H({ shift: 3 }))).targets).toEqual([A])
    await overwrite(b, H({ shift: 3 }))
    expect.soft((sceneOf(b, A).levels as Row[]).find((l) => l._id === at), '自己的那层原样还在').toEqual(foreign)
    expect((sceneOf(b, A).walls as Row[]).find((w) => w._id === id('mywall'))).toEqual(wall)
  }, 30_000)
  it('5 拆层、改名、并回、再改：只有一个编辑目标，能改能撤', async () => {
    const { b, A } = await imported({ flat: true }), B2 = await split(b, A)
    await rename(b, B2, 'notes', id('pb'), '拆出时改的')
    await merge(b, B2, A)
    expect(await nameOf(b, A, 'notes', id('pb'))).toBe('拆出时改的')
    for (const [kind, oid] of [['notes', 'pa'], ['notes', 'pb'], ['drawings', 'da'], ['drawings', 'db']] as const) {
      await onlyOneRecord(b, () => rename(b, A, kind, id(oid), `并回后改${oid}`))
      expect(await nameOf(b, A, kind, id(oid))).toBe(`并回后改${oid}`)
      const before = JSON.stringify(b.raw())
      await rename(b, A, kind, id(oid), '再改一次'); await b.map.undoDraw()
      expect(JSON.stringify(b.raw())).toBe(before)
    }
  }, 60_000)
  it('6 改名、拆层、恢复原样、并回：旧名字不复活', async () => {
    const { b, A } = await imported({ flat: true })
    await rename(b, A, 'notes', id('pb'), '旧名字')
    const B2 = await split(b, A)
    expect(await nameOf(b, B2, 'notes', id('pb'))).toBe('旧名字')
    const k = await keyOf(b, B2, 'notes', id('pb')); b.map.restoreParts(k, 'name'); await nextTick()
    expect(await nameOf(b, B2, 'notes', id('pb'))).toBe('图钉b')
    await merge(b, B2, A)
    expect(await nameOf(b, A, 'notes', id('pb'))).toBe('图钉b')
    expect(JSON.stringify(b.raw().sources)).not.toContain('旧名字')
  }, 30_000)
  it('7 拆层、删图钉、并回：不复活', async () => {
    const { b, A } = await imported({ flat: true }), B2 = await split(b, A)
    const k = await keyOf(b, B2, 'notes', id('pb')); b.map.deleteFeatureAt(k); await nextTick()
    await merge(b, B2, A)
    expect(await nameOf(b, A, 'notes', id('pb'))).toBeUndefined()
    expect(await nameOf(b, A, 'notes', id('pa'))).toBe('图钉a')
    expect(await nameOf(b, A, 'drawings', id('db'))).toBe('绘图b')
  }, 30_000)
  it('8 拆层后两边各改各的、并回：两边改动的完整内容都在', async () => {
    const { b, A } = await imported({ flat: true }), B2 = await split(b, A)
    /** 改一件：名字、位置或形状、秘密。 */
    const edit = async (sid: string, k: string): Promise<void> => {
      for (const [kind, oid] of [['notes', `p${k}`], ['drawings', `d${k}`]] as const) {
        await rename(b, sid, kind, id(oid), `改过${oid}`)
        const key = await keyOf(b, sid, kind, id(oid)), x = k === 'a' ? 640 : 760
        b.map.reshapeFeature(key, (kind === 'notes' ? { type: 'Point', coordinates: [x, 480] } : { type: 'Polygon', coordinates: [[[x, 600], [x + 100, 600], [x + 100, 640], [x, 640], [x, 600]]] }) as never)
        await nextTick()
        b.map.editFeatureProps(await keyOf(b, sid, kind, id(oid)), { hidden: true } as never); await nextTick()
      }
    }
    const seen = async (sid: string, k: string): Promise<unknown[]> => { await stand(b, sid); return [`notes:${id(`p${k}`)}`, `drawings:${id(`d${k}`)}`].map((key) => { const t = b.map.thingsOf(sid).byKey.get(key) as Row | undefined; return t && { name: t.name, secret: t.secret, shape: t.shape, box: t.drawing?.box } }) }
    const edits = (): string[] => (b.raw().sources as Row[]).flatMap((x) => Object.values(x.edits ?? {}).map((v) => JSON.stringify(v))).sort()
    await edit(A, 'a'); await edit(B2, 'b')
    const before = { a: await seen(A, 'a'), b: await seen(B2, 'b'), edits: edits() }
    await merge(b, B2, A)
    expect(await seen(A, 'a')).toEqual(before.a)
    expect(await seen(A, 'b')).toEqual(before.b)
    expect(edits()).toEqual(before.edits)
  }, 60_000)
  it('9 连搬两次、并回：记录不堆积，不串', async () => {
    const { b, A } = await imported({ flat: true }), start = (b.raw().sources as Row[]).length, own = await ownMap(b)
    const B2 = await split(b, A)
    await rename(b, B2, 'notes', id('pb'), '在楼上改的')
    spare(b, B2)
    const inOwn = await move(b, B2, (sceneOf(b, B2).levels as Row[]).find((l) => l.name === '二层')!._id, own)
    await rename(b, own, 'notes', id('pb'), '在大图改的')
    await move(b, own, inOwn, A)
    expect.soft((b.raw().sources as Row[]).length, '来源记录条数').toBe(start)
    expect(await nameOf(b, A, 'notes', id('pb'))).toBe('在大图改的')
    expect(await nameOf(b, A, 'notes', id('pa'))).toBe('图钉a')
  }, 60_000)
  it('9c 两层先后搬到同一张图：合用一条记录；再一层层搬回来，改动不串', async () => {
    const three = (): Row => { const h = hall({ flat: true }), c = pieces('c', 700); return { ...h, levels: [...h.levels, lv('c', '三层')], ...Object.fromEntries(COLS.map((k) => [k, [...h[k], ...c[k]]])) } }
    const b = await started(); await put(b, [file('tall.json', three())])
    const A = idOfName(b, '大厅'), start = (b.raw().sources as Row[]).length, own = await ownMap(b)
    const onOwn = (): Row[] => (b.raw().sources as Row[]).filter((s) => s.uses.some((u: Row) => u.scene === own))
    const atB = await move(b, A, 'b', own), atC = await move(b, A, 'c', own)
    expect(onOwn()).toHaveLength(1)
    await rename(b, own, 'notes', id('pb'), '乙改的'); await rename(b, own, 'notes', id('pc'), '丙改的')
    await move(b, own, atB, A)
    expect(await nameOf(b, A, 'notes', id('pb'))).toBe('乙改的')
    expect(await nameOf(b, own, 'notes', id('pc'))).toBe('丙改的')
    await move(b, own, atC, A)
    expect(await nameOf(b, A, 'notes', id('pc'))).toBe('丙改的')
    expect((b.raw().sources as Row[]).length).toBe(start)
  }, 60_000)
  it('10 拆层、挂笔记和关联、导出、导进空库：挂接、出处、编辑都对', async () => {
    const { b, A } = await imported(), B2 = await split(b, A)
    await rename(b, B2, 'notes', id('pb'), '带走的名字')
    const holder = { kind: 'embedded', scene: B2, field: 'notes', id: id('pb') } as never
    const note = await b.map.createNote({ name: '守夜记' }); b.map.attachScope(holder, note, 'whole')
    b.map.addRels({ kind: 'scene', scene: B2 }, [holder])
    const bytes = await b.map.exportCampaign([{ id: B2, base: true, notes: true, state: false }])
    const c = await started(), pkg = await c.map.readMapPackage(new File([bytes as Uint8Array<ArrayBuffer>], 'x.trpgsave'))
    await c.map.placeMapPackage(pkg!, [B2])
    const to = (c.map.scenes[0] as Row)._id
    await stand(c, to)
    for (const [sid] of [...c.map.sourceErrors]) await c.map.rebuildSource(sid)
    expect(await nameOf(c, to, 'notes', id('pb'))).toBe('带走的名字')
    expect(c.map.heldRowsOf({ kind: 'embedded', scene: to, field: 'notes', id: id('pb') } as never)).toHaveLength(1)
    expect(c.map.relsOf({ kind: 'scene', scene: to } as never)).toHaveLength(1)
    const src = (c.raw().sources as Row[]).filter((s) => s.uses.some((u: Row) => u.scene === to))
    expect(src.map((s) => [s.entry, s.files.length > 0])).toEqual([['hall.json', true]])
    await rename(c, to, 'notes', id('pb'), '进库后改的')
    expect(await nameOf(c, to, 'notes', id('pb'))).toBe('进库后改的')
  }, 60_000)
  it('11 搬层、改别处、撤销搬层：后来的改动还在', async () => {
    const { b, A } = await imported(), own = await ownMap(b)
    await move(b, A, 'b', own)
    mine(b)
    const toast = useToastStore(), moved = toast.toasts.at(-1)!
    await rename(b, A, 'notes', id('pa'), '搬完以后改的')
    mine(b); await toast.runUndo(moved.id)
    expect(await nameOf(b, A, 'notes', id('pa'))).toBe('搬完以后改的')
  }, 30_000)
  it.each([false, true])('12 几份来源里有同编号、打乱记录顺序（打乱 %s）：不误选、误删、误写', async (shuffled) => {
    const { b, A } = await imported()
    await put(b, [file('other.json', hall({ key: 'sceneOther000001', name: '别馆', shift: 20 }))])
    const C = idOfName(b, '别馆')
    await alsoData(b, C, A)
    if (shuffled) b.touch((m) => { m.sources.reverse() })
    const keep = whole(b, C)
    expect.soft((await preview(b, H({ shift: 3 }))).targets).toEqual([A])
    await onlyOneRecord(b, () => rename(b, A, 'notes', id('pa'), '认得出改哪份'))
    expect(await nameOf(b, C, 'notes', id('pa'))).toBe('图钉a')
    await overwrite(b, H({ shift: 3 }))
    expect.soft(whole(b, C)).toBe(keep)
    expect((b.raw().sources as Row[]).filter((s) => s.uses.some((u: Row) => u.scene === A && u.part === 'sceneOther000001')), '放上来的另一份来源还在').toHaveLength(1)
  }, 30_000)
  it('13 只有墙、灯、图块的楼层搬走：出处和资源还在', async () => {
    const { b, A } = await imported({ bare: true })
    const origin = (b.raw().sources as Row[]).find((s) => s.id === sourceOn(b, A))!
    const B2 = await split(b, A)
    const got = (b.raw().sources as Row[]).filter((s) => s.uses.some((u: Row) => u.scene === B2))
    expect(got.map((s) => [s.entry, s.files.map((f: Row) => f.hash)])).toEqual([[origin.entry, origin.files.map((f: Row) => f.hash)]])
  }, 30_000)
  it('14 跨层的墙，拆开再并回：合回一件', async () => {
    const { b, A } = await imported(), B2 = await split(b, A)
    await merge(b, B2, A)
    const after = sceneOf(b, A)
    expect((after.walls as Row[]).filter((w) => w._id === id('wx'))).toHaveLength(1)
    // 层号换回原号（层名照「并入」的现有规则叫拆出那张图的名字）
    expect((after.levels as Row[]).map((l) => l._id).sort()).toEqual(['a', 'b'])
    expect((after.walls as Row[]).map((w) => JSON.stringify([w._id, w.c, [...w.levels].sort()])).sort()).toEqual((hall().walls as Row[]).map((w) => JSON.stringify([w._id, w.c, [...w.levels].sort()])).sort())
  }, 30_000)
  it('14b 跨层的墙：内容相同就合，内容不同才拦、零写入', async () => {
    const same = await imported(), copy = await split(same.b, same.A)
    await merge(same.b, copy, same.A)
    expect((sceneOf(same.b, same.A).walls as Row[]).filter((w) => w._id === id('wx'))).toHaveLength(1)
    const { b, A } = await imported(), B2 = await split(b, A)
    b.touch((m) => { m.scenes.find((x: Row) => x._id === B2).walls.find((w: Row) => w._id === id('wx')).c = [0, 0, 5, 5] })
    const before = b.raw()
    await expect(merge(b, B2, A)).rejects.toThrow(/墙/)
    expect(b.raw()).toEqual(before)
  }, 30_000)
  it('15 把文件只当数据放到自己的图上、再导覆盖：自己的图不变', async () => {
    const { b, A } = await imported(), own = await ownMap(b)
    await alsoData(b, A, own)
    const keep = whole(b, own)
    expect.soft((await preview(b, H({ shift: 3 }))).targets).toEqual([A])
    await overwrite(b, H({ shift: 3 }))
    expect.soft(whole(b, own)).toBe(keep)
    expect(contents(sceneOf(b, A))).toEqual(contents(hall({ shift: 3 })))
  }, 30_000)
  it('16 来源挪到某一层、再导：仍认得原图', async () => {
    const { b, A } = await imported()
    mine(b); await b.map.ensureSources(A)
    await b.map.putFileTo(`source:${sourceOn(b, A)}:data:${A}:`, { scene: A, level: null }, { scene: A, level: 'b', as: 'data' }, 'move', 'hall.json')
    const p = await preview(b, H({ shift: 3 }))
    expect([p.targets, p.blocked]).toEqual([[A], []])
    await overwrite(b, H({ shift: 3 }))
    expect(contents(sceneOf(b, A))).toEqual(contents(hall({ shift: 3 })))
  }, 30_000)
  it('17 没有 origin 的旧存档：一律不给覆盖并写明；看、改、另存、跳过照常；存档不改写', async () => {
    const { b, A } = await imported()
    b.touch((m) => { for (const s of m.sources) for (const u of s.uses) { delete u.origin; delete u.instance } })
    const before = b.raw()
    await stand(b, A)
    const p = await preview(b, H({ shift: 3 }))
    expect(p.targets).toEqual([A])
    expect(p.blocked.join()).toContain('早先版本')
    expect(b.raw()).toEqual(before)
    await expect(put(b, H({ shift: 3 }), 'overwrite')).rejects.toThrow('早先版本')
    expect(b.raw()).toEqual(before)
    await put(b, H({ shift: 3 })) // 跳过
    expect(b.raw()).toEqual(before)
    await rename(b, A, 'notes', id('pa'), '旧档照样能改')
    expect(await nameOf(b, A, 'notes', id('pa'))).toBe('旧档照样能改')
    await put(b, H({ shift: 3 }), 'copy')
    expect(scenes(b)).toHaveLength(2)
    expect(sceneOf(b, A)).toEqual(before.scenes[0])
  }, 30_000)
})

describe('场景 JSON：来历', () => {
  const uses = (b: B, sid: string): Row[] => (b.raw().sources as Row[]).flatMap((s) => (s.uses as Row[]).filter((u) => u.scene === sid))
  const levelNamed = (b: B, sid: string, name: string): string => (sceneOf(b, sid).levels as Row[]).find((l) => l.name === name)!._id
  it('18 另存一份副本，从副本拆一层搬进原图：不会并错，各算各的', async () => {
    const { b, A } = await imported({ flat: true })
    await put(b, H({ flat: true }), 'copy')
    const C = scenes(b).find((s) => s._id !== A)!._id
    const [ia, ic] = [uses(b, A)[0]!.instance, uses(b, C)[0]!.instance]
    expect(ia && ic && ia !== ic, '两张图各有各的固定编号').toBeTruthy()
    // 原图的二层还在时，副本的二层搬进来编号全撞：拦住、零写入
    const B2 = await split(b, C, 'b', '副本楼上'), before = b.raw()
    await expect(merge(b, B2, A)).rejects.toThrow(/同编号/)
    expect(b.raw()).toEqual(before)
    // 原图先拆走二层，副本的二层才搬得进来：算外来楼层，原号不抢，自己留一条拆出记录
    await split(b, A, 'b', '原图楼上')
    await merge(b, B2, A)
    expect((sceneOf(b, A).levels as Row[]).map((l) => l._id)).not.toContain('b')
    expect(uses(b, A).map((u) => [u.origin, u.instance ?? u.from?.instance]).sort()).toEqual([['fragment', ic], ['root', ia]].sort())
    await overwrite(b, H({ shift: 3, flat: true }))
  }, 60_000)
  it('19 搬走换了层号、导出再导入、再搬回来：换回原号，能编辑，能覆盖', async () => {
    const { b, A } = await imported({ flat: true }), B2 = await split(b, A)
    expect((sceneOf(b, B2).levels as Row[])[0]!._id).not.toBe('b')
    expect(uses(b, B2)[0]!.from).toEqual({ instance: uses(b, A)[0]!.instance, level: 'b' })
    b.load(b.raw()); await stand(b, B2)
    await merge(b, B2, A)
    expect((sceneOf(b, A).levels as Row[]).map((l) => l._id).sort()).toEqual(['a', 'b'])
    await rename(b, A, 'notes', id('pb'), '搬回来改的')
    expect(await nameOf(b, A, 'notes', id('pb'))).toBe('搬回来改的')
    expect((await preview(b, H({ shift: 3, flat: true }))).targets).toEqual([A])
    await overwrite(b, H({ shift: 3, flat: true }))
    expect(contents(sceneOf(b, A))).toEqual(contents(hall({ shift: 3, flat: true })))
  }, 60_000)
  it.each(['move', 'also'] as const)('20 整图来源%s到别的图，再导覆盖：那张图不能被覆盖', async (mode) => {
    const { b, A } = await imported(), own = await ownMap(b)
    mine(b); await b.map.ensureSources(A)
    await b.map.putFileTo(`source:${sourceOn(b, A)}:data:${A}:`, { scene: A, level: null }, { scene: own, level: null, as: 'data' }, mode, 'hall.json')
    expect(uses(b, own).map((u) => u.origin)).toEqual(['attachment'])
    const kept = whole(b, own), p = await preview(b, H({ shift: 3 }))
    expect(p.targets).not.toContain(own)
    if (p.targets[0]) await overwrite(b, H({ shift: 3 })); else await put(b, H({ shift: 3 }))
    expect(whole(b, own)).toBe(kept)
  }, 30_000)
  const click = async (b: B): Promise<void> => { mine(b); const t = useToastStore(); await t.runUndo(t.toasts.at(-1)!.id) }
  const said = (b: B): string => { mine(b); return useToastStore().toasts.map((t) => t.message).join() }
  /** 做好准备，交回要撤销的那一步（它自己会弹撤销提示）。 */
  type Step = (b: B, A: string) => Promise<() => Promise<void>>
  const STEPS: Array<[string, Step]> = [
    ['拆', async (b, A) => async () => { await split(b, A) }],
    ['搬', async (b, A) => { const own = await ownMap(b); return async () => { await move(b, A, 'b', own) } }],
    ['并', async (b, A) => { const B2 = await split(b, A); return async () => { await merge(b, B2, A) } }],
    ['覆盖', async (b) => async () => { // 界面导入走的就是 tracked
    mine(b); const back = await b.map.tracked(async () => { await put(b, H({ shift: 3, flat: true }), 'overwrite') })
    useToastStore().undoable('导入完成', () => { try { back!() } catch (e) { useToastStore().error((e as Error).message) } }) }],
  ]
  it.each(STEPS)('21 真点撤销提示（%s），中间没改过：逐字还原', async (_name, step) => {
    const { b, A } = await imported({ flat: true }), act = await step(b, A), before = b.raw()
    await act()
    expect(b.raw()).not.toEqual(before)
    await click(b)
    expect(b.raw()).toEqual(before)
  }, 60_000)
  it.each(STEPS)('21 真点撤销提示（%s），之后改过：拒绝并写明，后来的改动还在', async (_name, step) => {
    const { b, A } = await imported({ flat: true }), act = await step(b, A)
    await act()
    b.touch((m) => { m.scenes.find((s: Row) => s._id === A).name = '后来改的名' })
    const after = b.raw()
    await click(b)
    expect(b.raw()).toEqual(after)
    expect(said(b)).toMatch(/不能整(个|体)撤销/)
  }, 60_000)
  it.each([
    ['改了那张图', async (b: B, A: string) => { b.touch((m) => { m.scenes.find((s: Row) => s._id === A).walls[0].c = [1, 2, 3, 4] }) }],
    ['删了那张图', async (b: B, A: string) => { mine(b); await b.map.remove(A) }],
    ['又拆了一层', async (b: B, A: string) => { await split(b, A) }],
  ])('22 预览选了覆盖，确认前又%s：停下，零写入', async (_name, act) => {
    const { b, A } = await imported()
    mine(b)
    const a = (await b.map.analyzeBatch(H({ shift: 3 }) as never)).analysis!
    const plan = b.map.buildPlan(a, { mode: 'new', atlas: { id: b.map.atlasList[0]!._id }, parent: null, name: '' } as never)
    plan.vtt = { [plan.maps[0]!.key]: 'overwrite' } as never
    plan.vttSeen = Object.fromEntries(Object.entries(await b.map.overwriteLimits(a, plan) as Record<string, { seen: string }>).map(([k, v]) => [k, v.seen]))
    await act(b, A)
    mine(b)
    const before = b.raw()
    await expect(b.map.placePlan(a, plan, { open: false })).rejects.toThrow('又变了')
    expect(b.raw()).toEqual(before)
  }, 30_000)
  it('23 自己的层上挂一份附加数据、再导覆盖：那一层不算来源的，内容不变', async () => {
    const { b, A } = await imported()
    mine(b); await b.map.addLevel(A).catch(() => undefined)
    spare(b, A)
    await put(b, [file('other.json', hall({ key: 'sceneOther000001', name: '别馆', shift: 20 }))])
    const C = idOfName(b, '别馆')
    mine(b); await b.map.ensureSources(C)
    await b.map.putFileTo(`source:${sourceOn(b, C)}:data:${C}:`, { scene: C, level: null }, { scene: A, level: id('spare'), as: 'data' }, 'also', 'other.json')
    const kept = (sceneOf(b, A).levels as Row[]).find((l) => l._id === id('spare'))
    await overwrite(b, H({ shift: 3 }))
    expect((sceneOf(b, A).levels as Row[]).find((l) => l._id === id('spare'))).toEqual(kept)
    expect(uses(b, A).filter((u) => u.origin === 'attachment')).toHaveLength(1)
  }, 30_000)
  it('24 自己画一段跨两层的墙、再导覆盖：不归原图，留下', async () => {
    const { b, A } = await imported()
    const own = { _id: id('myCross'), c: [3, 3, 9, 9], levels: ['a', 'b'] }
    b.touch((m) => { m.scenes.find((s: Row) => s._id === A).walls.push(own) })
    await overwrite(b, H({ shift: 3 }))
    expect((sceneOf(b, A).walls as Row[]).find((w) => w._id === own._id)).toEqual(own)
  }, 30_000)
  it('25 一个文件里两个场景各拆一层，再互相搬：不并错', async () => {
    const b = await started()
    await put(b, [file('two.json', [hall({ flat: true }), hall({ flat: true, key: 'sceneOther000001', name: '别馆', shift: 20 })])])
    const A = idOfName(b, '大厅'), C = idOfName(b, '别馆')
    const A2 = await split(b, A, 'b', '大厅楼上'), C2 = await split(b, C, levelNamed(b, C, '二层'), '别馆楼上')
    const root = (sid: string): string => uses(b, sid).find((u) => u.origin === 'root')!.instance
    expect(root(A)).not.toBe(root(C))
    const [ia, ic] = [root(A), root(C)]
    await merge(b, C2, A)
    await merge(b, A2, C)
    // 别人家的层进来：不占原号、带着各自的来历、原来那张图的固定编号不变
    for (const [sid, from] of [[A, ic], [C, ia]] as const) {
      expect((sceneOf(b, sid).levels as Row[]).map((l) => l._id)).not.toContain('b')
      expect(uses(b, sid).filter((u) => u.origin === 'fragment').map((u) => u.from)).toEqual([{ instance: from, level: 'b' }])
    }
    expect([root(A), root(C)]).toEqual([ia, ic])
  }, 60_000)
  it('26 拆层后覆盖原图、删掉原图那一层、再把拆出的搬回来：认得回来，能编辑', async () => {
    const { b, A } = await imported({ flat: true }), B2 = await split(b, A)
    await overwrite(b, H({ shift: 3, flat: true }))
    b.touch((m) => { const s = m.scenes.find((v: Row) => v._id === A); s.levels = s.levels.filter((l: Row) => l.name !== '二层'); for (const c of COLS) s[c] = s[c].filter((o: Row) => !o.levels.includes('b')) })
    await merge(b, B2, A)
    expect((sceneOf(b, A).levels as Row[]).map((l) => l._id).sort()).toEqual(['a', 'b'])
    await rename(b, A, 'notes', id('pb'), '认回来了')
    expect(await nameOf(b, A, 'notes', id('pb'))).toBe('认回来了')
  }, 60_000)
  it('27 地图包放两次，各自拆层并回：副本之间不串', async () => {
    const { b, A } = await imported({ flat: true })
    const bytes = await b.map.exportCampaign([{ id: A, base: true, notes: true, state: false }])
    const c = await started()
    for (let i = 0; i < 2; i++) { mine(c); const pkg = await c.map.readMapPackage(new File([bytes as Uint8Array<ArrayBuffer>], 'x.trpgsave')); await c.map.placeMapPackage(pkg!, [A]) }
    const [x, y] = scenes(c).map((s) => s._id as string)
    const inst = (sid: string): string => uses(c, sid).find((u) => u.origin === 'root')!.instance
    expect(inst(x!)).not.toBe(inst(y!))
    const lvlB = (sid: string): string => levelNamed(c, sid, '二层')
    await stand(c, x!); for (const [sid] of [...c.map.sourceErrors]) await c.map.rebuildSource(sid)
    const x2 = await split(c, x!, lvlB(x!), '甲楼上')
    expect(uses(c, x2)[0]!.from.instance).toBe(inst(x!))
    await merge(c, x2, x!)
    expect((sceneOf(c, x!).levels as Row[]).map((l) => l._id).sort()).toEqual(['a', 'b'])
  }, 90_000)
})

// ───── UVTT：两份文件合成一栋两层；只有墙灯 ─────
const header = (seed: number): string => { const x = Buffer.alloc(40); x.set([0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52]); x.writeUInt32BE(1000, 16); x.writeUInt32BE(1000, 20); x.writeUInt32BE(seed, 32); return x.toString('base64') }
const dd = (floor: number, shift = 0): Row => ({ format: 0.3, resolution: { map_origin: { x: 0, y: 0 }, map_size: { x: 10, y: 10 }, pixels_per_grid: 100 }, line_of_sight: [[{ x: floor, y: 1 + shift }, { x: floor + 2, y: 1 + shift }]], portals: [], lights: [{ position: { x: floor, y: 5 + shift }, range: 4, color: 'ffffffff', intensity: 1 }], image: header(floor) })
const K = (shift = 0): In[] => [file('Keep_Lvl1.dd2vtt', dd(1, shift)), file('Keep_Lvl2.dd2vtt', dd(2, shift))]
/** UVTT 物件没有原编号：按坐标和层名比。 */
const shape = (s: Row): Row => { const name = new Map((s.levels as Row[]).map((l) => [l._id, l.name])); const on = (x: Row): unknown => ((x.levels ?? []) as string[]).map((l) => name.get(l)).sort(); return { levels: (s.levels as Row[]).map((l) => l.name).sort(), walls: (s.walls as Row[]).map((w) => JSON.stringify([w.c, on(w)])).sort(), lights: (s.lights as Row[]).map((l) => JSON.stringify([l.x, l.y, on(l)])).sort() } }
async function keep(shift = 0): Promise<{ b: B; A: string; up: string }> { const b = await started(); await put(b, K(shift)); const s = scenes(b)[0]!; return { b, A: s._id, up: (s.levels as Row[]).at(-1)!._id } }
const fresh = async (shift: number): Promise<Row> => shape(scenes((await keep(shift)).b)[0]!)

/** 用户把原图里来源带来的墙全挪走：覆盖成功的话会回到原件。 */
const spoil = (b: B, sid: string): void => b.touch((m) => { for (const w of m.scenes.find((x: Row) => x._id === sid).walls) if (w._id !== id('mywall')) w.c = [9, 9, 99, 99] })
describe('UVTT', () => {
  it('1 拆层、再导覆盖：只换原图', async () => {
    const { b, A, up } = await keep(), B2 = await split(b, A, up), other = whole(b, B2)
    expect.soft((await preview(b, K())).targets).toEqual([A])
    spoil(b, A); await overwrite(b, K())
    expect.soft(whole(b, B2)).toBe(other)
    expect(shape(sceneOf(b, A))).toEqual(await fresh(0))
  }, 30_000)
  it('2 搬进自己的图、再导覆盖：自己的图逐字节不变', async () => {
    const { b, A, up } = await keep(), own = await ownMap(b)
    await move(b, A, up, own)
    const kept = whole(b, own)
    expect.soft((await preview(b, K())).targets).toEqual([A])
    spoil(b, A); await overwrite(b, K())
    expect.soft(whole(b, own)).toBe(kept)
    expect(shape(sceneOf(b, A))).toEqual(await fresh(0))
  }, 30_000)
  it('4 别处的楼层搬进来、再导覆盖：外来楼层和内容都在', async () => {
    const { b, A } = await keep(), own = await ownMap(b), mineLevel = sceneOf(b, own).levels[0]._id
    spare(b, own)
    const at = await move(b, own, mineLevel, A)
    const foreign = (sceneOf(b, A).levels as Row[]).find((l) => l._id === at)!, wall = (sceneOf(b, A).walls as Row[]).find((w) => w._id === id('mywall'))
    spoil(b, A); await overwrite(b, K())
    expect((sceneOf(b, A).levels as Row[]).find((l) => l._id === at)).toEqual(foreign)
    expect((sceneOf(b, A).walls as Row[]).find((w) => w._id === id('mywall'))).toEqual(wall)
  }, 30_000)
  it.each([false, true])('12 两栋编号形状相同的楼、打乱记录顺序（打乱 %s）：只换对的那栋', async (shuffled) => {
    const { b, A } = await keep()
    await put(b, [file('Tower_Lvl1.dd2vtt', dd(3)), file('Tower_Lvl2.dd2vtt', dd(4))])
    const C = scenes(b).find((s) => s._id !== A)!._id
    await alsoData(b, C, A)
    if (shuffled) b.touch((m) => { m.sources.reverse() })
    const kept = whole(b, C)
    expect.soft((await preview(b, K())).targets).toEqual([A])
    spoil(b, A); await overwrite(b, K())
    expect.soft(whole(b, C)).toBe(kept)
    expect(shape(sceneOf(b, A))).toEqual(await fresh(0))
  }, 30_000)
  it('15 只当数据放到自己的图上、再导覆盖：自己的图不变', async () => {
    const { b, A } = await keep(), own = await ownMap(b)
    await alsoData(b, A, own)
    const kept = whole(b, own)
    expect.soft((await preview(b, K())).targets).toEqual([A])
    spoil(b, A); await overwrite(b, K())
    expect.soft(whole(b, own)).toBe(kept)
    expect(shape(sceneOf(b, A))).toEqual(await fresh(0))
  }, 30_000)
})
