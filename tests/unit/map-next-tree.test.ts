// P8-3 1B M2：左栏树的行模型、拖放判断、导航历史（纯函数）。预期按设计 D05 / C2 / C4 / a5fe6510 M2 手写，不拿函数输出当答案。
import { describe, expect, it } from 'vitest'
import type { SceneData } from '../../src/core/map/data'
import { HISTORY_MAX, canBack, canForward, emptyHistory, pushEntry, refreshCurrent, step, type NavEntry } from '../../src/ui/map-next/nav-history'
import { WHY_HERE, WHY_LOOSE, WHY_NAME_ORDER, WHY_OTHER_ATLAS, WHY_SAME_ATLAS, WHY_SEARCHING, halfOf, planAtlasDrop, planDrop, planLevelDrop, zoneOf } from '../../src/ui/map-next/drop-plan'
import { LOOSE_ID, allOpen, ancestorsOf, defaultOpenAtlas, indentOf, treeRows } from '../../src/ui/map-next/tree-model'

const scene = (id: string, name: string, parent?: string, nLevels = 1): SceneData => ({
  _id: id, name, folder: 'A1',
  levels: Array.from({ length: nLevels }, (_, i) => ({ _id: `${id}-L${i}`, name: `层${i}`, sort: i, background: {} })),
  flags: parent ? { 'trpg-assistant': { parent } } : {},
}) as unknown as SceneData
const levelsOf = (s: SceneData) => (s.levels as unknown as Array<{ _id: string; name: string }>)

// 北地全图 ─ 深水城(2层) ─ 下水道 ─ 密室；北地全图 ─ 博德之门；另有一张顶层「旧仓库」
const A = [scene('N', '北地全图'), scene('W', '深水城', 'N', 2), scene('S', '下水道', 'W'), scene('R', '密室', 'S'), scene('B', '博德之门', 'N'), scene('O', '旧仓库')]
const base = (over: Partial<Parameters<typeof treeRows>[0]> = {}) => treeRows({
  atlases: [{ id: 'A1', name: '剑湾北地' }, { id: 'A2', name: '空集' }],
  scenes: new Map([['A1', A], ['A2', []]]), levelsOf, openAtlas: new Set(['A1', 'A2']), closedScene: new Set(), match: null, ...over,
})

describe('树行模型', () => {
  it('集 → 递归地图 → 层级（只有多层的图才出层级行），同级按名字排', () => {
    const rows = base()
    expect(rows.map((r) => r.kind === 'empty' ? 'empty' : `${r.kind}:${r.kind === 'atlas' ? r.name : r.name}`)).toEqual([
      'atlas:剑湾北地', 'scene:北地全图', 'scene:博德之门', 'scene:深水城', 'level:层0', 'level:层1', 'scene:下水道', 'scene:密室', 'scene:旧仓库', 'atlas:空集', 'empty',
    ])
  })
  it('子地图缩进随层数加深；缩进封顶 4 级', () => {
    const rows = base().filter((r) => r.kind === 'scene')
    expect(rows.map((r) => r.depth)).toEqual([1, 2, 2, 3, 4, 1])
    expect([indentOf(1), indentOf(4), indentOf(7)]).toEqual([1, 4, 4])
  })
  it('折叠的图不出子图和层级；折叠的集只留集行', () => {
    const rows = base({ closedScene: new Set(['W']), openAtlas: new Set(['A1']) })
    expect(rows.some((r) => r.kind === 'level')).toBe(false)
    expect(rows.some((r) => r.kind === 'scene' && r.name === '下水道')).toBe(false)
    expect(rows.find((r) => r.kind === 'atlas' && r.id === 'A2')).toMatchObject({ open: false })
    expect(rows.some((r) => r.kind === 'empty')).toBe(false)
  })
  it('空地图集显示「0 图」并在展开后带提示行（设计 M2-5）', () => {
    const rows = base()
    expect(rows.find((r) => r.kind === 'atlas' && r.id === 'A2')).toMatchObject({ count: 0 })
    expect(rows[rows.length - 1]).toMatchObject({ kind: 'empty', atlas: 'A2' })
  })
  it('「未归类」只在有图时出现，排在最后', () => {
    expect(base().some((r) => r.kind === 'atlas' && r.loose)).toBe(false)
    const rows = base({ scenes: new Map([['A1', A], ['A2', []], [LOOSE_ID, [scene('X', '游离图')]]]), openAtlas: new Set(['A1', 'A2', LOOSE_ID]) })
    const heads = rows.filter((r) => r.kind === 'atlas')
    expect(heads[heads.length - 1]).toMatchObject({ loose: true, name: '未归类', count: 1 })
  })
  it('搜索：命中的图连祖先留下并展开，其余隐藏；祖先淡化，命中标记', () => {
    const rows = base({ openAtlas: new Set(), match: { hits: new Set(['R']), keep: new Set(['R', 'S', 'W', 'N']) } })
    const scenes = rows.filter((r) => r.kind === 'scene')
    expect(scenes.map((r) => r.name)).toEqual(['北地全图', '深水城', '下水道', '密室'])
    expect(scenes.map((r) => r.kind === 'scene' && r.hit)).toEqual([false, false, false, true])
    expect(scenes.map((r) => r.kind === 'scene' && r.dim)).toEqual([true, true, true, false])
    expect(rows.some((r) => r.kind === 'atlas' && r.id === 'A2')).toBe(false)
    expect(rows.some((r) => r.kind === 'level')).toBe(false)
  })
  it('默认只展开当前集；全部展开 / 收起', () => {
    expect([...defaultOpenAtlas('A1')]).toEqual(['A1'])
    expect([...defaultOpenAtlas(null)]).toEqual([LOOSE_ID])
    const all = allOpen(['A1', 'A2'], new Map([['A1', A]]), true)
    expect([all.openAtlas.size, all.closedScene.size]).toEqual([2, 0])
    const none = allOpen(['A1', 'A2'], new Map([['A1', A]]), false)
    expect([none.openAtlas.size, none.closedScene.size]).toEqual([0, A.length])
  })
  it('祖先链', () => { expect(ancestorsOf(A, 'R')).toEqual(['S', 'W', 'N']) })
})

