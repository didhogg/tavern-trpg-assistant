import { defineStore } from 'pinia'
import { computed, ref, shallowRef } from 'vue'
import type { DownloadTasks, TaskState } from '../library/tasks'
import type { BrewProgress } from '../library/service-brew'
import type { InstallReport } from '../library/install'
import { SOURCES } from '../library/sources'
import { useToastStore } from './toast'
import { useUpdatesStore } from './updates'

/** 作者阶段归并成三段（环 = 到了第几步，不是精确百分比）：下载文件 → 整理资料 → 配对中英。没登记的阶段算"整理资料"。 */
export const STAGE_GROUPS: Array<{ label: string; stages: string[] }> = [
  { label: '下载文件', stages: ['start', 'download', 'mirror'] },
  { label: '整理资料', stages: ['open-frame', 'author-init', 'loaders', 'parse', 'parse-corpus', 'parse-prop', 'documents', 'index', 'precompute', 'save'] },
  { label: '配对中英', stages: ['pair'] },
]
const groupIndex = (stage: string): number => {
  const i = STAGE_GROUPS.findIndex((g) => g.stages.includes(stage))
  return i < 0 ? 1 : i
}

export interface DownloadItem {
  /** 同一数据集、同一请求的任务共享列表身份。 */
  key: string
  kind: 'official' | 'adventure' | 'brew'
  label: string
  /** 当前在做什么（下载文件 / 整理资料 / 准备结算）。 */
  stage: string
  status: 'running' | 'failed'
  error: string | null
  /** 0–1，这一项到了第几步；当前阶段没有总数时为 null。 */
  pct: number | null
  set?: string
  item?: string
  /** 取消与重试按后端任务号处理。 */
  taskId: string
  /** 中英一起下的同一本合成一行时，每种语言一份（P7-7）；单独一种语言时没有。 */
  sides?: Array<{ lang: string; stage: string; pct: number | null; taskId: string }>
}

const LANG = { zh: '中', en: '英' } as Record<string, string>
const sourceOf = (set?: string) => SOURCES.find((source) => source.id === set)
/** 同一本书 / 冒险在两种语言里的身份：数据集按登记的 pair 合成一组，书号 / 冒险号不分大小写。 */
function pairKey(i: DownloadItem): string | null {
  const source = sourceOf(i.set)
  if (i.kind === 'brew' || !source?.pair) return null
  const books = i.kind === 'adventure' ? (i.item ?? '') : (new Map(i.item?.split(';').map((x) => x.split('=', 2) as [string, string]) ?? []).get('books') ?? 'all')
  return `${i.kind}:${[source.id, source.pair].sort().join('+')}/${books.toLowerCase()}`
}
const bareLabel = (label: string): string => label.replace(/（(中文|英文)）$/, '')

/** 正在跑的项：中英一起下的同一本合成一行（进度取两边平均，阶段分语言写）；取消、重试仍按各自任务号。 */
export function mergePairs(items: DownloadItem[]): DownloadItem[] {
  const out: DownloadItem[] = []
  const at = new Map<string, number>()
  for (const i of items) {
    const key = pairKey(i)
    const side = { lang: LANG[sourceOf(i.set)?.lang ?? ''] ?? '', stage: i.stage, pct: i.pct, taskId: i.taskId }
    const k = key === null ? undefined : at.get(key)
    if (key === null || k === undefined) {
      if (key !== null) at.set(key, out.length)
      out.push({ ...i, sides: key === null ? undefined : [side] })
      continue
    }
    const row = out[k]
    const sides = [...(row.sides ?? []), side].sort((a, b) => (a.lang === '中' ? -1 : b.lang === '中' ? 1 : 0))
    const known = sides.map((x) => x.pct).filter((x): x is number => x !== null)
    out[k] = { ...row, key, label: bareLabel(row.label), sides, pct: known.length ? known.reduce((n, x) => n + x, 0) / sides.length : null }
  }
  return out
}

