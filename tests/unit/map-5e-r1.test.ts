// P8-5E 第一轮验收返工 R1：规划侧探针复现的五项严重缺陷，先写失败样本再改实现。
import { createPinia, setActivePinia } from 'pinia'
import { computed, shallowRef } from 'vue'
import { beforeEach, describe, expect, it } from 'vitest'
import { useMapOverlay } from '../../src/stores/map-overlay'
import { useMapNotes } from '../../src/stores/map-notes'
import { docsOfMap } from '../../src/core/map/library/docs'
import { sliceForExport } from '../../src/core/map/library/export'
import { movePageIn } from '../../src/core/map/note-move'
import { readNotes } from '../../src/core/map/journal'
import { NoteIndexSync } from '../../src/core/map/note-index'
import { linkTag } from '../../src/core/map/note-tags'
import type { Doc } from '../../src/core/map/overlay'

const F = 'trpg-assistant'
const page = (id: string, text: string, flags: Doc = {}): Doc => ({ _id: id, name: id, type: 'text', sort: 0, flags: { [F]: { entries: [text], ...flags } } })
const note = (id: string, pages: Doc[], flags: Doc = {}): Doc => ({ _id: id, name: `笔记${id}`, folder: null, pages, flags: { [F]: { manual: true, ...flags } } })
let seq = 0
const newId = (): string => `NEW${++seq}`.padEnd(16, 'x')

describe('R1-1 搬页保留实际有效的访问限制', () => {
  const imported = (): Doc => ({
    _id: 'I', name: '导入公开篇', folder: null,
    flags: { [F]: { source: 'FVTT 日志', ownershipRaw: { entry: 3, pages: { a: 3, b: 0, c: 1 } } } },
    pages: [page('a', '公开正文'), page('b', '原受限正文'), page('c', '有限正文')],
  })
  it('公开篇里单独受限（无权 / 有限）的页搬进公开自写笔记后，限知读不到', () => {
    const raw = { journal: [imported(), note('M', [page('m1', '自己的')])] }
    for (const pid of ['b', 'c']) {
      const r = movePageIn(raw, { from: 'I', page: pid, to: 'M', newId })
      const limited = readNotes(r.raw.journal, { sight: 'limited' }).find((n) => n.id === 'M')!
      expect(limited.text).not.toContain('受限正文')
      expect(limited.text).not.toContain('有限正文')
      expect(limited.pages.map((p) => p.id)).not.toContain(r.page)
      expect(readNotes(r.raw.journal).find((n) => n.id === 'M')!.text).toMatch(/受限正文|有限正文/) // 全知照常，原文不丢
    }
  })
  it('公开页搬过去仍然公开（不因为搬动变成秘密）', () => {
    const raw = { journal: [imported(), note('M', [page('m1', '自己的')])] }
    const r = movePageIn(raw, { from: 'I', page: 'a', to: 'M', newId })
    expect(readNotes(r.raw.journal, { sight: 'limited' }).find((n) => n.id === 'M')!.text).toContain('公开正文')
  })
})

describe('R1-2 限知下公开正文里指向秘密笔记 / 受限页的链接不泄露名称', () => {
  const journal = (): Doc[] => [
    note('S', [page('s1', '秘密内容')], { secret: true }),
    { ...note('V', [page('v1', '公开页'), page('v2', '受限页内容', { secret: true })]), name: '含秘密页的公开篇' },
    note('P', [page('p1', '见 {@link 暗影公会据点|trpg:note/S} 与 {@link 地下室|trpg:note/V/v2} 与 {@link 公开页|trpg:note/V/v1}。')]),
  ]
  it('readNotes 限知：搜索文字、页正文里都没有秘密目标的显示字和链接；公开目标的链接保留', () => {
    const p = readNotes(journal(), { sight: 'limited' }).find((n) => n.id === 'P')!
    expect(p.text).not.toContain('暗影公会据点')
    expect(p.text).not.toContain('地下室')
    expect(JSON.stringify(p.pages)).not.toContain('trpg:note/S')
    expect(JSON.stringify(p.pages)).not.toContain('trpg:note/V/v2')
    expect(JSON.stringify(p.pages)).toContain('trpg:note/V/v1')
  })
  it('全知照常看到全部', () => {
    const p = readNotes(journal()).find((n) => n.id === 'P')!
    expect(p.text).toContain('暗影公会据点')
    expect(JSON.stringify(p.pages)).toContain('trpg:note/S')
  })
})

