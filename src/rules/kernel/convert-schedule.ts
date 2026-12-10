// 装书之后做什么（P7-7，驾驶员 12-10「整个去掉」本机结算助手，取代 P5-9 的「装书时整本换算」）：
//   ① 中英配对表：这一套和另一种语言都装着时，在下载任务里建一次、存进库（以后切语言、中文战役建人直接读）。
//      另一种语言还在下载时先不建：它装完那一刻按最终版本建（两边都装好才算数，早建了也会作废）。
//   ② 结算换算缓存不再整本提前换：用到哪条现场换哪条（结果照样进缓存）。
//      自制 / 房规改动后的补换算仍在后台队列里小范围跑（changed：只扫自制和带备选的条目），不卡下载、不报下载失败。
import type { LibraryView } from '../../library/revision'
import { getSource } from '../../library/sources'
import type { KernelPrecompute, PrecomputeProgress } from './precompute'
import { PrecomputeQueue } from './precompute-queue'

export function convertSchedule(precompute: () => Pick<KernelPrecompute, 'run'>, installing: () => boolean) {
  const queue = new PrecomputeQueue((codeSet, mode, signal) => precompute().run({ codeSet, mode, signal }), 5000, installing)
  return { queue }
}

export interface PairDeps {
  /** 建（或读已存的）中英配对表；失败只记日志，不抛。 */
  warmEnglishPairs: (zhSourceId: string, view: LibraryView) => Promise<void>
  published: () => Promise<LibraryView>
  /** 这一套是否还有下载任务在跑（另一种语言没装完）。 */
  downloading: (setId: string) => boolean
}

/** 官方资料发布后：两种语言都装好了就建配对表。返回建了哪一套（没建 = null）。 */
export async function pairAfterInstall(deps: PairDeps, setId: string, signal: AbortSignal, onProgress: (p: PrecomputeProgress) => void): Promise<{ paired: string | null }> {
  const set = getSource(setId)
  if (!set.pair) return { paired: null }
  const zh = set.lang === 'zh' ? set : getSource(set.pair)
  const other = set.id === zh.id ? getSource(set.pair) : zh
  if (deps.downloading(other.id)) return { paired: null }
  signal.throwIfAborted()
  onProgress({ stage: 'pair', done: 0, total: 1 })
  const view = await deps.published()
  const [a, b] = await Promise.all([view.officialState(zh.id), view.officialState(other.id)])
  if (a?.status !== 'installed' || b?.status !== 'installed') return { paired: null }
  await deps.warmEnglishPairs(zh.id, view)
  onProgress({ stage: 'pair', done: 1, total: 1 })
  return { paired: zh.id }
}
