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
  it('删一页走统一入口；扩展里指向这一页的挂接一起摘掉', () => {
    const f = fake({ scenes: [], layers: [], journal: [{ _id: 'N', name: 'n', pages: [{ _id: 'a' }, { _id: 'b' }] }], noteLinks: [{ holder: actor, note: 'N', page: 'b' }] })
    useMapNotes(f.deps as never).deleteNotePage('N', 'b')
    expect(f.get().noteLinks).toEqual([])
    expect(((f.get().journal as Row[])[0]!.pages as Row[]).map((p) => p._id)).toEqual(['a'])
  })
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
    const id = await api.addNotePin('S', 'N', 'p1', { x: 10.4, y: 20.6 })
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
  it('导入原样收进来（多页、页权限、作者 flags 原样），记下原始访问值；在其中一页旁加一页可写页，原来的页一个字节都不变', async () => {
    const f = fake({ journal: [] })
    const api = useMapNotes({ ...f.deps, sight: () => 'full' } as never)
    expect(await api.importFvttJournal(JSON.stringify(fvtt))).toBe(1)
    const before = JSON.stringify(((f.get().journal as Row[])[0]!.pages as Row[]).map((p) => p))
    const imported = (f.get().journal as Row[])[0]!
    expect(((imported.flags as Row)['trpg-assistant'] as Row).ownershipRaw).toEqual({ entry: 2, pages: { h1: -1, i1: -1, h2: 0 } })
    const pid = api.addNotePage('J1', '我的补充')
    api.setNotePage('J1', pid, ['新写的话'])
    const after = (f.get().journal as Row[])[0]!.pages as Row[]
    expect(JSON.stringify(after.slice(0, 3))).toBe(before)
    expect(after).toHaveLength(4)
  })
  it('限知：整篇公开，页 -1 继承公开；页 0 受限；HTML 里的原生秘密段去掉', async () => {
    const f = fake({ journal: [] })
    const api = useMapNotes({ ...f.deps, sight: () => 'full' } as never)
    await api.importFvttJournal(JSON.stringify(fvtt))
    const view = readNotes(f.get().journal, { sight: 'limited' })
    expect(view.map((n) => n.pages.map((p) => p.id))).toEqual([['h1', 'i1']])
    expect(view[0]!.pages[0]!.entries).toEqual(['序章正文'])
    expect(view[0]!.text).not.toContain('只给 DM')
  })
})

describe('删笔记可恢复（只放回这一次摘掉的）', () => {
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