describe('R1-3 撤销 / 延迟写入必须核对原战役、分支、空间', () => {
  it('删笔记的撤销在切换战役后不能写进另一个战役', () => {
    const block = shallowRef<Doc>({ scenes: [], layers: [], journal: [note('N', [page('p', 'x')])] })
    let ctx = 'campaign|A|save1'
    const deps = {
      raw: computed(() => block.value), readOnly: computed(() => false), allLayers: computed(() => []), scenes: computed(() => []),
      write: (fn: (m: unknown) => Doc) => { block.value = fn(block.value) }, edit: async () => undefined,
      kernelFolder: async (op: unknown) => op, kernelJournal: async (d: Doc) => d, storeBytes: async () => null,
      sight: () => 'full' as const, context: () => ctx,
    }
    const api = useMapNotes(deps as never)
    const undo = api.deleteNoteUndoable('N')
    expect(block.value.journal).toEqual([])
    ctx = 'campaign|B|save9' // 用户切到了别的战役，这时别的战役的数据在 raw 里
    block.value = { scenes: [], layers: [], journal: [] }
    expect(() => undo()).toThrow(/切换|没有写入/)
    expect(block.value.journal).toEqual([])
  })
  it('放图钉：等官方洗数据期间换了战役，不写', async () => {
    let ctx = 'a'
    const block = shallowRef<Doc>({ scenes: [{ _id: 'S' }], layers: [], journal: [note('N', [page('p', 'x')])] })
    let wrote = false
    const deps = {
      raw: computed(() => block.value), readOnly: computed(() => false), allLayers: computed(() => []), scenes: computed(() => block.value.scenes as never[]),
      write: () => undefined, edit: async (_id: string, _c: unknown, ensure?: () => void) => { ctx = 'b'; ensure?.(); wrote = true }, kernelFolder: async (op: unknown) => op, kernelJournal: async (d: Doc) => d, storeBytes: async () => null,
      sight: () => 'full' as const, context: () => ctx,
    }
    await expect(useMapNotes(deps as never).addNotePin('S', 'N', 'p', { x: 1, y: 1 })).rejects.toThrow(/切换|没有写入/)
    expect(wrote).toBe(false) // 写入前核对：不写
  })
})

describe('R1-4 同批跨地图集的关系：整批建一次身份映射，再分组', () => {
  beforeEach(() => setActivePinia(createPinia()))
  const feat = (id: string, props: Doc = {}): Doc => ({ id, type: 'Feature', geometry: { type: 'Point', coordinates: [1, 1] }, properties: { name: id, ...props } })
  const block = (): Doc => ({
    folders: [{ _id: 'F1', name: '集一', type: 'Scene', sort: 100 }, { _id: 'F2', name: '集二', type: 'Scene', sort: 200 }],
    scenes: [
      { _id: 'SA', name: '甲图', folder: 'F1', flags: { [F]: {} }, levels: [{ _id: 'LVA', name: 'g' }] },
      { _id: 'SB', name: '乙图', folder: 'F2', flags: { [F]: {} }, levels: [{ _id: 'LVB', name: 'g' }] },
    ],
    layers: [
      { id: 'LA', scene: 'SA', name: 'a', data: { features: [feat('1', { relatedPlaces: ['LB/9', 'scene:SB'] })] } },
      { id: 'LB', scene: 'SB', name: 'b', data: { features: [feat('9', { relatedPlaces: ['LA/1', 'scene:SA'] })] } },
    ],
    journal: [note('N', [page('p', '见 {@area 丙|LB/9}')])],
    sources: [],
    relLinks: [{ holder: { kind: 'embedded', scene: 'SA', field: 'tiles', id: 't1' }, type: 'entity', to: { kind: 'feature', layer: 'LB', feature: '9' } }],
    noteLinks: [{ holder: { kind: 'feature', layer: 'LA', feature: '1' }, note: 'N' }],
  })
  function run() {
    let b: unknown
    const deps = { raw: computed(() => b), composition: computed(() => ({ block: b ?? {}, missing: [] })), write: (fn: (m: unknown) => Doc) => { b = fn(b) }, writeStored: () => undefined, stored: () => b }
    const o = useMapOverlay(deps as never)
    const src = block()
    const item = (id: string) => ({ map: id, version: 'package', docs: docsOfMap(src, id)! })
    o.addCopies([item('SA'), item('SB')], {}, src)
    return b as { scenes: Doc[]; layers: Array<{ id: string; scene: string; data: { features: Array<{ properties: { relatedPlaces?: string[] } }> } }>; journal: Doc[]; relLinks?: Array<{ to: { layer: string } }> }
  }
  it('跨集放入后：互相指向的普通要素、地图、笔记正文里的 {@area} 都指向对方的新身份，没有任何 ext', () => {
    const g = run()
    expect(JSON.stringify(g)).not.toContain('ext:')
    const [la, lb] = g.layers
    const [sa, sb] = g.scenes
    expect(la!.data.features[0]!.properties.relatedPlaces).toEqual([`${lb!.id}/9`, `scene:${sb!._id}`])
    expect(lb!.data.features[0]!.properties.relatedPlaces).toEqual([`${la!.id}/1`, `scene:${sa!._id}`])
    expect(JSON.stringify(g.journal)).toContain(`{@area 丙|${lb!.id}/9}`)
  })
})

