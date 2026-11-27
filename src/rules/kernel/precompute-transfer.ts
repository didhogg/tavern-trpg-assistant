// 在独立线程运送库快照与缓存。作者换算本身在另一个进程。
import { receiveRecords, sendRecords } from './precompute-records'
import { LibraryDatabase, type DerivedRecord } from '../../library/db'
import { companionRow, type CompanionJob, type CompanionMessage } from './precompute-companion'
import type { PrecomputeProgress, PrecomputeReport } from './precompute'

const output = (data: CompanionMessage): void => self.postMessage(data)
const sendProgress = (progress: PrecomputeProgress): void => output({ progress })
let abort: AbortController | null = null

self.onmessage = ({ data }: MessageEvent<CompanionJob | 'cancel'>) => {
  if (data === 'cancel') { abort?.abort(); return }
  if (abort) return
  abort = new AbortController()
  void transfer(data, abort.signal).catch((error: unknown) => {
    output({ error: error instanceof Error ? error.message : String(error), changed: error instanceof RevisionChanged })
  }).finally(() => { abort = null })
}

class CompanionHttpError extends Error {
  constructor(readonly status: number, message: string) { super(message) }
}

class RevisionChanged extends Error {
  constructor() { super('资料版本已变，会按最新版本重新准备结算') }
}

function pause(signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    signal.throwIfAborted()
    const cancel = () => { clearTimeout(timer); reject(signal.reason) }
    const timer = setTimeout(() => { signal.removeEventListener('abort', cancel); resolve() }, 600)
    signal.addEventListener('abort', cancel, { once: true })
  })
}

async function transfer(job: CompanionJob, cancellation: AbortSignal): Promise<void> {
  const db = new LibraryDatabase(job.dbName)
  const signal = AbortSignal.any([cancellation, AbortSignal.timeout(20 * 60 * 1000)])
  const url = new URL('/job', job.origin)
  const headers = { Authorization: `Bearer ${job.token}` }
  const request = async (url: URL, opts: RequestInit = {}): Promise<Response> => {
    const res = await fetch(url, { ...opts, cache: 'no-store', credentials: 'omit', headers, signal }).catch((error: unknown) => {
      signal.throwIfAborted()
      throw new Error('连接不到本机结算助手，请启动助手后重试', { cause: error })
    })
    if (!res.ok) throw new CompanionHttpError(res.status, await res.text() || `本机结算助手返回 ${res.status}`)
    return res
  }
  const assertRevision = async () => {
    signal.throwIfAborted()
    if ((await db.state.get('published'))?.revision !== job.revision) throw new RevisionChanged()
  }

  let id: string | null = null
  let report: PrecomputeReport
  try {
    while (!id) {
      await assertRevision()
      try {
        const started = await (await request(url, { method: 'POST', body: JSON.stringify({
          codeSet: job.codeSet, revision: job.revision, rule: job.rule, fingerprint: job.fingerprint, mode: job.mode,
        }) })).json() as { id: string }
        if (!/^[\da-f-]{36}$/.test(started.id)) throw new Error('本机结算助手返回了无效任务号')
        id = started.id
      } catch (error) {
        if (!(error instanceof CompanionHttpError) || error.status !== 409) throw error
        await pause(signal)
      }
    }
    const withJob = (part: string) => new URL(`/job/${id}/${part}`, url)
    sendProgress({ stage: 'open-kernel', done: 0, total: 0 })
    await sendRecords(db, body => request(withJob('input'), { method: 'PUT', body }), (table, row) => {
      signal.throwIfAborted()
      if (table === 'manage') return !['history', 'draft'].includes(String(row.kind))
      if (table === 'derived') return !/(^|:)parsed:[^:]+:corpus:|(^|:)pre:[^:]+:search$/.test(String(row.key))
      return true
    })
    await assertRevision()
    await request(withJob('input'), { method: 'POST' })
    let status: { progress?: PrecomputeProgress; report?: PrecomputeReport; error?: string }
    for (;;) {
      await assertRevision()
      status = await (await request(withJob('status'))).json() as typeof status
      if (status.error) throw new Error(status.error)
      if (status.report) break
      if (status.progress) sendProgress(status.progress)
      await pause(signal)
    }
    report = status.report
    if (report.codeSet !== job.codeSet || report.rule !== job.rule || report.mode !== job.mode || report.kernelFingerprint !== job.fingerprint || report.cancelled) {
      throw new Error('结算结果与请求不一致，请重启本机助手')
    }
    const results = await request(withJob('output'))
    await saveResults(db, results, job, id, assertRevision, signal)
  } finally {
    db.close()
    if (id) {
      // 即使原请求已取消，也通知助手终止并释放临时资料。
      await fetch(new URL(`/job/${id}/status`, url), { method: 'DELETE', headers, signal: AbortSignal.timeout(2000) })
        .catch((e: unknown) => console.warn('[trpg-assistant] 本机助手未收到任务清理通知', String(e)))
    }
  }
  output({ result: report })
}

async function saveResults(db: LibraryDatabase, results: Response, job: CompanionJob, id: string, check: () => Promise<void>, signal: AbortSignal): Promise<void> {
  const received = new LibraryDatabase(`trpg-precompute-results-${id}`)
  // 先接收、检查全部结果。WebKit 的 IndexedDB 写事务不能跨 Blob 读取，放到临时库再写回。
  try {
    await receiveRecords(received, results, (table, row) => {
      signal.throwIfAborted()
      if (table !== 'derived' || typeof row.key !== 'string' || !companionRow(row.key, job)) throw new Error('助手交回了不属于本次结算的记录')
    })
    const markers: DerivedRecord[] = []
    let end: string | undefined
    for (;;) {
      const chunk = await (end ? received.derived.where('key').above(end) : received.derived.orderBy('key')).limit(32).toArray()
      if (!chunk.length) break
      const values: DerivedRecord[] = []
      for (const row of chunk) (row.key.startsWith('kc-meta:') ? markers : values).push(row)
      if (values.length) await db.transaction('rw', db.state, db.derived, async () => {
        await check()
        await db.derived.bulkPut(values)
        const successes = values.flatMap(row => row.key.startsWith('kc:') && (row.value as { z?: Uint8Array })?.z ? [`kc-failed:${row.key.slice(3)}`] : [])
        if (successes.length) await db.derived.bulkDelete(successes)
        await check()
      })
      end = chunk.at(-1)!.key
    }
    // 途中断开可以保留已验证的精确键；只有全部写回后才登记整批状态。
    await db.transaction('rw', db.state, db.derived, async () => {
      await check()
      await db.derived.bulkPut(markers)
    })
  } finally { await received.delete() }
}
