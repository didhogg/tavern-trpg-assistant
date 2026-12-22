// 每批导入各自取消（P8-5-R 第 5a 步，规划 §4.8）：关掉一批马上能读下一批；旧批晚到的进度、结果、错误都不算数，只清自己新存的原件，不动新批正在用的。
import { computed } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import type { ImportAnalysis } from '../../src/core/map/content/import'

const gates: Array<{ go: () => void; signal: AbortSignal; on: (s: string, d: number, t: number) => void; fail: (x: string[]) => Promise<void> }> = []
vi.mock('../../src/core/map/content/import', async (original) => ({
  ...(await original<typeof import('../../src/core/map/content/import')>()),
  // 一份输入 = 一份原件；已经存着的不算这批新存的（和真的资产库一样）
  analyzeImport: async (_svc: unknown, inputs: Array<{ path: string }>, on: never, signal: AbortSignal, fail: never): Promise<ImportAnalysis> => {
    const added = inputs.map((x) => x.path).filter((h) => !stored.has(h))
    added.forEach((h) => stored.add(h))
    await new Promise<void>((go) => gates.push({ go, signal, on, fail }))
    if (signal.aborted) { await (fail as (x: string[]) => Promise<void>)(added); signal.throwIfAborted() }
    return { batch: `B${gates.length}-${inputs[0]!.path}`, files: inputs.map((x) => ({ hash: x.path, name: x.path, path: x.path, size: 1, mime: '', asset: '' })), docs: [], states: [], loaded: {}, vtt: {}, fresh: added, problems: [] }
  },
}))
const stored = new Set<string>()
const { useMapImport } = await import('../../src/stores/map-import')

const setup = () => {
  gates.length = 0; stored.clear()
  return useMapImport({ svc: () => ({}) as never, view: computed(() => ({ scenes: [], folders: [], positions: [] })), snapshot: () => ({}), discard: async (hs: readonly string[]) => { hs.forEach((h) => stored.delete(h)) } } as never)
}
const tick = async (): Promise<void> => { for (let i = 0; i < 10; i++) await Promise.resolve() }
const input = (path: string) => [{ path, file: new Blob() }]

describe('每批导入各自取消', () => {
  it('读到一半关掉，立刻读另一批：新批成功；旧批的进度、错误不影响新批，旧批新存的原件清掉', async () => {
    const api = setup()
    const off = new AbortController()
    const first = api.analyzeFiles(input('旧'), off.signal).catch((e: unknown) => e)
    await tick()
    off.abort()
    const second = api.analyzeFiles(input('新'))
    await tick()
    gates[1]!.on('读取', 1, 2)
    gates[0]!.on('晚到的进度', 9, 9)
    expect(api.importStep.value).toEqual({ step: '读取', done: 1, total: 2 })
    gates[1]!.go()
    expect((await second).fresh).toEqual(['新'])
    gates[0]!.go()
    expect(await first).toMatchObject({ name: 'AbortError' })
    expect([...stored]).toEqual(['新'])
  })
  it('两批选了同一份文件：旧批取消时不删新批正在用的那一份；新批放弃后才清', async () => {
    const api = setup()
    const off = new AbortController()
    const first = api.analyzeFiles(input('同一份'), off.signal).catch(() => null)
    await tick()
    off.abort()
    const second = api.analyzeFiles(input('同一份'))
    await tick()
    gates[0]!.go(); await first
    expect(stored.has('同一份')).toBe(true) // 新批还在读
    gates[1]!.go()
    const a = await second
    expect(stored.has('同一份')).toBe(true)
    await api.discardAnalysis(a)
    expect(stored.size).toBe(0)
  })
})
