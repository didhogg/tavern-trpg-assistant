// P8-3 1B M2：左栏树的行模型、拖放判断、导航历史（纯函数）。预期按设计 D05 / C2 / C4 / a5fe6510 M2 手写，不拿函数输出当答案。
import { describe, expect, it } from 'vitest'
import type { SceneData } from '../../src/core/map/data'
import { HISTORY_MAX, canBack, canForward, emptyHistory, pushEntry, refreshCurrent, step, type NavEntry } from '../../src/ui/map-next/nav-history'
import type { CatalogEntry, MapCatalog } from '../../src/core/map/content/catalog'
import type { FolderData } from '../../src/core/map/data'
import { HERE, SEARCHING, SELF, TO_LOOSE, BY_NAME, moveChoices, planMove, takes } from '../../src/ui/map-next/drop-plan'
import { LOOSE_ID, abovesOf, kidsOf, mapModel, mapRows, nodeOf, type MapModelInput, type MapNode } from '../../src/ui/map-next/tree-model'

const scene = (id: string, name: string, parent?: string, floors = 1, folder = 'A1', sort = 0): SceneData => ({
  _id: id, name, folder, sort, levels: Array.from({ length: floors }, (_, i) => ({ _id: `${id}-L${i}`, name: `层${i}`, sort: i, background: {} })), flags: parent ? { 'trpg-assistant': { parent } } : {},
}) as unknown as SceneData
const box = (id: string, name: string, folder: string | null = null, sort = 0): FolderData => ({ _id: id, name, type: 'Scene', folder, sort }) as unknown as FolderData
// 北地全图 ─ 深水城(2层) ─ 下水道 ─ 密室；北地全图 ─ 博德之门；另有一张最外层「旧仓库」。第二集分两章，还有一张没分章的。
const A = [scene('N', '北地全图'), scene('W', '深水城', 'N', 2), scene('S', '下水道', 'W'), scene('R', '密室', 'S'), scene('B', '博德之门', 'N'), scene('O', '旧仓库')]
const D = [scene('D1', '矿坑', undefined, 1, 'C1'), scene('D2', '神殿', undefined, 1, 'C2'), scene('D3', '总图', undefined, 1, 'A2')]
const input = (over: Partial<MapModelInput> = {}): MapModelInput => ({ atlases: [{ id: 'A1', name: '剑湾北地' }, { id: 'A2', name: '冒险' }, { id: 'A3', name: '空集' }], scenes: new Map([['A1', A], ['A2', D], ['A3', []]]), folders: [box('A1', '剑湾北地'), box('A2', '冒险'), box('C2', '第二章', 'A2', 2), box('C1', '第一章', 'A2', 1)], order: 'manual', inside: 'floors', ...over })
const names = (roots: MapNode[], o: Partial<Parameters<typeof mapRows>[1]> = {}): string[] => mapRows(roots, { open: () => true, ...o }).map((r) => `${r.depth}${r.kind}:${r.name}`)

