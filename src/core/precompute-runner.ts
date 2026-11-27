// 只在本机结算助手专用浏览器中运行。整个作者换算流程用复制来的原库。
import { receiveRecords, sendRecords } from '../rules/kernel/precompute-records'
import { LibraryDatabase } from '../library/db'
import { LibraryRevisionStore } from '../library/revision'
import { FileProvider } from '../library/files'
import { makePrecompute } from './library-precompute'
import { companionRow, type CompanionJob } from '../rules/kernel/precompute-companion'
import type { PrecomputeProgress } from '../rules/kernel/precompute'

interface RunJob {
  path: string
  token: string
  job: Pick<CompanionJob, 'codeSet' | 'revision' | 'rule' | 'fingerprint' | 'mode'>
  progress: (p: PrecomputeProgress) => Promise<void>
}

export async function runJob({ path, token, job, progress }: RunJob, sample?: { limit: number; set?: string }) {
  const authorize = { Authorization: `Bearer ${token}` }
  const input = await fetch(`${path}/input`, { headers: authorize })
  if (!input.ok) throw new Error('本机助手读取资料快照失败')
  const db = new LibraryDatabase('companion-library')
  try {
    await receiveRecords(db, input)
    const revisions = new LibraryRevisionStore(db)
    const view = await revisions.published()
    if (view.id !== job.revision) throw new Error('资料快照与安装任务的版本不一致')
    const pluginRoot = new URL('../', import.meta.url)
    const precompute = makePrecompute({ pluginRoot, db, revisions, files: new FileProvider({ db }), container: () => document.body, rule: job.rule })
    const identity = await precompute.identity(job.codeSet, view)
    if (identity.fingerprint !== job.fingerprint) throw new Error('本机助手与酒馆使用的结算版本不同，请从已安装插件目录重启助手')
    const before = Date.now()
    const report = await precompute.run({ codeSet: job.codeSet, mode: job.mode, view, limit: sample?.limit, sampleSet: sample?.set, onProgress: (p) => { void progress(p).catch(console.warn) } })
    await sendRecords(db, async body => {
      const response = await fetch(`${path}/output`, { method: 'PUT', headers: authorize, body })
      if (!response.ok) throw new Error('本机助手保存结算结果失败')
    }, (_table, row) => Number(row.savedAt) >= before && companionRow(String(row.key), job), true)
    return report
  } finally { db.close() }
}
