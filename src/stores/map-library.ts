// 地图库 store（P8-L0 §3–§4）：底本版本读进内存（合成要同步取）、地图库空间的草稿（持久，有自己的撤销栈，写入带修订号）。
import { defineStore } from 'pinia'
import { computed, ref, shallowRef } from 'vue'
import { useAppStore } from './app'
import { useCampaignStore } from './campaign'
import { useToastStore } from './toast'
import { TrpgError } from '../core/errors'
import type { BaseDocs, Doc } from '../core/map/overlay'
import type { MapWorkRecord } from '../core/map/library/records'

const UNDO_LIMIT = 50

export const useMapLibraryStore = defineStore('mapLibrary', () => {
  const app = useAppStore()
  const campaign = useCampaignStore()
  const lib = () => app.svc().mapLibrary

  // ───────── 版本缓存 ─────────
  const tick = ref(0)
  const failed = ref(new Set<string>())
  const pending = ref(new Set<string>())
  /** 合成用（同步）：读过的版本；读这个值的 computed 会在新版本读进来后重算。 */
  function lookup(version: string): BaseDocs | undefined { void tick.value; return lib().peek(version) }
  /** 把这些版本读进内存（读不到的记进 failed = 缺底本）。 */
  async function ensure(versions: readonly string[]): Promise<void> {
    const need = [...new Set(versions)].filter((v) => !lib().peek(v) && !pending.value.has(v))
    if (!need.length) return
    pending.value = new Set([...pending.value, ...need])
    try {
      const got = await Promise.all(need.map(async (v) => [v, await lib().load(v)] as const))
      const miss = got.filter(([, d]) => !d).map(([v]) => v)
      const ok = new Set(got.filter(([, d]) => !!d).map(([v]) => v))
      failed.value = new Set([...[...failed.value].filter((v) => !ok.has(v)), ...miss])
    } finally {
      pending.value = new Set([...pending.value].filter((v) => !need.includes(v)))
      tick.value++
    }
  }
  const loading = computed(() => pending.value.size > 0)
  /** 版本加载状态：ok / loading / missing。 */
  const stateOf = (v: string): 'ok' | 'loading' | 'missing' => (lookup(v) ? 'ok' : pending.value.has(v) ? 'loading' : 'missing')

  // ───────── 地图库空间的草稿 ─────────
  const work = shallowRef<MapWorkRecord | null>(null)
  let savedRev = 0
  let queue: Promise<unknown> = Promise.resolve()
  const undoStack = shallowRef<Doc[]>([])
  const redoStack = shallowRef<Doc[]>([])
  async function loadWork(): Promise<MapWorkRecord> {
    await queue
    const w = await lib().work()
    work.value = w
    savedRev = w.rev
    undoStack.value = []; redoStack.value = []
    return w
  }
  function persist(map: Doc): void {
    // 写不上（例：另一个窗口改过）：提示并重新读出库里现在的草稿，后面的写入接着排队（不让一次失败卡住队列）
    queue = queue.then(async () => { const r = await lib().saveWork(map, savedRev); savedRev = r.rev }).catch(async (e: unknown) => {
      console.error('[trpg-assistant] 地图库草稿没存上', e)
      useToastStore().push('error', `地图库草稿没存上：${e instanceof Error ? e.message : String(e)}`)
      const w = await lib().work()
      work.value = w; savedRev = w.rev
    })
  }
  function guard(): void { if (campaign.readOnly) throw new TrpgError('E_READ_ONLY', '另一个窗口正在使用助手，此窗口为只读') }
  /** 改草稿（地图库空间里的地图写入口）：先记撤销，再持久化（修订号防两个窗口互相覆盖，补充第 6 条）。 */
  function setWork(map: Doc): void {
    guard()
    const prev = work.value
    if (!prev) throw new TrpgError('E_NO_WORKSPACE', '地图库还没读出来')
    undoStack.value = [...undoStack.value, prev.map].slice(-UNDO_LIMIT)
    redoStack.value = []
    work.value = { ...prev, map, updatedAt: app.svc().now() }
    persist(map)
  }
  function undoWork(): boolean {
    guard()
    const prev = undoStack.value.at(-1)
    if (!prev || !work.value) return false
    redoStack.value = [...redoStack.value, work.value.map]
    undoStack.value = undoStack.value.slice(0, -1)
    work.value = { ...work.value, map: prev }
    persist(prev)
    return true
  }
  function redoWork(): boolean {
    guard()
    const next = redoStack.value.at(-1)
    if (!next || !work.value) return false
    undoStack.value = [...undoStack.value, work.value.map]
    redoStack.value = redoStack.value.slice(0, -1)
    work.value = { ...work.value, map: next }
    persist(next)
    return true
  }
  /** 等草稿写完（测试 / 发布前用）。 */
  const flush = (): Promise<unknown> => queue

  return { tick, failed, pending, loading, lookup, ensure, stateOf, work, loadWork, setWork, undoWork, redoWork, flush, undoStack, redoStack }
})
