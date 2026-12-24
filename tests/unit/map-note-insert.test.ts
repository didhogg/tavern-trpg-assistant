// 从正文去各自的界面里挑（稿 §5.4.7、§5.4.8、§5.5.7）：插引用、放成四种样子、换成别的、给表格加几行。答案照稿和作者的写法手写；写进编辑器以后，存成正文再看。
import { getSchema } from '@tiptap/core'
import type { Editor } from '@tiptap/core'
import { EditorState, TextSelection, type Transaction } from '@tiptap/pm/state'
import { history, undo } from '@tiptap/pm/history'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { docToEntries, entriesToDoc } from '../../src/core/map/note-doc'
import { refKey, type TargetRef } from '../../src/core/map/refs'
import { systemNotes } from '../../src/rules/system-modules'
import { pillText } from '../../src/core/map/note-pill'
import { tagLabel } from '../../src/library/inline-text'
import { relTo, type Picked, type PickJob } from '../../src/stores/pick'
import { hitPick, quickPick } from '../../src/ui/libview/pick-library'
import { noteSchema } from '../../src/ui/map-next/notes/schema'

type Row = Record<string, unknown>
let job: PickJob, where = ''
const catchJob = (w: string) => (j: PickJob): void => { job = j; where = w }
vi.mock('../../src/ui/kit/open-pick', () => ({ pickLibrary: catchJob('资料库'), pickActors: catchJob('人物') }))
vi.mock('../../src/ui/map-next/map-pick', () => ({ pickOnMap: catchJob('地图') }))
vi.mock('../../src/ui/map-next/notes/pick-notes', () => ({ pickNotes: catchJob('笔记') }))
const ITEMS: Record<string, Row> = {
  goblin_mm: { name: '地精', source: 'MM', ac: [{ ac: 15 }], hp: { average: 7 }, cr: '1/4' }, worg_mm: { name: '座狼', source: 'MM', ac: [13], hp: { average: 26 }, cr: { cr: '1/2' } }, fireball_phb: { name: '火球术', source: 'PHB', level: 3 }, pit_dmg: { name: '陷坑', source: 'DMG' },
}
const CELLS: Record<string, unknown> = { spell: { columns: [{ text: '名称', sort: 'name' }, { text: '环阶', sort: 'level' }, { text: 'C.', title: '专注', sort: 'concentration' }, { text: '来源', sort: 'source' }], cells: { fireball_phb: ['火球术', '3环', '', 'PHB'] } } }
const BOOK = [{ id: '000', name: '引言' }, { id: '001', name: '黑龙巢', entries: [{ type: 'entries', id: '002', name: '入口', entries: ['字'] }, { type: 'entries', id: '003', name: '守卫', entries: ['字'] }, { type: 'entries', id: '004', name: '入口', entries: ['字'] }] }]
const library = {
  scoped: { detail: async (_c: unknown, r: { hash: string }) => (ITEMS[r.hash] ? { item: ITEMS[r.hash] } : null) }, sorting: { cells: async (_s: string, prop: string) => CELLS[prop] ?? null },
  service: { corpus: async () => ({ adventureData: { data: BOOK }, adventure: { contents: [] } }) },
}
vi.mock('../../src/stores/app', () => ({ useAppStore: () => ({ svc: () => ({ backend: { library } }) }) }))
vi.mock('../../src/stores/libview', () => ({ useLibViewStore: () => ({ campaignLib: {} }) }))
vi.mock('../../src/stores/campaign', () => ({ useCampaignStore: () => ({ workspace: null }) }))
vi.mock('../../src/library/sources', () => ({ getSource: () => ({ codeSet: 'cn' }) }))
const { useInsert } = await import('../../src/ui/map-next/notes/use-insert')
const { noRef, seekOf } = await import('../../src/ui/map-next/notes/ref-insert')

