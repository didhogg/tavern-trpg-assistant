// 导入放置计划（P8-F3 导入地图树，驾驶员 12-15）：自动解析只按文件写明的关系和入口排；校验每条规则各一个反例；预览两边对得上。
import { describe, expect, it } from 'vitest'
import { autoPlan, planView, validatePlan, type ImportPlan } from '../../src/core/map/content/plan'
import { placementOf, type ImportAnalysis } from '../../src/core/map/content/import'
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

describe('自动解析', () => {
  it('新建到新地图集：图片、UVTT 各一张图，FVTT 每个场景一张图，日志进笔记库；出好几张图时数据不猜、留给用户', () => {
    const a = analysis()
    const plan = autoPlan(a, { mode: 'new', atlas: { name: '新集' }, parent: null, name: '' }, view)
    expect(plan.atlases).toEqual([{ key: 'atlas1', name: '新集' }])
    expect(plan.maps.map((m) => [m.name, m.fvtt?.scene ?? null])).toEqual([['城', 's1'], ['城外', 's2'], ['floor', null], ['a', null], ['b', null]])
    expect(plan.levels.map((l) => [l.uvtt ?? l.base])).toEqual([['U'], ['IA'], ['IB']])
    expect(plan.puts).toEqual([{ source: 'F', as: 'notes' }, { source: 'J', as: 'notes' }])
    expect(validatePlan(a, plan, view)).toEqual([])
    const v = planView(a, plan, view)
    expect(v.unplaced.sort()).toEqual(['G', 'Q']) // N 没有读取器：进「跳过」，不算没分配
    expect(v.files.find((f) => f.source === 'N')).toMatchObject({ category: 'skipped', reason: expect.any(String) })
    expect(v.files.find((f) => f.source === 'Q')!.deps).toEqual(['t.gpkg', 't.gpkg'])
    expect(v.files.some((f) => f.source === 'T')).toBe(false)
  })
  it('只出一张图：数据挂到它上面；一张都不出：建一张只有数据的图（用入口给的名字）', () => {
    const a = analysis()
    const one = only(a, ['IA', 'G', 'Q'])
    const p1 = autoPlan(one, { mode: 'new', atlas: { id: 'AT1' }, parent: 'S0', name: '港口' }, view)
    expect(p1.maps).toEqual([{ key: 'map1', name: '港口', atlas: { id: 'AT1' }, parent: { id: 'S0' } }])
    expect(p1.puts.map((x) => x.source)).toEqual(['Q', 'G']) // 按文件名排
    expect(validatePlan(one, p1, view)).toEqual([])
    const data = only(a, ['G', 'N'])
    const p2 = autoPlan(data, { mode: 'new', atlas: { id: 'AT1' }, parent: null, name: '' }, view)
    expect(p2.maps.map((m) => m.name)).toEqual(['towns'])
    expect(validatePlan(data, p2, view)).toEqual([])
    const journal = only(a, ['J'])
    const p3 = autoPlan(journal, { mode: 'new', atlas: { name: '空' }, parent: null, name: '' }, view)
    expect(p3).toEqual({ atlases: [], maps: [], levels: [], puts: [{ source: 'J', as: 'notes' }] }) // 只有日志：进笔记库，不建空地图集
    expect(validatePlan(journal, p3, view)).toEqual([])
    expect(validatePlan(journal, { ...p3, atlases: [{ key: 'x', name: '空' }] }, view)).toEqual(['新地图集「空」里没有地图（导入不留空地图集）'])
  })
  it('放进已有的图：图片成新层级，数据挂到指定层级', () => {
    const a = only(analysis(), ['IA', 'G'])
    const plan = autoPlan(a, { mode: 'into', scene: 'S0', level: 'LV0' }, view)
    expect(plan.levels).toEqual([{ key: 'level1', map: { id: 'S0' }, name: 'a', base: 'IA' }])
    expect(plan.puts).toEqual([{ source: 'G', as: 'data', map: { id: 'S0' }, level: { id: 'LV0' } }])
    expect(validatePlan(a, plan, view)).toEqual([])
  })
})