const brewLabels = { download: '下载文件（含依赖）', parse: '整理资料', publish: '放进书架' }
export const brewProgressLabel = (stage: Parameters<BrewProgress>[0]): string => brewLabels[stage]

export type RingState = 'none' | 'running' | 'spin' | 'done'

export function officialTaskLabel(set: string, names: readonly string[] = []): string {
  const language = SOURCES.find((source) => source.id === set)?.lang
  const suffix = language === 'zh' ? '（中文）' : language === 'en' ? '（英文）' : ''
  if (!names.length) return `整套官方资料${suffix}`
  return `${names[0]}${names.length > 1 ? `等 ${names.length} 本` : ''}${suffix}`
}

function officialNames(t: TaskState, names: Map<string, string>): string[] {
  const parts = new Map(t.item?.split(';').map((pair) => pair.split('=', 2) as [string, string]) ?? [])
  const ids = ['updateBooks', 'updateAdventures', 'books', 'sources'].map((key) => parts.get(key)).find((value) => value && value !== 'all')?.split(',') ?? []
  return ids.map((id) => names.get(`${t.set}/${id.toLowerCase()}`) ?? id)
}

/** 每个真实任务一行。刷新后的旧中断记录与原来的暂停记录不进入界面。 */
export function itemsOf(tasks: TaskState[], names: Map<string, string>): DownloadItem[] {
  const latest = new Map<string, TaskState>()
  for (const t of tasks) {
    if (t.kind === 'precompute') continue
    latest.set(`${t.kind}:${t.set}/${t.item ?? 'all'}`, t)
  }
  const out: DownloadItem[] = []
  for (const [key, t] of latest) {
    if (t.kind === 'precompute' || (t.status !== 'running' && t.status !== 'failed')) continue
    const { stage, done, total } = t.progress
    const label = names.get(`task:${t.id}`) ?? (t.kind === 'official'
      ? officialTaskLabel(t.set, officialNames(t, names))
      : t.kind === 'brew' ? '自制包' : `冒险《${names.get(`${t.set}/${t.item?.toLowerCase()}`) ?? t.item ?? ''}》`)
    // 中英一起下的：失败横幅按语言各报一条，名字带上是哪种语言（合成一行显示时再去掉）
    const lang = sourceOf(t.set)
    const named = lang?.pair && t.kind !== 'brew' && !/（(中文|英文)）$/.test(label) ? `${label}${lang.lang === 'zh' ? '（中文）' : '（英文）'}` : label
    const phase = groupIndex(stage)
    const ratio = total > 0 ? Math.min(1, done / total) : null
    const pct = t.status === 'running' && ratio !== null ? (t.kind === 'brew' ? ratio : (phase + ratio) / STAGE_GROUPS.length) : null
    out.push({ key, kind: t.kind, label: named, stage: t.kind === 'brew' && stage !== 'start' ? stage : STAGE_GROUPS[phase].label, status: t.status === 'running' ? 'running' : 'failed', error: t.error, pct, set: t.set, item: t.item ?? undefined, taskId: t.id })
  }
  return out
}