const schema = getSchema(noteSchema())
function rig(entries: unknown[], from?: string, to?: string) {
  const doc = schema.nodeFromJSON(entriesToDoc(entries))
  const at = (s: string, end = false): number => { let p = -1; doc.descendants((n, pos) => { if (p < 0 && n.isText && n.text!.includes(s)) p = pos + n.text!.indexOf(s) + (end ? s.length : 0) }); return p }
  let state = EditorState.create({ doc, plugins: [history()] })
  if (from !== undefined) state = state.apply(state.tr.setSelection(TextSelection.create(doc, to === undefined ? at(from, true) : at(from), to === undefined ? undefined : at(to, true))))
  const editor = { get state() { return state }, schema, isDestroyed: false, view: { dispatch: (tr: Transaction) => { state = state.apply(tr); state.doc.check() }, focus: () => undefined } }
  const api = useInsert({ editor: () => editor as unknown as Editor, spec: () => systemNotes('dnd5e') }), out = (): unknown[] => docToEntries(state.doc.toJSON() as never)
  const posOf = (type: string): number => { let p = -1; state.doc.descendants((n, pos) => { if (p < 0 && n.type.name === type) p = pos }); return p }
  return { api, out, posOf, editor, at, undo: () => undo(state, (tr) => { state = state.apply(tr) }), node: (p: number) => state.doc.nodeAt(p) }
}
const pick = (name: string, to: Picked['to']): Picked => ({ key: to.kind === 'note' || to.kind === 'spot' || to.kind === 'url' || to.kind === 'asset' ? 'x' : refKey(to as TargetRef), name, to })
const entry = (name: string, hash: string, prop = 'monster'): Picked => pick(name, { kind: 'entry', set: 'cn', prop, hash }), goblin = entry('地精', 'goblin_mm'), worg = entry('座狼', 'worg_mm'), who = pick('杜南', { kind: 'actor', actor: 'k5' })
const part = (id: string, name: string): Picked => pick(name, { kind: 'entry', set: 'cn', prop: 'adventure', hash: 'LMoP', part: `sec:${id}` })
const G = '{@link 地精|trpg:entry/cn/monster/goblin_mm}', W = '{@link 座狼|trpg:entry/cn/monster/worg_mm}'
beforeEach(() => { where = '' })

describe('放成名字', () => {
  it('插在光标那里，几个用顿号隔开；撤销一次逐字回去', async () => { const r = rig(['守夜的是，打不过会跑'], '守夜的是'); r.api.insert('library'); expect([where, job.done, job.many]).toEqual(['资料库', '插进正文', true]); await job.finish([goblin, who]); expect(r.out()).toEqual([`守夜的是${G}、{@link 杜南|trpg:person/k5}，打不过会跑`]); r.undo(); expect(r.out()).toEqual(['守夜的是，打不过会跑']) })
  it('选中了字：字还在，连到挑的那一个，只能挑一个', async () => { const r = rig(['夜里走那座桥'], '那座桥', '那座桥'); r.api.insert('map'); expect([where, job.many]).toEqual(['地图', false]); await job.finish([pick('灰桥', { kind: 'feature', layer: 'L', feature: 'f' })]); expect(r.out()).toEqual(['夜里走{@area 那座桥|L/f}']) })
  it('打 @ 出来的：挑好了换掉“@灰”，取消了还留着', async () => { const r = rig(['别走@灰'], '@灰'), end = r.at('@灰', true); r.api.insert('map', { char: '@', query: '灰', range: { from: end - 2, to: end }, at: () => null }); expect(r.out()).toEqual(['别走@灰']); await job.finish([pick('北地', { kind: 'scene', scene: 'S' })]); expect(r.out()).toEqual(['别走{@area 北地|scene:S}']) })
  it('楼层、图块、一篇笔记、笔记里的标题', async () => {
    const r = rig(['看'], '看'); r.api.insert('notes'); expect(where).toBe('笔记')
    await job.finish([pick('塔 › 二层', { kind: 'scene', scene: 'S', level: 'L2' }), pick('箱子', { kind: 'embedded', scene: 'S', field: 'tiles', id: 't' }), pick('暗号', { kind: 'note', note: 'N', page: null }), pick('暗号 › 后门', { kind: 'note', note: 'N', page: 'p', heading: '后门' })])
    expect(r.out()).toEqual(['看{@link 塔 › 二层|trpg:embedded/S/levels/L2}、{@link 箱子|trpg:embedded/S/tiles/t}、{@link 暗号|trpg:note/N}、{@link 后门|trpg:heading/N/p/%E5%90%8E%E9%97%A8}'])
  })
  it('书、一章、一节用作者自己的写法；同名的第二节写上第几个', async () => {
    const r = rig(['见'], '见'); r.api.insert('library'); await job.finish([pick('矿坑', { kind: 'entry', set: 'cn', prop: 'adventure', hash: 'LMoP' }), part('001', '黑龙巢'), part('003', '守卫'), part('004', '入口')])
    expect(r.out()).toEqual(['见{@adventure 矿坑|LMoP}、{@adventure 黑龙巢|LMoP|1}、{@adventure 守卫|LMoP|1|守卫}、{@adventure 入口|LMoP|1|入口|1}'])
  })
  it('规则速查的一节用作者自己的写法：标题、第几章、同名第几个、显示的字', async () => {
    const r = rig(['见'], '见'); r.api.insert('library'); expect(job.quick).toBe(true); await job.finish([quickPick(3, '困难地形', 0), quickPick(2, '躲藏', 1)]); expect(r.out()).toEqual(['见{@quickref 困难地形||3}、{@quickref 躲藏||2|1}'])
    const w = rig(['全身掩护'], '全身掩护', '全身掩护'); w.api.insert('library'); await job.finish([quickPick(3, 'Cover', 0)]); expect(w.out()).toEqual(['{@quickref Cover||3||全身掩护}'])
    expect(['{@quickref Cover||3||total cover}', '{@quickref 困难地形||3}', '{@quickref 躲藏||2|1}', '{@quickref Cover|PHB|3|1|掩护}'].map((x) => pillText(x))).toEqual(['total cover', '困难地形', '躲藏', '掩护']); expect(tagLabel('困难地形||3', 'quickref')).toBe('困难地形'); expect(seekOf('{@quickref 困难地形||3}')).toBe('library')
  })
  it('搜到速查里的一节：写正文时勾的就是那一节，关联时还是整本', () => {
    const hit = { doc: { n: 'Cover', cn: '掩护' }, prop: null, ref: { set: 'cn', prop: 'document', hash: 'bookref-quick' }, target: { kind: 'document', id: 'bookref-quick', chapter: 3, header: '掩护' } } as never
    expect(hitPick(hit, true).to).toEqual({ kind: 'quick', chapter: 3, section: '掩护', index: 0 }); expect(hitPick(hit).to).toMatchObject({ kind: 'entry', prop: 'document', hash: 'bookref-quick' }); expect(() => relTo(hitPick(hit, true))).toThrow('不能关联')
  })
  it('写不进正文的说得出为什么', () => { const k = (r: Row): string => refKey({ kind: 'entry', set: 'cn', prop: 'book', hash: 'X', ...r } as never); expect(noRef(k({ part: 'map:1' }))).toBe('正文里先连到它那一章'); expect(noRef(k({ prop: 'document', hash: 'bookref-quick' }))).toBe('勾右边目录里的一节'); expect(noRef(k({ prop: 'document', hash: 'bookref-dmscreen' }))).toBe('这一本没有能写进正文的写法'); expect(noRef(k({ part: 'sec:1' }))).toBeNull(); expect(noRef(k({ prop: 'monster' }))).toBeNull() })
})

