// 随机表的抽取（稿 §5.4.15）：认行、划掉、接着掷、存得住。骰点在这里给定，预期按号手算，不照代码。
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { EditorState } from '@tiptap/pm/state'
import { getSchema } from '@tiptap/core'
import { docToEntries, entriesToDoc } from '../../src/core/map/note-doc'
import { formulaLabel, libraryKey, refsIn, rowPrints, writeDice } from '../../src/core/table-draw'
import { reachable, rowIndexOf } from '../../src/library/table-roll'
import { useAppStore } from '../../src/stores/app'
import { useCampaignStore } from '../../src/stores/campaign'
import { useDiceStore } from '../../src/stores/dice'
import { useMapStore } from '../../src/stores/map'
import { useRollTablesStore, type Done, type TableRef } from '../../src/stores/roll-tables'
import { noteSchema } from '../../src/ui/map-next/notes/schema'
import { NoteTableRoll, renewRolls } from '../../src/ui/map-next/notes/table/roll'
import { Slice } from '@tiptap/pm/model'

type Row = Record<string, unknown>
const table = (rows: unknown[][], more: Row = {}): Row => ({ type: 'table', colLabels: ['{@dice d4}', '结果'], rows, ...more })
const CLUES = [['1', '钥匙'], ['2', '脚印'], ['3', '日记'], ['4', '船票']]

describe('认表、认行', () => {
  it('同一张表换了表名、页码还是同一份进度；改了字就不是', () => {
    expect(libraryKey(table(CLUES, { caption: '书里', page: 3 }))).toBe(libraryKey(table(CLUES, { name: '条目' })))
    expect(libraryKey(table(CLUES))).not.toBe(libraryKey(table([...CLUES.slice(0, 3), ['4', '半张船票']])))
  })
  it('换次序、重新编号、加行都不乱；一样的两行分得开', () => {
    const before = rowPrints(table(CLUES)), after = rowPrints(table([['1-2', '脚印'], ['3', '钥匙'], ['4', '一封信'], ['5', '日记']]))
    expect(after[0]).toBe(before[1]); expect(after[1]).toBe(before[0]); expect(after[3]).toBe(before[2]); expect(before).not.toContain(after[2])
    const twin = rowPrints(table([['1', '空'], ['2', '空']])); expect(twin[1]).toBe(`${twin[0]}#2`)
  })
  it('掷钮上的字', () => {
    expect([formulaLabel('d6'), formulaLabel('{@dice 1d100}'), formulaLabel('{@dice d4;d6;d8}'), formulaLabel('{@trpgSecret d8}')]).toEqual(['1d6', '1d100', 'd4 / d6 / d8', '1d8'])
  })
  it('末行写「76-00」「00」：作者读出来是 0，掷到 76～100 要落在这一行', () => {
    const rolls = [{ min: 1, max: 75, pad: true }, { min: 76, max: 0, pad: true }]
    expect([1, 75, 76, 85, 100].map((n) => rowIndexOf(rolls, n))).toEqual([0, 0, 1, 1, 1])
    expect(rowIndexOf([{ exact: 0, pad: true }], 100)).toBe(0)
  })
  it('没抽过的行掷不掷得到：行宽不一样也照号算', () => {
    const rolls = [{ min: 1, max: 90 }, { min: 91, max: 100 }]
    expect(reachable(rolls, [1], { min: 1, max: 100 })).toBe(true)
    expect(reachable(rolls, [], { min: 1, max: 100 })).toBe(false)
    expect(reachable(rolls, [1], { min: 1, max: 90 })).toBe(false)
  })
})

