// P8-5E 店面接线：统一挂接入口、无原生槽持有者的手动关联、写入保护（缺 map 初始化 / 损坏不覆盖 / 只读）。
import { computed, shallowRef } from 'vue'
import { describe, expect, it } from 'vitest'
import { useMapNotes } from '../../src/stores/map-notes'
import { useMapRelations } from '../../src/stores/map-relations'
import { readNotes } from '../../src/core/map/journal'

type Row = Record<string, unknown>
function fake(start: unknown, readOnly = false) {
  const block = shallowRef<unknown>(start)
  const deps = {
    raw: computed(() => block.value), readOnly: computed(() => readOnly), allLayers: computed(() => []), scenes: computed(() => []),
    write: (fn: (m: unknown) => Row) => { block.value = fn(block.value) }, edit: async () => undefined,
    kernelFolder: async (op: unknown) => op, kernelJournal: async (d: Row) => d, storeBytes: async () => null,
  }
  return { deps, get: () => block.value as Row }
}
const actor = { kind: 'actor', actor: 'kernel0000000001' } as const

describe('统一挂接入口', () => {
  it('新战役（还没有地图块）：建笔记、挂给人物，首个有效提交里初始化地图块', async () => {
    const f = fake(undefined)
    const api = useMapNotes(f.deps as never)
    const id = await api.createNote({ name: '序章' })
    api.attachScope(actor, id, 'whole')
    expect((f.get().journal as Row[]).length).toBe(1)
    expect(f.get().scenes).toEqual([])
    expect(f.get().noteLinks).toEqual([{ holder: actor, note: id }])
  })
  it('只读不写；损坏的地图块不被覆盖', async () => {
    const ro = fake({ journal: [] }, true)
    expect(() => useMapNotes(ro.deps as never).attachScope(actor, 'x', null)).toThrow(/只读/)
    const bad = fake('坏了')
    await expect(useMapNotes(bad.deps as never).createNote({ name: 'x' })).rejects.toThrow(/损坏|写入/)
    expect(bad.get()).toBe('坏了')
  })
})

describe('最外层的一篇第一次放到别处：文件夹里也还在', () => {
  const start = () => fake({ scenes: [], layers: [], folders: [{ _id: 'F', name: '夹', type: 'JournalEntry' }], journal: [{ _id: 'N', name: '旧的', pages: [{ _id: 'p' }] }, { _id: 'I', name: '夹里的', folder: 'F', pages: [{ _id: 'q' }] }, { _id: 'B', name: '一本', pages: [{ _id: 'x' }, { _id: 'y' }] }] })
  const tops = (f: ReturnType<typeof fake>): string[] => (f.get().journal as Row[]).filter((j) => ((j.flags as Row | undefined)?.['trpg-assistant'] as Row | undefined)?.top === true).map((j) => String(j._id))
  const other = { kind: 'item', actor: 'kernel0000000001', item: 'i1' } as const
  it('拖过去、放上去都记；撤销逐字回去；在文件夹里的、一本好几页的不记', () => {
    const f = start(), api = useMapNotes(f.deps as never), was = JSON.stringify(f.get()), undo = api.carryNote({ note: 'N', page: null }, { to: actor })
    expect(tops(f)).toEqual(['N']); undo(); expect(JSON.stringify(f.get())).toBe(was)
    api.attachScope(actor, 'N', 'whole'); api.attachScope(actor, 'I', 'whole'); api.attachScope(actor, 'B', 'whole'); expect(tops(f)).toEqual(['N'])
  })
  it('直接写在东西上的不记；它再多放一处也不记', async () => {
    const f = start(), api = useMapNotes(f.deps as never), id = await api.createNote({ name: '写在人身上', holder: actor }); expect(tops(f)).toEqual([]); api.carryNote({ note: id, page: null }, { to: other }); expect(tops(f)).toEqual([])
  })
})

