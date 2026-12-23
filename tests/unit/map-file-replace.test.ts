// 换成别的文件：原来挂在对象上的东西怎么接过去（P8-rendering 单元 1，规划 §3、§4 的错例表）。
//   一座小城：甲、乙两栋同名住宅，加一座塔、一条路；编号都没有外层 id，属性里 id 从 1 编起，和真实的城镇生成器导出一样。
//   每一例做两遍：只挂笔记；笔记、改名、队伍、正文链接、关联都有。预期按「东西应该还在哪一栋」写，不由被测代码算。
import { describe, expect, it } from 'vitest'
import { carryOver, defaultDecisions, heldObjects, objectFact, planReplace, replaceData, type Decisions, type ItemFacts } from '../../src/core/map/file-replace'
import { readGeoJson } from '../../src/core/map/sources/readers/json'
import { editKey, readSources, type SourceDoc } from '../../src/core/map/sources/records'
import { sourceLayerId } from '../../src/core/map/content/views'
import { instantiateDocs, docsOfMap } from '../../src/core/map/library/docs'

type F = { type: 'Feature'; id?: string; properties: Record<string, unknown>; geometry: { type: string; coordinates: unknown } }
const house = (id: number, name: string, x: number, more: Partial<F> = {}): F => ({ type: 'Feature', properties: { id, type: 'BUILDING', name }, geometry: { type: 'Polygon', coordinates: [[[x, 0], [x + 5, 0], [x + 5, 5], [x, 5], [x, 0]]] }, ...more })
const road = (id: number, x: number): F => ({ type: 'Feature', properties: { id, type: 'EDGE' }, geometry: { type: 'LineString', coordinates: [[x, 10], [x + 9, 12]] } })
const 甲 = house(1, 'Residence', 0), 乙 = house(2, 'Residence', 20), 塔 = house(3, 'Tower', 40), 路 = road(1, 0)
const city = [甲, 乙, 塔, 路]

const S = '11111111-2222-3333-4444-555555555555', use = { as: 'data' as const, scene: 'M', level: 'L1' }
let seq = 0
const newId = (): string => `${String(++seq).padStart(8, '0')}-aaaa-4444-8888-000000000000`
const file = (h: string) => ({ hash: h, name: 'c.json', path: 'c.json', size: 1, mime: 'application/json', asset: `trpg-asset/${h}.json` })
const doc = (id: string, hash: string): SourceDoc => ({ id, reader: 'geojson', entry: 'c.json', deps: [], open: {}, uses: [use], view: {}, name: 'c.json', batch: id, files: [file(hash)] })
const layerOf = (id: string): string => sourceLayerId(id, 'data:M:L1', 'features')
const facts = (list: readonly F[]): ItemFacts[] => { const r = readGeoJson({ type: 'FeatureCollection', features: list as unknown[] }); return r.items.map((i) => ({ key: i.key, kind: i.kind, size: null, objects: r.objects.get(i.key)!.map((o) => objectFact({ id: String(o.id), value: o.value }, 'name', true)) })) }