describe('地图树有哪些行', () => {
  it('地图集 › 章节 › 地图 › 楼层；章节在没分章的地图前面，照文件夹的先后；只有一层的不列楼层；空集写一行', () => {
    expect(names(mapModel(input()))).toEqual([
      '0atlas:剑湾北地', '1scene:北地全图', '2scene:博德之门', '2scene:深水城', '3level:层0', '3level:层1', '3scene:下水道', '4scene:密室', '1scene:旧仓库',
      '0atlas:冒险', '1chapter:第一章', '2scene:矿坑', '1chapter:第二章', '2scene:神殿', '1scene:总图', '0atlas:空集', '1empty:这个地图集里还没有地图',
    ])
  })
  it('数字是里面一共几张图；路径从最外层起；没归进去的排最后', () => {
    const roots = mapModel(input({ scenes: new Map([['A1', A], ['A2', D], ['A3', []], [LOOSE_ID, [scene('X', '游离图')]]]) }))
    expect(roots.map((r) => [r.name, r.count])).toEqual([['剑湾北地', 6], ['冒险', 3], ['空集', 0], ['未归类', 1]])
    expect([nodeOf(roots, 'c:C1')!.count, nodeOf(roots, 's:R')!.path]).toEqual([1, '剑湾北地 › 北地全图 › 深水城 › 下水道 › 密室'])
    expect(abovesOf(nodeOf(roots, 's:R')!).map((n) => n.name)).toEqual(['下水道', '深水城', '北地全图', '剑湾北地'])
  })
  it('文件夹绕成一圈、或上级没了：里面的图照样列在最外层', () => {
    const roots = mapModel(input({ folders: [box('C1', '第一章', 'C2'), box('C2', '第二章', 'C1')] }))
    expect(roots[1]!.kids.map((k) => k.name).sort()).toEqual(['总图', '矿坑', '神殿'].sort())
  })
  it('收着的不出下面的行；搜索只留搜到的和上级，标出字；搜到的那行自己收着，点开看得到全部', () => {
    const roots = mapModel(input()), rows = mapRows(roots, { open: (_n, f) => f ?? true, query: '水' })
    expect(mapRows(roots, { open: () => false }).map((r) => r.name)).toEqual(['剑湾北地', '冒险', '空集'])
    expect(rows.map((r) => [r.name, !!r.dim, r.hits ?? null])).toEqual([['剑湾北地', true, null], ['北地全图', true, null], ['深水城', false, [[1, 2]]], ['下水道', false, [[1, 2]]]])
    expect(rows.at(-1)!.open).toBe(false); expect(names(roots, { query: '第一章' })).toEqual(['0atlas:冒险', '1chapter:第一章', '2scene:矿坑']); expect(names(roots, { query: '没有这个' })).toEqual([])
  })
  it('地图管理：整图共用、每一层、文件都列；导出勾选只到地图', () => {
    const entry = (key: string): CatalogEntry => ({ key, role: 'data', name: key, format: 'x', source: null, original: 'has', state: 'open', error: null, parts: [], ops: [] })
    const cat = { scene: { id: 'O', name: 'O' }, groups: [{ level: null, name: '整图共用', entries: [entry('共用')] }, { level: 'O-L0', name: '层0', entries: [entry('底图')] }] } as unknown as MapCatalog
    const only = { atlases: [{ id: 'A1', name: '集' }], scenes: new Map([['A1', [A[5]!]]]) }
    expect(names(mapModel(input({ ...only, inside: 'files', catalogOf: () => cat })))).toEqual(['0atlas:集', '1scene:旧仓库', '2shared:整图共用', '3file:共用', '2level:层0', '3file:底图'])
    expect(names(mapModel(input({ ...only, inside: 'none' })))).toEqual(['0atlas:集', '1scene:旧仓库'])
  })
})

