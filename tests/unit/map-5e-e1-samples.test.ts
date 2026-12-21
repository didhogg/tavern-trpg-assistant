// P8-5E E1 最小失败样本（规划 §0.3 / §4.1）：先在这里复现现有代码的真实缺口，再动实现。
//   这些样本只用现有纯函数 / store 工厂 + 拟议的 map.noteLinks 形状；不代表现网已有这种数据。
//   noteLinks[] 一行 = { holder, note, page? }；holder 种类见 差额卡（scene / feature / embedded / actor / item / entry）。
import { createPinia, setActivePinia } from 'pinia'
import { computed } from 'vue'
import { beforeEach, describe, expect, it } from 'vitest'
import { useMapOverlay } from '../../src/stores/map-overlay'
import { useMapNotes } from '../../src/stores/map-notes'
import { sliceForExport } from '../../src/core/map/library/export'
import { docsOfMap } from '../../src/core/map/library/docs'
import { placeCopies } from '../../src/core/map/library/place'
import { deleteScene } from '../../src/core/map/ops'
import { readNotes } from '../../src/core/map/journal'
import { entriesToDoc, docToEntries } from '../../src/core/map/note-doc'
import type { BaseDocs, Doc } from '../../src/core/map/overlay'
import { parseExt } from '../../src/core/map/lineage'

const F = 'trpg-assistant'
const page = (id: string, text: string, flags: Doc = {}): Doc => ({ _id: id, name: id, type: 'text', sort: 0, flags: { [F]: { entries: [text], ...flags } } })
const note = (id: string, pages: Doc[], flags: Doc = {}): Doc => ({ _id: id, name: `笔记${id}`, folder: null, pages, flags: { [F]: { manual: true, ...flags } } })
const scene = (id: string, folder: string, extra: Doc = {}): Doc => ({ _id: id, name: `图${id}`, folder, width: 100, height: 100, levels: [{ _id: `LV${id}`, name: '地面' }], flags: { [F]: {} }, ...extra })
const folders = (): Doc[] => [{ _id: 'F1', name: '集一', type: 'Scene', sort: 100 }, { _id: 'F2', name: '集二', type: 'Scene', sort: 200 }]

/** 一个会记住写入结果的假 store 外壳（和 map-overlay-empty-campaign 同一做法）。 */
function overlayOf(start?: Doc) {
  let block: unknown = start
  const deps = { raw: computed(() => block), composition: computed(() => ({ block: block ?? {}, missing: [] })), write: (fn: (m: unknown) => Doc) => { block = fn(block) }, writeStored: () => undefined, stored: () => block }
  return { o: useMapOverlay(deps as never), get: () => block as { scenes: Doc[]; journal: Doc[]; layers: Doc[]; noteLinks?: Doc[] } }
}
const docsFor = (block: Doc, id: string): BaseDocs => docsOfMap(block, id)!
const item = (block: Doc, id: string) => ({ map: id, version: 'package', docs: docsFor(block, id) })

