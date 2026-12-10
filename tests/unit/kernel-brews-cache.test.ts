// P7-7 ⑦：交给结算小窗的自制包按「已发布库版本」记住；同一版直接用，版本变了（或旧格式库）重算。
import { describe, expect, it } from 'vitest'
import { prepareKernelBrews } from '../../src/rules/kernel/open'
import type { LibraryService } from '../../src/library/service'
import type { LibraryView } from '../../src/library/revision'

function viewOf(id: string, store: Map<string, { fingerprint: string; value: unknown }>, reads: { kv: number }, flags = { published: true, legacy: false }): LibraryView {
  return {
    id, ...flags,
    derivedGet: async (k: string) => store.get(k),
    derivedPut: async (k: string, fingerprint: string, value: unknown) => { store.set(k, { fingerprint, value }) },
    kvGet: async () => { reads.kv++; return [] },
  } as unknown as LibraryView
}

describe('结算用自制包按库版本记住', () => {
  it('同一版库第二次不再读自制存储；换了版本重算', async () => {
    const store = new Map<string, { fingerprint: string; value: unknown }>()
    const reads = { kv: 0 }
    const service = {} as LibraryService
    await prepareKernelBrews(service, viewOf('rev-1', store, reads), 'cn')
    await prepareKernelBrews(service, viewOf('rev-1', store, reads), 'cn')
    expect(reads.kv).toBe(1)
    expect(store.get('kernel-brews:cn')?.fingerprint).toBe('rev-1')
    await prepareKernelBrews(service, viewOf('rev-2', store, reads), 'cn')
    expect(reads.kv).toBe(2)
  })
  it('旧格式库（legacy）不记', async () => {
    const store = new Map<string, { fingerprint: string; value: unknown }>()
    const reads = { kv: 0 }
    await prepareKernelBrews({} as LibraryService, viewOf('rev-legacy', store, reads, { published: true, legacy: true }), 'cn')
    expect(store.size).toBe(0)
  })
})
