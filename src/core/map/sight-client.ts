// 视野后台线程的主线程这头。起不来、出错就交回失败，由调用方改在主线程算。
import type { Growth, Memory } from './explored'
import { sameWalls } from './sight-visibility'
import type { WalkJob } from './walk-explore'
import type { SceneLightingFacts } from './scene-view'

export type SightRequest = { id: number; op: 'encode'; memory: Memory } | { id: number; op: 'walk'; job: WalkJob; walls: SceneLightingFacts['walls'] | null }
export type SightReply = { id: number; growth?: Growth | null; bytes?: Uint8Array; err?: string }
export interface SightClient { walk(job: WalkJob): Promise<Growth | null>; encode(m: Memory): Promise<Uint8Array>; stop(): void }

const START_WAIT = 8000
/** 交出去的是副本：内存那份照样在主线程接着用。 */
const copyOf = (m: Memory): Memory => ({ ...m, bytes: m.bytes.slice() })

export function sightClient(url: URL, make: (url: URL) => Worker = (u) => new Worker(u, { type: 'module' })): SightClient {
  const worker = make(url), waiting = new Map<number, { ok: (r: SightReply) => void; no: (e: Error) => void }>()
  let serial = 0, sent: SceneLightingFacts['walls'] | null = null, stopped = false
  let started!: () => void, dead!: (e: Error) => void
  /** 报到了才交活；一直没起来（文件没拿到、被拦下）就算失败，不能让走过的路一直等着。 */
  const ready = new Promise<void>((ok, no) => { started = ok; dead = no })
  ready.catch(() => undefined) // 没人在等时失败也不算没人管：下一次交活会读到
  const fail = (e: Error): void => { if (stopped) return; stopped = true; clearTimeout(starting); dead(e); for (const w of waiting.values()) w.no(e); waiting.clear(); worker.terminate() }
  const starting = setTimeout(() => fail(new Error('视野的后台线程 8 秒没有起来')), START_WAIT)
  worker.onerror = (e) => { e.preventDefault?.(); fail(new Error(`视野的后台线程出错：${e.message || '起不来'}`)) }
  worker.onmessageerror = () => fail(new Error('视野的后台线程交回的东西读不了'))
  worker.onmessage = (e: MessageEvent<SightReply & { ready?: unknown }>) => {
    if (e.data.ready !== undefined) { if (e.data.ready !== 'sight') fail(new Error('起来的不是视野的后台线程')); else { clearTimeout(starting); started() } return }
    const w = waiting.get(e.data.id)
    waiting.delete(e.data.id)
    if (e.data.err !== undefined) w?.no(new Error(e.data.err)); else w?.ok(e.data)
  }
  async function ask(make: () => [SightRequest, Transferable[]]): Promise<SightReply> {
    await ready
    if (stopped) throw new Error('视野的后台线程停了')
    const [q, move] = make()
    return new Promise((ok, no) => {
      waiting.set(q.id, { ok, no })
      try { worker.postMessage(q, move) } catch (error) { waiting.delete(q.id); no(error instanceof Error ? error : new Error(String(error))) }
    })
  }
  return {
    async walk(job) {
      const reply = ask(() => {
        // 真交出去那一刻才拷记忆、比墙：前面几趟刚并回来的也算上，墙没变就不再传
        const all = job.facts.walls, fresh = !sent || !sameWalls(sent, all), memory = copyOf(job.memory)
        sent = all
        return [{ id: ++serial, op: 'walk', job: { ...job, facts: { ...job.facts, walls: [] }, memory }, walls: fresh ? all : null }, [memory.bytes.buffer]]
      })
      try { return (await reply).growth ?? null } catch (e) { sent = null; throw e }
    },
    async encode(m) { return (await ask(() => { const memory = copyOf(m); return [{ id: ++serial, op: 'encode', memory }, [memory.bytes.buffer]] })).bytes! },
    stop() { fail(new Error('视野的后台线程停了')) },
  }
}
