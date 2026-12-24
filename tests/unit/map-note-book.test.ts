// 单元 2 §2.2、§2.3：好几页的日志第一次整理时拆成普通文件夹；同一个东西上的几篇排先后。对照表（稿 §9.1）一行一条，期望值照表手写。
import { describe, expect, it } from 'vitest'
import { isBook, openBookIn, planBook } from '../../src/core/map/note-book'
import { heldBy, heldRows, orderHeld, setHolderScope } from '../../src/core/map/note-attach'
import { entryAccess, pageAccess } from '../../src/core/map/note-visibility'
import { bodyEnvOf, pageEntries } from '../../src/core/map/note-body'
import { sourceLayerId } from '../../src/core/map/content/views'
import { editKey } from '../../src/core/map/sources/records'

type Row = Record<string, unknown>
const F = 'trpg-assistant', S = { kind: 'scene', scene: 'S' } as const, PERSON = { kind: 'actor', actor: 'a' } as const, SPOT = { kind: 'feature', layer: 'L', feature: 'f' } as const
const page = (id: string, name: string, more: Row = {}, mine: Row = {}): Row => ({ _id: id, name, type: 'text', sort: 0, ...more, flags: { [F]: { entries: [`${id} 的字`], ...mine } } })
const single = (id: string, entries: unknown[] = ['']): Row => ({ _id: id, name: id, folder: null, pages: [{ _id: `${id}p`, name: id, type: 'text', flags: { [F]: { entries } } }], flags: { [F]: { manual: true } } })
const book = (more: Row = {}, mine: Row = {}): Row => ({
  _id: 'BOOK', name: '守卫名册', folder: 'OUT', sort: 300, ownership: { default: 2 }, _stats: { systemId: 'dnd5e' },
  pages: [page('p2', '夜班', { sort: 200 }), page('p1', '白班', { sort: 100 }), page('p3', '', { sort: 300 })],
  flags: { core: { sheetLock: true }, [F]: { source: 'FVTT 日志', sourceDoc: 'src1', filed: true, tags: ['守卫'], images: [{ src: 'x' }], ownershipRaw: { entry: 2, pages: { p1: null, p2: 0, p3: null } }, ...mine } }, ...more,
})
const src = sourceLayerId('Q', 'main', 'towns')
const raw = (b: Row = book()): Row => ({
  folders: [{ _id: 'OUT', name: '外面', type: 'JournalEntry', folder: null, sort: 0 }],
  journal: [single('A', ['看{@link 名册|trpg:note/BOOK}，{@link 夜班|trpg:note/BOOK/p2}', { type: 'trpgCard', ref: 'trpg:note/BOOK/p3', name: '卡' }]), b, single('Z')],
  scenes: [
    { _id: 'S', name: '城堡', journal: 'BOOK', journalEntryPage: null, notes: [{ _id: 'n1', entryId: 'BOOK', pageId: 'p2' }, { _id: 'n2', entryId: 'BOOK', pageId: null }, { _id: 'n3', entryId: 'A', pageId: 'Ap' }] },
    { _id: 'S2', name: '地窖', journal: 'BOOK', journalEntryPage: 'p3', notes: [] },
  ],
  layers: [{ id: 'L', scene: 'S', name: '点', data: { features: [{ id: 'f', properties: { note: ['A', 'BOOK', 'Z'] } }, { id: 'g', properties: {} }] } }],
  sources: [{ id: 'Q', edits: { [editKey('towns', '7')]: { properties: { note: ['BOOK'] } } } }],
  noteLinks: [{ holder: S, note: 'A' }, { holder: PERSON, note: 'Z' }, { holder: PERSON, note: 'BOOK' }, { holder: { kind: 'actor', actor: 'b' }, note: 'BOOK', page: 'p2' }],
})
let n = 0
const newId = (): string => `N${++n}`
const open = (r: Row): { r: Row; folder: Row; of: Record<string, string>; pieces: Row[] } => { n = 0; const plan = planBook(r, 'BOOK', newId), entries = new Map(plan.entries.map((e) => [e.page, e.data])); const out = openBookIn(r, plan, plan.folder, entries); return { r: out, folder: plan.folder, of: Object.fromEntries(plan.entries.map((e) => [e.page, String(e.data._id)])), pieces: plan.entries.map((e) => (out.journal as Row[]).find((j) => j._id === e.data._id)!) } }
const mine = (j: Row): Row => (j.flags as Row)[F] as Row
const native = (): string[] => []

