// 导入预览里调整计划（P8-F3 前端①）：拖到地图集 / 图 / 层级按格式放；非法落点拒绝；取消分配腾空的待建层级 / 图一起去掉；合成多层、改上级。
import { describe, expect, it } from 'vitest'
import { planOf } from './map-plan-of'
import { planView, validatePlan, type ImportPlan } from '../../src/core/map/content/plan'
import { addMap, assign, attachResources, attachToMap, combineLevels, detachResource, mergePending, moveBase, nativeLevels, removePending, setNotes, setPendingParent, splitLevel, unassign } from '../../src/core/map/content/plan-edit'
import type { ImportAnalysis } from '../../src/core/map/content/import'
import type { SourceDoc } from '../../src/core/map/sources/records'
import type { CatalogItem, OriginalFile } from '../../src/core/map/sources/types'
import type { LoadedSource } from '../../src/core/map/content/views'
import { atlasFolder, readMap } from '../../src/core/map/data'

const file = (path: string): OriginalFile => ({ hash: path, name: path, path, size: 1, mime: 'application/octet-stream', asset: `trpg-asset/${path}` })
const doc = (id: string, reader: string, entry: string, over: Partial<SourceDoc> = {}): SourceDoc => ({ id, reader, entry, deps: [], open: {}, uses: [], view: {}, name: entry, batch: 'B', files: [file(entry)], ...over })
const item = (key: string, kind: string, what: CatalogItem['what'], detail: Record<string, unknown> = {}): CatalogItem => ({ key, name: key, kind, what, count: 1, detail })
const loaded = (items: CatalogItem[]): LoadedSource => ({ key: 'k', items, objects: new Map(), problems: [] })