describe('改名能撤销', () => {
  const start = () => fake({ scenes: [], layers: [], folders: [{ _id: 'F', name: '夹', type: 'JournalEntry', folder: null }], journal: [{ _id: 'N', name: '旧名', pages: [{ _id: 'p', name: '旧名' }] }, { _id: 'M', name: '另一篇', pages: [{ _id: 'q', flags: { 'trpg-assistant': { entries: ['见 {@link 旧名|trpg:note/N}'] } } }] }] })
  it('正文里提到它的字自动跟着换了，也撤得回，逐字一样；之后用户又改了就不撤', () => {
    const f = start(), api = useMapNotes(f.deps as never), was = JSON.stringify(f.get()), follow = (from: string, to: string): void => api.renameMentions((_k, t) => (t === from ? to : undefined))
    const undo = api.renameNoteAt('N', '新名'); follow('旧名', '新名'); expect(JSON.stringify(f.get())).toContain('{@link 新名|'); undo(); expect(JSON.stringify(f.get())).toBe(was)
    const again = api.renameNoteAt('N', '新名'); follow('旧名', '新名'); api.renameNoteAt('M', '用户改的'); expect(again).toThrow('又有别的改动')
  })
  it('文件夹改名', async () => { const f = start(), api = useMapNotes({ ...f.deps, kernelFolder: async (op: { data: Row }) => op.data } as never), was = JSON.stringify(f.get()), undo = await api.renameNoteFolder('F', '新夹'); expect((f.get().folders as Row[])[0]!.name).toBe('新夹'); undo(); expect(JSON.stringify(f.get())).toBe(was) })
})

describe('没有原生槽的持有者：手动关联进 map.relLinks', () => {
  const rd = (f: ReturnType<typeof fake>) => useMapRelations({ ...f.deps, notes: computed(() => []), holders: computed(() => new Map()), regionLayers: computed(() => []), featurePoint: () => null } as never)
  it('人物关联物品 / 网址；重复不重复；不能关联自己；移除只拿掉这一条', async () => {
    const f = fake(undefined)
    const r = rd(f)
    const item = { kind: 'item', actor: 'kernel0000000001', item: 'i1' } as const
    await r.addEntity(actor, item); await r.addEntity(actor, item)
    r.addUrl(actor, { title: '资料', url: 'https://example.org/a' })
    expect(r.entitiesOf(actor)).toEqual([item])
    expect(r.urlsOf(actor).map((u) => u.url)).toEqual(['https://example.org/a'])
    await expect(r.addEntity(actor, actor)).rejects.toThrow(/自己/)
    await r.removeEntity(actor, item)
    expect(r.entitiesOf(actor)).toEqual([])
    expect(r.urlsOf(actor)).toHaveLength(1)
    expect(() => r.addUrl(actor, { title: '', url: 'ftp://x' })).toThrow(/http/)
  })
})