describe('谁拖到哪算什么', () => {
  const roots = mapModel(input({ scenes: new Map([['A1', A], ['A2', D], ['A3', []], [LOOSE_ID, [scene('X', '游离图')]]]) })), at = (k: string): MapNode => nodeOf(roots, k)!
  const plan = (src: string, over: string, zone: 'before' | 'into' | 'after', c: { order?: 'manual' | 'name'; searching?: boolean } = {}) => planMove({ order: 'manual', searching: false, roots, ...c }, at(src), at(over), zone)
  const why = (p: ReturnType<typeof plan>): string => (p.ok ? '' : p.why), move = (p: ReturnType<typeof plan>) => (p.ok ? p.move : null)
  it('排先后：放在谁前面；同一级里、换上级都行；原来就在那里 = 不动', () => {
    expect(plan('s:O', 's:S', 'before')).toEqual({ ok: true, hint: '放在「下水道」之前', move: { do: 'scene', id: 'O', atlas: 'A1', parent: 'W', before: 'S', ask: 0 } })
    expect(move(plan('s:O', 's:B', 'after'))).toMatchObject({ parent: 'N', before: 'W' }); expect(move(plan('s:O', 's:W', 'after'))).toMatchObject({ parent: 'N', before: null })
    expect(plan('s:W', 's:B', 'after')).toEqual({ ok: false, why: HERE, soft: true }); expect(why(plan('s:N', 's:O', 'before'))).toBe(HERE)
  })
  it('放进去：成为子地图；自己下面的、已经是的不行', () => {
    expect(plan('s:O', 's:B', 'into')).toMatchObject({ ok: true, hint: '成为「博德之门」的子地图', move: { parent: 'B', before: null } })
    expect(why(plan('s:W', 's:R', 'into'))).toBe(SELF); expect(why(plan('s:N', 's:R', 'before'))).toBe(SELF); expect(why(plan('s:W', 's:N', 'into'))).toBe('已经是它的子地图')
  })
  it('按名称、搜索时：不能排先后，能放进去', () => {
    expect(why(plan('s:O', 's:S', 'before', { order: 'name' }))).toBe(BY_NAME); expect(why(plan('s:O', 's:S', 'after', { searching: true }))).toBe(SEARCHING)
    expect(plan('s:O', 's:B', 'into', { order: 'name' }).ok && plan('s:O', 'a:A2', 'before', { searching: true }).ok).toBe(true)
  })
  it('拖到地图集、章节上：放在它的最外层；子地图拖回自己的集也行；已经在的不动；不能拖回未归类', () => {
    expect(plan('s:W', 'a:A2', 'before')).toEqual({ ok: true, into: true, hint: '移到「冒险」', move: { do: 'scene', id: 'W', atlas: 'A2', parent: null, before: null, folder: 'A2', ask: 2 } })
    expect(plan('s:B', 'a:A1', 'into')).toMatchObject({ ok: true, hint: '放到「剑湾北地」的最外层', move: { parent: null, folder: 'A1', ask: 0 } }); expect(why(plan('s:O', 'a:A1', 'into'))).toBe(HERE)
    expect(move(plan('s:D3', 'c:C1', 'into'))).toMatchObject({ folder: 'C1', parent: null }); expect(move(plan('s:O', 'e:A3', 'into'))).toMatchObject({ atlas: 'A3', folder: 'A3' }); expect(why(plan('s:O', `a:${LOOSE_ID}`, 'into'))).toBe(TO_LOOSE)
    expect(move(plan('s:X', 'a:A1', 'into'))).toMatchObject({ atlas: 'A1' })
  })
  it('别的集里的地图：等于移进那个集，成为它的子地图或排在它旁边；带着子地图的先问', () => {
    expect(move(plan('s:W', 's:D1', 'into'))).toEqual({ do: 'scene', id: 'W', atlas: 'A2', parent: 'D1', before: null, ask: 2 }); expect(move(plan('s:O', 's:D1', 'before'))).toEqual({ do: 'scene', id: 'O', atlas: 'A2', parent: null, before: 'D1', folder: 'C1', ask: 0 })
  })
  it('地图集之间排先后；不能放进去、不能放到未归类旁边', () => {
    expect(plan('a:A3', 'a:A1', 'after')).toEqual({ ok: true, hint: '放在「剑湾北地」之后', move: { do: 'atlas', id: 'A3', before: 'A2' } }); expect(why(plan('a:A3', 'a:A2', 'after'))).toBe(HERE); expect(move(plan('a:A1', 'a:A3', 'after'))).toMatchObject({ before: null })
    expect(why(plan('a:A3', 's:N', 'into'))).toBe('地图集只能放在别的地图集之前或之后'); expect(plan('a:A1', `a:${LOOSE_ID}`, 'before').ok).toBe(false); expect(why(plan('a:A3', 'a:A1', 'after', { order: 'name' }))).toContain('手动顺序')
    expect([takes(at('a:A3'), at('a:A1')), takes(at('s:O'), at('a:A1')), takes(at('l:W:W-L0'), at('s:O')), takes(at('l:W:W-L0'), at('l:W:W-L1'))]).toEqual([false, true, true, false])
  })
  it('楼层：同一张图里换先后；拖到别的图只打开确认窗；不能放到地图集上', () => {
    expect(plan('l:W:W-L0', 'l:W:W-L1', 'after')).toMatchObject({ ok: true, move: { do: 'floors', scene: 'W', order: ['W-L1', 'W-L0'] } }); expect(why(plan('l:W:W-L0', 'l:W:W-L1', 'before'))).toBe(HERE)
    expect(plan('l:W:W-L0', 's:O', 'before')).toMatchObject({ ok: true, into: true, move: { do: 'level', to: 'O' } }); expect(plan('l:W:W-L0', 's:W', 'into').ok).toBe(false); expect(plan('l:W:W-L0', 'a:A1', 'into').ok).toBe(false)
  })
  it('移到…：列出地图集、章节、地图；现在在哪、自己和下面的不能选', () => {
    const l = moveChoices(roots, at('s:W'))
    expect(l.map((c) => c.key)).toEqual(['a:A1', 's:N', 's:B', 's:W', 's:S', 's:R', 's:O', 'a:A2', 'c:C1', 's:D1', 'c:C2', 's:D2', 's:D3', 'a:A3']); expect(l.filter((c) => c.why).map((c) => c.key)).toEqual(['s:W', 's:S', 's:R']); expect(l.find((c) => c.here)!.key).toBe('s:N'); expect(kidsOf(at('s:W'))).toBe(2)
  })
})