describe('R1-5 来源笔记 origin 不扩大导出页范围', () => {
  it('Scene.journalEntryPage 明确只挂 P，来源笔记 origin 指向导出图层：docsOfMap 与 sliceForExport 都只带 P', () => {
    const b: Doc = {
      folders: [{ _id: 'F1', name: '集', type: 'Scene', sort: 1 }],
      scenes: [{ _id: 'S', name: '图', folder: 'F1', journal: 'N', journalEntryPage: 'P', flags: { [F]: {} } }, { _id: 'S2', name: '同集没导的图', folder: 'F1', flags: { [F]: {} } }], // 整个地图集一起导时带整篇（规划 §4.11）
      layers: [{ id: 'L', scene: 'S', name: 'l', data: { features: [] } }],
      journal: [note('N', [page('P', '甲页'), page('Q', '乙页')], { origin: JSON.stringify(['L', 'f1']) })],
      sources: [],
    }
    expect((docsOfMap(b, 'S')!.notes[0]!.pages as Doc[]).map((p) => p._id)).toEqual(['P'])
    const out = sliceForExport(b, [{ id: 'S', base: false, notes: true, state: false }], () => undefined).block
    expect(((out.journal as Doc[])[0]!.pages as Doc[]).map((p) => p._id)).toEqual(['P'])
  })
  it('没有任何明确挂接的来源笔记仍然整篇随图走（旧行为保留）', () => {
    const b: Doc = {
      folders: [], scenes: [{ _id: 'S', name: '图', flags: { [F]: {} } }],
      layers: [{ id: 'L', scene: 'S', name: 'l', data: { features: [] } }],
      journal: [note('N', [page('P', '甲页'), page('Q', '乙页')], { origin: JSON.stringify(['L', 'f1']) })], sources: [],
    }
    expect((docsOfMap(b, 'S')!.notes[0]!.pages as Doc[]).map((p) => p._id)).toEqual(['P', 'Q'])
  })
})

describe('R1-6 内容相同不代表来源身份相同：批次身份表', () => {
  beforeEach(() => setActivePinia(createPinia()))
  const mk = (extra: Doc = {}): Doc => ({
    folders: [{ _id: 'F1', name: '集', type: 'Scene', sort: 1 }],
    scenes: [{ _id: 'SA', name: '甲', folder: 'F1', journal: 'N', flags: { [F]: {} } }, { _id: 'SB', name: '乙', folder: 'F1', journal: 'N', flags: { [F]: {} } }],
    layers: [], journal: [note('N', [page('p', '一页')], extra)], sources: [],
  })
  function place(b: Doc, ids: string[]) {
    let out: unknown
    const deps = { raw: computed(() => out), composition: computed(() => ({ block: out ?? {}, missing: [] })), write: (fn: (m: unknown) => Doc) => { out = fn(out) }, writeStored: () => undefined, stored: () => out }
    useMapOverlay(deps as never).addCopies(ids.map((id) => ({ map: id, version: 'package', docs: docsOfMap(b, id)! })), { atlas: 'T' }, b)
    return out as { journal: Doc[]; scenes: Doc[] }
  }
  it('同一张图在一批里放两份：各自独立的副本，不共用同一篇笔记', () => {
    const g = place(mk(), ['SA', 'SA'])
    expect(g.journal).toHaveLength(2)
    expect(new Set(g.scenes.map((s) => s.journal)).size).toBe(2)
  })
  it('不同的图共用的笔记仍然只落一份（只在不同图之间合并）', () => {
    const g = place(mk(), ['SA', 'SB'])
    expect(g.journal).toHaveLength(1)
  })
  it('两张图里同编号同正文，但来源章不同（不是同一篇的两份快照）：各留各的，并列入冲突', async () => {
    const { planNotes } = await import('../../src/core/map/library/note-batch')
    const b = mk()
    const a = docsOfMap(b, 'SA')!, c = docsOfMap(b, 'SB')!
    const stamped = (d: typeof a, campaign: string) => ({ ...d, notes: d.notes.map((n) => ({ ...n, flags: { [F]: { manual: true, from: { campaign, saves: ['s1'], id: 'N' } } } })) })
    const plan = planNotes([stamped(a, 'C1'), stamped(c, 'C2')], newId)
    expect(plan.presets[0]!.notes.get('N')).not.toBe(plan.presets[1]!.notes.get('N'))
    expect(plan.conflicts).toContain('N')
  })
})

