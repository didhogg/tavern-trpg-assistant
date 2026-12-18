// 导入预览里调整计划（P8-F3 前端①）：拖到地图集 / 图 / 层级按格式放；非法落点拒绝；取消分配腾空的待建层级 / 图一起去掉；合成多层、改上级。
import { describe, expect, it } from 'vitest'
import { autoPlan, planView, validatePlan, type ImportPlan } from '../../src/core/map/content/plan'
import { addMap, assign, mergePending, nativeLevels, removePending, setNotes, setPendingParent, unassign } from '../../src/core/map/content/plan-edit'
import type { ImportAnalysis } from '../../src/core/map/content/import'
import type { SourceDoc } from '../../src/core/map/sources/records'
import type { CatalogItem, OriginalFile } from '../../src/core/map/sources/types'
import type { LoadedSource } from '../../src/core/map/content/views'
import { atlasFolder, readMap } from '../../src/core/map/data'

const file = (path: string): OriginalFile => ({ hash: path, name: path, path, size: 1, mime: 'application/octet-stream', asset: `trpg-asset/${path}` })
const doc = (id: string, reader: string, entry: string, over: Partial<SourceDoc> = {}): SourceDoc => ({ id, reader, entry, deps: [], open: {}, uses: [], view: {}, name: entry, batch: 'B', files: [file(entry)], ...over })
const item = (key: string, kind: string, family: 'base' | 'data', detail: Record<string, unknown> = {}): CatalogItem => ({ key, name: key, kind, family, count: 1, detail })
const loaded = (items: CatalogItem[]): LoadedSource => ({ key: 'k', items, objects: new Map(), problems: [] })

function analysis(): ImportAnalysis {
  const docs = [
    doc('IA', 'image', 'a.png'), doc('IB', 'image', 'b.png'), doc('G', 'geojson', 'towns.geojson'),
    doc('Q', 'qgis', 'p.qgs', { deps: ['t.gpkg'] }), doc('T', 'gdal', 't.gpkg', { parent: 'Q' }), doc('N', 'none', 'z.xyz'),
    doc('U', 'uvtt', 'floor.dd2vtt'), doc('F', 'fvtt', 'adv.json'), doc('J', 'fvtt', 'notes.json'),
  ]
  const img = loaded([item('image', 'image/png', 'base', { width: 100, height: 50 })])
  const L: Record<string, LoadedSource> = {
    IA: img, IB: img, G: loaded([item('features', 'vector', 'data')]), Q: loaded([item('lyr', 'vector', 'data')]), T: loaded([item('t', 'vector', 'data')]),
    U: loaded([item('image', 'image/png', 'base')]), F: loaded([item('scenes', 'Scene', 'data'), item('journal', 'JournalEntry', 'data')]), J: loaded([item('journal', 'JournalEntry', 'data')]),
  }
  const state = (d: SourceDoc) => ({ id: d.id, name: d.name, reader: d.reader, saved: { ok: true, missing: [] }, read: L[d.id] ? { ok: true as const } : { ok: false as const, reason: '没有读取器' }, items: (L[d.id]?.items ?? []).map((i) => ({ ...i, read: true, display: { ok: true as const }, problems: [] })), problems: [] })
  return {
    batch: 'B', files: docs.flatMap((d) => d.files), docs, states: docs.map(state), loaded: L, problems: [], fresh: [],
    vtt: { F: { scenes: [{ id: 's1', name: '城', levels: [{ id: 'L1', name: '地面' }, { id: 'L2', name: '地下' }] }, { id: 's2', name: '城外', levels: [] }], journal: 3 }, J: { scenes: [], journal: 2 } },
  }
}
const view = readMap({ folders: [atlasFolder('AT1', '既有'), atlasFolder('AT2', '别处')], scenes: [
  { _id: 'S0', name: '旧图', folder: 'AT1', levels: [{ _id: 'LV0', name: '一层' }], flags: {} },
  { _id: 'S9', name: '别处的图', folder: 'AT2', levels: [{ _id: 'LV9', name: '一层' }], flags: {} },
] }).view
const only = (a: ImportAnalysis, ids: string[]): ImportAnalysis => ({ ...a, docs: a.docs.filter((d) => ids.includes(d.id) || ids.includes(d.parent ?? '')), states: a.states.filter((s) => ids.includes(s.id) || a.docs.find((d) => d.id === s.id)?.parent && ids.includes(a.docs.find((d) => d.id === s.id)!.parent!)) })

const empty = (): ImportPlan => ({ atlases: [], maps: [], levels: [], puts: [] })

describe('不同图的层级编号相同（空白图的默认层都叫同一个编号）', () => {
  const twin = readMap({ folders: [atlasFolder('AT1', '既有')], scenes: [
    { _id: 'SA', name: '甲', folder: 'AT1', levels: [{ _id: 'defaultLevel0000', name: '一层' }], flags: {} },
    { _id: 'SB', name: '乙', folder: 'AT1', levels: [{ _id: 'defaultLevel0000', name: '一层' }], flags: {} },
  ] }).view
  it('放进甲的底图不会显示在乙的同名层上；两张图各安排一张底图不互相冲突', () => {
    const a = analysis()
    let p = assign(a, empty(), twin, 'IA', { kind: 'level', map: { id: 'SA' }, level: { id: 'defaultLevel0000' } })
    const v = planView(a, p, twin)
    const levelsOf = (name: string) => v.atlases[0]!.tree.map((n) => n.item).find((m) => m.name === name)!.levels
    expect(levelsOf('甲')[0]!.base).toBe('IA')
    expect(levelsOf('乙')[0]!.base).toBeNull()
    p = assign(a, p, twin, 'IB', { kind: 'level', map: { id: 'SB' }, level: { id: 'defaultLevel0000' } })
    expect(validatePlan(a, p, twin)).toEqual([])
  })
})

