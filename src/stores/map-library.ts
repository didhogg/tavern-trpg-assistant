// 地图库 store（P8-L0 §3–§4）：底本版本读进内存（合成要同步取）、地图库空间的草稿（持久，有自己的撤销栈，写入带修订号）。
import { defineStore } from 'pinia'
import { computed, ref, shallowRef } from 'vue'
import { useAppStore } from './app'
import { useCampaignStore } from './campaign'
import { plainData } from './plain-data'
import { useToastStore } from './toast'
import { TrpgError } from '../core/errors'
import type { BaseDocs, Doc } from '../core/map/overlay'
import type { MapBaseRecord, MapWorkRecord } from '../core/map/library/records'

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
  /** 正在读的版本 → 同一个读取过程；后来的调用等同一个过程结束，不会在没读完时就当「缺底本」往下走（旧存档转独立图靠这个判断）。 */
  const inflight = new Map<string, Promise<void>>()
  /** 把这些版本读进内存（读不到的记进 failed = 缺底本）。交回时这些版本都已有结果：读到了 = lookup 有，读不到 = 在 failed 里。 */
  async function ensure(versions: readonly string[]): Promise<void> {
    const all = [...new Set(versions)]
    const need = all.filter((v) => !lib().peek(v) && !inflight.has(v))
    if (need.length) {
      pending.value = new Set([...pending.value, ...need])
      const run = (async () => {
        try {
          const got = await Promise.all(need.map(async (v) => [v, await lib().load(v)] as const))
          const miss = got.filter(([, d]) => !d).map(([v]) => v)
          const ok = new Set(got.filter(([, d]) => !!d).map(([v]) => v))
          failed.value = new Set([...[...failed.value].filter((v) => !ok.has(v)), ...miss])
        } finally {
          pending.value = new Set([...pending.value].filter((v) => !need.includes(v)))
          for (const v of need) inflight.delete(v)
          tick.value++
        }
      })()
      for (const v of need) inflight.set(v, run)
    }
    await Promise.all([...new Set(all.map((v) => inflight.get(v)).filter((p): p is Promise<void> => !!p))])
  }
  const loading = computed(() => pending.value.size > 0)
  /** 版本加载状态：ok / loading / missing。 */
  const stateOf = (v: string): 'ok' | 'loading' | 'missing' => (lookup(v) ? 'ok' : pending.value.has(v) ? 'loading' : 'missing')

  // ───────── 底本目录（界面显示版本号 / 有没有新版 / 底本档案卡用，P8-L1 L-A） ─────────
  /** 版本的显示信息（v 几、备注、时间）。 */
  interface VersionMeta { id: string; map: string; seq: number; note: string; createdAt: number; editedAt?: number }
  const bases = shallowRef<MapBaseRecord[]>([])
  const meta = shallowRef(new Map<string, VersionMeta>())
  let refreshing: Promise<void> | null = null
  /** 重读底本目录（发布、收进库、加入之后调；同时只跑一次）。 */
  function refreshBases(): Promise<void> {
    refreshing ??= (async () => {
      const list = await lib().bases()
      const next = new Map<string, VersionMeta>()
      for (const b of list) for (const v of await lib().versions(b.map)) next.set(v.id, { id: v.id, map: v.map, seq: v.seq, note: v.note, createdAt: v.createdAt, ...(v.editedAt ? { editedAt: v.editedAt } : {}) })
      bases.value = list; meta.value = next
    })().finally(() => { refreshing = null })
    return refreshing
  }
  const baseOf = (map: string): MapBaseRecord | undefined => bases.value.find((b) => b.map === map)
  const versionOf = (version: string): VersionMeta | undefined => meta.value.get(version)
  /** 这张底本最新的版本（列表隐藏的也算）。 */
  const latestOf = (map: string): VersionMeta | undefined => { const id = baseOf(map)?.versions.at(-1); return id ? meta.value.get(id) : undefined }
  /** 一张底本的全部版本（新的在前）。 */
  const versionsOf = (map: string): VersionMeta[] => (baseOf(map)?.versions ?? []).map((id) => meta.value.get(id)).filter((v): v is VersionMeta => !!v).reverse()
  /** 谁在用这张底本（卡 / 战役当前数据 / 存档节点，含自动存档和最近删除）。 */
  const holdersOf = (map: string) => lib().holders(map)
  /** 每张底本被几处存档引用（全局地图库管理里每行显示；打开管理弹窗时读一次）。 */
  const holderCounts = shallowRef(new Map<string, number>())
  async function loadHolderCounts(): Promise<void> {
    const next = new Map<string, number>()
    for (const b of bases.value) next.set(b.map, (await lib().holders(b.map)).length)
    holderCounts.value = next
  }
  /** 列表里看得到的底本（没隐藏的）。 */
  const shownBases = computed(() => bases.value.filter((b) => !b.hidden))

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
  function guard(): void { if (campaign.readOnly) throw new TrpgError('E_READ_ONLY', '插件在另一个窗口里已打开，这个窗口只能查看，不能新建或修改。') }
  /** 改草稿（地图库空间里的地图写入口）：先记撤销，再持久化（修订号防两个窗口互相覆盖，补充第 6 条）。 */
  function setWork(next: Doc): void {
    guard()
    const prev = work.value
    if (!prev) throw new TrpgError('E_NO_WORKSPACE', '地图库还没读出来')
    const map = plainData(next, prev.map) // 界面对象写不进磁盘，和战役同一个洗法（plain-data.ts）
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
  /** 清空草稿撤销栈（发布、放弃草稿之后：已发布的版本不能靠撤销退回，设计补稿第 6 条）。 */
  function clearUndo(): void { undoStack.value = []; redoStack.value = [] }
  /** 等草稿写完（测试 / 发布前用）。 */
  const flush = (): Promise<unknown> => queue

  return { tick, failed, pending, loading, lookup, ensure, stateOf, work, loadWork, setWork, undoWork, redoWork, clearUndo, flush, undoStack, redoStack, bases, shownBases, refreshBases, baseOf, versionOf, latestOf, versionsOf, holdersOf, holderCounts, loadHolderCounts }
})