describe('放成卡片、整张、一张表', () => {
  const look = (l: 'name' | 'card' | 'full' | 'table'): void => { job.looks!.at.value = l }
  it('卡片、整张：一块一张，按勾的先后；撤销一次回去', async () => {
    const r = rig(['前', '后'], '前'); r.api.insert('library'); look('card'); await job.finish([goblin, who])
    expect(r.out()).toEqual(['前', { type: 'statblock', prop: 'monster', hash: 'goblin_mm', source: 'MM', name: '地精', collapsed: true }, { type: 'trpgCard', ref: 'trpg:person/k5', name: '杜南', view: 'card' }, '后']); r.undo(); expect(r.out()).toEqual(['前', '后'])
  })
  it('怪物列成表：名字和登记的三项，加数量', async () => {
    const r = rig([''], undefined); r.api.insert('table'); expect([where, job.looks!.at.value]).toEqual(['资料库', 'table']); await job.finish([goblin, worg])
    expect(r.out()[0]).toMatchObject({ type: 'table', colLabels: ['名字', '护甲', '生命', '挑战', '数量'], rows: [[G, '15', '7', '1/4', '1'], [W, '13', '26', '1/2', '1']] })
  })
  it('没登记的用作者列表页那几列；作者也没给的只有名字和来源；两类各一张', async () => {
    const r = rig([''], undefined); r.api.insert('table'); await job.finish([entry('火球术', 'fireball_phb', 'spell'), entry('陷坑', 'pit_dmg', 'trap')])
    expect(r.out().filter((x) => typeof x === 'object')).toMatchObject([{ colLabels: ['名字', '环阶', '专注'], rows: [['{@link 火球术|trpg:entry/cn/spell/fireball_phb}', '3环', '']] }, { colLabels: ['名字', '来源'], rows: [['{@link 陷坑|trpg:entry/cn/trap/pit_dmg}', 'DMG']] }])
  })
  it('放不成的说得出是哪一个；人物列不成表；格子里只能放名字', () => {
    const r = rig(['前'], '前'); r.api.insert('library'); const no = job.looks!.no
    expect(no('card', [goblin, part('001', '黑龙巢')])).toBe('「黑龙巢」放不成卡片'); expect(no('table', [goblin, who])).toBe('「杜南」列不成表'); expect(no('full', [goblin, who])).toBe(''); expect(no('name', [part('001', '黑龙巢')])).toBe('')
    const t = rig([{ type: 'table', colLabels: ['名字'], rows: [['甲']] }], '甲'); t.api.insert('library'); expect(job.looks!.no('card', [goblin])).toBe('格子里只能放名字')
  })
  it('勾了放不成的，收尾时按名字放，一个不少', async () => { const r = rig(['见'], '见'); r.api.insert('library'); look('card'); await job.finish([goblin, part('001', '黑龙巢')]); expect(r.out()).toEqual([`见${G}、{@adventure 黑龙巢|LMoP|1}`]) })
})