/** 资料下载状态（侧栏库标签的小环、悬停小窗）：界面定时读 library.tasks.list()。 */
export const useDownloadsStore = defineStore('downloads', () => {
  const tasks = shallowRef<TaskState[]>([])
  const names = new Map<string, string>()
  const justDone = ref(false)
  let running_ids = new Set<string>()
  const reportedUpdates = new Set<string>()
  let reader: (() => TaskState[]) | null = null
  let timer: ReturnType<typeof setInterval> | undefined
  let doneTimer: ReturnType<typeof setTimeout> | undefined

  const dismissed = shallowRef<Set<string>>(new Set())

  /**
   * 登记名称与重试动作，进度和取消交给与官方资料相同的任务队列。
   * run 返回 null = 成功；文字 = 失败（出下载失败横幅）；{ reported } = 失败，但界面已出过更具体的横幅（如缺依赖带【下载依赖包】），不再重复。
   */
  async function trackBrew(queue: Pick<DownloadTasks, 'startBrew' | 'wait'>, set: string, key: string, label: string,
    run: (report: (stage: string, pct: number | null) => void, signal: AbortSignal) => Promise<string | null | { reported: string }>, retry?: () => void,
  ): Promise<TaskState> {
    let id = ''
    id = queue.startBrew(set, key, async (signal, report) => {
      const outcome = await run(report, signal)
      if (outcome === null || typeof outcome === 'string') return outcome
      dismissed.value = new Set([...dismissed.value, id])
      return outcome.reported
    })
    rememberTask(id, label, retry)
    const result = await queue.wait(id)
    refresh()
    return result
  }
  const items = computed(() => itemsOf(tasks.value, names))
  const running = computed(() => mergePairs(items.value.filter((i) => i.status === 'running')))
  /** 失败只在横幅里提示。悬浮窗只显示当前在跑的任务。 */
  const failedAll = computed(() => items.value.filter((i) => i.status === 'failed' && !dismissed.value.has(i.taskId)))
  const count = computed(() => running.value.length)
  const pct = computed(() => {
    const known = running.value.map((i) => i.pct).filter((p): p is number => p !== null)
    return known.length ? known.reduce((n, p) => n + p, 0) / known.length : 0
  })
  const ring = computed<RingState>(() => {
    if (running.value.length) return running.value.every((i) => i.pct === null) ? 'spin' : 'running'
    return justDone.value ? 'done' : 'none'
  })

  function dismiss(i: DownloadItem): void { dismissed.value = new Set([...dismissed.value, i.taskId]) }

  function rememberName(set: string, id: string, name: string): void {
    names.set(`${set}/${id.toLowerCase()}`, name)
  }
  /** 按书下载：登记任务号对应的显示名（只是名字，不是数据），悬浮窗里每个任务一行。 */
  function rememberTask(taskId: string, label: string, retry?: () => void): void {
    names.set(`task:${taskId}`, label)
    if (retry) taskRetry.set(taskId, retry)
    refresh()
  }
  const taskRetry = new Map<string, () => void>()
  function retryOf(i: DownloadItem): (() => void) | undefined {
    return taskRetry.get(i.taskId)
  }

  function refresh(): void {
    if (!reader) return
    tasks.value = reader().filter((t) => t.kind !== 'precompute')
    for (const task of tasks.value) {
      if (task.kind !== 'official' || reportedUpdates.has(task.id)) continue
      const update = (task.result as InstallReport | null)?.update
      if (!update) continue
      useUpdatesStore().published(task.set, update.target, update.selection)
      reportedUpdates.add(task.id)
    }
    const nowRunning = new Set(tasks.value.filter((t) => t.status === 'running').map((t) => t.id))
    // 刚才在跑的任务现在全部是"完成"才算资料已就绪；被取消 / 失败不报"已就绪"
    const finished = [...running_ids].filter((id) => !nowRunning.has(id)).map((id) => tasks.value.find((t) => t.id === id))
    if (running_ids.size && !nowRunning.size && finished.length && finished.every((t) => t?.status === 'done')) {
      justDone.value = true
      useToastStore().success('资料已就绪')
      clearTimeout(doneTimer)
      doneTimer = setTimeout(() => { justDone.value = false }, 2000)
    }
    running_ids = nowRunning
  }

  /** 开始定时读取；返回停止函数。 */
  function start(read: () => TaskState[], intervalMs = 1000): () => void {
    reader = read
    refresh()
    timer = setInterval(refresh, intervalMs)
    return () => {
      clearInterval(timer)
      clearTimeout(doneTimer)
      reader = null
    }
  }

  return { tasks, items, running, failedAll, count, pct, ring, justDone, rememberName, rememberTask, retryOf, refresh, start, trackBrew, dismiss }
})