/** 一份存档：给第 n 个对象挂上东西。full = 全都挂。 */
function world(on: number[], full: boolean): Record<string, unknown> {
  const L = layerOf(S), s = doc(S, 'old')
  if (full) s.edits = Object.fromEntries(on.map((n) => [editKey('features', `#${n}`), { properties: { name: `改名${n}` } }]))
  return {
    scenes: [{ _id: 'M', name: '城', width: 100, height: 100, folder: null, flags: {}, levels: [{ _id: 'L1', name: '一层' }] }], layers: [], folders: [], groups: [],
    positions: full ? [{ who: 'party', scene: 'M', level: 'L1', x: 1, y: 1, at: `${L}/#${on[0]}` }] : [],
    journal: [{ _id: 'n1', name: '笔记', pages: [{ _id: 'p', flags: { 'trpg-assistant': { entries: full ? on.map((n) => `见 {@area 那栋${n}|${L}/#${n}}`) : [] } } }] }],
    noteLinks: on.map((n) => ({ holder: { kind: 'feature', layer: L, feature: `#${n}` }, note: 'n1' })),
    relLinks: full ? on.map((n) => ({ holder: { kind: 'scene', scene: 'M' }, type: 'entity', to: { kind: 'feature', layer: L, feature: `#${n}` } })) : [],
    sources: [s],
  }
}
const src = (w: Record<string, unknown>): SourceDoc => (w.sources as SourceDoc[])[0]!
/** 换一次：choose = 用户在窗口里怎么选（默认全是「先不接」）。 */
function swap(w: Record<string, unknown>, old: readonly F[] | null, neu: readonly F[], hash = 'new', choose: (p: ReturnType<typeof planReplace>) => Decisions = () => ({})) {
  const s = src(w), was = old && facts(old), now = facts(neu), held = heldObjects(w, s, use, (item, id) => was?.find((i) => i.key === item)?.objects.find((o) => o.id === id)?.name)
  const plan = planReplace(held, was, now, s.files[0]!.hash === hash)
  const c = carryOver(s, plan, { ...defaultDecisions(plan), ...choose(plan) }, (item) => new Set(now.find((i) => i.key === item)?.objects.map((o) => o.id) ?? []), (item, id) => was?.find((i) => i.key === item)?.objects.find((o) => o.id === id), () => `lost:${newId()}`)
  const next = doc(newId(), hash)
  const r = replaceData(w, { source: s.id, use: 'data:M:L1' }, [{ ...next, uses: [] }], c, now.map((i) => i.key))
  return { plan, map: r.map as Record<string, unknown>, id: next.id }
}
/** 每一样东西现在指着哪个编号。 */
function where(w: Record<string, unknown>): Record<string, string[]> {
  const L = `${layerOf(src(w).id)}/`, cut = (k: string): string => { expect(k.startsWith(L)).toBe(true); return k.slice(L.length) }
  const text = JSON.stringify(w.journal)
  return {
    笔记: (w.noteLinks as Array<{ holder: { layer: string; feature: string } }>).map((l) => cut(`${l.holder.layer}/${l.holder.feature}`)),
    关联: (w.relLinks as Array<{ to: { layer: string; feature: string } }>).map((l) => cut(`${l.to.layer}/${l.to.feature}`)),
    队伍: (w.positions as Array<{ at: string }>).map((p) => cut(p.at)),
    正文: [...text.matchAll(/\{@area [^|]*\|([^}]+)\}/g)].map((m) => cut(m[1]!)),
    改名: Object.keys(src(w).edits ?? {}).map((k) => (JSON.parse(k) as string[])[1]!),
  }
}
const all = (ids: string[], full: boolean) => (full ? { 笔记: ids, 关联: ids, 队伍: [ids[0]], 正文: ids, 改名: ids } : { 笔记: ids, 关联: [], 队伍: [], 正文: [], 改名: [] })
const lostOf = (w: Record<string, unknown>): Record<string, { name: string }> => src(w).lost ?? {}