describe('换成别的', () => {
  it('去它那一种的界面；断链按原来是什么去', () => { expect([G, '{@link 杜南|trpg:person/k5}', '{@area 桥|L/f}', '{@link 信|trpg:note/N}', '{@book 手册|PHB|1}', '{@link 站|https://a.b}', '{@dice 1d6}'].map(seekOf)).toEqual(['library', 'actors', 'map', 'notes', 'library', null, null]); expect(seekOf(`{@link 杜南|trpg:person/${encodeURIComponent(`ext:${encodeURIComponent(JSON.stringify(['A', ['a'], 'actor', 'k5', '杜南']))}`)}}`)).toBe('actors') })
  it('写的就是它名字的，跟着换；自己写的字不变；别的一颗不动；撤销回去', async () => {
    const was = `找${G}和{@link 看门的|trpg:entry/cn/monster/goblin_mm}`, r = rig([was]), first = r.posOf('pill')
    r.api.swapPill(first, { raw: G, text: null }, '地精', '地精'); expect([where, job.many, job.done]).toEqual(['资料库', false, '换成它']); await job.finish([worg]); expect(r.out()).toEqual([`找${W}和{@link 看门的|trpg:entry/cn/monster/goblin_mm}`])
    const second = first + 2; r.api.swapPill(second, { raw: String(r.node(second)!.attrs.raw), text: null }, '看门的', '地精'); await job.finish([worg]); expect(r.out()).toEqual([`找${W}和{@link 看门的|trpg:entry/cn/monster/worg_mm}`]); r.undo(); r.undo(); expect(r.out()).toEqual([was])
  })
  it('卡片换一个：样子和自己写的显示字不变；换不成书', async () => {
    const card = { type: 'statblock', prop: 'monster', hash: 'goblin_mm', source: 'MM', name: '地精', displayName: '哨兵', collapsed: true }, r = rig([card]); r.api.swapCard(r.posOf('card'), card); expect(job.state(part('001', 'x').key)).toEqual({ no: '书和章节放不成卡片' }); await job.finish([worg])
    expect(r.out()[0]).toEqual({ ...card, hash: 'worg_mm', name: '座狼' })
  })
})

describe('从资料库加几行', () => {
  it('按表头的字填，对不上的空着，原来的行不动；撤销回去', async () => {
    const table = { type: 'table', colLabels: ['挑战', '名字', '住哪', '来源'], rows: [['1', '老的', '山', 'X'], ['2', '另一个', '河', 'Y']] }, r = rig([table]), was = JSON.stringify(r.out()); r.api.rows(r.posOf('table'), 2); expect(job.state(part('001', 'x').key)).toEqual({ no: '只有资料条目能加进表里' }); await job.finish([goblin, worg])
    expect((r.out()[0] as Row).rows).toEqual([['1', '老的', '山', 'X'], ['1/4', G, '', 'MM'], ['1/2', W, '', 'MM'], ['2', '另一个', '河', 'Y']]); r.undo(); expect(JSON.stringify(r.out())).toBe(was)
  })
  it('随机表：号那一列空着不占，名字放第二列', async () => { const r = rig([{ type: 'table', colLabels: ['{@dice d4}', '遇到'], rows: [['1', '没有'], ['2', '风']] }]); r.api.rows(r.posOf('table'), 3); await job.finish([goblin]); expect(((r.out()[0] as Row).rows as unknown[][]).at(-1)![1]).toBe(G) })
})
