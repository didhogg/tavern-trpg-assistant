// 导入放置计划（P8-F3 导入地图树，驾驶员 12-15）：自动解析只按文件写明的关系和入口排；校验每条规则各一个反例；预览两边对得上。
import { describe, expect, it } from 'vitest'
import { planOf } from './map-plan-of'
import { planView, validatePlan, type ImportPlan } from '../../src/core/map/content/plan'
import type { ImportAnalysis } from '../../src/core/map/content/import'
import { sourceCan } from '../../src/core/map/content/home'
import type { SourceDoc } from '../../src/core/map/sources/records'
import { sourceUses } from '../../src/core/map/content/plan-uses'
import { assign, removePending, rename } from '../../src/core/map/content/plan-edit'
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

/** 同一批写上坐标系（和真实文件一样，由 GDAL 读出）：认关系只看坐标和范围，没写坐标的数据各自成图。 */
const located = (a: ImportAnalysis): ImportAnalysis => {
  const wkt = 'EPSG:4326'
  const fix = (l: LoadedSource): LoadedSource => ({ ...l, root: { projectWkt: wkt }, items: l.items.map((i) => (i.what === 'thing' ? { ...i, detail: { ...i.detail, crs: wkt } } : i.kind === 'image/png' ? { ...i, detail: { ...i.detail, gdal: { size: [100, 50], geoTransform: [0, 0.1, 0, 5, 0, -0.1], coordinateSystem: { wkt } } } } : i)) })
  // 数据的点真的落在 IA 的范围里（0–10 度 × 0–5 度）
  const points = new Map([['features', [[1, 1], [9, 4], [5, 2]].map((c, i) => ({ item: 'features', id: `#${i}`, value: { type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: c } } }))]])
  return { ...a, loaded: Object.fromEntries(Object.entries(a.loaded).map(([k, l]) => [k, k === 'P' ? l : k === 'G' ? { ...fix(l), objects: points } : fix(l)])) }
}

describe('自动解析', () => {
  it('新建到新地图集：图片、UVTT 各一张图，FVTT 每个场景一张图，日志进笔记库；没写坐标的数据和工程不猜属于谁，各自成图', async () => {
    const a = analysis()
    const plan = await planOf(a, { mode: 'new', atlas: { name: '新集' }, parent: null, name: '' }, view)
    expect(plan.atlases).toEqual([{ key: 'atlas1', name: '新集' }])
    expect(plan.maps.map((m) => [m.name, m.fvtt?.scene ?? null])).toEqual([['城', 's1'], ['城外', 's2'], ['floor', null], ['p', null], ['a', null], ['b', null], ['towns', null]])
    expect(plan.levels.map((l) => [l.uvtt ?? l.base])).toEqual([['U'], ['IA'], ['IB']])
    expect(plan.puts.filter((x) => x.as === 'notes')).toEqual([{ source: 'F', as: 'notes' }, { source: 'J', as: 'notes' }])
    expect(validatePlan(a, plan, view)).toEqual([])
    const v = planView(a, plan, view)
    expect(v.unplaced).toEqual([]) // N 没有读取器：进「跳过」，不算没分配
    expect(v.files.find((f) => f.source === 'N')).toMatchObject({ category: 'skipped', reason: expect.any(String) })
    expect(v.files.find((f) => f.source === 'Q')!.deps).toEqual(['t.gpkg', 't.gpkg'])
    expect(v.files.some((f) => f.source === 'T')).toBe(false)
  })
  it('只出一张图：数据挂到它上面；一张都不出：建一张只有数据的图（用入口给的名字）', async () => {
    const a = analysis()
    const one = located(only(a, ['IA', 'G']))
    const p1 = await planOf(one, { mode: 'new', atlas: { id: 'AT1' }, parent: 'S0', name: '港口' }, view)
    expect(p1.maps).toEqual([{ key: 'map1', name: '港口', atlas: { id: 'AT1' }, parent: { id: 'S0' } }])
    expect(p1.puts.map((x) => x.source)).toEqual(['G'])
    expect(validatePlan(one, p1, view)).toEqual([])
    const data = only(a, ['G', 'N'])
    const p2 = await planOf(data, { mode: 'new', atlas: { id: 'AT1' }, parent: null, name: '' }, view)
    expect(p2.maps.map((m) => m.name)).toEqual(['towns'])
    expect(validatePlan(data, p2, view)).toEqual([])
    const journal = only(a, ['J'])
    const p3 = await planOf(journal, { mode: 'new', atlas: { name: '空' }, parent: null, name: '' }, view)
    expect(p3).toEqual({ atlases: [], maps: [], levels: [], puts: [{ source: 'J', as: 'notes' }] }) // 只有日志：进笔记库，不建空地图集
    expect(validatePlan(journal, p3, view)).toEqual([])
    expect(validatePlan(journal, { ...p3, atlases: [{ key: 'x', name: '空' }] }, view)).toEqual(['新地图集「空」里没有地图（导入不留空地图集）'])
  })
  it('放进已有的图：图片成新层级，数据挂到指定层级', async () => {
    const a = only(analysis(), ['IA', 'G'])
    const plan = await planOf(a, { mode: 'into', scene: 'S0', level: 'LV0' }, view)
    expect(plan.levels).toEqual([{ key: 'level1', map: { id: 'S0' }, name: 'a', base: 'IA' }])
    expect(plan.puts).toEqual([{ source: 'G', as: 'data', map: { id: 'S0' }, level: { id: 'LV0' } }])
    expect(validatePlan(a, plan, view)).toEqual([])
  })
})