describe('E1 样本 1–4：共用笔记在放入时只能是一份（批次身份表）', () => {
  beforeEach(() => setActivePinia(createPinia()))
  const shared = (): Doc => ({
    folders: folders(),
    scenes: [scene('SA', 'F1', { journal: 'N1' }), scene('SB', 'F2', { journal: 'N1' })],
    layers: [], journal: [note('N1', [page('P1', '第一页'), page('P2', '第二页')])], sources: [],
  })
  it('同一集里两张图共用一篇：放入后只有一篇，两张图都指它', () => {
    const b = shared()
    ;(b.scenes as Doc[])[1]!.folder = 'F1'
    const { o, get } = overlayOf()
    o.addCopies([item(b, 'SA'), item(b, 'SB')], { atlas: 'T' }, b)
    const g = get()
    expect(g.journal).toHaveLength(1)
    expect(new Set(g.scenes.map((s) => s.journal)).size).toBe(1)
    expect(g.scenes.map((s) => s.journal)).toEqual([g.journal[0]!._id, g.journal[0]!._id])
  })
  it('跨集（addCopies 会按原集拆批）：仍然只有一篇', () => {
    const b = shared()
    const { o, get } = overlayOf()
    o.addCopies([item(b, 'SA'), item(b, 'SB')], {}, b)
    const g = get()
    expect(g.journal).toHaveLength(1)
    expect(g.scenes.map((s) => s.journal)).toEqual([g.journal[0]!._id, g.journal[0]!._id])
  })
  it('共用同一篇、各挂不同页：每张图的包只带自己那一页，合并后一篇两页，各图指各的页', () => {
    const b = shared()
    ;(b.scenes as Doc[])[0]!.journalEntryPage = 'P1'
    ;(b.scenes as Doc[])[1]!.journalEntryPage = 'P2'
    const a = docsFor(b, 'SA')
    expect((a.notes[0]!.pages as Doc[]).map((p) => p._id)).toEqual(['P1'])
    const { o, get } = overlayOf()
    o.addCopies([item(b, 'SA'), item(b, 'SB')], {}, b)
    const g = get()
    expect(g.journal).toHaveLength(1)
    expect((g.journal[0]!.pages as Doc[]).map((p) => p._id).sort()).toEqual(['P1', 'P2'])
    expect(g.scenes.map((s) => s.journalEntryPage)).toEqual(['P1', 'P2'])
  })
  it('同一批重复放入两次：互不串改（两次各一篇，编号不同）', () => {
    const b = shared()
    const { o, get } = overlayOf()
    o.addCopies([item(b, 'SA'), item(b, 'SB')], {}, b)
    o.addCopies([item(b, 'SA'), item(b, 'SB')], {}, b)
    const ids = get().journal.map((n) => n._id)
    expect(ids).toHaveLength(2)
    expect(new Set(ids).size).toBe(2)
  })
  it('旧样本回归：单图放入照旧（5D 单图控制样本）', () => {
    const b = shared()
    const [one] = placeCopies([item(b, 'SA')], { atlas: 'T', parent: null }, [], (() => { let n = 0; return () => `x${++n}` })())
    expect(one!.docs.notes).toHaveLength(1)
    expect(one!.docs.scene.journal).toBe(one!.docs.notes[0]!._id)
  })
})

describe('E1 样本 5–6：挂接范围在打包前裁定，关闭笔记后不留悬空', () => {
  const links = (): Doc[] => [{ holder: { kind: 'feature', layer: 'L1', feature: 'f1' }, note: 'N1', page: 'P1' }]
  const base = (): Doc => ({
    folders: folders(),
    scenes: [scene('SA', 'F1')],
    layers: [{ id: 'L1', scene: 'SA', name: '点', data: { features: [{ id: 'f1', properties: { name: '酒馆' } }] } }],
    journal: [note('N1', [page('P1', '第一页'), page('P2', '第二页')])], sources: [], noteLinks: links(),
  })
  it('地图对象只通过 map.noteLinks 指定了 N/P：这张图的包收 1 篇且只有 P，并带上这条扩展挂接', () => {
    const d = docsOfMap(base(), 'SA')!
    expect(d.notes).toHaveLength(1)
    expect((d.notes[0]!.pages as Doc[]).map((p) => p._id)).toEqual(['P1'])
    expect(d.links?.notes).toHaveLength(1)
  })
  it('Scene.journal=N 且 journalEntryPage=P：范围在打包前裁定，只带 P', () => {
    const b = base()
    delete b.noteLinks
    ;(b.scenes as Doc[])[0]!.journal = 'N1'
    ;(b.scenes as Doc[])[0]!.journalEntryPage = 'P1'
    expect((docsOfMap(b, 'SA')!.notes[0]!.pages as Doc[]).map((p) => p._id)).toEqual(['P1'])
  })
  it('导出时关掉这张图的笔记：不带正文、页、图钉的 entryId/pageId、扩展挂接，也没有悬空键', () => {
    const b = base()
    ;(b.scenes as Doc[])[0]!.journal = 'N1'
    ;(b.scenes as Doc[])[0]!.journalEntryPage = 'P1'
    ;(b.scenes as Doc[])[0]!.notes = [{ _id: 'pin1', entryId: 'N1', pageId: 'P1', x: 1, y: 1 }]
    const { block } = sliceForExport(b, [{ id: 'SA', base: false, notes: false, state: false }], () => undefined)
    const s = (block.scenes as Doc[])[0]!
    expect(s.journal ?? null).toBeNull()
    expect(s.journalEntryPage ?? null).toBeNull()
    expect(JSON.stringify(s.notes ?? [])).not.toContain('N1')
    expect(block.journal ?? []).toHaveLength(0)
    expect(block.noteLinks ?? []).toHaveLength(0)
  })
})