describe('中的那行', () => {
  it('骰子写成「2d4＝5」，有显示名的照显示名写；样式里套着的也算，别的标签原样', async () => {
    const points = [5, 3]
    expect(await writeDice(['{@dice 2d4} 只 {@creature 地精}', '{@b {@dice 1d4|一把}}硬币'], async () => points.shift()!)).toEqual(['2d4＝5 只 {@creature 地精}', '{@b 一把＝3}硬币'])
  })
  it('指着的表：盖着的字里写的记着是盖着的', () => {
    const r = refsIn(['{@table 甲} {@trpgSecret {@table 乙}}', { type: 'trpgSecret', entries: ['{@b {@table 丙}}'] }], new Set(['table']))
    expect(r.map((x) => [x.content, x.hidden])).toEqual([['甲', false], ['乙', true], ['丙', true]])
  })
})

describe('存进正文', () => {
  const entries = [table([['1', '钥匙']], { trpgRoll: { id: 'abc', once: true } })]
  it('带 trpgRoll 的表读得出来、原样存回去', () => {
    const doc = entriesToDoc(entries)
    expect(doc.content[0]!.type).toBe('table')
    expect(docToEntries(doc, entries)).toEqual(entries)
  })
  it('只改设置、没改字，也存得下来', () => {
    const doc = entriesToDoc(entries), t = doc.content[0]!
    t.attrs = { ...t.attrs, meta: { trpgRoll: { id: 'abc', once: true, all: true } } }
    expect((docToEntries(doc, entries)[0] as Row).trpgRoll).toEqual({ id: 'abc', once: true, all: true })
  })
  it('复制整张表、粘进来的：设置留着，换新编号', () => {
    const schema = getSchema([...noteSchema(), NoteTableRoll({ roll: () => {}, whole: (t) => t, editing: () => true, look: () => null })])
    const doc = schema.nodeFromJSON(entriesToDoc(entries)), t = doc.child(0)
    const plugin = NoteTableRoll({ roll: () => {}, whole: (n) => n, editing: () => true, look: () => null }).config.addProseMirrorPlugins!.call({} as never)[0]!
    const state = EditorState.create({ doc, plugins: [plugin] }), next = state.apply(state.tr.insert(t.nodeSize, t))
    const after = state.applyTransaction(state.tr.insert(t.nodeSize, t)).state.doc
    const ids = [after.child(0), after.child(1)].map((n) => (n.attrs.meta as { trpgRoll: { id: string; once: boolean } }).trpgRoll)
    expect(next.doc.childCount).toBeGreaterThan(1); expect(ids[0]!.id).toBe('abc'); expect(ids[1]!.id).not.toBe('abc'); expect(ids[1]!.once).toBe(true)
    const pasted = renewRolls(new Slice(doc.content, 0, 0)).content.child(0)
    expect((pasted.attrs.meta as { trpgRoll: { id: string } }).trpgRoll.id).not.toBe('abc')
  })
})