describe('准入：谁默认导入、谁默认不导入', () => {
  const plain = (extra: SourceDoc[] = []): ImportAnalysis => {
    const a = analysis()
    // 没有配准的普通图片 + 一份视频 + 一份 PDF，和明确的地图资料（数据）放在同一批
    const docs = [...a.docs.filter((d) => ['IA', 'G', 'N'].includes(d.id)), doc('P', 'image', 'preview.jpg'), doc('V', 'video', 'intro.mp4'), doc('PDF', 'pdf', 'handout.pdf'), ...extra]
    const L = { ...a.loaded, P: loaded([item('image', 'image/jpeg', 'picture', { width: 1200, height: 800 })]), V: loaded([item('video', 'video', 'picture')]), PDF: loaded([item('pages', 'pdf', 'foreign')]) }
    const st = (d: SourceDoc) => ({ id: d.id, name: d.name, reader: d.reader, saved: { ok: true, missing: [] }, read: L[d.id as keyof typeof L] ? { ok: true as const } : { ok: false as const, reason: '没有读取器' }, items: (L[d.id as keyof typeof L]?.items ?? []).map((i) => ({ ...i, read: true, display: { ok: true as const }, problems: [] })), problems: [] })
    return { ...a, docs, states: docs.map(st), loaded: L as ImportAnalysis['loaded'] }
  }
  it('同批已有明确的地图资料：没有配准的图片 / 视频 / PDF 归属不明 = 可选，默认不进计划；没有读取器的跳过并写原因', async () => {
    const a = located(plain())
    const plan = await planOf(a, { mode: 'new', atlas: { name: '新集' }, parent: null, name: '港口' }, view)
    const files = planView(a, plan, view).files
    expect(files.filter((f) => f.candidate).map((f) => f.source).sort()).toEqual(['P', 'PDF', 'V'])
    expect(files.filter((f) => f.category === 'skipped').map((f) => [f.source, f.reason])).toEqual([['N', expect.any(String)]])
    expect(plan.levels.map((l) => l.base)).toEqual(['IA'])
    expect(plan.puts.map((x) => x.source)).toEqual(['G']) // 只有写了位置的图和数据；N、P、V、PDF 都没进计划
    expect(validatePlan(a, plan, view)).toEqual([])
  })
  it('只选了图片（同批没有别的地图资料）：照旧直接当底图，不进可选', async () => {
    const a = plain()
    const only1 = { ...a, docs: a.docs.filter((d) => d.id === 'P'), states: a.states.filter((s) => s.id === 'P') }
    const plan = await planOf(only1, { mode: 'new', atlas: { name: '新集' }, parent: null, name: '' }, view)
    expect(planView(only1, plan, view).files.filter((f) => f.candidate)).toEqual([])
    expect(plan.levels.map((l) => l.base)).toEqual(['P'])
  })
  it('跳过的、读不了的：不管从哪个入口（直接构造计划）都放不进来', () => {
    const a = plain()
    const bad: ImportPlan = { atlases: [{ key: 'A', name: '集' }], maps: [{ key: 'M', name: '图', atlas: { key: 'A' }, parent: null }], levels: [], puts: [{ source: 'N', as: 'data', map: { key: 'M' }, level: null }, { source: 'G', as: 'data', map: { key: 'M' }, level: null }] }
    const problems = validatePlan(a, bad, view)
    expect(problems.some((x) => x.includes('z.xyz') && x.includes('不能导入'))).toBe(true)
    // 读不了（读取器认得、读取失败）同理
    const broken = { ...a, states: a.states.map((s) => (s.id === 'P' ? { ...s, read: { ok: false as const, reason: '文件不完整' } } : s)), loaded: Object.fromEntries(Object.entries(a.loaded).filter(([k]) => k !== 'P')) }
    expect(sourceCan(broken, broken.docs.find((d) => d.id === 'P')!)).toEqual({ none: { as: 'failed', reason: '文件不完整' } })
  })
})