describe('整本拆开', () => {
  const was = raw(), text = JSON.stringify(was), { r, folder, of, pieces } = open(was)
  it('日志 → 同名文件夹，还在原来的位置；原来那份存档一个字没动', () => {
    expect(folder).toMatchObject({ name: '守卫名册', type: 'JournalEntry', folder: 'OUT', sort: 300 }); expect((r.folders as Row[]).map((f) => f._id)).toEqual(['OUT', folder._id]); expect(JSON.stringify(was)).toBe(text)
  })
  it('每一页 → 一条日志：名字用页名、没有名字的写第几页，先后照作者的，页编号不变；第一篇沿用旧编号，各篇编号不重', () => {
    expect(pieces.map((p) => [p.name, p.folder, (p.pages as Row[]).map((x) => x._id)])).toEqual([['白班', folder._id, ['p1']], ['夜班', folder._id, ['p2']], ['守卫名册 第 3 页', folder._id, ['p3']]])
    expect(pieces.map((p) => p.sort)).toEqual([100, 200, 300]); expect(of.p1).toBe('BOOK'); expect(new Set([...Object.values(of), folder._id]).size).toBe(4)
    expect((r.journal as Row[]).map((j) => j._id)).toEqual(['A', of.p1, of.p2, of.p3, 'Z'])
  })
  it('来源、权限、别的模块的标记每一篇都带；页的权限只留自己那一页；参考图只在第一篇', () => {
    for (const p of pieces) { expect(p).toMatchObject({ ownership: { default: 2 }, _stats: { systemId: 'dnd5e' } }); expect(p.flags).toMatchObject({ core: { sheetLock: true } }); expect(mine(p)).toMatchObject({ source: 'FVTT 日志', sourceDoc: 'src1', filed: true, tags: ['守卫'] }) }
    expect(pieces.map((p) => mine(p).ownershipRaw)).toEqual([{ entry: 2, pages: { p1: null } }, { entry: 2, pages: { p2: 0 } }, { entry: 2, pages: { p3: null } }])
    expect(pieces.map((p) => 'images' in mine(p))).toEqual([true, false, false])
  })
  it('指着某一页的链接、图钉、主笔记、挂接跟着那一页走；只指着整本的指着第一篇', () => {
    expect(((((r.journal as Row[])[0]!.pages as Row[])[0]!.flags as Row)[F] as Row).entries).toEqual([`看{@link 名册|trpg:note/BOOK}，{@link 夜班|trpg:note/${of.p2}/p2}`, { type: 'trpgCard', ref: `trpg:note/${of.p3}/p3`, name: '卡' }])
    const [s, s2] = r.scenes as Row[]
    expect(s!.notes).toEqual([{ _id: 'n1', entryId: of.p2, pageId: 'p2' }, { _id: 'n2', entryId: 'BOOK', pageId: null }, { _id: 'n3', entryId: 'A', pageId: 'Ap' }])
    expect([s2!.journal, s2!.journalEntryPage]).toEqual([of.p3, 'p3']); expect(heldBy(r, { kind: 'actor', actor: 'b' }, native)).toEqual([{ note: of.p2, scope: ['p2'] }])
  })
  it('整本放着的地方：依次放着每一篇，夹在原来的位置（要素、来源对象、人物、地图）', () => {
    const f = ((r.layers as Row[])[0]!.data as { features: Row[] }).features
    expect((f[0]!.properties as Row).note).toEqual(['A', of.p1, of.p2, of.p3, 'Z']); expect(f[1]).toEqual({ id: 'g', properties: {} })
    expect((((r.sources as Row[])[0]!.edits as Row)[editKey('towns', '7')] as Row).properties).toEqual({ note: [of.p1, of.p2, of.p3] })
    expect(heldBy(r, PERSON, native).map((x) => x.note)).toEqual(['Z', of.p1, of.p2, of.p3]); expect(heldBy(r, S, native).map((x) => x.note)).toEqual([of.p1, of.p2, of.p3, 'A'])
  })
  it('限知下看得到看不到和拆之前一样；看不到的那一页，连名字也还是看不到', () => {
    const cases: Array<[Row, Row]> = [[{}, {}], [{}, { secret: true }], [{}, { ownershipRaw: { entry: 0, pages: {} } }], [{}, { ownershipRaw: undefined, manual: true }], [{ pages: [page('p1', '一', {}, { secret: true }), page('p2', '二')] }, { ownershipRaw: undefined, manual: true }]]
    for (const [more, flags] of cases) {
      const b = book(more, flags), got = open(raw(b))
      for (const p of got.pieces) { const old = (b.pages as Row[]).find((x) => x._id === (p.pages as Row[])[0]!._id)!, seen = pageAccess(b, old) === 'public'; expect(pageAccess(p, (p.pages as Row[])[0]!) === 'public').toBe(seen); expect(entryAccess(p) === 'public').toBe(seen) }
    }
  })
  it('整本是秘密 → 每一篇各自是秘密；公开其中一篇，别的还是秘密', () => {
    const got = open(raw(book({ pages: [page('p1', '一'), page('p2', '二', {}, { secret: true })] }, { ownershipRaw: undefined, manual: true, secret: true }))).pieces
    expect(got.map((p) => mine(p).secret)).toEqual([true, true]); const freed: Row = { ...got[1]!, flags: { [F]: { ...mine(got[1]!), secret: undefined } } }; expect(pageAccess(freed, (freed.pages as Row[])[0]!)).toBe('public')
  })
  it('没转过的导入原文：@UUID 指着整本、指着某一页，拆完都还找得到', () => {
    const r0 = raw(); (r0.journal as Row[])[2] = { ...single('Z'), pages: [{ _id: 'Zp', name: 'Z', type: 'text', text: { content: '<p>@UUID[JournalEntry.BOOK]{整本} @UUID[JournalEntry.BOOK.JournalEntryPage.p2]{夜班}</p>', format: 1 } }] }
    const got = open(r0), z = (got.r.journal as Row[]).find((j) => j._id === 'Z')!
    expect(pageEntries((z.pages as Row[])[0]!, bodyEnvOf(got.r))).toEqual([`{@link 整本|trpg:note/BOOK} {@link 夜班|trpg:note/${got.of.p2}/p2}`])
  })
  it('没有编号的页：补上编号，别处写着第几页的链接跟着走', () => {
    const b = book({ pages: [{ name: '甲', type: 'text', sort: 1 }, { name: '乙', type: 'text', sort: 2 }] }), r0 = raw(b); (r0.journal as Row[])[0] = single('A', ['{@link 乙|trpg:note/BOOK/%231}'])
    const got = open(r0), [, two] = got.pieces, id = String((two!.pages as Row[])[0]!._id)
    expect(id).toBeTruthy(); expect((((got.r.journal as Row[])[0]!.pages as Row[])[0]!.flags as Row)[F]).toMatchObject({ entries: [`{@link 乙|trpg:note/${two!._id}/${id}}`] })
  })
  it('洗的时候这本变了：不写；只有一页的不算一本', () => {
    const r0 = raw(), plan = planBook(r0, 'BOOK', newId); r0.journal = (r0.journal as Row[]).map((j) => (j._id === 'BOOK' ? { ...j, name: '改了名' } : j))
    expect(() => openBookIn(r0, plan, plan.folder, new Map(plan.entries.map((e) => [e.page, e.data])))).toThrow(/刚刚变了/); expect(isBook(single('A'))).toBe(false); expect(() => planBook(raw(), 'A', newId)).toThrow(/只有一页/)
  })
})