function analysis(): ImportAnalysis {
  const docs = [
    // 图片带配准旁件（.pgw）= 文件自己写明了位置，算明确的地图资料；没有配准的图片在混合批里是可选（见下面「归属不明」）
    doc('IA', 'image', 'a.png', { deps: ['a.pgw'] }), doc('IB', 'image', 'b.png', { deps: ['b.pgw'] }), doc('G', 'geojson', 'towns.geojson'),
    doc('Q', 'qgis', 'p.qgs', { deps: ['t.gpkg'] }), doc('T', 'gdal', 't.gpkg', { parent: 'Q' }), doc('N', 'none', 'z.xyz'),
    doc('U', 'uvtt', 'floor.dd2vtt'), doc('F', 'fvtt', 'adv.json'), doc('J', 'fvtt', 'notes.json'),
  ]
  const img = loaded([item('image', 'image/png', 'picture', { width: 100, height: 50 })])
  const L: Record<string, LoadedSource> = {
    IA: img, IB: img, G: loaded([item('features', 'vector', 'thing')]), Q: loaded([item('lyr', 'vector', 'thing')]), T: loaded([item('t', 'vector', 'thing')]),
    U: loaded([item('image', 'image/png', 'picture')]), F: loaded([item('scenes', 'Scene', 'structure'), item('journal', 'JournalEntry', 'article')]), J: loaded([item('journal', 'JournalEntry', 'article')]),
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
  it('取消分配：它建出的图 / 层级、腾空的待建层级和图一起去掉；用户自己新建的空图留着；日志开关单独管', async () => {
    const a = only(analysis(), ['IA', 'IB', 'U', 'F', 'J', 'N'])
    let p = await planOf(a, { mode: 'new', atlas: { name: '新集' }, parent: null, name: '' }, view)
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
  it('两张图合成一张多层图；改上级不许成环；删待建地图集 = 里面的文件回到未分配', async () => {
    const a = analysis()
    let p = await planOf(only(a, ['IA', 'IB', 'G']), { mode: 'new', atlas: { name: '新集' }, parent: null, name: '' }, view)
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

// ───────── 5B0：瓦片 / 视频底图（默认分开、可合成一层、顺序）与随附资源 ─────────
describe('同层多份底图与随附资源', () => {
  // 两份瓦片包 + 数据 + 一个图标目录里的两张图片 + 一个说明文档；和天际同形状，但名字、数量都是这里随手写的
  const tiles = (): ImportAnalysis => {
    const n = (p: string): { name: string } => ({ name: p.split('/').pop()! }) // 来源名 = 文件名（和真实导入一样）
    const docs = [
      doc('T1', 'pmtiles', 'sets/part-1.pmtiles', n('sets/part-1.pmtiles')), doc('T2', 'pmtiles', 'sets/part-2.pmtiles', n('sets/part-2.pmtiles')), doc('D', 'geojson', 'sets/places.geojson', n('x/places.geojson')),
      doc('I1', 'image', 'sets/icons/a.png', n('a.png')), doc('I2', 'image', 'sets/icons/b.png', n('b.png')), doc('R', 'none', 'sets/说明.md', n('说明.md')),
    ]
    const L: Record<string, LoadedSource> = {
      T1: loaded([item('tiles', 'PMTiles 瓦片类型 3', 'picture', { header: { tileType: 3, minZoom: 0, maxZoom: 2, minLon: 0, minLat: 0, maxLon: 20, maxLat: 20 } })]), T2: loaded([item('tiles', 'PMTiles 瓦片类型 4', 'picture', { header: { tileType: 4, minZoom: 3, maxZoom: 4, minLon: 0, minLat: 0, maxLon: 20, maxLat: 20 } })]), D: { ...loaded([item('features', 'vector', 'thing', { crs: 'EPSG:4326' })]), objects: new Map([['features', [[1, 1], [9, 9], [4, 15]].map((c, i) => ({ item: 'features', id: `#${i}`, value: { type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: c } } }))]]) },
      I1: loaded([item('image', 'image/png', 'picture', { width: 20, height: 20 })]), I2: loaded([item('image', 'image/png', 'picture', { width: 20, height: 20 })]),
    }
    const st = (d: SourceDoc) => ({ id: d.id, name: d.name, reader: d.reader, saved: { ok: true, missing: [] }, read: L[d.id] ? { ok: true as const } : { ok: false as const, reason: '没有读取器' }, items: (L[d.id]?.items ?? []).map((i) => ({ ...i, read: true, display: { ok: true as const }, problems: [] })), problems: [] })
    return { batch: 'B', files: docs.flatMap((d) => d.files), docs, states: docs.map(st), loaded: L, problems: [], fresh: [], vtt: {} }
  }
  const target = { mode: 'new', atlas: { name: '集' }, parent: null, name: '' } as const
  const same = { sameTiles: async () => ({ n: 40, same: 0.97, off: 0.3, ok: true }) }

  it('内容没比对过、对不上：各自成图，不因为同一套坐标系就叠起来', async () => {
    const p = await planOf(tiles(), target, view)
    expect(p.levels.flatMap((l) => (l.bases ? [l.bases] : []))).toEqual([['T1'], ['T2']])
    expect(p.puts).toHaveLength(1) // 两份底图都装得下那份数据：分不清，数据自己一张
    expect(p.levels.some((l) => JSON.stringify(l.map) === JSON.stringify((p.puts[0] as { map: unknown }).map))).toBe(false)
  })
  it('范围相同、内容比对一致的几份底图叠在同一层（楼层只来自文件写明的），落在里面的数据挂整张图；图标图片是可选；说明文档跳过', async () => {
    const a = tiles()
    const p = await planOf(a, target, view, same)
    expect(p.maps.map((m) => m.name)).toEqual(['part']) // 两份文件名共同的开头，只是可改的默认名
    expect(p.levels.map((l) => l.bases)).toEqual([['T1', 'T2']])
    expect(p.puts).toEqual([{ source: 'D', as: 'data', map: { key: p.maps[0]!.key }, level: null }])
    const v = planView(a, p, view)
    expect(v.files.filter((f) => f.candidate).map((f) => f.source).sort()).toEqual(['I1', 'I2'])
    expect(v.files.find((f) => f.source === 'R')).toMatchObject({ category: 'skipped' })
    expect(validatePlan(a, p, view)).toEqual([])
  })
  it('用户选「组合」：两份并进一层，顺序可调；拆开后各回一层；合成后挂在被并掉那层上的数据改挂合成的层', async () => {
    const a = tiles()
    let p = await planOf(a, target, view, same)
    p = splitLevel(a, p, p.levels[0]!.key)
    const mk = { key: p.maps[0]!.key }
    const lv = p.levels.map((l) => l.key)
    p = { ...p, puts: [{ source: 'D', as: 'data', map: mk, level: { key: lv[1]! } }] } // 数据原来挂在第二层上
    p = combineLevels(p, lv)
    expect(p.levels).toHaveLength(1)
    expect(p.levels[0]!.bases).toEqual(['T1', 'T2'])
    expect(p.puts).toEqual([{ source: 'D', as: 'data', map: mk, level: { key: p.levels[0]!.key } }])
    expect(validatePlan(a, p, view)).toEqual([])
    p = moveBase(p, p.levels[0]!.key, 'T2', -1)
    expect(p.levels[0]!.bases).toEqual(['T2', 'T1'])
    expect(moveBase(p, p.levels[0]!.key, 'T2', -1)).toBe(p) // 已经在最上面：不动
    const back = splitLevel(a, p, p.levels[0]!.key)
    expect(back.levels.map((l) => [l.name, l.bases])).toEqual([['part-2', ['T2']], ['part-1', ['T1']]])
  })
  it('图片底图能和瓦片叠在同一层；同一份不能在一层放两次', () => {
    const a = tiles()
    const base: ImportPlan = { atlases: [{ key: 'A', name: '集' }], maps: [{ key: 'M', name: '图', atlas: { key: 'A' }, parent: null }], levels: [], puts: [] }
    expect(validatePlan(a, { ...base, levels: [{ key: 'L', map: { key: 'M' }, name: '层', base: 'I1', bases: ['T1'] }] }, view)).toEqual([])
    expect(validatePlan(a, { ...base, levels: [{ key: 'L', map: { key: 'M' }, name: '层', bases: ['T1', 'T1'] }] }, view).join('|')).toMatch(/放了两次/)
    expect(validatePlan(a, { ...base, levels: [{ key: 'L', map: { key: 'M' }, name: '层', bases: ['D'] }] }, view).join('|')).toMatch(/不是能当底图的/)
    expect(validatePlan(a, { ...base, puts: [{ source: 'T1', as: 'data', map: { key: 'M' }, level: null }] }, view).join('|')).toMatch(/不能当数据挂/)
  })
  it('随附资源：用户明确交给某份数据才跟着走；一份资源可以交给几份；取消随附回到可选；资源自己的去处另算', async () => {
    const a = tiles()
    let p = await planOf(a, target, view, same)
    expect(planView(a, p, view).files.find((f) => f.source === 'I1')).toMatchObject({ candidate: true, attachedTo: [] })
    p = attachResources(p, 'D', ['I1', 'I2'])
    expect(validatePlan(a, p, view)).toEqual([])
    const v = planView(a, p, view)
    expect(v.files.find((f) => f.source === 'D')!.attached).toEqual(['I1', 'I2'])
    expect(v.files.find((f) => f.source === 'I1')).toMatchObject({ attachedTo: ['D'], placed: [{ as: 'resource', to: 'D' }] })
    expect(v.unplaced).not.toContain('I1')
    p = attachResources(p, 'D', ['I2', 'I1']) // 重复交不重复记
    expect(p.attach).toEqual([{ to: 'D', resources: ['I1', 'I2'] }])
    p = detachResource(p, 'D', 'I1')
    expect(p.attach).toEqual([{ to: 'D', resources: ['I2'] }])
    expect(detachResource(p, 'D', 'I2').attach).toBeUndefined()
    const fresh = await planOf(a, target, view, same)
    expect(attachToMap(fresh, { key: fresh.maps[0]!.key }, ['I1']).attach).toEqual([{ to: 'D', resources: ['I1'] }])
    expect(() => attachToMap({ atlases: [], maps: [], levels: [], puts: [] }, { key: 'x' }, ['I1'])).toThrow(/还没有放数据/)
  })
  it('随附资源的校验：交给跳过的 / 自己 / 底图，或交的是数据、说明文档，都不行', async () => {
    const a = tiles()
    const p = await planOf(a, target, view, same)
    const bad = (attach: ImportPlan['attach']) => validatePlan(a, { ...p, attach }, view).join('|')
    expect(bad([{ to: 'D', resources: ['R'] }])).toMatch(/不能导入/)
    expect(bad([{ to: 'D', resources: ['D'] }])).toMatch(/不能随附给自己/)
    expect(bad([{ to: 'T1', resources: ['I1'] }])).toMatch(/没有「随附资源」这回事|没有放到任何地图上/)
    expect(bad([{ to: 'I1', resources: ['I2'] }])).toMatch(/没有放到任何地图上|不能导入|底图/)
  })
  it('拿掉随附给别人的那份数据：它收的资源回到没有归属，计划里不留悬空的随附记录', async () => {
    const a = tiles()
    const p = attachResources(await planOf(a, target, view, same), 'D', ['I1'])
    expect(unassign(p, 'D').attach).toBeUndefined()
    expect(unassign(p, 'I1').attach).toBeUndefined()
  })
})

// ───────── 落地后写进存档的样子：同层几份底图的用途、顺序、随附资源 ─────────
import { sourceUses, withResources } from '../../src/core/map/content/plan-uses'
describe('计划 → 来源用途（落地时写进存档的）', () => {
  const ids = { map: (r: { key: string } | { id: string }) => ('key' in r ? `M-${r.key}` : r.id), level: (r: { key: string } | { id: string }) => ('key' in r ? `L-${r.key}` : r.id), fvttMap: (k: string) => `M-${k}`, baseItem: () => 'tiles' }
  const a = (() => {
    const docs = [doc('T1', 'pmtiles', 'a.pmtiles', { name: 'a.pmtiles' }), doc('T2', 'pmtiles', 'b.pmtiles', { name: 'b.pmtiles' }), doc('D', 'geojson', 'p.geojson', { name: 'p.geojson' }), doc('I', 'image', 'ic/x.png', { name: 'x.png' })]
    return { batch: 'B', files: docs.flatMap((d) => d.files), docs, states: [], loaded: {}, problems: [], fresh: [], vtt: {} } as ImportAnalysis
  })()
  const plan = (bases: string[]): ImportPlan => ({ atlases: [], maps: [{ key: 'm', name: '图', atlas: { id: 'AT' }, parent: null }], levels: [{ key: 'l', map: { key: 'm' }, name: '层', bases }], puts: [{ source: 'D', as: 'data', map: { key: 'm' }, level: null }], attach: [{ to: 'D', resources: ['I'] }] })

  it('组合：同一层上两条底图用途，各自的 order 记顺序；只有一份时不写 order', () => {
    const u = sourceUses(a, plan(['T2', 'T1']), ids)
    expect(u.get('T2')).toEqual([{ as: 'base', scene: 'M-m', level: 'L-l', view: { tiles: { order: 0 } } }])
    expect(u.get('T1')).toEqual([{ as: 'base', scene: 'M-m', level: 'L-l', view: { tiles: { order: 1 } } }])
    expect(sourceUses(a, plan(['T1']), ids).get('T1')).toEqual([{ as: 'base', scene: 'M-m', level: 'L-l' }])
    expect(u.get('D')).toEqual([{ as: 'data', scene: 'M-m' }])
  })
  it('用途只按来源编号、图和层级编号存：和文件名无关（改名后关系照旧）', () => {
    const renamed = { ...a, docs: a.docs.map((d) => (d.id === 'T1' ? { ...d, name: '随便改个名.pmtiles', entry: 'zzz.pmtiles' } : d)) }
    expect(sourceUses(renamed, plan(['T2', 'T1']), ids).get('T1')).toEqual(sourceUses(a, plan(['T2', 'T1']), ids).get('T1'))
  })
  it('随附资源：文件和路径并进那份来源的原件表 / 依赖；资源自己没有去处就不单独成来源；原来的来源不被改写', () => {
    const p = plan(['T1'])
    const d = a.docs.find((x) => x.id === 'D')!
    const merged = withResources(a, p, d)
    expect(merged.files.map((f) => f.path)).toEqual(['p.geojson', 'ic/x.png'])
    expect(merged.deps).toEqual(['ic/x.png'])
    expect(d.files.map((f) => f.path)).toEqual(['p.geojson'])
    expect(sourceUses(a, p, ids).has('I')).toBe(false)
    expect(withResources(a, p, a.docs.find((x) => x.id === 'T1')!)).toBe(a.docs.find((x) => x.id === 'T1'))
  })
})
