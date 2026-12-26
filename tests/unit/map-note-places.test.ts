// 单元 2 §2.1：左栏【笔记】自动那几组怎么排。图、文件夹、谁放在哪都是手写的，期望的样子照稿 §5.3.2 手写。
import { describe, expect, it } from 'vitest'
import { featureHolder, folderPathOf, pinKey, placeNotes, type PlaceInput, type PlaceNode } from '../../src/core/map/note-places'
import { parseKey, refKey, type HolderRef } from '../../src/core/map/refs'

const folder = (id: string, up: string | null, sort: number) => ({ _id: id, name: id, type: 'Scene', folder: up, sort })
const scene = (id: string, at: string | null, sort: number, up?: string) => ({ _id: id, name: id, folder: at, sort, flags: { 'trpg-assistant': up ? { parent: up } : {} } })
const view = { folders: [folder('冒险', null, 200), folder('第一章', '冒险', 100), folder('剑湾', null, 100), { _id: 'J', name: '笔记夹', type: 'JournalEntry', folder: null, sort: 0 }], scenes: [scene('野外', '剑湾', 200), scene('深水城', '剑湾', 100), scene('酒馆', '剑湾', 100, '深水城'), scene('矿洞', '第一章', 100), scene('散图', null, 100), scene('没笔记的图', '剑湾', 50)], problems: [] } as unknown as PlaceInput['view']
const NAMES: Record<string, [string, number]> = { 'L/北区': ['北区', 0], 'L/码头': ['码头', 1], 'P/塔': ['旧塔', 1e6], 'P/井': ['水井', 1e6 + 1], 'P/暗门': ['暗门', 1e6 + 2] }
const AREAS: Record<string, string[] | null> = { 'P/塔': ['L/北区', 'L/码头'], 'P/井': ['L/北区', 'L/没名字'], 'L/码头': ['L/北区'] }
const sc = (s: string): HolderRef => ({ kind: 'scene', scene: s }), n = (...l: string[]) => l.map((note) => ({ note, page: null as string | null }))
const make = (held: PlaceInput['held'], more: Partial<PlaceInput> = {}): PlaceInput => ({
  view, order: 'manual', held, pins: [], sceneOf: (l) => (l === 'L' || l === 'P' ? '深水城' : null),
  thing: (key) => { const k = parseKey(key) as HolderRef; if (k.kind === 'scene') return { name: k.scene, rank: 0 }; if (k.kind === 'feature') { const t = NAMES[`${k.layer}/${k.feature}`]; return t ? { name: t[0], rank: t[1] } : null } if (k.kind === 'actor') return k.actor === '藏' ? null : { name: k.actor, rank: k.actor === '乙' ? 0 : 1 }; if (k.kind === 'item') return { name: k.item, rank: 0, hint: k.actor }; return k.kind === 'entry' ? { name: k.hash, rank: 0, hint: '怪物' } : { name: k.id, rank: 0 } },
  area: (k) => { const t = NAMES[k]; return t ? { name: t[0], rank: t[1] } : null },
  areas: (key) => { const k = parseKey(key) as HolderRef; return k.kind === 'feature' ? AREAS[`${k.layer}/${k.feature}`] ?? [] : k.kind === 'embedded' && k.id === '钉' ? ['L/北区'] : [] }, ...more,
})
const draw = (l: readonly PlaceNode[], d = 0): string[] => l.flatMap((x) => [`${'  '.repeat(d)}${x.name} ${x.count}${x.pending ? ' …' : ''}${x.hint ? ` (${x.hint})` : ''}`, ...x.notes.map((y) => `${'  '.repeat(d + 1)}- ${y.note}${y.page ? `/${y.page}` : ''}`), ...draw(x.kids, d + 1)])