describe('抽取', () => {
  let points: number[] = []
  let data: Row = {}
  beforeEach(() => {
    setActivePinia(createPinia())
    const c = useCampaignStore()
    c.workspace = { ruleId: 'dnd5e2014', data: {} } as never
    data = {}
    vi.spyOn(c, 'updateData').mockImplementation((f) => { data = f(c.workspace!.data as never) as Row; c.workspace = { ...c.workspace!, data } as never })
    useDiceStore().setBackend({ read: async () => null as never, roll: async () => { const total = points.shift(); if (total === undefined) throw new Error('没给骰点'); return { status: 'complete', total, used: [], text: '' } as never } })
  })
  const ref = (t: Row, note = 'N1'): TableRef => ({ from: 'note', note, table: t, name: '线索' })
  const done = (d: unknown): Done => { expect((d as Done).status).toBe('done'); return d as Done }
  const hit = (d: Done): number | null => d.rolls[0]!.row
  const ONCE = table(CLUES, { trpgRoll: { id: 'k', once: true } })

  it('划掉：四行各出现一次，第五次写都抽过了；掷到抽过的整张重掷', async () => {
    const s = useRollTablesStore(), seen: number[] = []
    points = [2]; seen.push(hit(done(await s.draw(ref(ONCE))))!)
    points = [2, 2, 1]; seen.push(hit(done(await s.draw(ref(ONCE))))!); expect(points).toEqual([])
    points = [4]; seen.push(hit(done(await s.draw(ref(ONCE))))!)
    points = [3]; seen.push(hit(done(await s.draw(ref(ONCE))))!)
    expect(seen).toEqual([1, 0, 3, 2]); expect(s.stateOf(ref(ONCE))).toMatchObject({ left: 0, total: 4 })
    expect(await s.draw(ref(ONCE))).toEqual({ status: 'stop', name: '线索', message: '《线索》都抽过了' })
    expect(Object.keys(data.rollTables as Row)).toEqual(['note:N1:k'])
  })
  it('换次序、重新编号、加一行以后，划掉的还是那两行', async () => {
    const s = useRollTablesStore()
    points = [1]; await s.draw(ref(ONCE)); points = [3]; await s.draw(ref(ONCE))
    const changed = table([['1', '信'], ['2', '日记'], ['3', '钥匙'], ['4', '脚印']], { trpgRoll: { id: 'k', once: true } })
    expect(s.stateOf(ref(changed)).drawnRows).toEqual([1, 2])
  })
  it('再掷先还回去；重新开始抽能撤销', async () => {
    const s = useRollTablesStore()
    points = [1]; const first = done(await s.draw(ref(ONCE)))
    s.putBack(first); expect(data.rollTables).toBeUndefined()
    points = [1]; await s.draw(ref(ONCE)); const was = JSON.stringify(data)
    const back = s.restart(ref(ONCE)); expect(s.stateOf(ref(ONCE)).left).toBe(4)
    back(); expect(JSON.stringify(data)).toBe(was)
  })
  it('行宽不一样：抽掉宽的那一行，剩下的照样抽得到', async () => {
    const wide: Row = { type: 'table', colLabels: ['{@dice d100}', '结果'], rows: [['1-90', '常见'], ['91-00', '稀有']], trpgRoll: { id: 'w', once: true } }, s = useRollTablesStore()
    points = [5]; expect(hit(done(await s.draw(ref(wide))))).toBe(0)
    points = [3, 88, 95]; expect(hit(done(await s.draw(ref(wide))))).toBe(1)
  })
  it('没写的号照旧算一次结果，不划掉', async () => {
    const gap = table([['1', '甲'], ['2', '乙']], { trpgRoll: { id: 'g', once: true } }), s = useRollTablesStore()
    points = [4]; expect(hit(done(await s.draw(ref(gap))))).toBeNull(); expect(data.rollTables).toBeUndefined()
  })
  it('没开划掉、只读窗口：照样能掷，不记', async () => {
    const s = useRollTablesStore()
    points = [1]; done(await s.draw(ref(table(CLUES)))); expect(data).toEqual({})
    useCampaignStore().readOnly = true
    points = [1]; const d = done(await s.draw(ref(ONCE))); expect(d.unstruck).toBe(true); expect(data).toEqual({})
  })

  /** 一串笔记：每篇一张一行的表，那一行链到下一篇。 */
  function notes(links: Record<string, string | null>, sight: 'full' | 'limited' = 'full'): Record<string, Row> {
    const tables = Object.fromEntries(Object.entries(links).map(([id, to]) => [id, { type: 'table', caption: id, colLabels: ['{@dice d4}', '结果'], rows: [['1-4', to ? `去 {@link ${to}|trpg:note/${to}}` : '到头了']] }]))
    const all = new Map(Object.entries(tables).map(([id, t]) => [id, { id, name: id, pages: [{ id: 'p', entries: [t] }] }]))
    const map = useMapStore()
    Object.defineProperty(map, 'visibleById', { get: () => all, configurable: true }); Object.defineProperty(map, 'noteById', { get: () => all, configurable: true }); Object.defineProperty(map, 'local', { get: () => ({ sight }), configurable: true })
    return tables
  }
  const chain = (d: Done): string[] => [d.name, ...d.subs.flatMap(chain)]
  const why = (d: Done): string[] => [...d.notes, ...d.subs.flatMap(why)]

  it('一次掷完：两张表互相指，绕回去就停', async () => {
    const t = notes({ 甲: '乙', 乙: '甲' }), s = useRollTablesStore()
    points = [1, 1]; const d = done(await s.draw({ from: 'note', note: '甲', table: t['甲']!, name: '甲' }, { auto: true }))
    expect(chain(d)).toEqual(['甲', '乙']); expect(why(d)).toEqual(['《甲》前面掷过了，停在这里']); expect(d.subs[0]!.next).toEqual([])
  })
  it('一次掷完：最多接五层，第六层给按钮', async () => {
    const t = notes({ A: 'B', B: 'C', C: 'D', D: 'E', E: 'F', F: 'G', G: null }), s = useRollTablesStore()
    points = [1, 1, 1, 1, 1, 1, 1]; const d = done(await s.draw({ from: 'note', note: 'A', table: t.A!, name: 'A' }, { auto: true }))
    expect(chain(d)).toEqual(['A', 'B', 'C', 'D', 'E', 'F']); expect(why(d)).toEqual(['接了五层，停在这里'])
    let last = d; while (last.subs.length) last = last.subs[0]!
    expect(last.next.map((n) => n.name)).toEqual(['G'])
  })
  it('笔记的表里写着 {@table …}：用战役资料库的中英版本查，给 [接着掷]；没装资料库当认不出来', async () => {
    const target = { type: 'table', name: '药水', colLabels: ['{@dice d4}', '结果'], rows: [['1-4', '治疗药水']] }
    let installed = true
    const asked: string[] = []
    vi.spyOn(useAppStore(), 'svc').mockReturnValue({ backend: {
      kernelSave: { read: async () => ({}), libraryOf: async () => ({ codeSet: 'cn' }) },
      library: {
        service: { officialInstalled: async () => installed, frameOf: async () => ({ call: async () => ({ rollable: true }) }) },
        links: { resolveTag: async (codeSet: string, tag: string, text: string) => { asked.push(`${codeSet} ${tag} ${text}`); return { displayText: '药水', located: { kind: 'entry', set: 's', prop: 'table', hash: 'h' } } } },
        scoped: { storedItem: async () => ({ item: target }) },
      },
    } } as never)
    useCampaignStore().owner = { ownerKey: 'o' } as never
    const s = useRollTablesStore(), from = table([['1-4', '翻到 {@table 药水|DMG}']])
    points = [1]; const d = done(await s.draw(ref(from)))
    expect(d.next.map((n) => [n.name, n.ref.from])).toEqual([['药水', 'library']]); expect(asked).toEqual(['cn @table 药水|DMG'])
    installed = false
    points = [1]; expect(done(await s.draw(ref(from))).next).toEqual([])
  })
  it('都抽过了：usedUp 认得出（[掷] 和 [＋再抽一条] 都按它）', async () => {
    const s = useRollTablesStore()
    for (const p of [1, 2, 3]) { points = [p]; await s.draw(ref(ONCE)) }
    expect(s.usedUp(ref(ONCE))).toBe(false); points = [4]; await s.draw(ref(ONCE)); expect(s.usedUp(ref(ONCE))).toBe(true)
  })
  it('不开一次掷完：只给按钮', async () => {
    const t = notes({ 甲: '乙', 乙: null }), s = useRollTablesStore()
    points = [1]; const d = done(await s.draw({ from: 'note', note: '甲', table: t['甲']!, name: '甲' }))
    expect(d.subs).toEqual([]); expect(d.next.map((n) => [n.name, n.hidden])).toEqual([['乙', false]])
  })
})
