/* eslint-disable @typescript-eslint/no-explicit-any -- 原件和存档原样读，不套类型 */
// 单元 3A §5.7「来源归属」：17 条连续操作，走真的 store。预期从原件和操作前状态算，比内容不比条数。
import { readdirSync, readFileSync } from 'node:fs'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { getActivePinia, setActivePinia, type Pinia } from 'pinia'
import { nextTick, watch } from 'vue'
import { bench } from '../helpers/map-bench'
import { useAppStore } from '../../src/stores/app'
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
  if (choose) await looked(b, a, plan)
  return b.map.placePlan(a, plan, { open: false })
}
/** 界面上看过一次预览：确认时交上预览那份计划的印记。 */
async function looked(b: B, a: any, plan: any): Promise<void> { plan.vttSeen = (await b.map.vttBatch(a, plan)).seen }
/** 再导这批文件时，预览认哪张图、能不能覆盖。 */
async function preview(b: B, inputs: In[]): Promise<{ targets: Array<string | null>; blocked: string[] }> {
  mine(b)
  const a = (await b.map.analyzeBatch(inputs as never)).analysis!
  const plan = b.map.buildPlan(a, { mode: 'new', atlas: { id: b.map.atlasList[0]!._id }, parent: null, name: '' } as never)
  plan.vtt = Object.fromEntries(plan.maps.map((m: Row) => [m.key, 'overwrite'])) as never
  const { rows } = await b.map.vttBatch(a, plan)
  await b.map.discardAnalysis(a)
  return { targets: rows.map((r) => r.existing), blocked: rows.flatMap((r) => (r.why ? [r.why] : [])) }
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
  it('19 搬走换了层号、真导出地图包、导进空库、再搬回来：换回原号，能编辑，能覆盖', async () => {
    const { b: old, A: A0 } = await imported({ flat: true }), B0 = await split(old, A0)
    expect((sceneOf(old, B0).levels as Row[])[0]!._id).not.toBe('b')
    expect(uses(old, B0)[0]!.from).toEqual({ instance: uses(old, A0)[0]!.instance, level: 'b' })
    const bytes = await old.map.exportCampaign([A0, B0].map((sid) => ({ id: sid, base: true, notes: true, state: false })))
    const b = await started(), pkg = await b.map.readMapPackage(new File([bytes as Uint8Array<ArrayBuffer>], 'x.trpgsave'))
    await b.map.placeMapPackage(pkg!, [A0, B0])
    const A = idOfName(b, '大厅'), B2 = idOfName(b, '楼上')
    for (const sid of [A, B2]) { await stand(b, sid); for (const [k] of [...b.map.sourceErrors]) await b.map.rebuildSource(k) }
    expect(uses(b, B2)[0]!.from).toEqual({ instance: uses(b, A)[0]!.instance, level: 'b' })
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
    await looked(b, a, plan)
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
    // 四处同号图钉各改各的名字，互相搬完一个都不串
    const said: Array<[string, 'notes', string, string]> = [[A, 'notes', id('pa'), '大厅一层改的'], [C, 'notes', id('pa'), '别馆一层改的'], [A2, 'notes', id('pb'), '大厅二层改的'], [C2, 'notes', id('pb'), '别馆二层改的']]
    for (const [sid, kind, oid, n] of said) await rename(b, sid, kind, oid, n)
    await merge(b, C2, A)
    await merge(b, A2, C)
    // 别人家的层进来：不占原号、带着各自的来历、原来那张图的固定编号不变
    for (const [sid, from] of [[A, ic], [C, ia]] as const) {
      expect((sceneOf(b, sid).levels as Row[]).map((l) => l._id)).not.toContain('b')
      expect(uses(b, sid).filter((u) => u.origin === 'fragment').map((u) => u.from)).toEqual([{ instance: from, level: 'b' }])
    }
    expect([root(A), root(C)]).toEqual([ia, ic])
    expect([await nameOf(b, A, 'notes', id('pa')), await nameOf(b, A, 'notes', id('pb')), await nameOf(b, C, 'notes', id('pa')), await nameOf(b, C, 'notes', id('pb'))]).toEqual(['大厅一层改的', '别馆二层改的', '别馆一层改的', '大厅二层改的'])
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
  it('27 两场景的地图包放两次，各自拆层并回：四张图的固定编号各不相同，改动不串', async () => {
    const b = await started()
    await put(b, [file('two.json', [hall({ flat: true }), hall({ flat: true, key: 'sceneOther000001', name: '别馆' })])])
    const ids = [idOfName(b, '别馆'), idOfName(b, '大厅')], bytes = await b.map.exportCampaign(ids.map((sid) => ({ id: sid, base: true, notes: true, state: false })))
    const c = await started(), sets: string[][] = []
    for (let i = 0; i < 2; i++) { mine(c); const pkg = await c.map.readMapPackage(new File([bytes as Uint8Array<ArrayBuffer>], 'x.trpgsave')); sets.push((await c.map.placeMapPackage(pkg!, ids)).map((r) => r.map)) }
    const all = sets.flat(), inst = (sid: string): string => uses(c, sid).find((u) => u.origin === 'root')!.instance
    expect(new Set(all.map(inst)).size).toBe(4)
    for (const sid of all) { await stand(c, sid); for (const [k] of [...c.map.sourceErrors]) await c.map.rebuildSource(k) }
    const up = new Map<string, string>()
    for (const [i, sid] of all.entries()) { up.set(sid, await split(c, sid, 'b', `楼上${i}`)); await rename(c, up.get(sid)!, 'notes', id('pb'), `第${i}份改的`); expect(uses(c, up.get(sid)!)[0]!.from).toEqual({ instance: inst(sid), level: 'b' }) }
    for (const sid of all) await merge(c, up.get(sid)!, sid)
    for (const [i, sid] of all.entries()) {
      expect((sceneOf(c, sid).levels as Row[]).map((l) => l._id).sort()).toEqual(['a', 'b'])
      expect(await nameOf(c, sid, 'notes', id('pb'))).toBe(`第${i}份改的`)
      expect(uses(c, sid).map((u) => u.origin)).toEqual(['root'])
    }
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
/** UVTT 每次覆盖层号都是新的：拆出去那层记的「原来是哪一层」跟着换（§5.7），除了这一格逐字比。 */
const bar = (b: B, sid: string): string => JSON.stringify(JSON.parse(whole(b, sid)), (k, v) => (k === 'from' ? { instance: v.instance } : v))
describe('UVTT', () => {
  it('1 拆层、再导覆盖：只换原图', async () => {
    const { b, A, up } = await keep(), B2 = await split(b, A, up), other = bar(b, B2)
    expect.soft((await preview(b, K())).targets).toEqual([A])
    spoil(b, A); await overwrite(b, K())
    expect.soft(bar(b, B2)).toBe(other)
    expect(shape(sceneOf(b, A))).toEqual(await fresh(0))
  }, 30_000)
  it('2 搬进自己的图、再导覆盖：自己的图逐字节不变', async () => {
    const { b, A, up } = await keep(), own = await ownMap(b)
    await move(b, A, up, own)
    const kept = bar(b, own)
    expect.soft((await preview(b, K())).targets).toEqual([A])
    spoil(b, A); await overwrite(b, K())
    expect.soft(bar(b, own)).toBe(kept)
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

// ───── §5.9 复议的 7 个反例：先红后绿 ─────
describe('复议反例', () => {
  const OTHER = 'sceneOther000001'
  const two = (o: Parameters<typeof hall>[0] = {}): In[] => [file('two.json', [hall({ flat: true, ...o }), hall({ flat: true, ...o, key: OTHER, name: '别馆' })])]
  const usesOn = (b: B, sid: string): Row[] => (b.raw().sources as Row[]).flatMap((s) => (s.uses as Row[]).filter((u) => u.scene === sid))
  const wallOf = (b: B, sid: string, wid: string): Row | undefined => ((sceneOf(b, sid).walls ?? []) as Row[]).find((w) => w._id === wid)
  it('反例 1 一个文件两个场景、图钉同号：改了乙图的，再拆甲图，乙图的改动一个不少', async () => {
    const b = await started(); await put(b, two())
    const A = idOfName(b, '大厅'), C = idOfName(b, '别馆')
    await rename(b, C, 'notes', id('pb'), '乙图改的'); await rename(b, C, 'drawings', id('db'), '乙图绘图')
    const kept = JSON.stringify(sceneOf(b, C))
    const A2 = await split(b, A)
    expect(await nameOf(b, C, 'notes', id('pb'))).toBe('乙图改的')
    expect(await nameOf(b, C, 'drawings', id('db'))).toBe('乙图绘图')
    expect(await nameOf(b, A2, 'notes', id('pb'))).toBe('图钉b')
    await merge(b, A2, A)
    expect(await nameOf(b, C, 'notes', id('pb'))).toBe('乙图改的')
    expect(JSON.stringify(sceneOf(b, C))).toBe(kept)
  }, 60_000)
  it('反例 2 用户的墙和原件的图钉同号：覆盖后墙还在', async () => {
    const { b, A } = await imported(), own = { _id: id('pa'), c: [3, 3, 33, 33], levels: ['a'] }
    b.touch((m) => { m.scenes.find((s: Row) => s._id === A).walls.push(own) })
    await overwrite(b, H({ shift: 3 }))
    expect(wallOf(b, A, id('pa'))).toEqual(own)
    expect((sceneOf(b, A).notes as Row[]).filter((n) => n._id === id('pa')).map((n) => n.x)).toEqual([113])
  }, 30_000)
  it('反例 3 原件没有楼层表、用户加了一层：覆盖后那层和上面的墙都在', async () => {
    const plain = (d = 0): Row => { const { levels: _l, ...r } = hall({ shift: d, flat: true }); return { ...r, background: { src: 'https://img.test/a.png' }, ...Object.fromEntries(COLS.map((c) => [c, (r[c] as Row[]).map((x) => ({ ...x, levels: [] }))])) } }
    const b = await started(); await put(b, [file('plain.json', plain())])
    const A = idOfName(b, '大厅'), attic = { _id: id('attic'), name: '阁楼', sort: 5, background: { src: 'https://img.test/mine.png' } }, wall = { _id: id('mywall'), c: [1, 1, 2, 2], levels: [attic._id] }
    b.touch((m) => { const s = m.scenes.find((x: Row) => x._id === A); s.levels.push(attic); s.walls.push(wall) })
    await overwrite(b, [file('plain.json', plain(3))])
    expect((sceneOf(b, A).levels as Row[]).find((l) => l._id === attic._id)).toEqual(attic)
    expect(wallOf(b, A, wall._id)).toEqual(wall)
    expect(wallOf(b, A, id('wa'))!.c).toEqual([13, 13, 103, 13])
  }, 30_000)
  it('反例 4 UVTT 原件没有墙灯、用户加了墙和灯：覆盖后都在', async () => {
    const bare = (): In[] => [file('Bare_Lvl1.dd2vtt', { ...dd(1), line_of_sight: [], lights: [] })]
    const b = await started(); await put(b, bare())
    const s = scenes(b)[0]!, wall = { _id: id('mywall'), c: [1, 1, 2, 2], levels: [s.levels[0]._id] }, light = { _id: id('mylight'), x: 3, y: 4 }
    b.touch((m) => { m.scenes[0].walls = [wall]; m.scenes[0].lights = [light] })
    await overwrite(b, bare())
    const after = sceneOf(b, s._id), level = after.levels[0]._id
    expect(after.walls).toEqual([{ ...wall, levels: [level] }])
    expect(after.lights).toEqual([light])
  }, 30_000)
  it('反例 5 原图的二层并进副本，再覆盖副本：撞号先拦下，写明是哪几件，零写入', async () => {
    const { b, A } = await imported({ flat: true })
    await put(b, H({ flat: true }), 'copy')
    const C = scenes(b).find((s) => s._id !== A)!._id
    await split(b, C, 'b', '副本的楼上')
    await merge(b, await split(b, A, 'b', '原图的楼上'), C)
    const before = b.raw(), p = await preview(b, H({ shift: 3, flat: true }))
    expect(p.targets).toEqual([C])
    expect(p.blocked.join()).toMatch(/同编号/)
    expect(p.blocked.join()).toContain('图钉b')
    await expect(put(b, H({ shift: 3, flat: true }), 'overwrite')).rejects.toThrow(/同编号/)
    expect(b.raw()).toEqual(before)
  }, 60_000)
  it('反例 6 两层 UVTT 只更新二层的文件：覆盖后仍是两层，二层是新的', async () => {
    const { b, A } = await keep(), next = [K()[0]!, file('Keep_Lvl2.dd2vtt', dd(2, 3))]
    await overwrite(b, next)
    const fresh = await started(); await put(fresh, next)
    expect(scenes(b)).toHaveLength(1)
    expect(shape(sceneOf(b, A))).toEqual(shape(scenes(fresh)[0]!))
    expect(usesOn(b, A).filter((u) => u.as === 'base')).toHaveLength(2)
  }, 30_000)
  it.each([['甲乙拆', [0, 1, 2]], ['乙甲拆', [1, 0, 2]], ['拆乙甲', [2, 1, 0]]] as const)('反例 7 两场景文件，拆层后三张一起导出（%s）、导进空库：拆出的那张认得回原图', async (_n, order) => {
    const b = await started(); await put(b, two())
    const A = idOfName(b, '大厅'), C = idOfName(b, '别馆'), A2 = await split(b, A)
    await rename(b, A2, 'notes', id('pb'), '拆出后改的')
    const ids = order.map((i) => [A, C, A2][i]!)
    const bytes = await b.map.exportCampaign(ids.map((sid) => ({ id: sid, base: true, notes: true, state: false })))
    const c = await started(), pkg = await c.map.readMapPackage(new File([bytes as Uint8Array<ArrayBuffer>], 'x.trpgsave'))
    await c.map.placeMapPackage(pkg!, ids)
    const [x, y, z] = ['大厅', '别馆', '楼上'].map((n) => idOfName(c, n)) as [string, string, string]
    const inst = (sid: string): string => usesOn(c, sid).find((u) => u.origin === 'root')!.instance
    expect(inst(x)).not.toBe(inst(y))
    expect(usesOn(c, z).find((u) => u.origin === 'fragment')!.from).toEqual({ instance: inst(x), level: 'b' })
    for (const sid of [x, z]) { await stand(c, sid); for (const [k] of [...c.map.sourceErrors]) await c.map.rebuildSource(k) }
    await merge(c, z, x)
    expect((sceneOf(c, x).levels as Row[]).map((l) => l._id).sort()).toEqual(['a', 'b'])
    expect(await nameOf(c, x, 'notes', id('pb'))).toBe('拆出后改的')
    expect(usesOn(c, x).map((u) => u.origin)).toEqual(['root'])
  }, 90_000)
  // ───── 随机连续操作翻出来的（tests/unit/map-ownership-ledger.test.ts），最短的一串 ─────
  it('随机 1 搬进来的外来楼层再搬回去：不给本图自己的来源多开一条记录，图钉和绘图还能改', async () => {
    const b = await started(); await put(b, two())
    const A = idOfName(b, '大厅'), C = idOfName(b, '别馆')
    await split(b, A, 'b', '大厅的二层')
    const there = await move(b, C, 'b', A)
    expect(usesOn(b, A).map((u) => u.origin).sort()).toEqual(['fragment', 'root'])
    await move(b, A, there, C)
    expect(usesOn(b, C).map((u) => u.origin)).toEqual(['root'])
    expect(usesOn(b, A).map((u) => u.origin)).toEqual(['root'])
    await rename(b, C, 'drawings', id('db'), '搬回来改的')
    expect(await nameOf(b, C, 'drawings', id('db'))).toBe('搬回来改的')
  }, 30_000)
  it('随机 2 整个战役搬进空库（原场景号和新图号对调过）、再导覆盖：来源还找得到原件，能改、能再覆盖', async () => {
    const b = await started(); await put(b, two())
    const [A, C] = [idOfName(b, '大厅'), idOfName(b, '别馆')], bytes = await b.map.exportCampaign([A, C].map((sid) => ({ id: sid, base: true, notes: true, state: false })))
    const c = await started(), pkg = await c.map.readMapPackage(new File([bytes as Uint8Array<ArrayBuffer>], 'x.trpgsave'))
    await c.map.placeMapPackage(pkg!, [A, C])
    const x = idOfName(c, '大厅')
    await put(c, H({ shift: 4, flat: true }), 'overwrite')
    expect(usesOn(c, x).map((u) => [u.origin, u.part])).toEqual([['root', 'sceneHall0000001']])
    await rename(c, x, 'notes', id('pa'), '覆盖后改的')
    await overwrite(c, H({ shift: 5, flat: true }))
    expect(contents(sceneOf(c, x))).toEqual(contents(hall({ shift: 5, flat: true })))
  }, 60_000)
  it('随机 3 只有一层的 UVTT 改了墙再覆盖：预览不误报「会去掉」，自己的东西不挪层', async () => {
    const one = (shift = 0): In[] => [file('Shed_Lvl1.dd2vtt', dd(1, shift))]
    const b = await started(); await put(b, one())
    mine(b)
    const a = (await b.map.analyzeBatch(one() as never)).analysis!, plan = b.map.buildPlan(a, { mode: 'new', atlas: { id: b.map.atlasList[0]!._id }, parent: null, name: '' } as never)
    plan.vtt = { [plan.maps[0]!.key]: 'overwrite' } as never
    const p = (await b.map.vttBatch(a, plan)).rows[0]!.plan!
    expect([p.dropped, p.notes, p.blocked]).toEqual([[], [], undefined])
    await b.map.discardAnalysis(a)
  }, 30_000)
  it('随机 4 两层 UVTT 拆走二层、整栋覆盖、删掉新的二层、再把拆走的并回：认得回来，换成现在的层号', async () => {
    const { b, A, up } = await keep(), B2 = await split(b, A, up)
    await overwrite(b, K())
    const now = (sceneOf(b, A).levels as Row[]).at(-1)!._id
    expect(usesOn(b, B2).map((u) => u.from.level)).toEqual([now, now])
    b.touch((m) => { const s = m.scenes.find((q: Row) => q._id === A); s.levels = s.levels.filter((l: Row) => l._id !== now); for (const k of ['walls', 'lights']) s[k] = s[k].filter((q: Row) => !q.levels.includes(now)); m.sources = m.sources.filter((q: Row) => !q.uses.some((u: Row) => u.scene === A && u.level === now)) })
    await merge(b, B2, A)
    expect((sceneOf(b, A).levels as Row[]).map((l) => l._id)).toContain(now)
    expect(usesOn(b, A).every((u) => u.origin === 'root')).toBe(true)
  }, 30_000)
  it('随机 5 拆走二层、覆盖成没有二层的新文件、再把拆走的并回：当外来楼层，不冒充原件的', async () => {
    const { b, A, up } = await keep(), B2 = await split(b, A, up), next = [K()[0]!, file('Keep_Lvl2.dd2vtt', dd(2, 3))]
    await overwrite(b, next)
    expect(usesOn(b, B2).every((u) => u.from === undefined)).toBe(true)
    await merge(b, B2, A)
    expect((sceneOf(b, A).levels as Row[])).toHaveLength(3)
    expect(usesOn(b, A).filter((u) => u.origin === 'fragment').length).toBeGreaterThan(0)
  }, 30_000)

  it('随机 6 自己的楼层都搬走了、只剩搬进来的一层，再整张并走：整图记录不挂到别家的层上，那层仍归原主', async () => {
    const { b, A } = await imported({ flat: true })
    await put(b, [file('other.json', hall({ flat: true, key: OTHER, name: '别馆' }))])
    const C = idOfName(b, '别馆')
    await split(b, C, 'b', '别馆二层'); await split(b, A, 'b', '大厅二层')
    b.touch((m) => { const s = m.scenes.find((q: Row) => q._id === C); for (const k of COLS) for (const x of s[k]) x._id = id(`z${String(x._id).slice(0, 2)}`) }) // 别馆一层换号，免得和大厅一层撞
    spare(b, A)
    const there = await move(b, A, 'a', C)
    await split(b, C, 'a', '别馆一层')
    expect((sceneOf(b, C).levels as Row[]).map((l) => l._id)).toEqual([there])
    await merge(b, C, A)
    expect(usesOn(b, A).map((u) => u.origin)).toEqual(['root'])
    expect((sceneOf(b, A).levels as Row[]).map((l) => l._id)).toContain('a')
    await rename(b, A, 'notes', id('pa'), '回来改的')
    expect(await nameOf(b, A, 'notes', id('pa'))).toBe('回来改的')
  }, 60_000)
  it('随机 7 自己的楼层搬走了、还留着每层都有的东西，再并到别家：拦下写明，零写入', async () => {
    const { levels: _l, ...bare } = hall({ flat: true }), plain = { ...bare, _id: OTHER, name: '平房', background: { src: 'https://img.test/a.png' }, ...Object.fromEntries(COLS.map((k) => [k, []])), notes: [{ _id: id('every'), x: 5, y: 5, text: '到处都有', levels: [] }] }
    const { b, A } = await imported({ flat: true }); await put(b, [file('plain.json', plain)])
    const P = idOfName(b, '平房')
    await rename(b, P, 'notes', id('every'), '改过的名字')
    await move(b, A, 'b', P); await split(b, P, sceneOf(b, P).levels[0]._id, '平房一层')
    const before = b.raw()
    await expect(merge(b, P, A)).rejects.toThrow(/自己的楼层已经搬走了.*到处都有/)
    expect(b.raw()).toEqual(before)
    expect(await nameOf(b, P, 'notes', id('every'))).toBe('改过的名字')
  }, 60_000)
  it('随机 8 拆走二层改名、原图换成没有那个图钉的新文件、去掉新二层再把旧的并回：当外来楼层，改的名字还在', async () => {
    const { b, A } = await imported({ flat: true }), B2 = await split(b, A)
    await rename(b, B2, 'notes', id('pb'), '旧二层改的')
    const next = hall({ flat: true, shift: 3 }); next.notes = next.notes.filter((x: Row) => x._id !== id('pb'))
    await overwrite(b, [file('hall.json', next)])
    b.touch((m) => { const s = m.scenes.find((q: Row) => q._id === A); s.levels = s.levels.filter((l: Row) => l._id !== 'b'); for (const k of COLS) s[k] = s[k].filter((x: Row) => !x.levels.includes('b')) })
    await merge(b, B2, A)
    expect(usesOn(b, A).map((u) => u.origin).sort()).toEqual(['fragment', 'root'])
    expect(await nameOf(b, A, 'notes', id('pb'))).toBe('旧二层改的')
    await rename(b, A, 'notes', id('pb'), '并回后又改')
    expect(await nameOf(b, A, 'notes', id('pb'))).toBe('并回后又改')
  }, 60_000)

  it('源码检查：归属只在 ownership.ts 判断，写身份的地方只有这几处', () => {
    const files = ['src/core/map', 'src/stores'].flatMap((dir) => readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter((f) => /\.(ts|vue)$/.test(f)).map((f) => `${dir}/${f}`)).filter((f) => f !== 'src/core/map/content/ownership.ts')
    const code = (f: string): string => readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '')
    // journal.ts 的 origin 是笔记从哪来，不是来源归属
    expect(files.filter((f) => f !== 'src/core/map/journal.ts' && /\.origin\s*[!=]==\s*'(root|fragment|attachment)'|![\w.]+\.origin\b(?![.!?])|\.instance\b|\.from\??\.(instance|level)\b|origin:\s*'(root|fragment|attachment)'/.test(code(f)))).toEqual([])
    const writes = files.filter((f) => /\b(importedAs|relocated)\(/.test(code(f)))
    expect(writes.sort()).toEqual(['src/core/map/base-combo.ts', 'src/core/map/content/plan-uses.ts', 'src/core/map/file-ops.ts'])
  })
})

// ───── 返工指导 §6：F1～F6 ─────
describe('返工验收', () => {
  const uses = (b: B, sid: string): Row[] => (b.raw().sources as Row[]).flatMap((x) => (x.uses as Row[]).filter((u) => u.scene === sid))
  type Choice = 'skip' | 'copy' | 'overwrite'
  interface Look { a: any; plan: any; rows: Array<{ key: string; target: string | null; repeat: boolean; blocked: string }> }
  /** 走一遍预览：每行按来源文件名给选择，交回每行认到哪张图、为什么不能覆盖，并带上这份预览的印记。 */
  async function view(b: B, inputs: In[], choose: (file: string) => Choice): Promise<Look> {
    mine(b)
    const a = (await b.map.analyzeBatch(inputs as never)).analysis! as any
    const plan = b.map.buildPlan(a, { mode: 'new', atlas: b.map.atlasList[0] ? { id: b.map.atlasList[0]._id } : { name: '测' }, parent: null, name: '' } as never) as any
    plan.maps.sort((x: Row, y: Row) => a.docs.findIndex((d: Row) => d.id === srcOf(plan, x)) - a.docs.findIndex((d: Row) => d.id === srcOf(plan, y)))
    plan.vtt = Object.fromEntries(plan.maps.map((m: Row) => [m.key, choose(a.docs.find((d: Row) => d.id === srcOf(plan, m)).entry)]))
    return { a, plan, rows: await seeing(b, a, plan) }
  }
  const srcOf = (plan: any, m: Row): string => m.fvtt?.source ?? plan.levels.find((l: Row) => l.map.key === m.key && l.uvtt).uvtt
  async function seeing(b: B, a: any, plan: any): Promise<Look['rows']> {
    const got = await b.map.vttBatch(a, plan); plan.vttSeen = got.seen
    return got.rows.map((r) => ({ key: r.map, target: r.existing, repeat: r.repeat, blocked: [r.why, r.clash].filter(Boolean).join('；') }))
  }
  const commit = (b: B, v: Look): Promise<any> => { mine(b); return b.map.placePlan(v.a, v.plan, { open: false }) }
  const filesOn = (b: B, sid: string): string[] => (b.raw().sources as Row[]).filter((s) => s.uses.some((u: Row) => u.scene === sid && u.as === 'data')).map((s) => s.files.find((f: Row) => f.path === s.entry).hash).sort()
  const two = (x: number, name: string): In => file(name, hall({ flat: true, shift: x }))
  const same = (b: B, before: Row): void => expect(b.raw(), '一个字没写').toEqual(before)

  describe.each([['顺', false], ['反', true]] as const)('文件%s序', (_n, back) => {
    const order = (l: In[]): In[] => (back ? [...l].reverse() : l)
    it('F1 两份文件都要覆盖同一张图：两行一起标冲突，直接提交也零写入；一份覆盖一份另存各得其所', async () => {
      const { b, A } = await imported({ flat: true }), before = b.raw()
      const v = await view(b, order([two(10, 'one.json'), two(100, 'two.json')]), () => 'overwrite')
      expect.soft(v.rows.map((r) => [r.target, /只留一份/.test(r.blocked)])).toEqual([[A, true], [A, true]])
      await expect.soft(commit(b, v)).rejects.toThrow(/只留一份/)
      same(b, before)
      const w = await view(b, order([two(10, 'one.json'), two(100, 'two.json')]), (f) => (f === 'two.json' ? 'overwrite' : 'copy'))
      expect(w.rows.every((r) => !r.blocked)).toBe(true)
      await commit(b, w)
      const N = scenes(b).find((s) => s._id !== A)!._id
      expect(contents(sceneOf(b, A)).walls).toEqual(contents(hall({ flat: true, shift: 100 })).walls)
      expect(contents(sceneOf(b, N)).walls).toEqual(contents(hall({ flat: true, shift: 10 })).walls)
      expect(filesOn(b, A)).not.toEqual(filesOn(b, N))
      expect(uses(b, A).filter((u) => u.origin === 'root')).toHaveLength(1)
    }, 60_000)
    it('F2 两栋共用一层：单导只认完整匹配的那栋；一起导各更新各的；只共享一层的不猜', async () => {
      const x = (): In[] => [file('X_Lvl1.dd2vtt', dd(1)), file('X_Lvl2.dd2vtt', dd(2))], y = (): In[] => [file('Y_Lvl1.dd2vtt', dd(1)), file('Y_Lvl2.dd2vtt', dd(3))]
      const b = await started(); await commit(b, await view(b, x(), () => 'copy')); await commit(b, await view(b, y(), () => 'copy'))
      const [X, Y] = [idOfName(b, 'X'), idOfName(b, 'Y')], start = b.raw(), good = [shape(sceneOf(b, X)), shape(sceneOf(b, Y))], keepY = whole(b, Y)
      expect.soft((await view(b, order(x()), () => 'overwrite')).rows.map((r) => [r.target, r.blocked])).toEqual([[X, '']])
      expect.soft((await view(b, order(y()), () => 'overwrite')).rows.map((r) => [r.target, r.blocked])).toEqual([[Y, '']])
      spoil(b, X); await commit(b, await view(b, order(x()), () => 'overwrite'))
      expect.soft([shape(sceneOf(b, X)), whole(b, Y)]).toEqual([good[0], keepY])
      b.load(start); spoil(b, X); spoil(b, Y)
      const v = await view(b, order([...x(), ...y()]), () => 'overwrite')
      expect.soft(v.rows.map((r) => r.blocked)).toEqual(['', ''])
      await commit(b, v)
      expect.soft([shape(sceneOf(b, X)), shape(sceneOf(b, Y))]).toEqual(good)
      for (const sid of [X, Y]) for (const u of uses(b, sid)) if (u.as === 'base') expect.soft((sceneOf(b, sid).levels as Row[]).map((l) => l._id)).toContain(u.level)
      const c = await view(b, order([file('Z_Lvl1.dd2vtt', dd(1)), file('Z_Lvl2.dd2vtt', dd(4))]), () => 'overwrite'), was = b.raw()
      expect.soft(c.rows.map((r) => [r.target, r.repeat, r.blocked !== ''])).toEqual([[null, true, true]])
      await expect.soft(commit(b, c)).rejects.toThrow()
      expect.soft(b.raw()).toEqual(was)
    }, 60_000)
  })
  it('F2 正常能过：只有一栋时，整栋重导改了二层的能更新，仍是两层', async () => {
    const { b, A } = await keep(), next = [K()[0]!, file('Keep_Lvl2.dd2vtt', dd(2, 3))], v = await view(b, next, () => 'overwrite')
    expect(v.rows.map((r) => [r.target, r.blocked])).toEqual([[A, '']])
    await commit(b, v)
    const f = await started(); await put(f, next)
    expect(shape(sceneOf(b, A))).toEqual(shape(scenes(f)[0]!))
  }, 60_000)

  const noPin = (): In[] => { const h = hall({ flat: true, shift: 3 }); h.notes = h.notes.filter((x: Row) => x._id !== id('pb')); return [file('hall.json', h)] }
  const pinOf = (sid: string, oid = id('pb')): never => ({ kind: 'embedded', scene: sid, field: 'notes', id: oid }) as never
  const noteNamed = (b: B, n: string): Row | undefined => (b.raw().journal as Row[]).find((j) => j.name === n)
  it.each([
    ['笔记正文改了', (b: B, n: string) => b.touch((m) => { m.journal.find((j: Row) => j._id === n).pages = [{ _id: 'page000000000001', name: '守夜记', type: 'text', text: { content: '后来写的' } }] })],
    ['笔记标题改了', (b: B, n: string) => b.touch((m) => { m.journal.find((j: Row) => j._id === n).name = '改了名' })],
    ['别处也挂上了', (b: B, n: string, A: string) => b.map.attachScope(pinOf(A, id('pa')), n, 'whole')],
  ])('F3 勾了删笔记，预览以后%s：旧确认作废，改过的一个字不丢；重看以后照新的来', async (_n, change) => {
    const { b, A } = await imported({ flat: true })
    const n = await b.map.createNote({ name: '守夜记' }); b.map.attachScope(pinOf(A), n, 'whole')
    const v = await view(b, noPin(), () => 'overwrite'); v.plan.vttNotes = true
    mine(b); change(b, n, A); await nextTick()
    const later = b.raw()
    await expect.soft(commit(b, v)).rejects.toThrow('又变了')
    expect.soft(b.raw()).toEqual(later)
    b.load(later)
    // 重看，不勾删：只解绑
    const w = await view(b, noPin(), () => 'overwrite'); await commit(b, w)
    expect((b.raw().journal as Row[]).find((j) => j._id === n)).toEqual((later.journal as Row[]).find((j) => j._id === n))
    expect(b.map.heldRowsOf(pinOf(A))).toHaveLength(0)
    // 重看，明确勾删：独占的才删
    b.load(later); const z = await view(b, noPin(), () => 'overwrite'); z.plan.vttNotes = true; await commit(b, z)
    expect(!!(b.raw().journal as Row[]).find((j) => j._id === n)).toBe(_n === '别处也挂上了')
  }, 60_000)
  it('F3 整批：两张图都挂着同一篇，两处一起没了才删；只没一处不删；没变过的勾删能过', async () => {
    const b = await started(), other = (x: Row): In => file('other.json', { ...x, _id: 'sceneOther000001', name: '别馆' })
    await put(b, [...H({ flat: true }), other(hall({ flat: true }))])
    const [A, C] = [idOfName(b, '大厅'), idOfName(b, '别馆')]
    mine(b); const n = await b.map.createNote({ name: '共用' }); b.map.attachScope(pinOf(A), n, 'whole'); b.map.attachScope(pinOf(C), n, 'whole')
    const start = b.raw(), gone = JSON.parse(await noPin()[0]!.file.text())
    const one = await view(b, noPin(), () => 'overwrite'); one.plan.vttNotes = true; await commit(b, one)
    expect(noteNamed(b, '共用')).toBeTruthy(); expect(b.map.heldRowsOf(pinOf(C))).toHaveLength(1)
    b.load(start)
    const both = await view(b, [...noPin(), other(gone)], () => 'overwrite'); both.plan.vttNotes = true; await commit(b, both)
    expect(noteNamed(b, '共用')).toBeUndefined()
  }, 60_000)

  it('F4 原图拆走二层后，自己的墙正好和那段墙同号：搬进原图先拦住；不同集合的同号照搬，覆盖后还在', async () => {
    const { b, A } = await imported({ flat: true }); await split(b, A, 'b')
    const own = await ownMap(b); spare(b, own)
    const L = sceneOf(b, own).levels[0]._id
    b.touch((m) => { m.scenes.find((s: Row) => s._id === own).walls = [{ _id: id('wb'), c: [1, 1, 2, 2], levels: [L] }] })
    const before = b.raw()
    mine(b); expect.soft(b.map.levelMoveImpactOf(own, L, A)).toMatchObject({ ok: false, why: expect.stringContaining('墙') })
    await expect.soft(move(b, own, L, A)).rejects.toThrow(/原件/)
    expect.soft(b.raw()).toEqual(before)
    b.load(before)
    b.touch((m) => { m.scenes.find((s: Row) => s._id === own).walls = [{ _id: id('pb'), c: [1, 1, 2, 2], levels: [L] }] })
    const now = await move(b, own, L, A)
    await overwrite(b, H({ flat: true, shift: 3 }))
    const mineWall = (sceneOf(b, A).walls as Row[]).find((w) => w._id === id('pb'))!
    expect(mineWall).toEqual({ _id: id('pb'), c: [1, 1, 2, 2], levels: [now] })
    expect((sceneOf(b, A).levels as Row[]).map((l) => l.name)).toContain('我的层')
  }, 60_000)

  const pack = async (b: B, ids: string[]): Promise<string[]> => {
    mine(b); const bytes = await b.map.exportCampaign(ids.map((sid) => ({ id: sid, base: true, notes: true, state: false })))
    const pkg = await b.map.readMapPackage(new File([bytes as Uint8Array<ArrayBuffer>], 'x.trpgsave')), refs = (await b.map.placeMapPackage(pkg!, ids)) as Row[]
    for (const r of refs) { await stand(b, r.map); for (const [k] of [...b.map.sourceErrors]) await b.map.rebuildSource(k).catch(() => b.map.rebuildSource(k)) }
    return ids.map((i) => refs.find((r) => r.from === i)!.map)
  }
  it('F5 只复制拆出的那张、放回同一战役再并进原图：当外来楼层，不占原层；真的那层还能并回，两份改名都在', async () => {
    const { b, A } = await imported({ flat: true }), B2 = await split(b, A)
    await rename(b, B2, 'notes', id('pb'), '第一份')
    const [C] = await pack(b, [B2]) as [string]
    await rename(b, C, 'notes', id('pb'), '第二份')
    const start = b.raw()
    await merge(b, C, A)
    expect.soft((sceneOf(b, A).levels as Row[]).map((l) => l._id)).not.toContain('b')
    expect.soft(uses(b, A).map((u) => u.origin).sort()).toEqual(['fragment', 'root'])
    expect.soft(await nameOf(b, A, 'notes', id('pb'))).toBe('第二份')
    expect(await nameOf(b, B2, 'notes', id('pb'))).toBe('第一份')
    const before = b.raw(), v = await view(b, H({ flat: true, shift: 3 }), () => 'overwrite')
    expect.soft(v.rows.map((r) => [r.target, /同编号/.test(r.blocked)])).toEqual([[A, true]])
    await expect.soft(commit(b, v)).rejects.toThrow(/同编号/)
    expect.soft(b.raw()).toEqual(before)
    // 不经过副本：真的那层照样并回原位
    b.load(start); await merge(b, B2, A)
    expect((sceneOf(b, A).levels as Row[]).map((l) => l._id).sort()).toEqual(['a', 'b'])
    expect(await nameOf(b, A, 'notes', id('pb'))).toBe('第一份')
  }, 90_000)
  it('F5 正常能过：原图和拆出的一起复制，新的只回新的原图，和给的先后无关', async () => {
    const { b, A } = await imported({ flat: true }), B2 = await split(b, A), start = b.raw()
    for (const ids of [[A, B2], [B2, A]]) {
      b.load(start)
      const got = await pack(b, ids), [A9, B9] = [got[ids.indexOf(A)]!, got[ids.indexOf(B2)]!], keepA = whole(b, A)
      await merge(b, B9, A9)
      expect((sceneOf(b, A9).levels as Row[]).map((l) => l._id).sort()).toEqual(['a', 'b'])
      expect(uses(b, A9).map((u) => u.origin)).toEqual(['root'])
      expect(whole(b, A)).toBe(keepA)
    }
  }, 90_000)

  it('F6 必须成功：两场景同号，改乙、拆甲挂笔记、搬自己的层进来、并回、只覆盖甲跳过乙；重开还能改，撤销逐字还原', async () => {
    const pair = (x = 0): In[] => [file('two.json', [hall({ flat: true, shift: x }), hall({ flat: true, shift: x, key: 'sceneOther000001', name: '别馆' })])]
    const b = await started(); await put(b, pair())
    const [A, C] = [idOfName(b, '大厅'), idOfName(b, '别馆')]
    await rename(b, C, 'notes', id('pb'), '乙改的'); const keyC = await keyOf(b, C, 'notes', id('pb'))
    const A2 = await split(b, A); mine(b)
    const n = await b.map.createNote({ name: '二层的笔记' }); b.map.attachScope(pinOf(A2), n, 'whole')
    const own = await ownMap(b); spare(b, own); const L = await move(b, own, sceneOf(b, own).levels[0]._id, A)
    await merge(b, A2, A)
    const v = await view(b, pair(3), () => 'overwrite')
    v.plan.vtt = Object.fromEntries(v.plan.maps.map((m: Row) => [m.key, m.name === '大厅' ? 'overwrite' : 'skip'])); await seeing(b, v.a, v.plan)
    const before = b.raw(), undo = b.map.beforeImport()
    await commit(b, v)
    const after = b.raw(); undo.rollback(); expect(b.raw()).toEqual(before); b.load(after)
    expect(await nameOf(b, C, 'notes', id('pb'))).toBe('乙改的')
    expect(await keyOf(b, C, 'notes', id('pb'))).toBe(keyC)
    expect((sceneOf(b, A).walls as Row[]).find((w) => w._id === id('mywall'))).toEqual({ _id: id('mywall'), c: [1, 1, 2, 2], levels: [L] })
    expect(b.map.heldRowsOf(pinOf(A))).toHaveLength(1)
    await rename(b, A, 'notes', id('pb'), '重开后改的'); expect(await nameOf(b, A, 'notes', id('pb'))).toBe('重开后改的')
  }, 90_000)

  // ───── 同一条链上另外要守的 ─────
  it('混着地图包一起导：包里新放进来的同源副本不抢目标，覆盖的还是预览里那张', async () => {
    const { b, A } = await imported({ flat: true }), bytes = await b.map.exportCampaign([{ id: A, base: true, notes: true, state: false }])
    const pkg = (await b.map.readMapPackage(new File([bytes as Uint8Array<ArrayBuffer>], 'x.trpgsave')))!, v = await view(b, H({ flat: true, shift: 3 }), () => 'overwrite')
    mine(b); const r = await b.map.placeAll({ packages: [{ pkg, ids: [A] }], files: { analysis: v.a, plan: v.plan } })
    expect(contents(sceneOf(b, A)).walls).toEqual(contents(hall({ flat: true, shift: 3 })).walls)
    expect(contents(sceneOf(b, r.maps[0]!.map)).walls).toEqual(contents(hall({ flat: true })).walls)
  }, 60_000)
  it('混着地图包、预览过期：包也不写，一个字不动', async () => {
    const { b, A } = await imported({ flat: true }), bytes = await b.map.exportCampaign([{ id: A, base: true, notes: true, state: false }])
    const pkg = (await b.map.readMapPackage(new File([bytes as Uint8Array<ArrayBuffer>], 'x.trpgsave')))!, v = await view(b, H({ flat: true, shift: 3 }), () => 'overwrite')
    b.touch((m) => { m.scenes[0].walls[0].c = [7, 7, 8, 8] }); const before = b.raw()
    mine(b); await expect(b.map.placeAll({ packages: [{ pkg, ids: [A] }], files: { analysis: v.a, plan: v.plan } })).rejects.toThrow('又变了')
    same(b, before)
  }, 60_000)
  /** 官方小窗（外部边界）第 n 次建图时先做 act。 */
  const atKernel = (b: B, n: number, act: () => void): void => {
    mine(b); const k = (useAppStore().svc() as any).backend.kernel, real = k.session; let i = 0
    vi.spyOn(k, 'session').mockImplementation(async (...x: unknown[]) => { const got = await real(...x); return { session: { call: async (cmd: string, op: Row) => { if (cmd === 'mapScene' && op.kind === 'create' && ++i === n) act(); return got.session.call(cmd, op) } } } })
  }
  it('第二张没建成：整批退回，内外两层都不留半套；写的时候别处改的留住；改好了能重来', async () => {
    const pair = (x: number): In[] => [two(x, 'one.json'), file('other.json', hall({ flat: true, shift: x, key: 'sceneOther000001', name: '别馆' }))]
    const b = await started(); await put(b, pair(0)); const own = await ownMap(b)
    const v = await view(b, pair(5), () => 'overwrite'), before = b.raw(), blobs = await b.blobs()
    atKernel(b, 2, () => { b.touch((m) => { m.scenes.find((s: Row) => s._id === own).walls[0].c = [5, 5, 6, 6]; m.journal.push({ _id: id('during'), name: '期间写的', pages: [], sort: 0 }) }); throw new Error('小窗没响应') })
    mine(b); await expect(b.map.tracked(() => b.map.placeAll({ packages: [], files: { analysis: v.a, plan: v.plan } }))).rejects.toThrow('小窗没响应')
    const now = b.raw(), want = structuredClone(before); want.scenes.find((s: Row) => s._id === own).walls[0].c = [5, 5, 6, 6]; want.journal.push({ _id: id('during'), name: '期间写的', pages: [], sort: 0 })
    expect(now).toEqual(want); expect(await b.blobs()).toEqual(blobs)
    const again = await view(b, pair(5), () => 'overwrite'); await commit(b, again)
    for (const n of ['大厅', '别馆']) expect(contents(sceneOf(b, idOfName(b, n))).walls).toEqual(contents(hall({ flat: true, shift: 5 })).walls)
  }, 60_000)
  it('写到一半别处改了要覆盖的那张：停下整批退回，后改的留着', async () => {
    const { b, A } = await imported({ flat: true }), v = await view(b, H({ flat: true, shift: 3 }), () => 'overwrite'), want = b.raw()
    atKernel(b, 1, () => b.touch((m) => { m.scenes.find((s: Row) => s._id === A).walls[0].c = [7, 7, 8, 8] }))
    want.scenes[0].walls[0].c = [7, 7, 8, 8]
    mine(b); await expect(b.map.tracked(() => b.map.placeAll({ packages: [], files: { analysis: v.a, plan: v.plan } }))).rejects.toThrow('又变了')
    expect(b.raw()).toEqual(want)
  }, 60_000)
  it('同一批提交两次：第二次拒绝，不再多一张', async () => {
    const { b } = await imported({ flat: true }), v = await view(b, H({ flat: true, shift: 3 }), () => 'copy')
    await commit(b, v); const before = b.raw()
    await expect(commit(b, v)).rejects.toThrow(/已经导入过/); same(b, before)
  }, 30_000)
  it('UVTT 只给其中一层：认得导过，不给覆盖，跳过零写入，另存能进；给全了又多一层：能覆盖，写明多了哪层', async () => {
    const { b, A } = await keep(), before = b.raw(), part = await view(b, [K()[1]!], () => 'overwrite')
    expect(part.rows.map((r) => [r.target, r.repeat, /一部分文件/.test(r.blocked)])).toEqual([[A, true, true]])
    await expect(commit(b, part)).rejects.toThrow(/一部分文件/); same(b, before)
    await commit(b, await view(b, [K()[1]!], () => 'skip')); same(b, before)
    await commit(b, await view(b, [K()[1]!], () => 'copy')); expect(scenes(b)).toHaveLength(2)
    b.load(before)
    const v = await view(b, [...K(), file('Keep_Lvl3.dd2vtt', dd(3))], () => 'overwrite')
    expect((await b.map.vttBatch(v.a, v.plan)).rows[0]!.plan!.notes).toEqual(['会多出：第 3 层'])
    await commit(b, v); expect(sceneOf(b, A).levels).toHaveLength(3)
  }, 60_000)
  it('有一行分不清、跳过了：别的照样导进来，分不清的那张不新建、不乱接', async () => {
    const b = await started()
    await commit(b, await view(b, [file('X_Lvl1.dd2vtt', dd(1)), file('X_Lvl2.dd2vtt', dd(2))], () => 'copy')); await commit(b, await view(b, [file('Y_Lvl1.dd2vtt', dd(1)), file('Y_Lvl2.dd2vtt', dd(3))], () => 'copy'))
    const keptX = whole(b, idOfName(b, 'X')), v = await view(b, [file('Z_Lvl1.dd2vtt', dd(1)), file('Z_Lvl2.dd2vtt', dd(4)), ...H({ flat: true })], (f) => (f === 'hall.json' ? 'copy' : 'skip'))
    expect(v.rows.filter((r) => r.repeat).map((r) => r.target)).toEqual([null])
    await commit(b, v)
    expect(scenes(b).map((s) => s.name).sort()).toEqual(['X', 'Y', '大厅']); expect(whole(b, idOfName(b, 'X'))).toBe(keptX)
  }, 60_000)
  it('场景编号一样、来自两个不同的包：不按最近的猜，跳过时说明没接上；同一个包的那张认得准', async () => {
    const { b, A } = await imported({ flat: true }); await put(b, H({ flat: true }), 'copy')
    const N = scenes(b).find((s) => s._id !== A)!._id
    b.touch((m) => { for (const s of m.sources) s.package = { id: s.uses[0].scene === A ? 'pack-a' : 'pack-b' } })
    const both = (): In[] => [file('two.json', [hall({ flat: true, shift: 3 }), hall({ flat: true, key: 'sceneOther000001', name: '别馆' })])]
    const v = await view(b, both(), () => 'skip'), row = v.rows.find((r) => r.repeat)!
    expect([row.target, row.blocked]).toEqual([null, expect.stringContaining('不同的包')])
    const kept = [whole(b, A), whole(b, N)]; mine(b)
    const res = await commit(b, v)
    expect(res.problems.join()).toMatch(/「大厅」跳过了.*没有接上/)
    expect([scenes(b).map((s) => s.name).sort(), whole(b, A), whole(b, N)]).toEqual([['别馆', '大厅', '大厅'], ...kept])
    // 这次的文件写着包编号：只认同一个包的，哪怕另一张更晚导入
    mine(b); const a = (await b.map.analyzeBatch(H({ flat: true, shift: 3 }) as never)).analysis! as any; a.docs[0].package = { id: 'pack-a' }
    const plan = b.map.buildPlan(a, { mode: 'new', atlas: { id: b.map.atlasList[0]!._id }, parent: null, name: '' } as never)
    expect((await b.map.vttBatch(a, plan)).rows.map((r) => [r.existing, r.why])).toEqual([[A, undefined]])
  }, 60_000)
  it('只挂一页的笔记：两张图各挂不同页，只去掉没了的那页；挂同一页、只没一处的留着', async () => {
    const b = await started(), other = file('other.json', hall({ flat: true, key: 'sceneOther000001', name: '别馆' })); await put(b, [...H({ flat: true }), other])
    const [A, C] = [idOfName(b, '大厅'), idOfName(b, '别馆')], n = id('book')
    const page = (k: string): Row => ({ _id: id(k), name: k, type: 'text', text: { content: k } })
    const start = (pages: [string, string]): void => b.touch((m) => { m.journal = [{ _id: n, name: '两页', pages: [page('p1'), page('p2')], sort: 0 }]; m.noteLinks = [[A, pages[0]], [C, pages[1]]].map(([s, p]) => ({ holder: { kind: 'embedded', scene: s, field: 'notes', id: id('pb') }, note: n, page: id(p!) })) })
    const base = b.raw()
    for (const [pages, left] of [[['p1', 'p2'], ['p2']], [['p1', 'p1'], ['p1', 'p2']]] as Array<[[string, string], string[]]>) {
      b.load(base); start(pages)
      const v = await view(b, noPin(), () => 'overwrite'); v.plan.vttNotes = true; await commit(b, v)
      expect((b.raw().journal as Row[])[0]!.pages.map((p: Row) => p.name)).toEqual(left)
    }
  }, 60_000)

  // ───── 返工指导 §7：最后三处 ─────
  /** 导入走到某一步时，在下一次微任务里做一件别处的事（只做一次）。 */
  const atStep = (b: B, step: string, act: () => unknown): Promise<unknown> => new Promise((ok, no) => {
    mine(b); const off = watch(() => b.map.importStep?.step, (s) => { if (s !== step) return; off(); queueMicrotask(() => { mine(b); Promise.resolve(act()).then(ok, no) }) }, { flush: 'sync' })
  })
  const rename2 = (b: B, ids: string[]): (() => void) => () => { for (const [i, n] of ids.entries()) b.map.renameNoteAt(n, `等待时改的${i}`) }
  it('R1 预览以后、开写以前别处改了笔记：旧确认拒绝，两篇的新标题和挂接都在，和改完那一刻一字不差；没多出撤销', async () => {
    const { b, A } = await imported({ flat: true }), own = await ownMap(b)
    const n = await b.map.createNote({ name: '守夜记' }), alone = await b.map.createNote({ name: '不相干的' }); b.map.attachScope(pinOf(A), n, 'whole')
    const v = await view(b, noPin(), () => 'overwrite'); v.plan.vttNotes = true
    let later!: Row; const toasts = useToastStore().toasts.length
    const edit = atStep(b, '准备', () => { rename2(b, [n, alone])(); b.touch((m) => { m.scenes.find((s: Row) => s._id === own).walls[0].c = [5, 5, 6, 6] }); later = b.raw() })
    await expect(b.map.tracked(() => b.map.placeAll({ packages: [], files: { analysis: v.a, plan: v.plan } }))).rejects.toThrow('又变了')
    await edit
    expect(b.raw()).toEqual(later)
    expect((b.raw().journal as Row[]).map((j) => j.name)).toEqual(['等待时改的0', '等待时改的1'])
    expect(b.map.heldRowsOf(pinOf(A))).toHaveLength(1); expect(useToastStore().toasts).toHaveLength(toasts)
  }, 60_000)
  it('R1 混着地图包、准备时别处改了：包退掉，别处改的留住', async () => {
    const { b, A } = await imported({ flat: true }), bytes = await b.map.exportCampaign([{ id: A, base: true, notes: true, state: false }]), n = await b.map.createNote({ name: '守夜记' }); b.map.attachScope(pinOf(A), n, 'whole')
    const pkg = (await b.map.readMapPackage(new File([bytes as Uint8Array<ArrayBuffer>], 'x.trpgsave')))!, v = await view(b, noPin(), () => 'overwrite')
    // 只改名、不导入应该是什么样：先真改一次记下来，再放回去
    const start = b.raw(); rename2(b, [n])(); const want = b.raw(); b.load(start)
    const edit = atStep(b, '准备', rename2(b, [n]))
    await expect(b.map.tracked(() => b.map.placeAll({ packages: [{ pkg, ids: [A] }], files: { analysis: v.a, plan: v.plan } }))).rejects.toThrow('又变了')
    await edit; expect(b.raw()).toEqual(want)
  }, 60_000)
  it('R1 正常能过：另存期间别处改了另一张图，真的撤销后副本没了，那处改动还在', async () => {
    const { b } = await imported({ flat: true }), own = await ownMap(b), v = await view(b, H({ flat: true, shift: 3 }), () => 'copy'), want = b.raw()
    want.scenes.find((s: Row) => s._id === own).walls[0].c = [5, 5, 6, 6]
    const edit = atStep(b, '准备', () => b.touch((m) => { m.scenes.find((s: Row) => s._id === own).walls[0].c = [5, 5, 6, 6] }))
    const back = await b.map.tracked(() => b.map.placeAll({ packages: [], files: { analysis: v.a, plan: v.plan } })); await edit
    expect(scenes(b)).toHaveLength(3); mine(b); back!()
    expect(b.raw()).toEqual(want)
  }, 60_000)

  /** 两层同名「大厅层」，各放一段墙；bottoms = 层底高度（null = 原件没写）。 */
  const twins = (ids: [string, string], bottoms: [number, number] | null, back = false, x = 0): In[] => {
    const levels = ids.map((k, i) => ({ _id: k, name: '同名层', ...(bottoms ? { elevation: { bottom: bottoms[i], top: bottoms[i]! + 10 } } : {}) }))
    return [file('twins.json', { ...hall({ flat: true }), name: '同名楼', levels: back ? levels.reverse() : levels, walls: ids.map((k, i) => ({ _id: id(`w${i}`), c: [i + x, 0, 9, 0], levels: [k] })), lights: [], tiles: [], notes: [], drawings: [] })]
  }
  it.each([['正序', false], ['反序', true]] as const)('R2 两层同名、新文件换了层号（%s）：不看先后，自己的墙留在底高 0 那层，预览写明去向，和落盘一样', async (_n, back) => {
    const b = await started(); await put(b, twins(['a', 'b'], [0, 20])); const A = idOfName(b, '同名楼')
    b.touch((m) => { m.scenes[0].walls.push({ _id: id('mywall'), c: [1, 1, 2, 2], levels: ['a'] }) })
    const v = await view(b, twins(['xa', 'xb'], [0, 20], back, 5), () => 'overwrite'), plan = (await b.map.vttBatch(v.a, v.plan)).rows[0]!.plan!
    expect([plan.blocked, plan.levels.get('a'), plan.levels.get('b')]).toEqual([undefined, 'xa', 'xb'])
    expect(plan.notes.filter((x) => /去掉/.test(x)).join()).toMatch(/底高 0.*1 件.*底高 0/)
    await commit(b, v)
    const s = sceneOf(b, A)
    expect(s.levels.map((l: Row) => [l._id, l.elevation.bottom]).sort()).toEqual([['xa', 0], ['xb', 20]])
    expect((s.walls as Row[]).map((w) => [w._id, w.c, w.levels]).sort()).toEqual([[id('mywall'), [1, 1, 2, 2], ['xa']], [id('w0'), [5, 0, 9, 0], ['xa']], [id('w1'), [6, 0, 9, 0], ['xb']]])
  }, 30_000)
  it('R2 同名又没写高度（或一样近）：上面有自己的东西就拦下写明、零写入，另存能进；上面没有自己的东西照常覆盖；编号没变的照常配对', async () => {
    const b = await started(); await put(b, twins(['a', 'b'], null)); const A = idOfName(b, '同名楼'), clean = b.raw()
    b.touch((m) => { m.scenes[0].walls.push({ _id: id('mywall'), c: [1, 1, 2, 2], levels: ['a'] }) }); const before = b.raw()
    const v = await view(b, twins(['xa', 'xb'], null), () => 'overwrite')
    expect(v.rows[0]!.blocked).toMatch(/分不清.*同名层/); await expect(commit(b, v)).rejects.toThrow(/分不清/); same(b, before)
    await commit(b, await view(b, twins(['a', 'b'], null, true, 5), () => 'overwrite'))
    expect((sceneOf(b, A).walls as Row[]).find((w) => w._id === id('mywall'))!.levels).toEqual(['a'])
    b.load(before); await commit(b, await view(b, twins(['xa', 'xb'], null), () => 'copy')); expect(scenes(b)).toHaveLength(2)
    b.load(clean); await commit(b, await view(b, twins(['xa', 'xb'], null), () => 'overwrite')); expect(sceneOf(b, A).levels.map((l: Row) => l._id).sort()).toEqual(['xa', 'xb'])
    // 高度写了，但两层一样近
    const c = await started(); await put(c, twins(['a', 'b'], [10, 50])); c.touch((m) => { m.scenes[0].walls.push({ _id: id('mywall'), c: [1, 1, 2, 2], levels: ['a'] }) })
    expect((await view(c, twins(['xa', 'xb'], [0, 20]), () => 'overwrite')).rows[0]!.blocked).toMatch(/分不清/)
  }, 60_000)

  it.each([['直接提交', false], ['界面那条路', true]] as const)('R3 同一批还没写完又提交一次（%s）：只写一份，另一次明确拒绝，不退掉第一份', async (_n, ui) => {
    const { b } = await imported({ flat: true }), v = await view(b, H({ flat: true, shift: 3 }), () => 'copy'), had = (b.raw().sources as Row[]).length
    const go = (): Promise<unknown> => { mine(b); return ui ? b.map.tracked(() => b.map.placeAll({ packages: [], files: { analysis: v.a, plan: v.plan } })) : b.map.placePlan(v.a, v.plan, { open: false }) }
    const got = await Promise.allSettled([go(), go()])
    expect(got.map((r) => r.status)).toEqual(['fulfilled', 'rejected']); expect(String((got[1] as PromiseRejectedResult).reason)).toMatch(/正在导入/)
    expect(scenes(b)).toHaveLength(2); expect((b.raw().sources as Row[]).length).toBe(had + 1)
    await expect(go()).rejects.toThrow(/已经导入过/)
  }, 60_000)
  it('R3 混着地图包、写到一半又提交一次：第一份完整，包也只进一份；失败后放开，还能重试', async () => {
    const { b, A } = await imported({ flat: true }), bytes = await b.map.exportCampaign([{ id: A, base: true, notes: true, state: false }]), pkg = (await b.map.readMapPackage(new File([bytes as Uint8Array<ArrayBuffer>], 'x.trpgsave')))!
    const v = await view(b, H({ flat: true, shift: 3 }), () => 'copy'), go = (): Promise<unknown> => { mine(b); return b.map.tracked(() => b.map.placeAll({ packages: [{ pkg, ids: [A] }], files: { analysis: v.a, plan: v.plan } })) }
    atKernel(b, 1, () => { throw new Error('小窗没响应') }); const before = b.raw()
    await expect(go()).rejects.toThrow('小窗没响应'); same(b, before)
    let second!: Promise<unknown>; const again = atStep(b, '建地图', () => { second = go(); return second.catch((e: Error) => e.message) })
    await go(); expect(await again).toMatch(/正在导入/)
    expect(scenes(b)).toHaveLength(3)
  }, 60_000)
})