describe('笔记图钉、单篇导出', () => {
  it('放图钉写进场景的官方 notes（entryId / pageId + 位置）；不存在的页拒绝；删笔记时图钉指向清空而不是删图钉', async () => {
    const block = shallowRef<Row>({ scenes: [{ _id: 'S', name: '图' }], layers: [], journal: [{ _id: 'N', name: 'n', pages: [{ _id: 'p1', name: 'a' }] }] })
    const deps = {
      raw: computed(() => block.value), readOnly: computed(() => false), allLayers: computed(() => []), scenes: computed(() => block.value.scenes as never[]),
      write: (fn: (m: unknown) => Row) => { block.value = fn(block.value) },
      edit: async (id: string, change: (s: Row) => Row) => { block.value = { ...block.value, scenes: (block.value.scenes as Row[]).map((s) => (s._id === id ? change(s) : s)) } },
      kernelFolder: async (op: unknown) => op, kernelJournal: async (d: Row) => d, storeBytes: async () => null, sight: () => 'full' as const,
    }
    const api = useMapNotes(deps as never)
    const { id } = await api.addNotePin('S', 'N', 'p1', { x: 10.4, y: 20.6 })
    const pin = ((block.value.scenes as Row[])[0]!.notes as Row[])[0]!
    expect(pin).toMatchObject({ _id: id, entryId: 'N', pageId: 'p1', x: 10, y: 21 })
    await expect(api.addNotePin('S', 'N', 'nope', { x: 1, y: 1 })).rejects.toThrow(/不在这篇笔记里/)
    api.deleteNote('N')
    expect(((block.value.scenes as Row[])[0]!.notes as Row[])[0]).toMatchObject({ _id: id, entryId: null, pageId: null })
  })
  it('导出一篇：只在全知下给；导出的文字能被「导入笔记文件」原样读回（多页、插件标记、秘密都在）', async () => {
    const entry = { _id: 'N', name: '酒馆', pages: [{ _id: 'a', name: '一', flags: { 'trpg-assistant': { entries: ['x', { type: 'trpgSecret', entries: ['暗'] }] } } }, { _id: 'b', name: '二' }], flags: { 'trpg-assistant': { manual: true, tags: ['t'] } } }
    const mk = (sight: 'full' | 'limited', start: Row) => { const f = fake(start); return { f, api: useMapNotes({ ...f.deps, sight: () => sight } as never) } }
    const lim = mk('limited', { journal: [entry] })
    expect(() => lim.api.exportNoteText('N')).toThrow(/切到全知/)
    const full = mk('full', { journal: [entry] })
    const text = full.api.exportNoteText('N')
    const target = mk('full', { journal: [] })
    expect(await target.api.importFvttJournal(text)).toBe(1)
    const back = (target.f.get().journal as Row[])[0]!
    expect(back.pages).toEqual(entry.pages)
    expect(back.name).toBe('酒馆')
  })
})

describe('FVTT 日志：改一页保留其余页', () => {
  const fvtt = [{
    _id: 'J1', name: '冒险日志', ownership: { default: 2 }, flags: { core: { sheetClass: 'x' } },
    pages: [
      { _id: 'h1', name: '序章', type: 'text', text: { content: '<p>序章正文</p><section class="secret"><p>只给 DM</p></section>', format: 1 }, ownership: { default: -1 }, flags: { dnd5e: { x: 1 } } },
      { _id: 'i1', name: '地图', type: 'image', src: 'worlds/a/map.png', ownership: { default: -1 } },
      { _id: 'h2', name: '尾声', type: 'text', text: { content: '<p>尾声</p>', format: 1 }, ownership: { default: 0 } },
    ],
  }]
  it('导入原样收进来（多页、每一页的 ownership、别的 flags 都原样），不另记访问值', async () => {
    const f = fake({ journal: [] })
    const api = useMapNotes({ ...f.deps, sight: () => 'full' } as never)
    expect(await api.importFvttJournal(JSON.stringify(fvtt))).toBe(1)
    const imported = (f.get().journal as Row[])[0]!
    expect((imported.flags as Row)['trpg-assistant']).not.toHaveProperty('ownershipRaw'); expect([imported.ownership, ...(imported.pages as Row[]).map((p) => p.ownership)]).toEqual([{ default: 2 }, { default: -1 }, { default: -1 }, { default: 0 }])
  })
  it('限知：每一页都看得见，不管 ownership 写几；HTML 里的原生秘密段去掉', async () => {
    const f = fake({ journal: [] })
    const api = useMapNotes({ ...f.deps, sight: () => 'full' } as never)
    await api.importFvttJournal(JSON.stringify(fvtt))
    const view = readNotes(f.get().journal, { sight: 'limited' })
    expect(view.map((n) => n.pages.map((p) => p.id))).toEqual([['h1', 'i1', 'h2']])
    expect(view[0]!.pages[0]!.entries).toEqual(['序章正文'])
    expect(view[0]!.text).not.toContain('只给 DM')
  })
})

describe('单篇导出', () => {
  it('好几页的日志里的一篇：一条日志，只带这一页，名字用页名；不给页 = 整本', () => {
    const f = fake({ scenes: [], layers: [], journal: [{ _id: 'B', name: '名册', pages: [{ _id: 'a', name: '白班' }, { _id: 'b', name: '夜班' }] }] }), api = useMapNotes({ ...f.deps, sight: () => 'full' } as never)
    const shape = (t: string): unknown => ([JSON.parse(t)].flat() as Row[]).map((n) => [n.name, (n.pages as Row[]).map((p) => p._id)]); expect(shape(api.exportNoteText('B', 'b'))).toEqual([['夜班', ['b']]]); expect(shape(api.exportNoteText('B'))).toEqual([['名册', ['a', 'b']]]); expect(() => api.exportNoteText('B', '没有')).toThrow('这一篇已经不在了')
  })
})