const e = (scene: string, level: string | null = null, extra: Partial<NavEntry> = {}): NavEntry => ({ atlas: 'A1', scene, level, camera: null, selected: null, source: 'tree', ...extra })
describe('导航历史（纯内存栈）', () => {
  it('去新位置压栈；同一张图同一层不重复；后退再去新位置丢掉前进那一半', () => {
    let h = pushEntry(emptyHistory(), e('A'))
    h = pushEntry(h, e('B')); h = pushEntry(h, e('B'))
    expect(h.entries.map((x) => x.scene)).toEqual(['A', 'B'])
    h = pushEntry(h, e('C'))
    const back = step(h, -1, () => true)
    expect(back.entry?.scene).toBe('B')
    const h2 = pushEntry(back.history, e('D'))
    expect(h2.entries.map((x) => x.scene)).toEqual(['A', 'B', 'D'])
    expect(canForward(h2)).toBe(false)
    expect(canBack(h2)).toBe(true)
  })
  it('上限 50 步，从最早的开始丢', () => {
    let h = emptyHistory()
    for (let i = 0; i < 60; i++) h = pushEntry(h, e(`S${i}`))
    expect(h.entries.length).toBe(HISTORY_MAX)
    expect([h.entries[0]!.scene, h.entries[HISTORY_MAX - 1]!.scene, h.index]).toEqual(['S10', 'S59', HISTORY_MAX - 1])
  })
  it('后退前把当前位置的镜头 / 选中写回，前进回来原样', () => {
    let h = pushEntry(pushEntry(emptyHistory(), e('A')), e('B'))
    h = refreshCurrent(h, e('B', null, { camera: { x: 1, y: 2, zoom: -1.5 }, selected: { kind: 'place', id: 'k' } }))
    const back = step(h, -1, () => true)
    const fwd = step(back.history, 1, () => true)
    expect(fwd.entry).toMatchObject({ scene: 'B', camera: { x: 1, y: 2, zoom: -1.5 }, selected: { kind: 'place', id: 'k' } })
  })
  it('后退遇到已不存在的图：移除失效项，顺延到更早有效记录；全无效则停在当前位置', () => {
    const h = pushEntry(pushEntry(pushEntry(emptyHistory(), e('A')), e('B')), e('C'))
    const r = step(h, -1, (x) => x.scene === 'A')
    expect(r.entry?.scene).toBe('A')
    expect(r.dropped).toBe(1)
    expect(r.history.entries.map((x) => x.scene)).toEqual(['A', 'C'])
    expect(r.history.index).toBe(0)
    const none = step(h, -1, () => false)
    expect(none.entry).toBeNull()
    expect([none.dropped, none.history.entries.map((x) => x.scene), none.history.index]).toEqual([2, ['C'], 0])
  })
  it('前进遇到失效项同样顺延', () => {
    let h = pushEntry(pushEntry(pushEntry(emptyHistory(), e('A')), e('B')), e('C'))
    h = step(step(h, -1, () => true).history, -1, () => true).history
    const r = step(h, 1, (x) => x.scene === 'C')
    expect(r.entry?.scene).toBe('C')
    expect(r.history.entries.map((x) => x.scene)).toEqual(['A', 'C'])
    expect(r.history.index).toBe(1)
  })
})
