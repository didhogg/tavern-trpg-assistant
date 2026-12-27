// 搬层级（驾驶员 12-15）：一层连同只属于它的物件、图层、位置、来源用途一起搬；整张图都有的留下；旧图层编号处处换新。
import { describe, expect, it } from 'vitest'
import { levelMoveImpact, mergeMapBlocker, mergeMapPlan, moveLevel, pinToOnlyLevel, splitImpact } from '../../src/core/map/level-move'
import { sourceLayerId } from '../../src/core/map/content/views'
/** 这里的图都没有来源原件要读。 */
const NONE = new Map()

const S = '11111111-2222-3333-4444-555555555555'
const oldId = sourceLayerId(S, 'data:A:L2', 'towns')
const wholeId = sourceLayerId(S, 'data:A:', 'towns')
const block = () => ({
  scenes: [
    { _id: 'A', name: '旅店', width: 100, height: 100, initialLevel: 'L2', levels: [{ _id: 'L1', name: '一楼', sort: 0 }, { _id: 'L2', name: '二楼', sort: 1, background: { src: 'trpg-asset/x.png' } }],
      walls: [{ _id: 'w1', c: [0, 0, 1, 1], levels: ['L2'] }, { _id: 'w2', c: [0, 0, 2, 2], levels: ['L1', 'L2'] }, { _id: 'w3', c: [0, 0, 3, 3], levels: [] }], flags: {} },
    { _id: 'B', name: '城堡', width: 200, height: 200, levels: [{ _id: 'M1', name: '大厅', sort: 3 }], flags: { 'trpg-assistant': { relatedPlaces: [`${oldId}/1`] } } },
  ],
  layers: [{ id: 'old', scene: 'A', level: 'L2', name: '旧层' }, { id: 'keep', scene: 'A', name: '整张' }],
  positions: [{ who: 'party', scene: 'A', level: 'L2', point: { x: 1, y: 1 } }],
  journal: [{ _id: 'n1', name: '笔记', pages: [{ text: { content: `<p>{@area 店|${oldId}/1} {@area 全城|${wholeId}/2}</p>` } }] }],
  folders: [], groups: [],
  sources: [{ id: S, uses: [{ as: 'data', scene: 'A', level: 'L2', view: { towns: { visible: false } } }, { as: 'data', scene: 'A' }, { as: 'notes' }], edits: {} }],
})