describe('同一个东西上的几篇排先后', () => {
  const deps = { newId, nativeNotes: () => ['旧值'] } // 块里读得到的不问调用方
  const rows = (r: Row, h: Parameters<typeof heldRows>[1]): string[] => heldRows(r, h, () => (((((r.layers as Row[])[0]!.data as { features: Row[] }).features[0]!.properties as Row).note ?? []) as string[])).map((x) => x.note + (x.page ? `/${x.page}` : ''))
  const all = (l: string[]): Array<{ note: string; page: string | null }> => l.map((x) => ({ note: x.split('/')[0]!, page: x.split('/')[1] ?? null }))
  it('要素：都是整篇的，改原生那格的次序', () => { const r = orderHeld(raw(), SPOT, all(['Z', 'A', 'BOOK']), deps); expect(rows(r, SPOT)).toEqual(['Z', 'A', 'BOOK']); expect((r.noteLinks as Row[]).some((l) => (l.holder as Row).kind === 'feature')).toBe(false) })
  it('整本里的一页拖到别的笔记前面：换成一页页排；排回原样又合成整本', () => {
    const r = orderHeld(raw(), SPOT, all(['BOOK/p3', 'A', 'BOOK/p1', 'BOOK/p2', 'Z']), deps); expect(rows(r, SPOT)).toEqual(['BOOK/p3', 'A', 'BOOK/p1', 'BOOK/p2', 'Z'])
    expect(rows(orderHeld(r, SPOT, all(['A', 'BOOK/p1', 'BOOK/p2', 'BOOK/p3', 'Z']), deps), SPOT)).toEqual(['A', 'BOOK/p1', 'BOOK/p2', 'BOOK/p3', 'Z'])
    expect(rows(orderHeld(raw(), SPOT, all(['Z', 'BOOK/p1', 'BOOK/p2', 'BOOK/p3', 'A']), deps), SPOT)).toEqual(['Z', 'BOOK', 'A'])
  })
  it('地图：换了第一篇，主笔记就换成它', () => { const r = orderHeld(raw(), S, all(['A', 'BOOK']), deps); expect((r.scenes as Row[])[0]).toMatchObject({ journal: 'A', journalEntryPage: null }); expect(rows(r, S)).toEqual(['A', 'BOOK']) })
  it('看不见的没写进来：留在原来的位置；多写、写错的不收', () => {
    expect(rows(orderHeld(raw(), SPOT, all(['Z', 'A']), deps), SPOT)).toEqual(['Z', 'BOOK', 'A']); expect(() => orderHeld(raw(), SPOT, all(['Z', 'NONE']), deps)).toThrow(/刚刚变了/); expect(() => orderHeld(raw(), SPOT, all(['Z', 'Z']), deps)).toThrow(/刚刚变了/)
  })
  it('从整本里只拿掉一页：别的几页还在原来的位置，日志不拆', () => { const r = setHolderScope(raw(), SPOT, 'BOOK', ['p1', 'p3'], deps); expect(rows(r, SPOT)).toEqual(['A', 'BOOK/p1', 'BOOK/p3', 'Z']); expect((r.journal as Row[]).length).toBe(3) })
  it('排过先后以后再放一篇：排在最后', () => { const r = orderHeld(raw(), SPOT, all(['BOOK/p3', 'A', 'BOOK/p1', 'BOOK/p2', 'Z']), deps); (r.journal as Row[]).push(single('NEW')); expect(rows(setHolderScope(r, SPOT, 'NEW', 'whole', deps), SPOT).at(-1)).toBe('NEW') })
  it('来源对象：同一次提交里前一步刚改过的也认', () => { const h = { kind: 'feature', layer: src, feature: '7' } as const, r = setHolderScope(open(raw()).r, h, 'A', 'whole', deps); expect((((r.sources as Row[])[0]!.edits as Row)[editKey('towns', '7')] as Row).properties).toMatchObject({ note: ['BOOK', expect.any(String), expect.any(String), 'A'] }) })
})
