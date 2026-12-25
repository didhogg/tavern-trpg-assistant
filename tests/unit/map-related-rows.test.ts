// 【关联】四块的行（稿 §5.9.8～§5.9.12）。预期照稿里的图手写。
import { describe, expect, it } from 'vitest'
import type { LinkItem } from '../../src/core/map/links-of'
import { cellLine, entryNodes, type EntryFact, type EntryKinds } from '../../src/ui/map-next/related/rows-entry'
import { mapNodes, type MapLink, type MapRowsCtx } from '../../src/ui/map-next/related/rows-map'
import { otherNodes, type OtherFact } from '../../src/ui/map-next/related/rows-other'
import { personNodes, type PersonFact } from '../../src/ui/map-next/related/rows-person'
import { relFilter, relFolds, relRows, tallyOf, type RelNode } from '../../src/ui/map-next/related/rel-tree'
import { mapModel } from '../../src/ui/map-next/tree-model'
import { heightOf, indentOf } from '../../src/ui/kit/tree/types'

const link = (key: string, at?: number, more: Partial<LinkItem> = {}): LinkItem => ({ key, mentions: [], ...(at === undefined ? {} : { added: { to: { kind: 'ext', ext: 'x' }, at } }), ...more })
/** 画成字：缩进 = 第几级，<> = 有下划线的，# = 右边的数，| = 右边灰字。 */
const draw = (l: readonly RelNode[], query = ''): string[] => relRows(relFilter(l, query), { open: () => true, query }).map((r) => `${'  '.repeat(r.depth)}${r.node.item ? `<${r.name}>` : r.name}${r.count === undefined ? '' : ` #${r.count}`}${r.state ? ` |${r.state}` : ''}${r.node.lines?.length ? ` / ${r.node.lines.join(' / ')}` : ''}${r.node.gone ? ` ！${r.node.gone}` : ''}`)

describe('资料', () => {
  const NAMES: Record<string, string> = { monster: '怪物', spell: '法术', trap: '陷阱' }, order = ['spell', 'monster', 'trap']
  const k: EntryKinds = { isBook: (p) => p === 'adventure' || p === 'book', bookLabel: (p) => (p === 'adventure' ? '冒险' : '书'), catName: (p) => NAMES[p] ?? p, rank: (p) => (order.indexOf(p) < 0 ? 99 : order.indexOf(p)) }
  const f = (name: string, prop: string, source: string, at: number | undefined, more: Partial<EntryFact> = {}): EntryFact => ({ item: link(`${prop}:${name}`, at), set: 'cn', prop, hash: name, name, state: 'ok', source, ...more })
  const facts = [f('拟身怪', 'monster', 'MM', undefined, { cells: '怪兽 (变形生物) · CR 2' }), f('弓弩陷阱', 'trap', 'XGE', 3), f('地精', 'monster', 'MM', 1, { cells: '类人 (类地精) · CR 1/4' }), f('火球术', 'spell', 'PHB', 2, { cells: '3环 · 动作 · 塑能 · 150 尺' }),
    f('烛堡秘辛', 'adventure', 'CM', 4, { part: 'sec:0a7', book: '烛堡秘辛', place: '额外维度空间的乐趣' }), f('烛堡秘辛', 'adventure', 'CM', 5, { item: link('map', 5), part: 'map:01e', place: '地图 2.1: 菲斯坦迪亚的宅邸', chapter: '额外维度空间的乐趣', map: { regions: 19, player: true, used: true } })]
  it('先书再地图，后面照库的登记；书只关联了一节的，书那行只当上级', () => {
    expect(draw(entryNodes(facts, k, { sort: 'manual' }))).toEqual(['书 #1', '  烛堡秘辛 |冒险 CM', '    <额外维度空间的乐趣>', '地图 #1', '  <地图 2.1: 菲斯坦迪亚的宅邸> |CM / 额外维度空间的乐趣 / 19 区块 · 有玩家版 / 本战役已用', '法术 #1', '  <火球术> |PHB / 3环 · 动作 · 塑能 · 150 尺', '怪物 #2', '  <地精> |MM / 类人 (类地精) · CR 1/4', '  <拟身怪> |MM / 怪兽 (变形生物) · CR 2', '陷阱 #1', '  <弓弩陷阱> |XGE'])
  })
  it('整本也关联了，书那行就是它；没启用、没装写得出来', () => {
    expect(draw(entryNodes([facts[4]!, f('烛堡秘辛', 'adventure', 'CM', 9, { closed: true })], k, { sort: 'manual' }))).toEqual(['书 #2', '  <烛堡秘辛> |冒险 CM / 本战役没启用', '    <额外维度空间的乐趣>'])
    expect(entryNodes([f('地精', 'monster', 'MM', 1, { state: 'uninstalled' })], k, { sort: 'manual' })[0]!.kids[0]).toMatchObject({ name: '地精', state: 'book', hint: 'MM' })
  })
  it('按名称；一类单独按作者的某一列', () => {
    const names = (o: Parameters<typeof entryNodes>[2]): string[] => entryNodes([f('丙', 'spell', 'P', 1), f('甲', 'spell', 'P', 2), f('乙', 'spell', 'P', undefined)], k, o)[0]!.kids.map((x) => x.name)
    expect(names({ sort: 'manual' })).toEqual(['丙', '甲', '乙']); expect(names({ sort: 'name' })).toEqual(['丙', '甲', '乙'].sort((a, b) => a.localeCompare(b, 'zh'))); expect(names({ sort: 'manual', ranks: new Map([['spell', new Map([['spell:乙', 0], ['spell:丙', 1], ['spell:甲', 2]])]]) })).toEqual(['乙', '丙', '甲'])
  })
  it('第二行：去掉名字、来源、空的；光一个数的带列名', () => {
    expect(cellLine([{ sort: 'name', text: '名称' }, { sort: 'type', text: '类型' }, { sort: 'cr', text: 'CR' }, { sort: 'source', text: '来源' }], ['地精', '类人 (类地精)', '1/4', 'MM'])).toBe('类人 (类地精) · CR 1/4')
    expect(cellLine([{ sort: 'name', text: '名称' }, { sort: 'concentration', text: 'C.', title: '专注' }, { sort: 'range', text: '范围' }], ['x', '×', '—'])).toBe('专注'); expect(cellLine([], undefined)).toBe('')
  })
})

describe('人物', () => {
  const p = (id: string, name: string, group: string, more: Partial<PersonFact> = {}): PersonFact => ({ id, name, group, trashed: false, pinned: false, ...more }), groups = [{ id: 'party', label: '队伍' }, { id: 'npc', label: 'NPC' }, { id: 'enemy', label: '敌人' }]
  const people = [p('1', '林语', 'party'), p('2', '杜南', 'npc'), p('3', '阿宝', 'npc', { pinned: true }), p('4', '老周', 'npc', { trashed: true })], id = (i: LinkItem): string => i.key
  it('物品排在拿着它的人下面；那个人没关联的只当上级；置顶在前；回收站里的不列，不在了的排最后', () => {
    const n = personNodes({ person: [link('2', 0), link('3', 1), link('4', 2), link('9', 3)], things: [{ item: link('钥', 4), actor: '1', name: '银钥匙' }, { item: link('剑', 5), actor: '8', name: '剑' }, { item: link('灯', 6), actor: '1', name: '物品', gone: true }] }, people, groups, id, 'manual')
    expect(draw(n)).toEqual(['队伍 #1', '  林语', '    <银钥匙>', 'NPC #2', '  <阿宝>', '  <杜南>', '已经不在了 #3', '  <人物> ！它被删掉了', '  <剑> ！拿着它的人已经不在了', '  <物品> ！这件东西已经不在了'])
  })
})

describe('其他', () => {
  it('网址写站名；提到这里的、这里提到的分两组', () => {
    const o = (key: string, kind: OtherFact['kind'], name: string, at?: number, more: Partial<LinkItem> = {}): OtherFact => ({ item: link(key, at, more), kind, name })
    expect(draw(otherNodes([o('url:https://www.forgottenrealms.fandom.com/wiki', 'url', '深水城百科', 0), o('asset:a', 'picture', '酒馆招牌', 1), o('asset:b', 'file', '账单.pdf', 2), o('n1', 'note', '开团准备', undefined, { back: true }), o('n2', 'note', '伏笔'), { ...o('n3', 'note', '笔记'), gone: '它被删掉了' }], 'manual'))).toEqual(['网址 #1', '  <深水城百科> / forgottenrealms.fandom.com', '参考图 #1', '  <酒馆招牌>', '文件 #1', '  <账单.pdf>', '提到这里的笔记 #1', '  <开团准备>', '这里的笔记提到的笔记 #1', '  <伏笔>', '已经不在了 #1', '  <笔记> ！它被删掉了'])
  })
})

describe('地图', () => {
  const scene = (id: string, name: string, levels: string[], parent?: string): never => ({ _id: id, name, folder: 'A', sort: 0, levels: levels.map((l, i) => ({ _id: l, name: ['一层', '二层'][i], sort: i })), flags: { 'trpg-assistant': parent ? { parent } : {} } }) as never
  const roots = mapModel({ atlases: [{ id: 'A', name: '剑湾北地' }], scenes: new Map([['A', [scene('S', '深水城', ['l1', 'l2']), scene('T', '酒馆地下室', ['t1'], 'S'), scene('U', '没关联', ['u1'])]]]), folders: [], order: 'manual', inside: 'floors' })
  const place = (id: string, name: string, type?: string, levels?: string[]): unknown => ({ id, geometry: { type: 'Point', coordinates: [0, 0] }, properties: { name, ...(type ? { type } : {}) }, ...(levels ? { levels } : {}) })
  const layer = (id: string, sc: string, name: string, features: unknown[], level?: string): never => ({ id, scene: sc, name, kind: 'place', space: 'px', level, fields: { name: 'name', ...(level ? { category: 'type' } : {}) }, style: {}, features }) as never
  const L = [layer('p', 'S', '地点', [place('a', '打哈欠门酒馆', '酒馆'), place('b', '精灵之歌酒馆', '酒馆'), place('c', '码头', '港口')], 'l2'), layer('q', 'S', '传闻', [place('d', '鬼火')]), layer('w', 'S', '没人关联的', [place('z', '路人')])] as never[]
  const at = (key: string, to: MapLink['to'], n = 0): MapLink => ({ item: link(key, n), to }), feat = (l: string, f: string): MapLink['to'] => ({ kind: 'feature', layer: l, feature: f })
  const ctx = (more: Partial<MapRowsCtx> = {}): MapRowsCtx => ({ roots, layers: (s) => (s === 'S' ? L : []) as never, sceneOf: (l) => (['p', 'q', 'w'].includes(l) ? 'S' : l === 'x' ? 'T' : null), settled: (k) => k !== 'x/k', object: (_s, f, id) => (id === '没了' ? null : { name: f === 'tiles' ? '双层床.webp' : '门口', levels: id === 'two' ? ['l1', 'l2'] : ['l2'] }), levelName: (_s, l) => (l === 'l1' ? '一层' : '二层'), mapLine: (s) => (s === 'S' ? '2层 · 含玩家版' : ''), lostName: (k) => (k === 'p/老' ? '旧灯塔' : null), ...more })
  it('照稿里那张图：楼层 › 图层 › 分类 › 地点，场景物件在下面，没关联的枝不出现', () => {
    const { nodes, waiting } = mapNodes([at('S', { kind: 'scene', scene: 'S' }), at('l1', { kind: 'scene', scene: 'S', level: 'l1' }), at('a', feat('p', 'a')), at('b', feat('p', 'b')), at('d', feat('q', 'd')), at('bed', { kind: 'embedded', scene: 'S', field: 'tiles', id: 'bed' })], ctx())
    expect(draw(nodes)).toEqual(['剑湾北地 #6', '  <深水城> #5 / 2层 · 含玩家版', '    <一层>', '    二层 #3', '      地点 #2', '        酒馆 #2', '          <打哈欠门酒馆>', '          <精灵之歌酒馆>', '      场景物件 #1', '        图块 #1', '          <双层床.webp>', '    传闻 #1', '      <鬼火>']); expect(waiting).toEqual([])
    expect(tallyOf(nodes)).toBe(6)
  })
  it('写明好几层的排在地图下面，写是哪几层；没读完的图先不说没了；删了的、换文件丢的分开写', () => {
    const { nodes, waiting } = mapNodes([at('two', { kind: 'embedded', scene: 'S', field: 'notes', id: 'two' }), at('t', feat('x', 'k')), at('gone', feat('p', '新')), at('old', feat('p', '老')), at('nomap', { kind: 'scene', scene: '没有' }), at('nl', feat('没有', 'v')), at('o', { kind: 'embedded', scene: 'S', field: 'tiles', id: '没了' })], ctx())
    expect(draw(nodes)).toEqual(['剑湾北地 #2', '  深水城 #2 / 2层 · 含玩家版', '    场景物件 #1', '      笔记图钉 #1', '        <门口> / 一层、二层', '    酒馆地下室 #1', '      <地点>', '已经不在了 #5', '  <地点> ！它被删掉了', '  <地点> ！它被删掉了', '  <旧灯塔> ！换文件以后没找到它', '  <图块> ！它被删掉了', '  <地图> ！它被删掉了']); expect(waiting).toEqual(['T'])
  })
})

describe('搜索、数、窄行', () => {
  const tree: RelNode[] = [{ key: 'g', name: '怪物', counted: true, kids: [{ key: 'a', name: '地精', kids: [], item: link('a', 0, { mentions: [{ note: 'n', page: 'p', quote: '夜里有狼。' }] }) }, { key: 'b', name: '狼', kids: [], item: { ...link('b'), added: { to: { kind: 'ext', ext: 'x' }, at: 1, say: '地精养的' } } }, { key: 'c', name: '龙', kids: [], item: link('c', 2) }] }]
  it('搜名字、说明、原句；组名不算搜到，只当上级', () => { expect(draw(tree, '地精')).toEqual(['怪物 #2', '  <地精>', '  <狼>']); expect(draw(tree, '狼')).toEqual(['怪物 #2', '  <地精>', '  <狼>']); expect(draw(tree, '怪物')).toEqual([]); expect(relRows(relFilter(tree, '地精'), { open: () => true, query: '地精' }).map((r) => [r.dim ?? false, r.hits])).toEqual([[true, undefined], [false, [[0, 2]]], [false, undefined]]); expect(relFolds(tree)).toEqual(['g']) })
  it('每一行都能换行；最里面的比上一层多一格', () => { const r = relRows([{ key: 'x', name: 'x', kids: [], item: link('x'), leaf: true }], { open: () => true })[0]!; expect(r.wrap).toBe(true); expect(heightOf(r, false)).toBe(34); expect(indentOf({ depth: 6, leaf: true })).toBe(5) })
})