describe('搬层级', () => {
  it('一层搬到另一张图：层级、只属于它的墙、旧图层、位置、来源用途一起走；属于几层的拆开；整张图都有的留下；旧编号处处换新', () => {
    const r = moveLevel(block(), 'A', 'L2', 'B', NONE)
    const m = r.map as ReturnType<typeof block>
    const [a, b] = [m.scenes.find((s) => s._id === 'A')!, m.scenes.find((s) => s._id === 'B')!]
    expect(a.levels.map((l) => l._id)).toEqual(['L1'])
    expect(a.initialLevel).toBeNull()
    expect(r.level).not.toBe('L2') // 搬到别的图一律给新层号
    expect(b.levels.map((l) => [l._id, l.sort])).toEqual([['M1', 3], [r.level, 4]])
    expect(a.walls).toEqual([{ _id: 'w2', c: [0, 0, 2, 2], levels: ['L1'] }, { _id: 'w3', c: [0, 0, 3, 3], levels: [] }])
    expect((b as { walls?: unknown }).walls).toEqual([{ _id: 'w1', c: [0, 0, 1, 1], levels: [r.level] }, { _id: 'w2', c: [0, 0, 2, 2], levels: [r.level] }])
    expect(m.layers).toEqual([{ id: 'old', scene: 'B', level: r.level, name: '旧层' }, { id: 'keep', scene: 'A', name: '整张' }])
    expect(m.positions[0]).toMatchObject({ scene: 'B', level: r.level })
    expect(m.sources[0]!.uses).toEqual([{ as: 'data', scene: 'B', level: r.level, view: { towns: { visible: false } } }, { as: 'data', scene: 'A' }, { as: 'notes' }])
    const newId = sourceLayerId(S, `data:B:${r.level}`, 'towns')
    expect((b.flags as Record<string, { relatedPlaces: string[] }>)['trpg-assistant']!.relatedPlaces).toEqual([`${newId}/1`])
    expect(JSON.stringify(m.journal)).toContain(`${newId}/1`)
    expect(JSON.stringify(m)).not.toContain(oldId)
    expect(JSON.stringify(m)).toContain(wholeId) // 整张图的那个用途没动
    expect(r.warnings.length).toBe(1) // 两张图尺寸不同
  })
  it('不能搬：最后一层、搬给自己', () => {
    expect(() => moveLevel(block(), 'B', 'M1', 'A', NONE)).toThrow(/只有这一层/)
    expect(() => moveLevel(block(), 'A', 'L2', 'A', NONE)).toThrow(/它自己/)
  })
  it('目标图里已有同编号的层（官方新建场景自带的第一层同号）：换新编号，物件、图层、位置、来源用途和图层编号一起换', () => {
    const dup = block(); dup.scenes[1]!.levels.push({ _id: 'L2', name: '重号', sort: 9 })
    const r = moveLevel(dup, 'A', 'L2', 'B', NONE)
    const m = r.map as ReturnType<typeof block>
    expect(r.level).not.toBe('L2')
    const b = m.scenes.find((s) => s._id === 'B')!
    expect(b.levels.map((l) => l._id)).toEqual(['M1', 'L2', r.level])
    expect((b as { walls?: Array<{ levels: string[] }> }).walls!.map((w) => w.levels)).toEqual([[r.level], [r.level]])
    expect(m.layers[0]).toMatchObject({ scene: 'B', level: r.level })
    expect(m.positions[0]).toMatchObject({ scene: 'B', level: r.level })
    expect(m.sources[0]!.uses[0]).toMatchObject({ scene: 'B', level: r.level })
    expect(JSON.stringify(m.journal)).toContain(sourceLayerId(S, `data:B:${r.level}`, 'towns'))
  })
  it('单层图并入前：整张图都有的改成只属于唯一那一层，指着这张图的关联改指目标图', () => {
    const raw = { scenes: [{ _id: 'C', name: '地窖', levels: [{ _id: 'K' }], walls: [{ _id: 'w', c: [0, 0, 1, 1], levels: [] }], flags: {} }, { _id: 'B', name: '城堡', levels: [{ _id: 'M1' }], flags: { 'trpg-assistant': { relatedPlaces: ['scene:C'] } } }],
      layers: [{ id: 'l', scene: 'C' }], positions: [{ who: 'p', scene: 'C' }], journal: [], folders: [], groups: [], sources: [{ id: S, uses: [{ as: 'data', scene: 'C' }] }] }
    const m = pinToOnlyLevel(raw, 'C', 'B') as typeof raw
    expect(m.scenes[0]!.walls?.[0]?.levels).toEqual(['K'])
    expect(m.layers[0]).toEqual({ id: 'l', scene: 'C', level: 'K' })
    expect(m.positions[0]).toEqual({ who: 'p', scene: 'C', level: 'K' })
    expect(m.sources[0]!.uses).toEqual([{ as: 'data', scene: 'C', level: 'K' }])
    expect(JSON.stringify(m.scenes[1])).toContain('scene:B')
    const moved = moveLevel(m, 'C', 'K', 'B', NONE, true), after = moved.map as typeof raw
    expect(after.scenes[1]!.levels.map((l) => l._id)).toEqual(['M1', moved.level])
    expect(after.sources[0]!.uses).toEqual([{ as: 'data', scene: 'B', level: moved.level }])
    expect(() => pinToOnlyLevel({ ...raw, scenes: [{ ...raw.scenes[0]!, levels: [{ _id: 'K' }, { _id: 'K2' }] }, raw.scenes[1]!] }, 'C', 'B')).toThrow(/只有一层/)
  })
})