describe('地图这一组', () => {
  it('地图集 › 章节 › 地图 › 区域 › 地点；子地图在上级地图下面、排在最后；只列有笔记的和它们的上级', () => {
    const g = placeNotes(make([{ holder: sc('酒馆'), notes: n('酒馆一') }, { holder: featureHolder('P/井'), notes: n('井一') }, { holder: featureHolder('P/塔'), notes: n('塔一', '塔二') }, { holder: sc('深水城'), notes: n('城一') }, { holder: sc('矿洞'), notes: n('矿一') }, { holder: sc('散图'), notes: n('散一') }, { holder: featureHolder('P/暗门'), notes: n('门一') }]))
    expect(draw(g.maps)).toEqual(['剑湾 6', '  深水城 6', '    - 城一', '    北区 3', '      码头 2', '        旧塔 2', '          - 塔一', '          - 塔二', '      水井 1', '        - 井一', '    暗门 1', '      - 门一', '    酒馆 1', '      - 酒馆一', '冒险 1', '  第一章 1', '    矿洞 1', '      - 矿一', '没有归进地图集 1', '  散图 1', '    - 散一'])
    expect([g.people, g.items, g.entries]).toEqual([[], [], []])
  })
  it('写在区域自己身上的、排在它里面的，都在同一行下面；谁先谁后交进来都一样', () => {
    const held: PlaceInput['held'] = [{ holder: featureHolder('P/塔'), notes: n('塔一') }, { holder: featureHolder('L/码头'), notes: n('码头一') }], want = ['剑湾 2', '  深水城 2', '    北区 2', '      码头 2', '        - 码头一', '        旧塔 1', '          - 塔一']
    expect(draw(placeNotes(make(held)).maps)).toEqual(want); expect(draw(placeNotes(make([...held].reverse())).maps)).toEqual(want)
  })
  it('图钉带着自己的区块：不把自己排成自己的上级，一个地点一行；别的图钉照样排在它里面', () => {
    const areas = (key: string): string[] => { const k = parseKey(key) as HolderRef; return k.kind === 'feature' ? (k.feature === '塔' ? ['P/塔'] : ['P/塔', 'P/井']) : [] }
    const held: PlaceInput['held'] = [{ holder: featureHolder('P/井'), notes: n('井一') }, { holder: featureHolder('P/塔'), notes: n('塔一') }], want = ['剑湾 2', '  深水城 2', '    旧塔 2', '      - 塔一', '      水井 1', '        - 井一']
    expect(draw(placeNotes(make(held, { areas })).maps)).toEqual(want)
  })
  it('来源带来的图钉（持有者是场景里那一件）带着自己的区块：仍是一行，别的照样排在它里面', () => {
    const spot = (id: string): HolderRef => ({ kind: 'embedded', scene: '深水城', field: 'notes', id })
    const areas = (key: string): string[] => ((parseKey(key) as { id: string }).id === '塔' ? ['P/塔'] : ['P/塔', 'P/井']), thing = (key: string) => { const h = parseKey(key) as { kind: string; id: string; scene: string }, t = NAMES[`P/${h.id}`]; if (!t) return { name: h.scene, rank: 0 }; return { name: t[0], rank: t[1] } }
    const held: PlaceInput['held'] = [{ holder: spot('井'), notes: n('井一') }, { holder: spot('塔'), notes: n('塔一') }]
    expect(draw(placeNotes(make(held, { areas, thing, keyOf: (a) => refKey(spot(a.slice(2))) })).maps)).toEqual(['剑湾 2', '  深水城 2', '    旧塔 2', '      - 塔一', '      水井 1', '        - 井一'])
  })
  it('一篇放在两个地方：两处都在，篇数只数一次；图钉那篇直接排在图钉所在的区域下面', () => {
    const g = placeNotes(make([{ holder: featureHolder('P/塔'), notes: n('同一篇') }, { holder: sc('深水城'), notes: n('同一篇') }], { pins: [{ scene: '深水城', pin: '钉', note: '钉的', page: 'p2' }] }))
    expect(draw(g.maps)).toEqual(['剑湾 2', '  深水城 2', '    - 同一篇', '    北区 2', '      - 钉的/p2', '      码头 1', '        旧塔 1', '          - 同一篇']); expect(g.maps[0]!.kids[0]!.kids[0]!.notes[0]!.via).toEqual({ kind: 'pin', scene: '深水城', pin: '钉' })
  })
  it('区域没算完：先直接排在地图下面，标着没算完；看不见的地点、没有的图层整行没有，也不算数', () => {
    expect(draw(placeNotes(make([{ holder: featureHolder('P/塔'), notes: n('塔一') }], { areas: () => null })).maps)).toEqual(['剑湾 1', '  深水城 1 …', '    旧塔 1', '      - 塔一'])
    expect(placeNotes(make([{ holder: featureHolder('P/看不见'), notes: n('秘') }, { holder: featureHolder('没了/x'), notes: n('秘') }])).maps).toEqual([])
  })
  it('按名字排：地图集和地图都照名字', () => expect(draw(placeNotes(make([{ holder: sc('野外'), notes: n('a') }, { holder: sc('深水城'), notes: n('b') }, { holder: sc('矿洞'), notes: n('c') }], { order: 'name' })).maps).filter((x) => !x.includes('-')).map((x) => x.trim().split(' ')[0])).toEqual(['剑湾', '深水城', '野外', '冒险', '第一章', '矿洞']))
})

describe('人物、物品、资料条目', () => {
  it('一样东西一行，照人物列表的先后；物品写在谁身上，资料写类别；看不见的不出', () => {
    const g = placeNotes(make([{ holder: { kind: 'actor', actor: '甲' }, notes: n('1') }, { holder: { kind: 'actor', actor: '乙' }, notes: n('2', '3') }, { holder: { kind: 'actor', actor: '藏' }, notes: n('4') }, { holder: { kind: 'item', actor: '甲', item: '长剑' }, notes: n('5') }, { holder: { kind: 'entry', set: 's', prop: 'monster', hash: '地精' }, notes: n('6') }]))
    expect(draw(g.people)).toEqual(['乙 2', '  - 2', '  - 3', '甲 1', '  - 1']); expect(draw(g.items)).toEqual(['长剑 1 (甲)', '  - 5']); expect(draw(g.entries)).toEqual(['地精 1 (怪物)', '  - 6']); expect(g.maps).toEqual([])
  })
})

it('文件夹往上的整条：最外层在前；断了、成环停住；钥匙和别处一样', () => {
  expect(folderPathOf(view, '第一章').map((f) => f.id)).toEqual(['冒险', '第一章']); expect(folderPathOf(view, null)).toEqual([]); expect(folderPathOf(view, 'J')).toEqual([])
  expect(folderPathOf({ ...view, folders: [folder('甲', '乙', 0), folder('乙', '甲', 0)] } as never, '甲').map((f) => f.id)).toEqual(['乙', '甲'])
  expect(pinKey('S', 'p')).toBe(refKey({ kind: 'embedded', scene: 'S', field: 'notes', id: 'p' }))
})
