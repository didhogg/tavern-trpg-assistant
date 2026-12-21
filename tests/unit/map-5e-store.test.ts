// P8-5E 店面接线：统一挂接入口、无原生槽持有者的手动关联、写入保护（缺 map 初始化 / 损坏不覆盖 / 只读）。
import { computed, shallowRef } from 'vue'
import { describe, expect, it } from 'vitest'
import { useMapNotes } from '../../src/stores/map-notes'
import { useMapRelations } from '../../src/stores/map-relations'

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