// ───────── P8-4 4A（设计 A5）：同名自动加序号、带走 / 留下的数字、拦截原因、只算不写、并入 ─────────
describe('搬层：同名自动加序号与「会发生什么」的数字', () => {
  it('目标图已有同名的层：搬过去自动叫「名（2）」，再来一次叫「名（3）」', () => {
    const b1 = block(); b1.scenes[1]!.levels.push({ _id: 'M2', name: '二楼', sort: 4 })
    const r = moveLevel(b1, 'A', 'L2', 'B', NONE)
    expect(r.renamed).toEqual({ from: '二楼', to: '二楼（2）' })
    const bB = (r.map as ReturnType<typeof block>).scenes.find((s) => s._id === 'B')!
    expect(bB.levels.map((l) => l.name)).toEqual(['大厅', '二楼', '二楼（2）'])
    const b2 = block(); b2.scenes[1]!.levels.push({ _id: 'M2', name: '二楼', sort: 4 }, { _id: 'M3', name: '二楼（2）', sort: 5 })
    expect(moveLevel(b2, 'A', 'L2', 'B', NONE).renamed).toEqual({ from: '二楼', to: '二楼（3）' })
    expect(moveLevel(block(), 'A', 'L2', 'B', NONE).renamed).toBeNull()
  })
  it('数字：带走的物件按类、图层与要素、位置、来源用途；留下的整张共用和跨层各一份', () => {
    const b = block(); (b.layers[0] as Record<string, unknown>).data = { features: [{}, {}, {}] }
    const f = moveLevel(b, 'A', 'L2', 'B', NONE).facts
    expect(f).toMatchObject({ versions: 1, player: false, georef: false, layers: 1, features: 3, positions: 1, sources: 1, keptSplit: 1 })
    expect(f.objects).toEqual([{ kind: 'walls', label: '墙', n: 2 }])
    expect(f.keptShared).toBe(3) // 没写层的墙 w3 + 整张图的旧图层 + 整张图的来源用途
  })
  it('只算不写：同编号物件冲突 = 红字原因（写明是哪一类）；只有一层 = 引导文字；能搬 = 带结果', () => {
    const clash = block(); (clash.scenes[1] as Record<string, unknown>).walls = [{ _id: 'w1', c: [0, 0, 9, 9], levels: ['M1'] }]
    const bad = levelMoveImpact(clash, 'A', 'L2', 'B', NONE)
    expect(bad).toEqual({ ok: false, why: '目标图里已经有同编号的东西，无法搬过去：墙 w1' })
    const one = levelMoveImpact(block(), 'B', 'M1', 'A', NONE)
    expect(one.ok).toBe(false)
    expect(!one.ok && one.why).toMatch(/只有这一层.*并入.*改上级或移至其他集/)
    const ok = levelMoveImpact(block(), 'A', 'L2', 'B', NONE)
    expect(ok.ok && ok.move.warnings.length).toBe(1)
    expect(JSON.stringify(block().scenes[1])).not.toContain('二楼') // 预览不改原数据
  })
  it('拆成独立地图的预览：搬进同尺寸的临时空图，没有尺寸提醒、没有同名，数字照常', () => {
    const r = splitImpact(block(), 'A', 'L2', NONE)
    expect(r.ok && r.move.warnings).toEqual([])
    expect(r.ok && r.move.facts.positions).toBe(1)
    const only = splitImpact(block(), 'B', 'M1', NONE)
    expect(only.ok).toBe(false)
  })
})

describe('并入其他地图作为一层（A5-3）', () => {
  const raw = () => ({
    scenes: [
      { _id: 'P', name: '北地全图', levels: [{ _id: 'P1', name: '1F' }], flags: {} },
      { _id: 'C', name: '旧仓库', width: 100, height: 100, levels: [{ _id: 'K', name: '1F' }], walls: [{ _id: 'w', c: [0, 0, 1, 1], levels: [] }], flags: { 'trpg-assistant': { parent: 'P' } } },
      { _id: 'D', name: '子地图', levels: [{ _id: 'D1', name: '1F' }], flags: { 'trpg-assistant': { parent: 'C' } } },
      { _id: 'T', name: '深水城', width: 100, height: 100, levels: [{ _id: 'T1', name: '1F' }, { _id: 'T2', name: '旧仓库' }], flags: {} },
    ],
    layers: [{ id: 'l', scene: 'C' }], positions: [{ who: 'party', scene: 'C' }], journal: [], folders: [], groups: [], sources: [],
  })
  it('拦：多层的图、并进自己、并进自己的子地图、目标不存在', () => {
    expect(mergeMapBlocker(raw(), 'T', 'P')).toMatch(/只有一层的图才能并成别的图的一层/)
    expect(mergeMapBlocker(raw(), 'C', 'C')).toBe('不能并进自己')
    expect(mergeMapBlocker(raw(), 'C', 'D')).toBe('不能并进自己的子地图')
    expect(mergeMapBlocker(raw(), 'C', 'X')).toBe('目标图不存在')
    expect(mergeMapBlocker(raw(), 'C', 'T')).toBeNull()
  })
  it('整张并入：层名 = 原地图名（同名加（2））、整张共用的归到这一层、位置跟着走、原图消失、子地图上移一级', () => {
    const r = mergeMapPlan(raw(), 'C', 'T', NONE)
    const m = r.map as ReturnType<typeof raw>
    expect(m.scenes.map((s) => s._id)).toEqual(['P', 'D', 'T'])
    const t = m.scenes.find((s) => s._id === 'T')!
    expect(t.levels.map((l) => l.name)).toEqual(['1F', '旧仓库', '旧仓库（2）'])
    expect(r.renamed).toEqual({ from: '旧仓库', to: '旧仓库（2）' })
    expect(m.positions[0]).toMatchObject({ scene: 'T', level: r.level })
    expect(m.layers[0]).toMatchObject({ scene: 'T', level: r.level })
    expect(r.movedUp).toEqual(['D'])
    expect(r.newParent).toEqual({ id: 'P', name: '北地全图' })
    expect((m.scenes.find((s) => s._id === 'D')!.flags as Record<string, { parent?: string }>)['trpg-assistant']?.parent).toBe('P')
  })
})

