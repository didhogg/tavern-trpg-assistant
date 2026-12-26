// 总规矩：同一本书，先导哪几张、分几次，最后都和一次导成的一样；用户删过、摆过的照用户的。
import { describe, expect, it } from 'vitest'
import { bookNames, linksDue, outlineOf, planBook, sortsDue, type BookHere, type PlacedMap } from '../../src/core/map/book-plan'

const img = (id: string, areas: string[] = [], over: Record<string, unknown> = {}) => ({ type: 'image', imageType: 'map', id, href: { type: 'internal', path: `${id}.webp` }, mapRegions: areas.map((area) => ({ area })), ...over })
const player = (id: string, main: string) => img(id, [], { imageType: 'mapPlayer', mapParent: { id: main } })
const sec = (id: string, ...entries: unknown[]) => ({ type: 'entries', id, entries })
// 甲、乙都有区块指着 s1（正文地图和战斗地图各画了一遍）；丁只有丙一个上级
const book = (flip = false) => { const two = [img('甲', ['s1', 's2']), img('乙', ['s1'])]; return [sec('ch', ...(flip ? two.reverse() : two), sec('s1', img('陷阱')), sec('s2', img('丙', ['s3']), player('丙玩', '丙')), sec('s3', img('丁')))] }

describe('整本的上下级', () => {
  it('只有一个上级才接；写了两个的不接，候选换先后也一样', () => {
    for (const flip of [false, true]) expect(Object.fromEntries(outlineOf(book(flip)).parent)).toEqual({ 丙: '甲', 丁: '丙' })
  })
  it('绕成圈的都不接', () => {
    expect(outlineOf([sec('ch', sec('a', img('A', ['b'])), sec('b', img('B', ['a'])))]).parent.size).toBe(0)
  })
  it('同一张图片印了两处：一张图，身份用第一处的；两处的上级一起看', () => {
    const o = outlineOf([sec('ch', img('甲', ['s1']), img('乙', ['s2']), sec('s1', img('小1', [], { href: { path: '小.webp' } })), sec('s2', img('小2', [], { href: { path: '小.webp' } })))])
    expect(o.order).toEqual(['甲', '乙', '小1'])
    expect(o.alias.get('小2')).toBe('小1')
    expect(o.parent.has('小1')).toBe(false)
  })
})

const none: BookHere = { scenes: new Map(), known: new Set(), merged: new Set(), noWalls: [] }
const here = (scenes: Record<string, string[]>, more: { known?: string[]; noWalls?: string[] } = {}): BookHere => ({ scenes: new Map(Object.entries(scenes)), known: new Set([...Object.keys(scenes), ...(more.known ?? [])]), merged: new Set(), noWalls: more.noWalls ?? [] })
describe('这次要做什么', () => {
  const o = outlineOf(book()), whole = { whole: true, maps: [] }
  it('整本：缺哪张补哪张；都齐 = 什么都不做', () => {
    expect(planBook(o, none, whole).create).toEqual(o.order)
    expect(planBook(o, here({ 丁: ['x'] }), whole).create).toEqual(['甲', '乙', '陷阱', '丙', '丙玩'])
    expect(planBook(o, here(Object.fromEntries(o.order.filter((k) => !o.players.has(k)).map((k) => [k, [k]])), { known: ['丙玩'] }), whole)).toEqual({ create: [], refill: [], unsure: [], apart: [] })
  })
  it('删掉的图不回来，它的玩家版也不回来；主图有两张时玩家版不乱放、说出来', () => {
    expect(planBook(o, here({}, { known: ['丙'] }), whole).create).not.toContain('丙玩')
    const two = planBook(o, here({ 丙: ['a', 'b'] }), whole)
    expect([two.create.includes('丙玩'), two.unsure]).toEqual([false, ['丙玩']])
  })
  it('先单勾过玩家版：主图这次才来就带上它；主图早在了就不替用户并，说出来', () => {
    expect(planBook(o, here({ 丙玩: ['p'] }), whole).create).toContain('丙玩')
    const old = planBook(o, here({ 丙玩: ['p'], 丙: ['m'] }), whole)
    expect([old.create.includes('丙玩'), old.apart]).toEqual([false, ['丙玩']])
  })
  it('点名再选：照样新建；只补还在的图的墙，玩家版看主图在不在', () => {
    expect(planBook(o, here({ 丙: ['a'] }), { whole: false, maps: ['丙'] })).toEqual({ create: ['丙'], refill: [], unsure: [], apart: [] })
    expect(planBook(o, here({ 丙: ['a'] }, { known: ['丙玩', '丁'], noWalls: ['丙', '丙玩', '丁'] }), whole).refill).toEqual(['丙', '丙玩'])
  })
})