describe('拖放分区与判断', () => {
  it('上 25% / 中 50% / 下 25%', () => {
    expect([zoneOf(0, 32), zoneOf(7, 32), zoneOf(8, 32), zoneOf(24, 32), zoneOf(25, 32), zoneOf(31, 32)]).toEqual(['before', 'before', 'into', 'into', 'after', 'after'])
  })
  const ctx = (dragId: string, dragAtlas = 'A1') => ({ dragId, dragAtlas, scenesOf: (a: string) => (a === 'A1' ? A : a === LOOSE_ID ? [scene('X', '游离图')] : []) })
  it('手动顺序：上 / 下 = 放在目标同级的之前 / 之后（算出放在谁之前）；原地、自己 = 不行', () => {
    const m = (id: string) => ({ ...ctx(id), order: 'manual' as const })
    // 北地全图下按手动顺序（sort 全 0 = 按名字起步）：博德之门、深水城
    expect(planDrop(m('O'), { kind: 'scene', id: 'S', atlas: 'A1' }, 'before')).toEqual({ ok: true, op: 'place', parent: 'W', before: 'S', zone: 'before', hint: '放在「下水道」之前' })
    expect(planDrop(m('O'), { kind: 'scene', id: 'B', atlas: 'A1' }, 'after')).toEqual({ ok: true, op: 'place', parent: 'N', before: 'W', zone: 'after', hint: '放在「博德之门」之后' })
    expect(planDrop(m('W'), { kind: 'scene', id: 'B', atlas: 'A1' }, 'after')).toEqual({ ok: false, why: WHY_HERE, soft: true })
    expect(planDrop(m('O'), { kind: 'scene', id: 'O', atlas: 'A1' }, 'before')).toEqual({ ok: false, why: '就是这张图自己' })
    expect(planDrop(m('N'), { kind: 'scene', id: 'R', atlas: 'A1' }, 'before')).toEqual({ ok: false, why: '不能挂到自己的子地图下' })
  })
  it('按名称 / 搜索中：上 / 下不能放（不是错，soft）；中间照常', () => {
    expect(planDrop({ ...ctx('O'), order: 'name' }, { kind: 'scene', id: 'S', atlas: 'A1' }, 'before')).toEqual({ ok: false, why: WHY_NAME_ORDER, soft: true })
    expect(planDrop({ ...ctx('O'), order: 'manual', searching: true }, { kind: 'scene', id: 'S', atlas: 'A1' }, 'after')).toEqual({ ok: false, why: WHY_SEARCHING, soft: true })
    expect(planDrop({ ...ctx('O'), order: 'name' }, { kind: 'scene', id: 'B', atlas: 'A1' }, 'into')).toMatchObject({ ok: true, op: 'into', parent: 'B', hint: '成为「博德之门」的子地图' })
    expect(planDrop({ ...ctx('W'), order: 'manual', searching: true }, { kind: 'atlas', id: 'A2' }, 'into')).toMatchObject({ ok: true, op: 'atlas' })
  })
  it('中间 = 成为子地图；循环、已是子图都禁', () => {
    expect(planDrop(ctx('O'), { kind: 'scene', id: 'B', atlas: 'A1' }, 'into')).toMatchObject({ ok: true, parent: 'B' })
    expect(planDrop(ctx('W'), { kind: 'scene', id: 'R', atlas: 'A1' }, 'into')).toEqual({ ok: false, why: '不能挂到自己的子地图下' })
    expect(planDrop(ctx('W'), { kind: 'scene', id: 'W', atlas: 'A1' }, 'into')).toEqual({ ok: false, why: '就是这张图自己' })
    expect(planDrop(ctx('W'), { kind: 'scene', id: 'N', atlas: 'A1' }, 'into')).toEqual({ ok: false, why: '已经是它的子地图', soft: true })
  })
  it('经过别的集里的地图行：禁放并提示拖到集名上；拖到别的集集头 = 连子图一起移', () => {
    expect(planDrop(ctx('W'), { kind: 'scene', id: 'Z', atlas: 'A2' }, 'into')).toEqual({ ok: false, why: WHY_OTHER_ATLAS })
    expect(planDrop(ctx('W'), { kind: 'atlas', id: 'A2' }, 'into')).toEqual({ ok: true, op: 'atlas', atlas: 'A2', withChildren: 2, hint: '' })
    expect(planDrop(ctx('W'), { kind: 'atlas', id: 'A1' }, 'into')).toEqual({ ok: false, why: WHY_SAME_ATLAS })
    expect(planDrop(ctx('W'), { kind: 'atlas', id: LOOSE_ID }, 'into')).toEqual({ ok: false, why: WHY_LOOSE })
  })
  it('地图集：集行上半 / 下半 = 之前 / 之后；按名称、搜索、原地、未归类都不行', () => {
    expect([halfOf(3, 32), halfOf(16, 32), halfOf(30, 32)]).toEqual(['before', 'after', 'after'])
    const atl = [{ id: 'a', name: '甲' }, { id: 'b', name: '乙' }, { id: 'c', name: '丙' }]
    const c = { dragId: 'c', atlases: atl, order: 'manual' as const, searching: false }
    expect(planAtlasDrop(c, 'a', 'before')).toEqual({ ok: true, before: 'a', zone: 'before', hint: '放在集「甲」之前' })
    expect(planAtlasDrop(c, 'a', 'after')).toEqual({ ok: true, before: 'b', zone: 'after', hint: '放在集「甲」之后' })
    expect(planAtlasDrop(c, 'b', 'after')).toEqual({ ok: false, why: WHY_HERE, soft: true })
    expect(planAtlasDrop({ ...c, order: 'name' }, 'a', 'before')).toMatchObject({ ok: false, soft: true })
    expect(planAtlasDrop({ ...c, searching: true }, 'a', 'before')).toEqual({ ok: false, why: WHY_SEARCHING, soft: true })
    expect(planAtlasDrop(c, LOOSE_ID, 'before')).toMatchObject({ ok: false })
  })
  it('楼层：同图里上 / 下 = 调高低（松手即写）；拖到别的地图 = 只打开确认窗；不能拖到集名', () => {
    const lv = [{ id: 'l1', name: '一层' }, { id: 'l2', name: '二层' }, { id: 'l3', name: '三层' }]
    const c = { scene: 'S1', level: 'l1', sceneName: '深水城', levelName: '一层', levels: lv, nameOf: (id: string) => (id === 'S2' ? '下水道' : '深水城') }
    expect(planLevelDrop(c, { kind: 'level', scene: 'S1', id: 'l3' }, 'after')).toEqual({ ok: true, op: 'order', order: ['l2', 'l3', 'l1'], zone: 'after', hint: '放在「三层」之后' })
    expect(planLevelDrop(c, { kind: 'level', scene: 'S1', id: 'l2' }, 'before')).toEqual({ ok: false, why: WHY_HERE, soft: true })
    expect(planLevelDrop(c, { kind: 'scene', id: 'S2' }, 'into')).toEqual({ ok: true, op: 'move', scene: 'S2', hint: '搬到「下水道」…（松手后确认）' })
    expect(planLevelDrop(c, { kind: 'level', scene: 'S2', id: 'x' }, 'before')).toMatchObject({ ok: true, op: 'move', scene: 'S2' })
    expect(planLevelDrop(c, { kind: 'atlas', id: 'A' }, 'into')).toMatchObject({ ok: false })
    expect(planLevelDrop(c, { kind: 'scene', id: 'S1' }, 'into')).toMatchObject({ ok: false, soft: true })
  })
  it('未归类的图可以拖往真集集头', () => {
    expect(planDrop(ctx('X', LOOSE_ID), { kind: 'atlas', id: 'A1' }, 'into')).toMatchObject({ ok: true, op: 'atlas', atlas: 'A1' })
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