describe('删笔记可恢复（只放回这一次摘掉的）', () => {
  it('删完没动过别的：撤销逐字回去，它在每个东西上的先后也回去', () => {
    const f = fake({ scenes: [{ _id: 'S', name: '图', journal: 'N', notes: [] }], layers: [], journal: [{ _id: 'N', name: '先', pages: [{ _id: 'p' }] }, { _id: 'M', name: '后', pages: [{ _id: 'm' }] }], noteLinks: [{ holder: actor, note: 'N' }, { holder: actor, note: 'M' }] })
    const api = useMapNotes({ ...f.deps, scenes: computed(() => (f.get().scenes as never[])), sight: () => 'full' } as never), was = JSON.stringify(f.get()); api.deleteNoteUndoable('N')(); expect(JSON.stringify(f.get())).toBe(was)
  })
  it('删掉再恢复：笔记原文、整篇 / 指定页挂接、地图主槽、图钉指向都回来；删除后别处同时发生的改动不被覆盖；已恢复过再恢复报失效', () => {
    const f = fake({
      scenes: [{ _id: 'S', name: '图', journal: 'N', journalEntryPage: 'p2', notes: [{ _id: 'pin', entryId: 'N', pageId: 'p2' }] }], layers: [],
      journal: [{ _id: 'N', name: '酒馆', pages: [{ _id: 'p1', name: 'a' }, { _id: 'p2', name: 'b' }] }, { _id: 'M', name: '另一篇', pages: [{ _id: 'm', name: 'm' }] }],
      noteLinks: [{ holder: actor, note: 'N' }, { holder: { kind: 'item', actor: 'k', item: 'i' }, note: 'N', page: 'p1' }],
    })
    const api = useMapNotes({ ...f.deps, scenes: computed(() => (f.get().scenes as never[])), sight: () => 'full' } as never)
    const before = JSON.stringify(f.get())
    const undo = api.deleteNoteUndoable('N')
    expect((f.get().journal as Row[]).map((j) => j._id)).toEqual(['M'])
    expect(f.get().noteLinks).toEqual([])
    // 删除之后别处同时发生的改动
    f.deps.write((m) => ({ ...(m as Row), noteLinks: [{ holder: actor, note: 'M' }] }))
    undo()
    const after = f.get()
    expect((after.journal as Row[]).map((j) => j._id).sort()).toEqual(['M', 'N'])
    expect((after.noteLinks as Array<{ note: string; page?: string; holder: { kind: string } }>).map((l) => `${l.note}:${JSON.stringify(l.holder.kind)}:${l.page ?? ''}`).sort()).toEqual(['M:"actor":', 'N:"actor":', 'N:"item":p1'])
    expect((after.scenes as Row[])[0]).toMatchObject({ journal: 'N', journalEntryPage: 'p2' })
    expect((((after.scenes as Row[])[0]!.notes) as Row[])[0]).toMatchObject({ entryId: 'N', pageId: 'p2' })
    expect(() => undo()).toThrow(/已经回来/)
    void before
  })
})

describe('写入保护：等官方洗数据期间切了战役 / 分支', () => {
  it('新建笔记：等待前后落点变了 = 不写，说明原因；落点没变照常写', async () => {
    let where = 'campaign|A|S1'
    const f = fake({ journal: [] })
    const api = useMapNotes({ ...f.deps, context: () => where, kernelJournal: async (d: Row) => { where = 'campaign|B|S9'; return d } } as never)
    await expect(api.createNote({ name: '不该写进去' })).rejects.toThrow(/切换了战役/)
    expect(f.get().journal).toEqual([])
    where = 'campaign|A|S1'
    const ok = useMapNotes({ ...f.deps, context: () => where } as never)
    await ok.createNote({ name: '正常' })
    expect((f.get().journal as Row[]).length).toBe(1)
  })
})

