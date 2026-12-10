// P7-6 预热：结算内核开机后，趁界面空闲把「刷新后第一下」要花的时间提前花掉（每一步前都等玩家的操作先做完）：
//   ① 名单后台把人搭进小窗（插件窗口关着也搭）→ ② 每人预备显示出口（条目 + 中英对照）→ ③ 作者预读导入要对照的合集包
//   → ④ 用当前这一栏第一个人排练一次读人物页（小窗第一次准备人物页最慢；结果进读数缓存）。
// 续命：作者的合集包缓存只留 60 秒（Plutonium CompendiumCacheUtil._CACHE_DURATION_SECS = 60 * 1_000），过期后下一次
// 从库加东西要重读；插件窗口开着时提前续一次，用的仍是作者自己的读取入口（frame warmImport → commands-equipment.ts warmItems）。
import { defineStore } from 'pinia'
import { watch } from 'vue'
import { useAppStore } from './app'
import { useCampaignStore } from './campaign'
import { CORE_PARTS, DEFAULT_PARTS, usePersonStore } from './person'
import { useRosterStore } from './roster'
import { useUiStore } from './ui'

/** 作者合集包缓存时长（见上）；提前这么久续一次。 */
const AUTHOR_CACHE_MS = 60_000
const KEEP_AHEAD_MS = 10_000

export const useWarmupStore = defineStore('warmup', () => {
  const app = useAppStore()
  const campaign = useCampaignStore()
  const roster = useRosterStore()
  const ui = useUiStore()
  let run = 0
  let keep: ReturnType<typeof setInterval> | null = null

  /** 等浏览器空闲、再等玩家的前台操作和写入做完。 */
  const idle = async (): Promise<void> => {
    const ric = (globalThis as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => void }).requestIdleCallback
    await new Promise<void>((resolve) => (ric ? ric(() => resolve(), { timeout: 500 }) : setTimeout(resolve, 30)))
    await roster.whenIdle()
  }
  let lastWarm = 0
  const warmImport = async (ownerKey: string): Promise<void> => {
    const { session } = await app.svc().backend.kernel.session(ownerKey)
    await (session.call as unknown as (fn: string) => Promise<unknown>)('warmImport')
    lastWarm = Date.now()
  }
  /** 作者缓存快过期了就续一次（只读；作者命中缓存会把时间刷新）。 */
  const keepWarm = (ownerKey: string): void => {
    if (!ui.windowOpen || campaign.readOnly || campaign.owner?.ownerKey !== ownerKey || Date.now() - lastWarm < AUTHOR_CACHE_MS - KEEP_AHEAD_MS) return
    void warmImport(ownerKey).catch((error: unknown) => console.warn('[trpg-assistant] 续作者缓存没成功', error))
  }
  let warmedOwner: string | null = null
  // 插件窗口打开时：上次预读超过 50 秒就马上补一次（窗口关着时不续）
  watch(() => ui.windowOpen, (open) => { if (open && warmedOwner) keepWarm(warmedOwner) })

  function stopKeep(): void { if (keep) { clearInterval(keep); keep = null } warmedOwner = null }

  /** 换战役 / 读档 / 内核开机后调；ownerKey = null 表示停。 */
  async function start(ownerKey: string | null): Promise<void> {
    const n = ++run
    stopKeep()
    if (!ownerKey) return
    const live = () => n === run && campaign.owner?.ownerKey === ownerKey
    const t0 = performance.now()
    try {
      await roster.load()
      if (!live()) return
      const shown = roster.visible.map((r) => r.id)
      const ids = [...shown, ...roster.rows.map((r) => r.id).filter((id) => !shown.includes(id))]
      await app.svc().backend.views.prefetch(ownerKey, ids, idle)
      if (!live()) return
      await idle()
      await warmImport(ownerKey)
      if (!live() || !shown[0]) return
      await idle()
      await rehearse(ownerKey, shown[0])
      console.debug('[trpg-assistant] 预热用时', Math.round(performance.now() - t0))
    } catch (error) {
      if (live()) console.warn('[trpg-assistant] 预热没做完（不影响使用，只是第一下会慢一点）', error)
    } finally {
      if (live()) { warmedOwner = ownerKey; keep = setInterval(() => keepWarm(ownerKey), KEEP_AHEAD_MS) }
    }
  }

  /** 排练一次读人物页（排在人物页自己的操作后面）；读到的结果进读数缓存，点开这个人时直接用。 */
  async function rehearse(ownerKey: string, who: string): Promise<void> {
    const person = usePersonStore()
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