for (const full of [false, true]) describe(full ? '笔记、改名、队伍、正文链接、关联都有' : '只挂了笔记，没改过属性', () => {
  it('一字不动：全部接上', () => {
    const r = swap(world([0, 2], full), city, city, 'old')
    expect(r.plan.auto).toHaveLength(2); expect(where(r.map)).toEqual(all(['#0', '#2'], full))
  })
  it('对调两栋同名住宅的次序：每一样都还在原来那栋上', () => {
    const r = swap(world([0, 1], full), city, [乙, 甲, 塔, 路])
    expect(r.plan.choose).toEqual([]); expect(where(r.map)).toEqual(all(['#1', '#0'], full))
  })
  it('前面插一栋、删一栋：其余的跟着走；删掉的变成没接上，名字和东西都在', () => {
    const r = swap(world([0, 1, 2], full), city, [house(9, 'Inn', 80), 甲, 塔, 路])
    expect(where(r.map)).toEqual(all(['#1', 'lost:#1', '#2'], full).笔记.length ? { ...all(['#1', 'lost:#1', '#2'], full), ...(full ? { 改名: expect.arrayContaining(['#1', 'lost:#1', '#2']) } : {}) } : {})
    expect(Object.values(lostOf(r.map))).toMatchObject([{ name: full ? '改名1' : 'Residence', type: 'BUILDING', at: [22.5, 2.5] }])
  })
  it('编号全部重排、形状没变：靠形状接上', () => {
    const again = (f: F, id: number): F => ({ ...f, properties: { ...f.properties, id } })
    const r = swap(world([0, 1], full), city, [again(塔, 1), again(乙, 7), again(甲, 2), 路])
    expect(where(r.map)).toEqual(all(['#2', '#1'], full))
  })
  it('编号没变，那栋的形状和名字都换了：不自动接，列出来让用户选', () => {
    const r = swap(world([0], full), city, [house(1, 'Barn', 60), 乙, 塔, 路])
    expect(r.plan.auto).toEqual([]); expect(r.plan.choose[0]!.candidates.slice(0, 2).map((c) => c.id).sort()).toEqual(['#0', '#1']) // 次序相同的、名字相同的排在最前
    expect(where(r.map)).toEqual(all(['lost:#0'], full))
  })
  it('手动指到另一栋：一样不落全部跟过去', () => {
    const r = swap(world([0], full), city, [house(1, 'Barn', 60), 乙, 塔, 路], 'new', (p) => ({ [p.choose[0]!.key]: { to: { item: 'features', id: '#2' } } }))
    expect(where(r.map)).toEqual(all(['#2'], full)); expect(lostOf(r.map)).toEqual({})
  })
  it('连着换两次，两次都丢了 #1：两栋都留着，不互相盖掉', () => {
    const one = swap(world([1], full), city, [甲, 塔, 路], 'v2')
    const w = { ...one.map, noteLinks: [...one.map.noteLinks as unknown[], { holder: { kind: 'feature', layer: layerOf(one.id), feature: '#1' }, note: 'n1' }] }
    const two = swap(w, [甲, 塔, 路], [甲, 路], 'v3')
    const ids = where(two.map).笔记!
    expect(new Set(ids).size).toBe(2); expect(ids[0]).toBe('lost:#1')
    expect(Object.values(lostOf(two.map)).map((l) => l.name).sort()).toEqual([full ? '改名1' : 'Residence', 'Tower'].sort())
  })
  it('新文件里有个对象的编号就叫 lost:#1：当普通对象，和没接上的不混；以后换进来撞上时给没接上的换号', () => {
    const odd = (f: F, id: string): F => ({ ...f, id })
    const named = [odd(甲, 'a'), odd(塔, 'lost:#1'), odd(路, 'r')]
    const r = swap(world([1], full), city, named, 'v2')
    const id = where(r.map).笔记![0]!
    expect(id).not.toBe('lost:#1'); expect(Object.keys(lostOf(r.map))).toEqual([editKey('features', id)])
    // 先丢在前、撞号的文件后换进来
    const first = swap(world([1], full), city, [甲, 塔, 路], 'v2'), then = swap(first.map, [甲, 塔, 路], named, 'v3')
    const moved = where(then.map).笔记![0]!
    expect(moved).not.toBe('lost:#1'); expect(where(then.map)).toEqual(all([moved], full)); expect(Object.keys(lostOf(then.map))).toEqual([editKey('features', moved)])
  })
  it('丢了以后换回原来的文件，再手动指回去：全部回到原来那栋', () => {
    const gone = swap(world([1], full), city, [甲, 塔, 路], 'v2')
    const back = swap(gone.map, [甲, 塔, 路], city, 'old', (p) => { expect(p.choose[0]).toMatchObject({ lost: true }); return { [p.choose[0]!.key]: { to: { item: 'features', id: '#1' } } } })
    expect(where(back.map)).toEqual(all(['#1'], full)); expect(lostOf(back.map)).toEqual({})
  })
  it('有没接上的对象时，整张图放进别的战役（导出导回同一条路）：没接上的还在，还能指', () => {
    const gone = swap(world([1], full), city, [甲, 塔, 路], 'v2')
    const d = instantiateDocs(docsOfMap(gone.map, 'M')!, newId)
    const s = d.sources[0] as unknown as SourceDoc
    expect(Object.keys(s.lost ?? {})).toEqual([editKey('features', 'lost:#1')])
    expect((d.links!.notes[0]!.holder as { layer: string; feature: string })).toEqual({ kind: 'feature', layer: sourceLayerId(s.id, `data:${String(d.scene._id)}:L1`, 'features'), feature: 'lost:#1' })
  })
  it('旧文件的内容读不出来：一个都不自动接', () => {
    const r = swap(world([0, 2], full), null, city)
    expect(r.plan.auto).toEqual([]); expect(where(r.map)).toEqual(all(['lost:#0', 'lost:#2'], full))
  })
})