describe('同批新建的地图树和层级', () => {
  const tree = (): ImportPlan => ({
    atlases: [{ key: 'A', name: '深水城套图' }],
    maps: [
      { key: 'm1', name: '深水城', atlas: { key: 'A' }, parent: null },
      { key: 'm2', name: '呵欠门旅店', atlas: { key: 'A' }, parent: { key: 'm1' } },
      { key: 'm3', name: '地下室', atlas: { key: 'A' }, parent: { key: 'm2' } },
    ],
    levels: [
      { key: 'd', map: { key: 'm2' }, name: '白天', base: 'IA' },
      { key: 'n', map: { key: 'm2' }, name: '夜晚', base: 'IB' },
      { key: 'c', map: { key: 'm1' }, name: '全城', base: 'IA' },
      { key: 'b', map: { key: 'm3' }, name: '地下', base: 'IB' },
    ],
    puts: [
      { source: 'G', as: 'data', map: { key: 'm2' }, level: null },
      { source: 'Q', as: 'data', map: { key: 'm2' }, level: { key: 'd' } },
    ],
  })
  it('三级上下级、层级各挂各的数据：校验通过，预览树和文件清单两边对得上', () => {
    const a = only(analysis(), ['IA', 'IB', 'G', 'Q'])
    expect(validatePlan(a, tree(), view)).toEqual([])
    const v = planView(a, tree(), view)
    const at = v.atlases.find((x) => x.pending)!
    expect(at.tree.map((n) => n.item.name)).toEqual(['深水城'])
    const inn = at.tree[0]!.children[0]!
    expect([inn.item.name, inn.depth, inn.children[0]!.item.name]).toEqual(['呵欠门旅店', 1, '地下室'])
    expect(inn.item.data).toEqual(['G'])
    expect(inn.item.levels.map((l) => [l.name, l.base, l.data])).toEqual([['白天', 'IA', ['Q']], ['夜晚', 'IB', []]])
    expect(v.files.find((f) => f.source === 'Q')!.placed).toEqual([{ as: 'data', map: { key: 'm2' }, level: { key: 'd' } }])
    expect(v.files.find((f) => f.source === 'IA')!.placed.length).toBe(2)
    expect(v.unplaced).toEqual([])
    expect(v.atlases.find((x) => !x.pending && 'id' in x.ref && x.ref.id === 'AT1')!.tree.map((n) => n.item.name)).toEqual(['旧图'])
  })
  it('每条规则各一个反例', () => {
    const a = analysis()
    const bad = (fn: (p: ImportPlan) => void): string[] => { const p = tree(); fn(p); return validatePlan(a, p, view) }
    expect(bad((p) => { p.maps[0]!.parent = { key: 'm3' } })).toContain('地图「深水城」的上下级绕成了一个圈')
    expect(bad((p) => { p.maps[1]!.parent = { key: 'm2' } })).toContain('地图「呵欠门旅店」不能当自己的上级')
    expect(bad((p) => { p.maps[0]!.parent = { id: 'S9' } })).toContain('地图「深水城」和上级「别处的图」不在同一个地图集')
    expect(bad((p) => { p.maps[0]!.atlas = { id: 'NOPE' } }).join()).toContain('要放的地图集不存在')
    expect(bad((p) => { p.puts.push({ source: 'T', as: 'data', map: { key: 'm1' }, level: null }) }).join()).toContain('是工程的依赖，只能跟着工程走')
    expect(bad((p) => { p.puts.push({ source: 'G', as: 'data', map: { key: 'm1' }, level: { key: 'd' } }) }).join()).toContain('要挂的层级不属于那张图')
    expect(bad((p) => { p.puts.push({ source: 'G', as: 'data', map: { id: 'S0' }, level: { id: 'LV9' } }) }).join()).toContain('要挂的层级不属于那张图')
    expect(bad((p) => { p.puts.push({ source: 'IA', as: 'base', map: { id: 'S0' }, level: { id: 'LV0' } }, { source: 'IB', as: 'base', map: { id: 'S0' }, level: { id: 'LV0' } }) }).join()).toContain('同一层不能换两次')
    expect(bad((p) => { p.puts.push({ source: 'IA', as: 'data', map: { key: 'm1' }, level: null }) }).join()).toContain('按格式要建成地图 / 层级')
    expect(bad((p) => { p.levels.push({ key: 'u', map: { id: 'S0' }, name: 'U', uvtt: 'U' }) }).join()).toContain('UVTT 只能建在新建的地图上')
    expect(bad((p) => { p.levels.push({ key: 'x', map: { key: 'm1' }, name: '空层' }) })).toContain('层级「空层」是空的（没有底图和数据）')
    expect(bad((p) => { p.maps.push({ key: 'm4', name: '空图', atlas: { key: 'A' }, parent: null }) })).toContain('地图「空图」是空的（没有底图、层级和数据）')
    expect(bad((p) => { p.maps.push({ key: 'f', name: '城', atlas: { key: 'A' }, parent: null, fvtt: { source: 'F', scene: 's1' } }); p.levels.push({ key: 'nv', map: { key: 'f' }, name: '?', native: 'L9' }) }).join()).toContain('不是这张 FVTT 场景自己的层级')
    expect(bad((p) => { p.maps.push({ key: 'f1', name: '城', atlas: { key: 'A' }, parent: null, fvtt: { source: 'F', scene: 's1' } }, { key: 'f2', name: '城2', atlas: { key: 'A' }, parent: null, fvtt: { source: 'F', scene: 's1' } }) }).join()).toContain('同一个 FVTT 场景只能建一张图')
    expect(bad((p) => { p.puts.push({ source: 'G', as: 'notes' }) }).join()).toContain('没有能进笔记库的日志')
    expect(bad((p) => { p.levels.push({ key: 'm1', map: { key: 'm1' }, name: 'x', base: 'IA' }) })).toContain('临时编号重复：m1')
  })
})

