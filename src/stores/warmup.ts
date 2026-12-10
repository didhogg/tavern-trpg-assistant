// P7-6 预热：结算内核开机后，趁界面空闲把「刷新后第一下」要花的时间提前花掉（每一步前都等玩家的操作先做完）：
//   ① 名单后台把人搭进小窗（插件窗口关着也搭）→ ② 每人预备显示出口（条目 + 中英对照）
//   → ③ 用当前这一栏第一个人排练一次读人物页（小窗第一次准备人物页最慢；结果进读数缓存）
//   → ④ 库：整理一遍书架（和库页同一个读法）、把搜索索引装进作者小窗、把全库搜索的「全部条目」列一遍记住
//     （刷新后第一次进库 / 搜索 / 打开全库搜索不再现做）。
// 作者导入预读（frame warmImport → commands-equipment.ts warmItems：三类合集包 + 作者查找表）在主线程上一次要几百毫秒，
// 不放在启动时（会撞上刚刷新就点人）：打开人物、人物页读完、空闲下来再做——之后「从库加」时已备好。
// 续命：作者的合集包缓存只留 60 秒（Plutonium CompendiumCacheUtil._CACHE_DURATION_SECS = 60 * 1_000，命中会刷新时间），
// 做过一次之后，插件窗口开着就提前续；窗口打开时也补一次。用的都是作者自己的读取入口，只读。
import { defineStore } from 'pinia'
import { watch } from 'vue'
import { useAppStore } from './app'
import { useCampaignStore } from './campaign'
import { CORE_PARTS, DEFAULT_PARTS, usePersonStore } from './person'
import { useRosterStore } from './roster'
import { useUiStore } from './ui'
import { loadAllHits } from '../ui/libview/search-data'

/** 作者合集包缓存时长（见上）；提前这么久续一次。 */
const AUTHOR_CACHE_MS = 60_000
const KEEP_AHEAD_MS = 10_000

export const useWarmupStore = defineStore('warmup', () => {
  const app = useAppStore()
  const campaign = useCampaignStore()
  const roster = useRosterStore()
  const person = usePersonStore()
  const ui = useUiStore()
  let run = 0
  let keep: ReturnType<typeof setInterval> | null = null
  /** 已开始预热的战役（null = 没有 / 已停）。 */
  let warmOwner: string | null = null

  /** 等浏览器空闲、再等玩家的前台操作和写入做完。 */
  const idle = async (): Promise<void> => {
    const ric = (globalThis as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => void }).requestIdleCallback
    await new Promise<void>((resolve) => (ric ? ric(() => resolve(), { timeout: 500 }) : setTimeout(resolve, 30)))
    await roster.whenIdle()
  }

  let lastWarm = 0
  let warming: Promise<void> | null = null
  /** 作者导入预读：同一时间只跑一次；跑完记时间。 */
  function warmImport(ownerKey: string): Promise<void> {
    warming ??= (async () => {
      try {
        await idle()
        const { session } = await app.svc().backend.kernel.session(ownerKey)
        const t0 = performance.now()
        await (session.call as unknown as (fn: string) => Promise<unknown>)('warmImport')
        lastWarm = Date.now()
        console.debug('[trpg-assistant] 作者导入预读用时', Math.round(performance.now() - t0))
      } catch (error) {
        console.warn('[trpg-assistant] 作者导入预读没成功（不影响使用，只是第一次从库加会慢一点）', error)
      } finally { warming = null }
    })()
    return warming
  }
  /** 要不要预读：窗口开着、能写、是当前战役，且从没读过或快过期（first = 只在从没读过时）。 */
  const due = (ownerKey: string, first: boolean): boolean =>
    ui.windowOpen && !campaign.readOnly && campaign.owner?.ownerKey === ownerKey && (first ? lastWarm === 0 : lastWarm > 0) && Date.now() - lastWarm >= AUTHOR_CACHE_MS - KEEP_AHEAD_MS

  // 打开人物、读完之后：从没预读过就预读一次（之后从库加东西时已备好）
  watch(() => [person.id, person.loading] as const, ([id, loading]) => {
    if (id && !loading && warmOwner && due(warmOwner, true)) void warmImport(warmOwner)
  })
  // 续命：插件窗口打开时、窗口开着时每 10 秒看一次，读过且快过期就续
  watch(() => ui.windowOpen, (open) => { if (open && warmOwner && due(warmOwner, false)) void warmImport(warmOwner) })

  function stop(): void { if (keep) { clearInterval(keep); keep = null } warmOwner = null; lastWarm = 0 }

  /** 换战役 / 读档 / 内核开机后调；ownerKey = null 表示停。 */
  async function start(ownerKey: string | null): Promise<void> {
    const n = ++run
    stop()
    if (!ownerKey) return
    warmOwner = ownerKey
    keep = setInterval(() => { if (warmOwner && due(warmOwner, false)) void warmImport(warmOwner) }, KEEP_AHEAD_MS)
    const live = () => n === run && campaign.owner?.ownerKey === ownerKey
    const t0 = performance.now()
    try {
      await roster.load()
      if (!live()) return
      const shown = roster.visible.map((r) => r.id)
      const ids = [...shown, ...roster.rows.map((r) => r.id).filter((id) => !shown.includes(id))]
      await app.svc().backend.views.prefetch(ownerKey, ids, idle)
      if (!live()) return
      if (shown[0]) { await idle(); await rehearse(ownerKey, shown[0]) }
      if (!live()) return
      const lib = await app.svc().backend.kernelSave.libraryOf(ownerKey)
      await idle()
      await Promise.all([app.svc().backend.library.scoped.shelf(lib, undefined, { allDownloads: true }), app.svc().backend.library.service.officialInstalled(lib.codeSet)])
      await idle()
      await app.svc().backend.library.scoped.search(lib, '火')
      await idle()
      await loadAllHits(app.svc(), lib, () => undefined)
      console.debug('[trpg-assistant] 预热用时', Math.round(performance.now() - t0))
    } catch (error) {
      if (live()) console.warn('[trpg-assistant] 预热没做完（不影响使用，只是第一下会慢一点）', error)
    }
  }

  /** 排练一次读人物页（排在人物页自己的操作后面）；读到的结果进读数缓存，点开这个人时直接用。 */
  async function rehearse(ownerKey: string, who: string): Promise<void> {
    const views = app.svc().backend.views
    const parts = [...new Set([...CORE_PARTS, ...DEFAULT_PARTS])]
    await person.serial(async () => {
      await roster.loadActor(who)
      const out = await views.sheet(ownerKey, who, { kind: 'page', parts })
      if (out.status === 'complete') await views.remember(ownerKey, who, out.print, parts, out.result)
    })
  }

  return { start }
})
