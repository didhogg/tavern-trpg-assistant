import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useItemKindsStore, kindsCacheKey, KINDS_BATCH } from '../../src/stores/item-kinds'
import type { EntryRef } from '../../src/library/scopes'

const rows = (n: number) => Array.from({ length: n }, (_, i) => ({ key: `k${i}`, ref: { set: 'cn-official', prop: 'item', hash: `h${i}` } as EntryRef }))
const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 0))

describe('物品大类缓存', () => {
  beforeEach(() => { setActivePinia(createPinia()) })

  it('分批 800 件、批之间让出去；算好以后再开直接用，不再调用', async () => {
    const store = useItemKindsStore()
    const all = rows(1700)
    const sizes: number[] = []
    let yields = 0
    const load = vi.fn(async (refs: EntryRef[]) => { sizes.push(refs.length); return refs.map((_, i) => (i % 2 ? 'weapon' : 'loot')) })
    await store.ensure('key1', all, load, { yield: async () => { yields++ } })
    expect(KINDS_BATCH).toBe(800)
    expect(sizes).toEqual([800, 800, 100])
    expect(yields).toBe(2)
    expect(store.status).toBe('ready')
    expect(store.kindOf('k0')).toBe('loot')
    expect(store.kindOf('k1')).toBe('weapon')
    expect(store.kindOf('k1699')).toBe('weapon')
    const again = vi.fn(async (refs: EntryRef[]) => refs.map(() => 'tool'))
    await store.ensure('key1', all, again, { yield: async () => {} })
    expect(again).not.toHaveBeenCalled()
    expect(store.kindOf('k0')).toBe('loot')
  })

  it('同一时间只算一份：同 key 连开两次共用一份', async () => {
    const store = useItemKindsStore()
    const all = rows(10)
    let release!: (v: Array<string | null>) => void
    const gate = new Promise<Array<string | null>>((resolve) => { release = resolve })
    let calls = 0
    const load = vi.fn(async () => { calls++; return gate })
    const p1 = store.ensure('same', all, load, { yield: async () => {} })
    const p2 = store.ensure('same', all, load, { yield: async () => {} })
    await flush()
    expect(calls).toBe(1)
    expect(store.status).toBe('working')
    release(all.map(() => 'equipment'))
    await Promise.all([p1, p2])
    expect(calls).toBe(1)
    expect(store.status).toBe('ready')
    expect(store.kindOf('k9')).toBe('equipment')
  })

  it('大战役资料库设置或 generation 变了就重算', async () => {
    const store = useItemKindsStore()
    const all = rows(5)
    const lib = { rule: 'dnd5e2014', codeSet: 'cn', scopes: ['classic'], include: [], exclude: [], choices: {} }
    const k1 = kindsCacheKey(lib, 1)
    const k2 = kindsCacheKey(lib, 2)
    const k3 = kindsCacheKey({ ...lib, exclude: ['src:x'] }, 1)
    expect(new Set([k1, k2, k3]).size).toBe(3)
    const load1 = vi.fn(async (refs: EntryRef[]) => refs.map(() => 'weapon'))
    await store.ensure(k1, all, load1, { yield: async () => {} })
    expect(store.kindOf('k0')).toBe('weapon')
    const load2 = vi.fn(async (refs: EntryRef[]) => refs.map(() => 'loot'))
    await store.ensure(k2, all, load2, { yield: async () => {} })
    expect(load2).toHaveBeenCalledOnce()
    expect(store.kindOf('k0')).toBe('loot')
  })

  it('算不出来显示原因，再开能重试成功', async () => {
    const store = useItemKindsStore()
    const all = rows(5)
    const bad = vi.fn(async () => { throw new Error('后端没开') })
    await store.ensure('retry', all, bad, { yield: async () => {} })
    expect(store.status).toBe('error')
    expect(store.error).toContain('后端没开')
    const good = vi.fn(async (refs: EntryRef[]) => refs.map(() => 'tool'))
    await store.ensure('retry', all, good, { yield: async () => {} })
    expect(good).toHaveBeenCalledOnce()
    expect(store.status).toBe('ready')
    expect(store.error).toBeNull()
    expect(store.kindOf('k0')).toBe('tool')
  })
})