describe('准入：谁默认导入、谁默认不导入', () => {
  const plain = (extra: SourceDoc[] = []): ImportAnalysis => {
    const a = analysis()
    // 没有配准的普通图片 + 一份视频 + 一份 PDF，和明确的地图资料（数据）放在同一批
    const docs = [...a.docs.filter((d) => ['G', 'N'].includes(d.id)), doc('P', 'image', 'preview.jpg'), doc('V', 'video', 'intro.mp4'), doc('PDF', 'pdf', 'handout.pdf'), ...extra]
    const L = { ...a.loaded, P: loaded([item('image', 'image/jpeg', 'picture', { width: 1200, height: 800 })]), V: loaded([item('video', 'video', 'picture')]), PDF: loaded([item('pages', 'pdf', 'foreign')]) }
    const st = (d: SourceDoc) => ({ id: d.id, name: d.name, reader: d.reader, saved: { ok: true, missing: [] }, read: L[d.id as keyof typeof L] ? { ok: true as const } : { ok: false as const, reason: '没有读取器' }, items: (L[d.id as keyof typeof L]?.items ?? []).map((i) => ({ ...i, read: true, display: { ok: true as const }, problems: [] })), problems: [] })
    return { ...a, docs, states: docs.map(st), loaded: L as ImportAnalysis['loaded'] }
  }
  it('同批已有明确的地图资料：没有配准的图片 / 视频 / PDF 归属不明 = 可选，默认不进计划；没有读取器的跳过并写原因', () => {
    const a = plain()
    const p = placementOf(a)
    expect(p.candidates.sort()).toEqual(['P', 'PDF', 'V'])
    expect(p.skipped).toEqual([{ source: 'N', reason: expect.any(String) }])
    const plan = autoPlan(a, { mode: 'new', atlas: { name: '新集' }, parent: null, name: '港口' }, view)
    expect(plan.levels).toEqual([])
    expect(plan.puts.map((x) => x.source)).toEqual(['G']) // 只有数据；N、P、V、PDF 都没进计划
    expect(validatePlan(a, plan, view)).toEqual([])
  })
  it('只选了图片（同批没有别的地图资料）：照旧直接当底图，不进可选', () => {
    const a = plain()
    const only1 = { ...a, docs: a.docs.filter((d) => d.id === 'P'), states: a.states.filter((s) => s.id === 'P') }
    expect(placementOf(only1).candidates).toEqual([])
    const plan = autoPlan(only1, { mode: 'new', atlas: { name: '新集' }, parent: null, name: '' }, view)
    expect(plan.levels.map((l) => l.base)).toEqual(['P'])
  })
  it('跳过的、读不了的：不管从哪个入口（直接构造计划）都放不进来', () => {
    const a = plain()
    const bad: ImportPlan = { atlases: [{ key: 'A', name: '集' }], maps: [{ key: 'M', name: '图', atlas: { key: 'A' }, parent: null }], levels: [], puts: [{ source: 'N', as: 'data', map: { key: 'M' }, level: null }, { source: 'G', as: 'data', map: { key: 'M' }, level: null }] }
    const problems = validatePlan(a, bad, view)
    expect(problems.some((x) => x.includes('z.xyz') && x.includes('不能导入'))).toBe(true)
    // 读不了（读取器认得、读取失败）同理
    const broken = { ...a, states: a.states.map((s) => (s.id === 'P' ? { ...s, read: { ok: false as const, reason: '文件不完整' } } : s)), loaded: Object.fromEntries(Object.entries(a.loaded).filter(([k]) => k !== 'P')) }
    expect(placementOf(broken).failed).toEqual([{ source: 'P', reason: '文件不完整' }])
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

describe('同一层的底图按最终状态汇总：图片、瓦片、视频共用 combineBlocker，和放的先后无关', () => {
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
  const check = (ids: string[], existing?: Parameters<typeof validatePlan>[3], v = view) => validatePlan(a2(), { atlases: [], maps: [], levels: [], puts: ids.map(put) }, v, existing).join('；')
  it('同批先放图片、再放 PMTiles：拒绝；先放 PMTiles、再放图片：也拒绝', () => {
    expect(check(['IA', 'PM'])).toContain('一层只能放它一份')
    expect(check(['PM', 'IA'])).toContain('一层只能放它一份')
  })
  it('同批的视频和 PMTiles、视频和图片也拒绝', () => {
    expect(check(['VD', 'PM'])).toContain('一层只能放它一份')
    expect(check(['PM', 'VD'])).toContain('一层只能放它一份')
    expect(check(['IA', 'VD'])).toContain('一层只能放它一份')
  })
  it('合法：几份离线瓦片包叠在一层；单独一张图片；单独一份瓦片', () => {
    expect(check(['PM', 'PN'])).toBe('')
    expect(check(['IA'])).toBe('')
    expect(check(['PM'])).toBe('')
  })
  it('已有底图：这一层已有图片底图时，加瓦片拒绝；换成另一张图片是正常换图', () => {
    const withImage = readMap({ folders: [atlasFolder('AT1', '既有')], scenes: [{ _id: 'S0', name: '旧图', folder: 'AT1', levels: [{ _id: 'LV0', name: '一层', background: { src: 'old.png' } }], flags: {} }] }).view
    expect(check(['PM'], undefined, withImage)).toContain('一层只能放它一份')
    expect(check(['IA'], undefined, withImage)).toBe('')
  })
  it('已有瓦片包：再放图片拒绝（图片不会换掉瓦片），再放瓦片包可以', () => {
    const existing = () => [{ name: '旧瓦片', reader: 'pmtiles' }]
    expect(check(['IA'], existing)).toContain('一层只能放它一份')
    expect(check(['PM'], existing)).toBe('')
    expect(check(['VD'], existing)).toContain('一层只能放它一份')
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
  const { svgSize } = await import('../../src/core/map/content/import')
  it('数字 / px 宽高直接用；百分比或没写用 viewBox；都没有 = 不知道', () => {
    expect(svgSize({ width: '1200', height: '900', viewBox: '0 0 10 10' })).toEqual({ width: 1200, height: 900 })
    expect(svgSize({ width: '640px', height: '480px' })).toEqual({ width: 640, height: 480 })
    expect(svgSize({ width: '100%', height: '100%', viewBox: '0 0 800,600' })).toEqual({ width: 800, height: 600 })
    expect(svgSize({ width: '10cm', height: '5cm' })).toBeNull()
    expect(svgSize({})).toBeNull()
  })
})

describe('玩家版（P8-2：作者 mapParent）', () => {
  it('FVTT 来源里一个场景是另一个的玩家版：不单建图，计划成「玩家版放到主图」；主图不在这批 = 照样单建一张', () => {
    const a = analysis()
    a.vtt.F = { scenes: [{ id: 's1', name: '主图', levels: [{ id: 'L1', name: '地面' }] }, { id: 'sp', name: '主图（玩家版）', levels: [{ id: 'LP', name: '地面' }], player: 's1' }], journal: 0 }
    const plan = autoPlan(only(a, ['F']), { mode: 'new', atlas: { name: '冒险' }, parent: null, name: '' }, view)
    expect(plan.maps.map((m) => m.fvtt?.scene)).toEqual(['s1'])
    const main = plan.maps[0]!.key
    expect(plan.puts.filter((x) => x.as === 'player')).toEqual([{ source: 'F', as: 'player', scene: 'sp', map: { key: main } }])
    expect(validatePlan(only(a, ['F']), plan, view)).toEqual([])
    a.vtt.F = { scenes: [{ id: 'sp', name: '只有玩家版', levels: [], player: 's-missing' }], journal: 0 }
    expect(autoPlan(only(a, ['F']), { mode: 'new', atlas: { name: '冒险' }, parent: null, name: '' }, view).maps.map((m) => m.fvtt?.scene)).toEqual(['sp'])
  })
  it('校验：玩家版场景不存在、主图不存在都报出来', () => {
    const a = only(analysis(), ['F'])
    const base = autoPlan(a, { mode: 'new', atlas: { name: '冒险' }, parent: null, name: '' }, view)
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
  it('底图放底图用途，数据项另放数据用途，不因为先认出底图就丢掉其余', () => {
    const a = mixed()
    const p = placementOf(a)
    expect(p.bases.map((b) => b.source)).toEqual(['GP'])
    expect(p.data).toEqual(['GP'])
    const plan = autoPlan(a, { mode: 'new', atlas: { name: '新集' }, parent: null, name: '' }, view)
    expect(plan.levels.map((l) => l.bases)).toEqual([['GP']])
    expect(plan.puts).toEqual([{ source: 'GP', as: 'data', map: { key: plan.maps[0]!.key }, level: null }])
    expect(validatePlan(a, plan, view)).toEqual([])
  })
})
