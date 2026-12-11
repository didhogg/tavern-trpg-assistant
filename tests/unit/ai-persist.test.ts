import { describe, expect, it, vi } from 'vitest'
import { AiPersist, type AiPersistRow } from '../../src/ai/persist'
import { AiTexts } from '../../src/ai/texts'
import type { FetchResult } from '../../src/library/scoped'

/** 内存里的派生结果表（键 → 行），和 Dexie 的 bulkGet / bulkPut 同样的样子。 */
function fakeTable() {
  const rows = new Map<string, AiPersistRow>()
  return {
    rows,
    bulkGet: async (keys: string[]) => keys.map((k) => rows.get(k)),
    bulkPut: async (list: AiPersistRow[]) => { for (const r of list) rows.set(r.key, r) },
  }
}
const ref = (hash: string) => ({ set: 'cn-official', prop: 'spell', hash })
/** 作者导出没拆块时的样子。 */
const whole = (t: string) => ({ whole: t, body: t, pieces: null, fluff: null })
const settle = () => new Promise((r) => setTimeout(r, 0))

function textsWith(table: ReturnType<typeof fakeTable>, stamp: () => string, version = '1.0.0') {
  const render = vi.fn(async (_r: unknown, it: unknown) => whole(`## ${(it as { name: string }).name}\n全文`))
  const fetch = vi.fn(async (refs: Array<ReturnType<typeof ref>>): Promise<FetchResult[]> => refs.map((r) => ({ ok: true, ref: r, source: null, item: { name: r.hash }, version: {} as never, closed: false })))
  const texts = new AiTexts({ fetch, render, stamp: async () => stamp(), persist: { store: new AiPersist(table, version), prefix: 'ai:text:owner:' } })
  return { texts, render, fetch }
}

describe('给 AI 的文字跨刷新留着', () => {
  it('刷新后（新的一份 AiTexts）同一个库版本直接用存下的，不再导出；开着的库候选（只看已有）也认', async () => {
    const table = fakeTable()
    const a = textsWith(table, () => 'v1')
    const first = await a.texts.entries([ref('fireball'), ref('shield')])
    await settle()
    expect(a.render).toHaveBeenCalledTimes(2)
    expect([...table.rows.keys()].every((k) => k.startsWith('ai:text:owner:'))).toBe(true)
    const b = textsWith(table, () => 'v1')
    expect(await b.texts.entries([ref('fireball'), ref('shield')])).toEqual(first)
    expect(b.render).not.toHaveBeenCalled()
    const c = textsWith(table, () => 'v1')
    expect([...(await c.texts.peek([ref('fireball'), ref('nope')])).keys()]).toEqual(['cn-official|spell|fireball'])
  })

  it('库版本或插件版本变了：存下的不算，重新导出', async () => {
    const table = fakeTable()
    await textsWith(table, () => 'v1').texts.entries([ref('fireball')])
    await settle()
    const newer = textsWith(table, () => 'v2')
    await newer.texts.entries([ref('fireball')])
    expect(newer.render).toHaveBeenCalledTimes(1)
    await settle()
    const upgraded = textsWith(table, () => 'v2', '1.0.1')
    await upgraded.texts.entries([ref('fireball')])
    expect(upgraded.render).toHaveBeenCalledTimes(1)
  })

  it('同一条同时被要两次只导出一次；导出失败的不存', async () => {
    const table = fakeTable()
    const a = textsWith(table, () => 'v1')
    const [x, y] = await Promise.all([a.texts.entries([ref('fireball'), ref('shield')]), a.texts.entries([ref('fireball')])])
    expect(a.render).toHaveBeenCalledTimes(2)
    expect(y.get('cn-official|spell|fireball')).toEqual(x.get('cn-official|spell|fireball'))
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const bad = new AiTexts({ fetch: async (refs) => refs.map((r) => ({ ok: true, ref: r, source: null, item: { name: r.hash }, version: {} as never, closed: false })), render: async () => { throw new Error('坏了') }, stamp: async () => 'v1', persist: { store: new AiPersist(table, '1.0.0'), prefix: 'ai:text:bad:' } })
    expect((await bad.entries([ref('x')])).get('cn-official|spell|x')).toMatchObject({ ok: false })
    await settle()
    expect([...table.rows.keys()].some((k) => k.startsWith('ai:text:bad:'))).toBe(false)
    warn.mockRestore()
  })

  it('缓存读不出来：当没有，照常现算', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const store = new AiPersist({ bulkGet: async () => { throw new Error('库坏了') }, bulkPut: async () => { throw new Error('写不进') } }, '1')
    expect((await store.getMany(['ai:x'], 'f')).size).toBe(0)
    store.putMany([{ key: 'ai:x', value: 1 }], 'f')
    await settle()
    expect(warn).toHaveBeenCalled()
    warn.mockRestore()
  })
})

describe('重算调度', () => {
  it('同一时间只算一轮：算的时候又有变化，记一笔，算完补一轮（连点三下 = 两轮，不并排）', async () => {
    vi.resetModules()
    vi.doMock('../../src/host/ai-channel', async (orig) => ({ ...(await orig<object>()), entryTemplate: async () => ({}) }))
    const { createAiDelivery } = await import('../../src/stores/ai-delivery')
    const { defaultAiSettings } = await import('../../src/ai/settings')
    const { systemSpec } = await import('../../src/rules/system-modules')
    let active = 0, max = 0, calls = 0
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const d = createAiDelivery({
      settings: () => ({ ...defaultAiSettings(), enabled: true }),
      spec: () => systemSpec('dnd5e')!,
      ownerKey: () => 'o',
      data: () => ({}),
      backend: () => ({ ai: { pool: async () => { calls++; active++; max = Math.max(max, active); await new Promise((r) => setTimeout(r, 20)); active--; throw new Error('到这里就够了') } } }) as never,
      personText: async () => [],
      rosterList: () => null,
    })
    await Promise.all([d.refreshNow(), d.refreshNow(), d.refreshNow()])
    expect(max).toBe(1)
    expect(calls).toBe(2)
    warn.mockRestore()
    vi.doUnmock('../../src/host/ai-channel')
  })
})