describe('R1-7 限知：公开可写内容照常可改，无法隔离的改写和整篇删除请切到全知', () => {
  const mk = (sight: 'full' | 'limited') => {
    const block = shallowRef<Doc>({ scenes: [], layers: [], journal: [
      note('S', [page('s1', '秘密内容')], { secret: true }),
      note('P', [page('clean', '干净公开页'), page('linked', '见 {@link 暗影|trpg:note/S}'), page('sec', '正文'), page('hid', '隐藏页', { secret: true })]),
    ] })
    const deps = {
      raw: computed(() => block.value), readOnly: computed(() => false), allLayers: computed(() => []), scenes: computed(() => []),
      write: (fn: (m: unknown) => Doc) => { block.value = fn(block.value) }, edit: async () => undefined,
      kernelFolder: async (op: unknown) => op, kernelJournal: async (d: Doc) => d, storeBytes: async () => null, sight: () => sight,
    }
    return { api: useMapNotes(deps as never), block }
  }
  it('readNotes 标出哪些页读到的和原文一模一样（exact）', () => {
    const { api } = mk('limited')
    const pages = api.visibleById.value.get('P')!.pages
    expect(pages.map((p) => [p.id, p.exact])).toEqual([['clean', true], ['linked', false], ['sec', true]])
  })
  it('限知：干净的页可以单独改；有被过滤内容的页拒绝；原文其余页不动', () => {
    const { api, block } = mk('limited')
    api.setNotePage('P', 'clean', ['改过'])
    expect(JSON.stringify(block.value.journal)).toContain('改过')
    expect(() => api.setNotePage('P', 'linked', ['覆盖'])).toThrow(/切到全知/)
    expect(JSON.stringify(block.value.journal)).toContain('trpg:note/S') // 带着秘密链接的原文还在
    expect(JSON.stringify(block.value.journal)).toContain('隐藏页')
  })
  it('限知：整篇删除请切到全知；全知照常', () => {
    const lim = mk('limited')
    expect(() => lim.api.deleteNote('P')).toThrow(/全知/)
    expect(() => lim.api.deleteNoteUndoable('P')).toThrow(/全知/)
    const full = mk('full')
    full.api.deleteNote('P')
    expect((full.block.value.journal as Doc[]).map((n) => n._id)).toEqual(['S'])
  })
})

describe('R1-8 关联索引：改一页不重新翻全部页和要素', () => {
  const big = () => {
    const journal = Array.from({ length: 20 }, (_, n) => note(`N${n}`, Array.from({ length: 5 }, (_, p) => page(`p${p}`, `正文 ${linkTag('x', { kind: 'note', note: `N${(n + 1) % 20}` })}`))))
    const layers = Array.from({ length: 10 }, (_, l) => ({ id: `L${l}`, scene: 'S', data: { features: Array.from({ length: 50 }, (_, f) => ({ id: `f${f}`, properties: { note: [`N${f % 20}`] } })) } }))
    return { journal, layers, scenes: [{ _id: 'S', flags: {} }] as Doc[] }
  }
  it('改一页：只重算这一页；翻看的叶子数远小于全部（页 100 + 要素 500）', () => {
    const b = big()
    const s = new NoteIndexSync()
    s.sync(b as never)
    expect(s.parses).toBeGreaterThan(500)
    s.parses = 0; s.visits = 0
    const notes = [...b.journal]
    const n3 = notes[3]!
    notes[3] = { ...n3, pages: (n3.pages as Doc[]).map((p, i) => (i === 2 ? page('p2', '改过，没有链接') : p)) }
    const next = { ...b, journal: notes }
    s.sync(next as never)
    expect(s.parses).toBe(1)
    expect(s.visits).toBeLessThanOrEqual(5 + 1) // 这一篇的 5 页 + 场景一个；不进别的 19 篇、不进 10 层 500 个要素
    // 和从头重建完全一致
    const fresh = new NoteIndexSync(); fresh.sync(next as never)
    const snap = (x: NoteIndexSync) => [...x.index.backlinks.values()].flat().map((c) => `${c.source}>${c.target}:${c.reason}`).sort()
    expect(snap(s)).toEqual(snap(fresh))
  })
  it('改一个要素：只进它所在的那一层（50 个），不进别的 9 层和全部页', () => {
    const b = big()
    const s = new NoteIndexSync(); s.sync(b as never)
    s.parses = 0; s.visits = 0
    const layers = [...b.layers]
    const l4 = layers[4]!
    layers[4] = { ...l4, data: { features: l4.data.features.map((f, i) => (i === 7 ? { ...f, properties: { note: ['N9'] } } : f)) } }
    s.sync({ ...b, layers } as never)
    expect(s.parses).toBe(1)
    expect(s.visits).toBeLessThanOrEqual(50 + 1)
  })
})
