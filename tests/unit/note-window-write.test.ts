// 从窗口真写到存档（稿 §3.2.1）：窗口收到的草稿，每一格都要进存档。以前只测了存档那一头，窗口忘了把图钉交过去，单测照样绿。
//   不开浏览器：把窗口真装起来，正文换成一个只记参数的壳，拿它收到的“写”去写，存的是真的 store。
import { createPinia, setActivePinia } from 'pinia'
import { createSSRApp, getCurrentInstance, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useAppStore } from '../../src/stores/app'
import { useCampaignStore } from '../../src/stores/campaign'
import { useMapStore } from '../../src/stores/map'
import NoteWindow, { type Draft } from '../../src/ui/map-next/notes/NoteWindow.vue'
import NoteEditorPane from '../../src/ui/map-next/notes/NoteEditorPane.vue'

type Row = Record<string, unknown>
type Write = (l: unknown[], now?: boolean) => Promise<void> | undefined
vi.mock('../../src/ui/map-next/notes/NoteBody.vue', () => ({ default: { render: () => null } }))
const F = 'trpg-assistant', later = (): unknown => new Proxy(() => new Promise(() => undefined), { get: (_t, k) => (k === 'then' || typeof k === 'symbol' ? undefined : k === 'generation' ? 1 : later()) })
const official = new Proxy({}, { get: (_t, k) => (k === 'then' ? undefined : async (r: { data?: unknown }) => r?.data ?? r) })
const page = (id: string, text: string) => ({ _id: id, name: id, type: 'text', flags: { [F]: { entries: [text] } } })
async function open(draft: Draft) {
  const pinia = createPinia(); setActivePinia(pinia)
  vi.spyOn(useAppStore(), 'svc').mockReturnValue(new Proxy({}, { get: (_t, k) => (k === 'rules' ? { get: () => null } : k === 'backend' ? { kernel: { session: async () => official } } : later()) }) as never)
  const c = useCampaignStore(); c.owner = { ownerKey: `w${Math.random()}` } as never
  c.workspace = { ruleId: 'dnd5e2014', data: { kernel: { actors: [] }, map: {
    folders: [{ _id: 'FD', name: '旅人志', type: 'JournalEntry', folder: null, sort: 1 }], journal: [{ _id: 'BK', name: '一本', folder: null, pages: [page('b1', '甲'), page('b2', '乙')], flags: {} }, { _id: 'HD', name: '上面那篇', folder: null, pages: [page('h1', '丙')], flags: {} }], noteLinks: [], relLinks: [], positions: [], groups: [], sources: [],
    scenes: [{ _id: 'S1', name: '海', width: 400, height: 300, padding: 0, levels: [{ _id: 'L1', name: '一层' }], flags: {}, notes: [] }],
    layers: [{ id: 'spots', scene: 'S1', name: '地点', kind: 'place', space: 'px', fields: { name: 'name' }, style: {}, data: { type: 'FeatureCollection', features: [{ type: 'Feature', id: 'p1', geometry: { type: 'Point', coordinates: [9, 9] }, properties: { name: '白石村' } }] } }],
  } } } as never
  const map = useMapStore(); map.open('S1'); map.setSight('full')
  const bad: unknown[] = [], app = createSSRApp({ render: () => h(NoteWindow, { winKey: 'w', draft }) })
  // 保留真实浮窗传参，写入和撤销现在由它挂载的共用编辑器持有。
  let editor: ReturnType<typeof getCurrentInstance> = null
  app.mixin({ created() {
    const instance = getCurrentInstance()
    if (instance?.type === NoteEditorPane) editor = instance
  } })
  app.use(pinia); app.config.errorHandler = (e) => { bad.push(e) }; app.config.warnHandler = () => undefined; 
  await renderToString(app); if (bad.length) throw bad[0]
  const state = (editor as unknown as { setupState: { write: Write; undoBorn: (() => () => void) | null; tidy: () => void; typed: string; named: boolean; body: unknown } }).setupState
  const block = (): Row => (c.workspace as unknown as { data: { map: Row } }).data.map, all = (k: string): Row[] => block()[k] as Row[], pins = (): Row[] => all('scenes')[0]!.notes as Row[]
  return { map, state, block, pins, made: () => all('journal').filter((j) => j._id !== 'BK' && j._id !== 'HD'), journal: () => all('journal'), flags: (j: Row) => (j.flags as Record<string, Row>)[F]! }
}
const text = (j: Row): unknown => ((j.pages as Row[])[0]!.flags as Record<string, Row>)[F]!.entries
const pin = { scene: 'S1', x: 120, y: 80 }
beforeEach(() => { (globalThis as { window?: unknown }).window ??= globalThis })

