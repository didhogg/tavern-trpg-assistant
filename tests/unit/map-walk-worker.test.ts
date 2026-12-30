// 沿途探索挪到后台以后：和当场算逐格一样；墙没变不重传；后台起不来、出错都会说失败（调用方改在主线程算）。
import { describe, expect, it, vi } from 'vitest'
import { memoryOf, mergeGrowth, type Memory } from '../../src/core/map/explored'
import { sightClient, type SightRequest } from '../../src/core/map/sight-client'
import { ViewCache } from '../../src/core/map/sight-visibility'
import { walk, walkAll, type WalkJob } from '../../src/core/map/walk-explore'
import type { SceneLightingFacts } from '../../src/core/map/scene-view'

const wall = (id: string, c: [number, number, number, number]) => ({ id, c, doc: { sight: 20, light: 20, move: 20 } })
const facts: SceneLightingFacts = {
  width: 2000, height: 1200, cell: 100, unit: 5, darkness: 1, baked: false, global: null, zones: [],
  walls: [wall('a', [600, 0, 600, 500]), wall('b', [600, 700, 600, 1200]), wall('c', [1300, 200, 1300, 1200])],
  lights: [{ id: 'l1', x: 900, y: 300, doc: { config: { bright: 20, dim: 40 } } }, { id: 'token:p1', x: 200, y: 600, doc: { config: { bright: 10, dim: 20 } }, carried: 1 }],
} as unknown as SceneLightingFacts
const line = (y: number) => Array.from({ length: 30 }, (_, i) => ({ x: 200 + i * 50, y }))
const job = (memory: Memory, f = facts): WalkJob => ({
  facts: f, memory, definitions: [{ id: 'darkvision', name: '黑暗视觉', sees: { bright: 'bright', dim: 'bright', dark: 'dim' } }] as never, reach: { px: Infinity, ignoreLight: false },
  walkers: [{ viewer: { id: 'p1', x: 0, y: 0, eye: 5, senses: [] }, lamp: 'token:p1', points: line(600) }, { viewer: { id: 'p2', x: 0, y: 0, eye: 5, senses: [{ id: 'darkvision', range: 60 }] as never }, lamp: 'token:p2', points: line(650) }],
})
const here = (m: Memory, f = facts): void => { const steps = walk(job(m, f), new ViewCache()); while (!steps.next().done); }
/** 照浏览器的收发：结构化拷贝，墙留在那头。 */
function thread(opts: { ready?: unknown; err?: string } = {}) {
  const seen: SightRequest[] = [], cache = new ViewCache()
  let walls: SceneLightingFacts['walls'] = []
  const w = { onmessage: null as unknown as (e: { data: unknown }) => void, terminate: vi.fn(), postMessage(q0: SightRequest) {
    const q = structuredClone(q0); seen.push(q)
    if (q.op !== 'walk') return
    if (q.walls) walls = q.walls
    const reply = opts.err ? { id: q.id, err: opts.err } : { id: q.id, growth: walkAll({ ...q.job, facts: { ...q.job.facts, walls } }, cache) }
    queueMicrotask(() => w.onmessage({ data: reply }))
  } }
  if (opts.ready !== null) queueMicrotask(() => w.onmessage({ data: { ready: opts.ready ?? 'sight' } }))
  return { w, seen, client: sightClient(new URL('http://x.test/sight-worker.js'), () => w as unknown as Worker) }
}

describe('后台算沿途探索', () => {
  it('和当场算逐格一样；重走老路什么都不多；记忆原件不动', async () => {
    const a = memoryOf(facts), b = memoryOf(facts), { client, seen } = thread()
    here(a)
    const got = await client.walk(job(b))
    expect(b.bytes.every((x) => x === 0)).toBe(true) // 交出去的是副本
    expect(mergeGrowth(b, got!)).toBe(true)
    expect(a.bytes.some((x) => x === 255)).toBe(true)
    expect(Buffer.compare(a.bytes, b.bytes)).toBe(0)
    expect(await client.walk(job(b))).toBeNull()
    expect(seen.map((q) => (q.op === 'walk' ? q.walls?.length ?? 0 : -1))).toEqual([3, 0]) // 墙没变只传一次
  })
  it('等着的时候主线程又记了别的：并回来两边都在', async () => {
    const a = memoryOf(facts), b = memoryOf(facts), { client } = thread()
    here(a); a.bytes[5] = 255
    const going = client.walk(job(b)); b.bytes[5] = 255
    mergeGrowth(b, (await going)!)
    expect(Buffer.compare(a.bytes, b.bytes)).toBe(0)
  })
  it('开了门（墙变了）就重传，照新的算', async () => {
    const open = { ...facts, walls: facts.walls.slice(1) }, a = memoryOf(facts), b = memoryOf(facts), { client, seen } = thread()
    here(a); here(a, open)
    mergeGrowth(b, (await client.walk(job(b)))!)
    mergeGrowth(b, (await client.walk(job(b, open)))!)
    expect(Buffer.compare(a.bytes, b.bytes)).toBe(0)
    expect(seen.map((q) => (q.op === 'walk' ? q.walls?.length ?? 0 : -1))).toEqual([3, 2])
  })
  it('算错了、起来的不是它、一直没起来：都说失败，不会一直等', async () => {
    await expect(thread({ err: '坏了' }).client.walk(job(memoryOf(facts)))).rejects.toThrow('坏了')
    await expect(thread({ ready: true }).client.walk(job(memoryOf(facts)))).rejects.toThrow('不是视野')
    vi.useFakeTimers()
    try {
      const t = thread({ ready: null }), going = expect(t.client.walk(job(memoryOf(facts)))).rejects.toThrow('没有起来')
      await vi.advanceTimersByTimeAsync(8100); await going
      expect(t.w.terminate).toHaveBeenCalled()
    } finally { vi.useRealTimers() }
  })
})