describe('不会悄悄出错', () => {
  it('两项接到同一个对象：拦住并说明，不是后一个盖掉前一个', () => {
    const barns = [house(1, 'Barn', 60), house(2, 'Shed', 70), 路]
    expect(() => swap(world([0, 1], true), city, barns, 'new', (p) => Object.fromEntries(p.choose.map((c) => [c.key, { to: { item: 'features', id: '#0' } }])))).toThrow(/同一个对象/)
  })
  it('#19 换成 #7 时，#194 不会变成 #74；两个编号互换不会变成同一个', () => {
    const many = Array.from({ length: 200 }, (_, i) => house(i + 1, `楼${i}`, i * 10)), next = [...many]
    ;[next[7], next[19]] = [many[19]!, many[7]!]
    const r = swap(world([19, 194, 7], true), many, next)
    expect(where(r.map)).toEqual({ ...all(['#7', '#194', '#19'], true), 改名: expect.arrayContaining(['#7', '#194', '#19']) })
  })
  it('去掉对它的修改：改名没了，挂着的笔记和关联仍留着', () => {
    const r = swap(world([1], true), city, [甲, 塔, 路], 'v2', (p) => ({ [p.choose[0]!.key]: 'drop' }))
    expect(where(r.map)).toMatchObject({ 笔记: ['lost:#1'], 关联: ['lost:#1'], 改名: [] })
  })
  it('外层 id 是格式写明的身份：形状和名字都变了也接得上；重复的外层 id 不算', () => {
    const id = (f: F, v: string): F => ({ ...f, id: v })
    const r = swap(world([], false), [id(甲, 'x'), id(乙, 'y')], [id(house(5, 'Barn', 70), 'y'), id(house(6, 'Mill', 90), 'x')])
    expect(r.plan.auto).toEqual([])
    const held = [{ key: editKey('features', 'x'), item: 'features', id: 'x', name: 'x', notes: 1, what: [], deleted: false }]
    expect(planReplace(held, facts([id(甲, 'x'), id(乙, 'y')]), facts([id(house(5, 'Barn', 70), 'y'), id(house(6, 'Mill', 90), 'x')])).matched).toEqual({ [held[0]!.key]: 'x' })
  })
  it('存档读回来还认得 lost 表；别处仍用旧文件的那一处不动', () => {
    const w = world([1], true); src(w).uses.push({ as: 'data', scene: 'N' })
    const r = swap(w, city, [甲, 塔, 路], 'v2')
    const { sources, problems } = readSources(r.map)
    expect(problems).toEqual([]); expect(sources.map((s) => s.uses.map((u) => u.scene))).toEqual([['N'], ['M']]); expect(sources[1]!.lost).toBeTruthy()
  })
})