describe('同一层叠几份底图（P8-5-R：新画布按层叠着画，「画布画不了」的限制取消）', () => {
  const tiles = (id: string, reader = 'pmtiles'): SourceDoc => doc(id, reader, `${id}.${reader === 'video' ? 'mp4' : 'pmtiles'}`)
  const a2 = (): ImportAnalysis => {
    const a = analysis()
    const extra = [tiles('PM'), tiles('PN'), tiles('VD', 'video')]
    const L: Record<string, LoadedSource> = { ...a.loaded }
    for (const d of extra) L[d.id] = loaded([item('tiles', 'tiles', 'picture')])
    const st = (d: SourceDoc) => ({ id: d.id, name: d.name, reader: d.reader, saved: { ok: true, missing: [] }, read: { ok: true as const }, items: L[d.id]!.items.map((i) => ({ ...i, read: true, display: { ok: true as const }, problems: [] })), problems: [] })
    return { ...a, docs: [...a.docs, ...extra], states: [...a.states, ...extra.map(st)], loaded: L, files: [...a.files, ...extra.flatMap((d) => d.files)] }
  }
  const put = (source: string) => ({ source, as: 'base' as const, map: { id: 'S0' }, level: { id: 'LV0' } })
  const check = (ids: string[], v = view) => validatePlan(a2(), { atlases: [], maps: [], levels: [], puts: ids.map(put) }, v).join('；')
  it('图片、瓦片、视频怎么叠都行，和放的先后无关', () => {
    for (const ids of [['IA', 'PM'], ['PM', 'IA'], ['VD', 'PM'], ['IA', 'VD'], ['PM', 'PN'], ['IA'], ['PM']]) expect(check(ids), ids.join()).toBe('')
  })
  it('同一层的图片底图一批只能换一次；这一层原来有图片底图时换图、加瓦片都可以', () => {
    const withImage = readMap({ folders: [atlasFolder('AT1', '既有')], scenes: [{ _id: 'S0', name: '旧图', folder: 'AT1', levels: [{ _id: 'LV0', name: '一层', background: { src: 'old.png' } }], flags: {} }] }).view
    expect(check(['IA'], withImage)).toBe('')
    expect(check(['PM'], withImage)).toBe('')
    expect(check(['IA', 'IB'], withImage)).toContain('不能换两次')
  })
  it('待建的一层：图片在下、几份瓦片叠在上面，写成几条底图用途并记下先后；同一份放两次报出来', () => {
    const plan = (bases: string[]): ImportPlan => ({ atlases: [], maps: [{ key: 'm', name: '图', atlas: { id: 'AT1' }, parent: null }], levels: [{ key: 'l', map: { key: 'm' }, name: '一层', base: 'IA', bases }], puts: [] })
    expect(validatePlan(a2(), plan(['PM', 'IB']), view)).toEqual([])
    expect(validatePlan(a2(), plan(['PM', 'PM']), view).join()).toContain('放了两次')
    const uses = sourceUses(a2(), plan(['PM', 'IB']), { map: () => 'M', level: () => 'L', fvttMap: () => 'M', baseItem: () => 'x' })
    expect([...uses].map(([id, u]) => [id, u[0]!.as, u[0]!.view?.x?.order])).toEqual([['IA', 'base', undefined], ['PM', 'base', 0], ['IB', 'base', 1]])
  })
})