describe('单元 2：整理一本、排先后、连里面一起删、导入日志放哪（一步写进去，撤销逐字回去）', () => {
  const S = { kind: 'scene', scene: 'S' } as const
  const setup = (block0: Row, clean: { folder?: (d: Row) => Row; journal?: (d: Row) => Row } = {}) => {
    const block = shallowRef<Row>(block0); let writes = 0
    const deps = {
      raw: computed(() => block.value), readOnly: computed(() => false), allLayers: computed(() => []), scenes: computed(() => (block.value.scenes ?? []) as never[]),
      write: (fn: (m: unknown) => Row) => { writes++; block.value = fn(block.value) }, edit: async () => undefined,
      kernelFolder: async (op: { data: Row }) => (clean.folder ?? ((d) => d))(op.data), kernelJournal: async (d: Row) => (clean.journal ?? ((x) => x))(d), storeBytes: async () => null, sight: () => 'full' as const,
    }
    return { api: useMapNotes(deps as never), get: () => block.value, writes: () => writes }
  }
  const page = (id: string): Row => ({ _id: id, name: id, type: 'text', flags: { 'trpg-assistant': { entries: [id] } } })
  const note = (id: string, pages: string[], more: Row = {}): Row => ({ _id: id, name: id, folder: null, sort: 0, pages: pages.map(page), flags: { 'trpg-assistant': { manual: true } }, ...more })
  const start = (): Row => ({ folders: [], scenes: [{ _id: 'S', name: '图', journal: 'B', journalEntryPage: null }], layers: [], journal: [note('B', ['b1', 'b2', 'b3']), note('X', ['x1'])], noteLinks: [{ holder: S, note: 'X' }] })

  it('拖出一页：先拆再挪，只写一次；撤销一次逐字回去', async () => {
    const f = setup(start()), was = JSON.stringify(f.get()), r = await f.api.tidyBook('B', (raw, at) => ({ ...raw, journal: (raw.journal as Row[]).map((j) => (j._id === at.noteOf('b2') ? { ...j, folder: null } : j)) }))
    expect(f.writes()).toBe(1); expect((f.get().folders as Row[]).map((x) => x.name)).toEqual(['B'])
    expect((f.get().journal as Row[]).map((j) => [j.name, j.folder])).toEqual([['b1', r.folder], ['b2', null], ['b3', r.folder], ['X', null]]); expect(f.api.heldOf(S).map((h) => h.note)).toEqual([r.noteOf('b1'), r.noteOf('b2'), r.noteOf('b3'), 'X'])
    r.undo(); expect(JSON.stringify(f.get())).toBe(was)
  })
  it('洗到一半出错：什么都没写；只有一页的不拆', async () => {
    let n = 0; const f = setup(start(), { journal: (d) => { if (++n === 3) throw new Error('洗坏了'); return d } }), was = f.get()
    await expect(f.api.tidyBook('B')).rejects.toThrow(/洗坏了/); expect(f.get()).toBe(was)
    const g = setup(start()); await g.api.tidyBook('X', (raw, at) => { expect(at).toMatchObject({ folder: null }); expect(at.noteOf('x1')).toBe('X'); return raw }); expect((g.get().folders as Row[])).toEqual([])
  })
  it('同一张图上的几篇换先后，撤销回来', () => { const f = setup(start()), was = JSON.stringify(f.get()), undo = f.api.orderHeldAt(S, [{ note: 'X', page: null }, { note: 'B', page: null }]); expect(f.api.heldRowsOf(S).map((r) => r.note)).toEqual(['X', 'B']); undo(); expect(JSON.stringify(f.get())).toBe(was) })
  it('删文件夹：留着里面的移到上一级；连里面一起删，子文件夹、笔记和放在哪都没了；撤销都回来', () => {
    const fo = (id: string, up: string | null): Row => ({ _id: id, name: id, type: 'JournalEntry', folder: up, sort: 0 }), base = (): Row => ({ ...start(), folders: [fo('外', null), fo('中', '外'), fo('里', '中'), { _id: '图集', name: '集', type: 'Scene', folder: null }], journal: [note('B', ['b1'], { folder: '里' }), note('X', ['x1'], { folder: '外' })] })
    const f = setup(base()), was = JSON.stringify(f.get()), keep = f.api.removeFolder('中', false); expect((f.get().folders as Row[]).map((x) => [x._id, x.folder])).toEqual([['外', null], ['里', '外'], ['图集', null]]); keep(); expect(JSON.stringify(f.get())).toBe(was)
    const undo = f.api.removeFolder('中', true); expect((f.get().folders as Row[]).map((x) => x._id)).toEqual(['外', '图集']); expect((f.get().journal as Row[]).map((j) => j._id)).toEqual(['X']); expect((f.get().scenes as Row[])[0]!.journal).toBeNull(); undo(); expect(JSON.stringify(f.get())).toBe(was)
  })
  it('自己放在最外层的记一个记号，放进文件夹时去掉；没说放哪的不记', async () => {
    const f = setup({ ...start(), folders: [{ _id: 'F', name: 'F', type: 'JournalEntry', folder: null, sort: 0 }] }), top = (id: string): unknown => ((((f.get().journal as Row[]).find((j) => j._id === id)!.flags as Row)['trpg-assistant']) as Row).top
    expect(top(await f.api.createNote({ name: 'a', top: true }))).toBe(true); expect(top(await f.api.createNote({ name: 'b' }))).toBeUndefined(); expect(top(await f.api.createNote({ name: 'c', top: true, folder: 'F' }))).toBeUndefined()
    f.api.placeNoteAt('X', { folder: 'F', before: null }); expect(top('X')).toBeUndefined(); f.api.placeNoteAt('X', { folder: null, before: null }); expect(top('X')).toBe(true); f.api.placeNoteAt('X', { folder: 'F', before: null }); expect(top('X')).toBeUndefined()
  })
  it('导入日志：收进和地图同名的文件夹，作者的文件夹照建在里面；再导一次还进同一个，不多建；一次写进去', async () => {
    const f = setup({ ...start(), journal: [] }), authored = [{ _id: 'c1', name: '第一章', type: 'JournalEntry', folder: null, sort: 200 }, { _id: 'c2', name: '小节', type: 'JournalEntry', folder: 'c1', sort: 100 }, { _id: 's1', name: '地图夹', type: 'Scene', folder: null }]
    const text = JSON.stringify([{ _id: 'j1', name: '甲', folder: 'c2', pages: [{ _id: 'p', name: '甲', type: 'text' }] }, { _id: 'j2', name: '乙', folder: null, pages: [{ _id: 'p', name: '乙', type: 'text' }] }, { _id: 'j3', name: '丙', folder: '没给清单的', pages: [{ _id: 'p', name: '丙', type: 'text' }] }])
    const tree = (): string[] => { const l = f.get().folders as Row[], path = (id: unknown): string => { const x = l.find((q) => q._id === id); return x ? `${path(x.folder)}/${String(x.name)}` : '' }; return (f.get().journal as Row[]).map((j) => `${path(j.folder)}/${String(j.name)}`) }
    await f.api.importJournal(text, 'src', { into: ['深水城'], folders: authored }); expect(f.writes()).toBe(1); expect(tree()).toEqual(['/深水城/第一章/小节/甲', '/深水城/乙', '/深水城/丙']); expect(f.get().folders).toHaveLength(3)
    await f.api.importJournal(text, 'src', { into: ['深水城'], folders: authored }); expect(f.get().folders).toHaveLength(3); expect(tree().slice(3)).toEqual(['/深水城/第一章/小节/甲', '/深水城/乙', '/深水城/丙'])
    const at = (f.get().folders as Row[]).find((x) => x.name === '小节')!._id as string; await f.api.importJournal(text, undefined, { at }); expect(tree().slice(6)).toEqual(['/深水城/第一章/小节/甲', '/深水城/第一章/小节/乙', '/深水城/第一章/小节/丙'])
  })
})