describe('调整放置计划', () => {
  it('图片拖到地图集 = 新图一层；再拖一张到这张图 = 加一层；拖到已有图的层 = 换底图', () => {
    const a = analysis()
    let p = assign(a, empty(), view, 'IA', { kind: 'atlas', atlas: { id: 'AT1' } })
    expect(p.maps).toEqual([{ key: 'map1', name: 'a', atlas: { id: 'AT1' }, parent: null }])
    p = assign(a, p, view, 'IB', { kind: 'map', map: { key: 'map1' } })
    expect(p.levels.map((l) => [l.map, l.base])).toEqual([[{ key: 'map1' }, 'IA'], [{ key: 'map1' }, 'IB']])
    p = assign(a, p, view, 'IB', { kind: 'level', map: { id: 'S0' }, level: { id: 'LV0' } })
    expect(p.puts).toEqual([{ source: 'IB', as: 'base', map: { id: 'S0' }, level: { id: 'LV0' } }])
    expect(p.levels.length).toBe(1)
    expect(validatePlan(a, p, view)).toEqual([])
  })
  it('数据挂整张图或某一层；FVTT 场景层级按需建临时层级；不能放的落点给出原因', () => {
    const a = analysis()
    let p = assign(a, empty(), view, 'F', { kind: 'atlas', atlas: { id: 'AT1' } })
    expect(p.maps.map((m) => m.name)).toEqual(['城', '城外'])
    expect(nativeLevels(a, p.maps[0]!)).toEqual([{ native: 'L1', name: '地面' }, { native: 'L2', name: '地下' }])
    p = assign(a, p, view, 'G', { kind: 'level', map: { key: 'map1' }, level: { native: 'L2', name: '地下' } })
    expect(p.levels).toEqual([{ key: 'level3', map: { key: 'map1' }, name: '地下', native: 'L2' }])
    expect(p.puts).toEqual([{ source: 'G', as: 'data', map: { key: 'map1' }, level: { key: 'level3' } }])
    expect(() => assign(a, p, view, 'IA', { kind: 'map', map: { key: 'map1' } })).toThrow(/FVTT/)
    expect(() => assign(a, p, view, 'U', { kind: 'map', map: { id: 'S0' } })).toThrow(/UVTT/)
    expect(() => assign(a, p, view, 'J', { kind: 'map', map: { id: 'S0' } })).toThrow(/笔记库/)
    expect(() => assign(a, p, view, 'G', { kind: 'notes' })).toThrow(/日志/)
    expect(validatePlan(a, p, view)).toEqual([])
  })
  it('取消分配：它建出的图 / 层级、腾空的待建层级和图一起去掉；用户自己新建的空图留着；日志开关单独管', () => {
    const a = analysis()
    let p = autoPlan(a, { mode: 'new', atlas: { name: '新集' }, parent: null, name: '' }, view)
    p = unassign(p, 'IA')
    expect(p.maps.map((m) => m.name)).toEqual(['城', '城外', 'floor', 'b'])
    p = unassign(p, 'F')
    expect(p.maps.map((m) => m.name)).toEqual(['floor', 'b'])
    expect(p.puts).toEqual([{ source: 'F', as: 'notes' }, { source: 'J', as: 'notes' }])
    p = setNotes(p, 'F', false)
    expect(p.puts).toEqual([{ source: 'J', as: 'notes' }])
    const made = addMap(p, { id: 'AT1' }, null, '空图')
    expect(unassign(made.plan, 'IB').maps.map((m) => m.name)).toEqual(['floor', '空图'])
    expect(validatePlan(a, made.plan, view)).toContain('地图「空图」是空的（没有底图、层级和数据）')
  })
  it('两张图合成一张多层图；改上级不许成环；删待建地图集 = 里面的文件回到未分配', () => {
    const a = analysis()
    let p = autoPlan(only(a, ['IA', 'IB', 'G']), { mode: 'new', atlas: { name: '新集' }, parent: null, name: '' }, view)
    expect(() => assign(a, p, view, 'G', { kind: 'map', map: { key: 'nope' } })).toThrow(/不存在/)
    p = assign(a, p, view, 'G', { kind: 'map', map: { key: 'map4' } })
    p = mergePending(p, view, 'map4', { key: 'map2' })
    expect(p.maps.map((m) => m.key)).toEqual(['map2'])
    expect(p.levels.map((l) => l.base)).toEqual(['IA', 'IB'])
    expect(p.puts).toEqual([{ source: 'G', as: 'data', map: { key: 'map2' }, level: { key: 'level5' } }])
    const child = addMap(p, { key: 'atlas1' }, { key: 'map2' }, '子图')
    expect(() => setPendingParent(child.plan, view, 'map2', { key: child.key })).toThrow(/下级/)
    const moved = setPendingParent(child.plan, view, 'map2', { id: 'S0' })
    expect(moved.maps.every((m) => 'id' in m.atlas && m.atlas.id === 'AT1')).toBe(true)
    expect(moved.atlases).toEqual([])
    const gone = removePending(p, 'atlas1')
    expect(gone.maps).toEqual([])
    expect(planView(a, gone, view).unplaced).toContain('IA')
  })
})