describe('分组、楼层各出哪一部分、自己的位置、另一版（P8-5-R 第 5a 步）', () => {
  const nested = (): ImportPlan => ({
    atlases: [{ key: 'A', name: '集' }],
    folders: [{ key: 'f2', name: '一层', atlas: { key: 'A' }, parent: { key: 'f1' } }, { key: 'f1', name: '地城', atlas: { key: 'A' }, parent: null }],
    maps: [{ key: 'm', name: '图', atlas: { key: 'A' }, folder: { key: 'f2' }, parent: null }],
    levels: [{ key: 'up', map: { key: 'm' }, name: '上层', base: 'IA' }, { key: 'down', map: { key: 'm' }, name: '下层', base: 'IB' }],
    puts: [{ source: 'Q', as: 'data', map: { key: 'm' }, level: { key: 'up' }, part: '地上' }, { source: 'Q', as: 'data', map: { key: 'm' }, level: { key: 'down' }, part: '地下' }],
  })
  it('预览给出文件夹（上级在前）和图所在的文件夹；没有图的文件夹跟着图一起去掉', () => {
    const a = analysis(), v = planView(a, nested(), view).atlases.find((x) => x.pending)!
    expect(v.folders.map((f) => f.name)).toEqual(['地城', '一层'])
    expect(v.tree[0]!.item.folder).toEqual({ key: 'f2' })
    expect(removePending(nested(), 'm').folders).toBeUndefined()
    expect(rename(nested(), 'm', '新名').folders).toHaveLength(2)
  })
  it('用途：两层各记自己那一部分；自己的位置写在用途上', () => {
    const p = nested(), place = { kind: 'affine' as const, a: 1, b: 0, c: 0, d: 0, e: -1, f: 0 }
    p.puts.push({ source: 'G', as: 'data', map: { key: 'm' }, level: null, place })
    expect(validatePlan(analysis(), p, view)).toEqual([])
    const uses = sourceUses(analysis(), p, { map: () => 'M', level: (l) => ('key' in l ? l.key : l.id), fvttMap: () => 'M', baseItem: () => 'x' })
    expect(uses.get('Q')).toEqual([{ as: 'data', scene: 'M', level: 'up', part: '地上' }, { as: 'data', scene: 'M', level: 'down', part: '地下' }])
    expect(uses.get('G')).toEqual([{ as: 'data', scene: 'M', place }])
  })
  it('另一版能指这份计划里待建的层；那一层没有图片底图就报出来', () => {
    const p: ImportPlan = { atlases: [], maps: [{ key: 'm', name: '图', atlas: { id: 'AT1' }, parent: null }], levels: [{ key: 'l', map: { key: 'm' }, name: '层', base: 'IA' }], puts: [] }
    const next = assign(analysis(), p, view, 'IB', { kind: 'level', map: { key: 'm' }, level: { key: 'l' }, as: 'version' })
    expect(next.puts).toEqual([{ source: 'IB', as: 'extra', kind: 'version', map: { key: 'm' }, level: { key: 'l' } }])
    expect(validatePlan(analysis(), next, view)).toEqual([])
    expect(validatePlan(analysis(), { ...next, levels: [{ key: 'l', map: { key: 'm' }, name: '层' }], puts: [...next.puts, { source: 'G', as: 'data', map: { key: 'm' }, level: { key: 'l' } }] }, view).join()).toContain('没有图片底图')
  })
})