const at = (id: string, key = id, over: Partial<PlacedMap> = {}): PlacedMap => ({ id, key, atlas: 'A', parent: null, ...over })
describe('分几次导的上下级', () => {
  const o = outlineOf(book())
  it('先导一个上级和下级、先导下级再导上级：和一次导的一样', () => {
    const run = (steps: string[][]): Record<string, string> => {
      const maps: PlacedMap[] = []
      for (const s of steps) { maps.push(...s.map((k) => at(k))); for (const [c, p] of linksDue(o, maps, new Set(s))) maps.find((m) => m.id === c)!.parent = p }
      return Object.fromEntries(maps.filter((m) => m.parent).map((m) => [m.id, m.parent!]))
    }
    const mains = o.order.filter((k) => !o.players.has(k)), want = run([mains])
    expect(want).toEqual({ 丙: '甲', 丁: '丙' })
    for (const first of [['甲', '陷阱'], ['陷阱', '乙'], ['丁'], ['丙', '丁'], ['甲']]) expect(run([first, mains.filter((k) => !first.includes(k))])).toEqual(want)
  })
  it('用户挪开的不接回去；已有上级的不动；别的地图集、上级有两张的不接', () => {
    expect(linksDue(o, [at('甲'), at('丙')], new Set())).toEqual([])
    expect(linksDue(o, [at('甲'), at('丙', '丙', { parent: '别处' })], new Set(['甲']))).toEqual([])
    expect(linksDue(o, [at('甲', '甲', { atlas: 'B' }), at('丙')], new Set(['丙']))).toEqual([])
    expect(linksDue(o, [at('甲1', '甲'), at('甲2', '甲'), at('丙')], new Set(['丙']))).toEqual([])
    expect(linksDue(o, [at('甲1', '甲'), at('甲2', '甲'), at('丙')], new Set(['甲2', '丙']))).toEqual([['丙', '甲2']])
  })
})

describe('名字和先后不看先导了哪张', () => {
  it('同名的照书里的先后加（2），不同上级下的不算同名', () => {
    expect([...bookNames([{ key: 'a', name: '船' }, { key: 'b', name: '船' }, { key: 'c', name: '船' }], new Map([['c', 'a']])).values()]).toEqual(['船', '船（2）', '船'])
  })
  it('后来的插回书里的位置；用户自己排过的彼此不动', () => {
    const order = ['a', 'b', 'c', 'd'], run = (old: Array<[string, number]>, fresh: string[]): string => {
      const rows = [...old.map(([id, sort]) => ({ id, key: id, sort })), ...fresh.map((id, i) => ({ id, key: id, sort: 1000 + i }))], due = sortsDue(order, rows, new Set(fresh))
      return rows.map((r) => ({ ...r, sort: due.get(r.id) ?? r.sort })).sort((x, y) => x.sort - y.sort).map((r) => r.id).join('')
    }
    expect(run([['c', 100]], ['a', 'b', 'd'])).toBe('abcd')
    expect(run([['a', 100], ['d', 101]], ['b', 'c'])).toBe('abcd')
    expect(run([['d', 100], ['a', 200]], ['b', 'c'])).toBe('dabc')
  })
})