describe('E1 样本 7：新战役没有地图块也能建笔记；删最后一张图笔记仍在', () => {
  it('无地图战役 createNote()：首个有效提交里初始化地图块，笔记写进去', async () => {
    let block: Doc | undefined
    const noteApi = useMapNotes({
      raw: computed(() => block), readOnly: computed(() => false), allLayers: computed(() => []), scenes: computed(() => []),
      write: (fn: (m: unknown) => Doc) => { block = fn(block) },
      edit: async () => undefined, kernelFolder: async (op: unknown) => op as never, kernelJournal: async (d: Doc) => d, storeBytes: async () => null,
    } as never)
    const id = await noteApi.createNote({ name: '序章' })
    expect((block!.journal as Doc[]).map((n) => n._id)).toEqual([id])
  })
  it('回归：删掉最后一张图，journal 原样保留', () => {
    const b: Doc = { scenes: [scene('SA', 'F1', { journal: 'N1' })], layers: [], journal: [note('N1', [page('P1', 'x')])], folders: folders() }
    const { map } = deleteScene(b, 'SA')
    expect((map.journal as Doc[]).map((n) => n._id)).toEqual(['N1'])
  })
})

describe('E1 样本 8：秘密段限知时不能出现在搜索文字里', () => {
  it('trpgSecret 里的唯一词：全知可搜到，限知的文字里完全没有；原文保留', () => {
    const secret = { type: 'trpgSecret', entries: ['暗门在酒窖北墙-唯一词ZQX'] }
    const journal = [note('N1', [{ _id: 'P1', name: 'p', type: 'text', flags: { [F]: { entries: ['明面的话', secret] } } }])]
    expect(readNotes(journal)[0]!.text).toContain('ZQX')
    const limited = (readNotes as unknown as (j: unknown, o: { sight: 'limited' }) => Array<{ text: string; pages: Array<{ entries: unknown[] | null }> }>)(journal, { sight: 'limited' })
    expect(limited[0]!.text).not.toContain('ZQX')
    expect(JSON.stringify(limited[0]!.pages)).not.toContain('ZQX')
    expect(JSON.stringify(readNotes(journal)[0]!.pages)).toContain('ZQX')
  })
})

describe('E1 样本 9：普通列表和清单要分得开', () => {
  const plain = { type: 'list', items: ['a', 'b'] }
  const check = { type: 'list', style: 'trpgChecklist', items: [{ type: 'item', entry: 'a', checked: false }, { type: 'item', entry: 'b', checked: false }] }
  it('全未勾的清单：进编辑器是 taskList，存回去一字不差；普通列表仍是圆点列表', () => {
    const doc = entriesToDoc([check, plain])
    expect(doc.content.map((n) => n.type)).toEqual(['taskList', 'bulletList'])
    expect(docToEntries(doc)).toEqual([check, plain])
  })
})

describe('E1 样本 10：包外的目标不能留成裸旧编号（跨包身份）', () => {
  const pack = (): Doc => ({
    folders: folders(), scenes: [scene('SA', 'F1')],
    layers: [{ id: 'LA', scene: 'SA', name: '点', data: { features: [{ id: 'f1', properties: { name: '甲', relatedPlaces: ['LB/fB'], note: ['N9'] } }] } }],
    journal: [], sources: [],
  })
  it('A 包里指向另一包 B 的要素和笔记（本包没有）：放入后不留裸「LB/fB」「N9」，而是带着来源不明的失联记录；本战役碰巧有同号对象也不会被认领', () => {
    setActivePinia(createPinia())
    const { o, get } = overlayOf({ scenes: [scene('OTHER', 'F1')], layers: [{ id: 'LB', scene: 'OTHER', name: '别人的', data: { features: [{ id: 'fB', properties: { name: '同号' } }] } }], journal: [note('N9', [page('p', '同号笔记')])], folders: folders() })
    const b = pack()
    o.addCopies([item(b, 'SA')], {}, b)
    const f = (get().layers.find((l) => l.name === '点')!.data as { features: Array<{ properties: Doc }> }).features[0]!.properties
    expect(JSON.stringify(f.relatedPlaces)).not.toMatch(/(^|")LB\/fB/)
    expect(JSON.stringify(f.note)).not.toMatch(/(^|")N9/)
    // 关联还在（没有被删），只是失联；原始目标身份在 ext 里保留
    expect(f.relatedPlaces).toHaveLength(1)
    expect(f.note).toHaveLength(1)
    expect(parseExt(String((f.relatedPlaces as string[])[0]))).toMatchObject({ campaign: '', kind: 'feature', key: 'LB/fB' })
    expect(parseExt(String((f.note as string[])[0]))).toMatchObject({ kind: 'note', key: 'N9' })
  })
})