import { putSources, readSources } from '../../src/core/map/sources/records'
describe('来源的去处（12-15：日志原件进笔记库）', () => {
  it('只进笔记库的来源能存、能读回；一个去处都没有的不许存', () => {
    const notes = doc('J', 'fvtt', 'notes.json', { uses: [{ as: 'notes' }] })
    const raw = putSources({}, [notes])
    const back = readSources(raw)
    expect(back.problems).toEqual([])
    expect(back.sources[0]!.uses).toEqual([{ as: 'notes' }])
    expect(() => putSources({}, [doc('N', 'none', 'z.xyz')])).toThrow(/没挂到任何地图上、也没进笔记库/)
  })
})

describe('SVG 当底图的尺寸（P8-F3 回归修：读取器把宽高记在 attrs）', async () => {
  const { svgSize } = await import('../../src/core/map/content/home')
  it('数字 / px 宽高直接用；百分比或没写用 viewBox；都没有 = 不知道', () => {
    expect(svgSize({ width: '1200', height: '900', viewBox: '0 0 10 10' })).toEqual({ width: 1200, height: 900 })
    expect(svgSize({ width: '640px', height: '480px' })).toEqual({ width: 640, height: 480 })
    expect(svgSize({ width: '100%', height: '100%', viewBox: '0 0 800,600' })).toEqual({ width: 800, height: 600 })
    expect(svgSize({ width: '10cm', height: '5cm' })).toBeNull()
    expect(svgSize({})).toBeNull()
  })
})