describe('在这个位置写', () => {
  for (const now of [false, true]) it(`${now ? '页面突然关掉' : '平时'}：笔记和图钉都在，图钉指着这一篇，撤销一步两样都没有`, async () => {
    const w = await open({ pin }), was = JSON.stringify(w.block()); await w.state.write(['水下有光'], now)
    const [j] = w.made(); expect(text(j!)).toEqual(['水下有光']); expect(w.pins()).toMatchObject([{ entryId: j!._id, pageId: null, x: 120, y: 80, flags: { [F]: { pin: true } } }])
    expect(w.map.selected).toMatchObject({ kind: 'pin', id: w.pins()[0]!._id })
    w.state.undoBorn!()(); expect(JSON.stringify(w.block())).toBe(was)
  })
  it('写了又删光再关：笔记和图钉都不留', async () => {
    const w = await open({ pin }); await w.state.write(['x']); expect(w.pins()).toHaveLength(1)
    w.state.body = { blank: true }; w.state.named = false; w.state.tidy(); expect([w.made(), w.pins()]).toEqual([[], []])
  })
  it('什么都没写：不留东西', async () => { const w = await open({ pin }), was = JSON.stringify(w.block()); await w.state.write(['']); expect(JSON.stringify(w.block())).toBe(was) })
})

/** 草稿的每一格各怎么算写进去了；少写一格，类型检查就不过。 */
const CELLS: { [K in keyof Required<Draft>]: { draft: Draft; ok: (w: Awaited<ReturnType<typeof open>>) => void } } = {
  holder: { draft: { holder: { kind: 'feature', layer: 'spots', feature: 'p1' } }, ok: (w) => expect(w.map.featureAnywhere('spots/p1')!.feature.properties.note).toEqual([w.made()[0]!._id]) },
  pin: { draft: { pin }, ok: (w) => expect(w.pins()).toHaveLength(1) },
  folder: { draft: { folder: 'FD' }, ok: (w) => expect(w.made()[0]!.folder).toBe('FD') },
  top: { draft: { top: true }, ok: (w) => expect(w.flags(w.made()[0]!).top).toBe(true) },
  book: { draft: { book: 'BK' }, ok: (w) => { const j = w.journal().find((x) => JSON.stringify(x).includes('写的字'))!; expect((w.block().folders as Row[]).find((f) => f._id === j.folder)?.name).toBe('一本') } },
  name: { draft: { name: '沉船' }, ok: (w) => expect(w.made()[0]!.name).toBe('沉船') },
  under: { draft: { under: 'HD' }, ok: (w) => { const box = (w.block().folders as Row[]).find((f) => (f.flags as Record<string, Row> | undefined)?.[F]?.note === 'HD')!; expect(box.name).toBe('上面那篇'); expect(w.made()[0]!.folder).toBe(box._id); expect(w.journal().find((j) => j._id === 'HD')!.folder).toBe(box._id) } },
  entries: { draft: { entries: ['架子里的字'] }, ok: (w) => expect(text(w.made()[0]!)).toEqual(['架子里的字', '写的字']) },
}
describe('草稿的每一格都从窗口进了存档', () => {
  for (const [k, c] of Object.entries(CELLS)) it(k, async () => { const w = await open(c.draft); await w.state.write([...(c.draft.entries ?? []), '写的字']); c.ok(w) })
})