describe('玩家版（P8-2：作者 mapParent）', () => {
  it('FVTT 来源里一个场景是另一个的玩家版：不单建图，计划成「玩家版放到主图」；主图不在这批 = 照样单建一张', async () => {
    const a = analysis()
    a.vtt.F = { scenes: [{ id: 's1', name: '主图', levels: [{ id: 'L1', name: '地面' }] }, { id: 'sp', name: '主图（玩家版）', levels: [{ id: 'LP', name: '地面' }], player: 's1' }], journal: 0 }
    const plan = await planOf(only(a, ['F']), { mode: 'new', atlas: { name: '冒险' }, parent: null, name: '' }, view)
    expect(plan.maps.map((m) => m.fvtt?.scene)).toEqual(['s1'])
    const main = plan.maps[0]!.key
    expect(plan.puts.filter((x) => x.as === 'player')).toEqual([{ source: 'F', as: 'player', scene: 'sp', map: { key: main } }])
    expect(validatePlan(only(a, ['F']), plan, view)).toEqual([])
    a.vtt.F = { scenes: [{ id: 'sp', name: '只有玩家版', levels: [], player: 's-missing' }], journal: 0 }
    expect((await planOf(only(a, ['F']), { mode: 'new', atlas: { name: '冒险' }, parent: null, name: '' }, view)).maps.map((m) => m.fvtt?.scene)).toEqual(['sp'])
  })
  it('校验：玩家版场景不存在、主图不存在都报出来', async () => {
    const a = only(analysis(), ['F'])
    const base = await planOf(a, { mode: 'new', atlas: { name: '冒险' }, parent: null, name: '' }, view)
    expect(validatePlan(a, { ...base, puts: [...base.puts, { source: 'F', as: 'player', scene: 'nope', map: { key: base.maps[0]!.key } }] }, view).join()).toContain('没有这个玩家版场景')
    expect(validatePlan(a, { ...base, puts: [...base.puts, { source: 'F', as: 'player', scene: 's2', map: { id: 'gone' } }] }, view).join()).toContain('玩家版要放的地图不存在')
  })
})

describe('一份来源同时有底图和数据（GeoPackage：栅格瓦片 + 矢量表 + 无几何表）', () => {
  const mixed = (): ImportAnalysis => {
    const d = doc('GP', 'gdal', 'mix.gpkg')
    const items = [item('raster', 'raster', 'picture', { size: [1024, 512], geoTransform: [1000000, 100, 0, 5100000, 0, -100], coordinateSystem: { wkt: 'PROJCS["WGS 84 / Pseudo-Mercator"]' } }), item('places', 'vector', 'thing'), item('notes', 'attributes', 'thing')]
    const L = { GP: loaded(items) }
    return { batch: 'B', files: d.files, docs: [d], states: [{ id: 'GP', name: d.name, reader: 'gdal', saved: { ok: true, missing: [] }, read: { ok: true as const }, items: items.map((i) => ({ key: i.key, what: i.what, count: 1, display: { ok: true }, problems: [] })) }] as never, loaded: L, problems: [], fresh: [], vtt: {} }
  }
  it('底图放底图用途，数据项另放数据用途，不因为先认出底图就丢掉其余', async () => {
    const a = mixed()
    expect(sourceCan(a, a.docs[0]!)).toMatchObject({ base: 'raster', data: true })
    const plan = await planOf(a, { mode: 'new', atlas: { name: '新集' }, parent: null, name: '' }, view)
    expect(plan.levels.map((l) => l.bases)).toEqual([['GP']])
    expect(plan.puts).toEqual([{ source: 'GP', as: 'data', map: { key: plan.maps[0]!.key }, level: null }])
    expect(validatePlan(a, plan, view)).toEqual([])
  })
})
