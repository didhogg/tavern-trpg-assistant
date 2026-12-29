// P7-6 预热：结算内核开机后，趁界面空闲把「刷新后第一下」要花的时间提前花掉（每一步前都等玩家的操作先做完）：
//   ① 名单后台把人搭进小窗（插件窗口关着也搭）→ ② 每人预备显示出口（条目 + 中英对照）
//   → ③ 用当前这一栏第一个人排练一次读人物页（小窗第一次准备人物页最慢；结果进读数缓存）
//   → ④ 库：整理一遍书架（和库页同一个读法）、把搜索索引装进作者小窗、把全库搜索的「全部条目」列一遍记住
//     （刷新后第一次进库 / 搜索 / 打开全库搜索不再现做）。
// 作者导入预读（frame warmImport → commands-equipment.ts warmItems：三类合集包 + 作者查找表）在主线程上一次要几百毫秒，
// 不放在启动时（会撞上刚刷新就点人）：打开人物、人物页读完、空闲下来再做——之后「从库加」时已备好。
// P7-8 ②：作者的合集包缓存改成小窗开着期间常驻（frame/plutonium-build.ts），读过一次就一直热着，不再定时续命。
// 小窗重开（库发布新版、换战役）后缓存随旧小窗丢掉：按小窗认——预读过的不是现在这个小窗就重做。
// 打开「从库加」选择页时（ensureImport）也补一次：玩家挑条目的几秒正好用来读。用的都是作者自己的读取入口，只读。
import { defineStore } from 'pinia'
import { watch } from 'vue'
import { useAppStore } from './app'
import { useCampaignStore } from './campaign'
import { CORE_PARTS, DEFAULT_PARTS, usePersonStore } from './person'
import { useRosterStore } from './roster'
import { useUiStore } from './ui'
import { loadAllHits } from '../ui/libview/search-data'
import { leaveLibraryFirst } from './library-first'
import { breathe } from './breather'

export const useWarmupStore = defineStore('warmup', () => {
  const app = useAppStore()
  const campaign = useCampaignStore()
  const roster = useRosterStore()
  const person = usePersonStore()
  const ui = useUiStore()
  let run = 0
  /** 已开始预热的战役（null = 没有 / 已停）。 */
  let warmOwner: string | null = null

  /** 等浏览器空闲、再等玩家的前台操作和写入做完。 */
  const idle = async (): Promise<void> => {
    const ric = (globalThis as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => void }).requestIdleCallback
    await new Promise<void>((resolve) => (ric ? ric(() => resolve(), { timeout: 500 }) : setTimeout(resolve, 30)))
    await breathe()
    await roster.whenIdle()
  }

  /** 预读过的那个小窗（小窗重开后不是同一个，要重做）。 */
  let warmed: unknown = null
  let warming: Promise<void> | null = null
  /** 作者导入预读：同一时间只跑一次；现在的小窗已预读过就跳过。 */
  function warmImport(ownerKey: string): Promise<void> {
    warming ??= (async () => {
      try {
        await idle()
        const { session } = await app.svc().backend.kernel.session(ownerKey)
        if (session === warmed) return
        const t0 = performance.now()
        await (session.call as unknown as (fn: string) => Promise<unknown>)('warmImport')
        warmed = session
        console.debug('[trpg-assistant] 作者导入预读用时', Math.round(performance.now() - t0))
      } catch (error) {
        console.warn('[trpg-assistant] 作者导入预读没成功（不影响使用，只是第一次从库加会慢一点）', error)
      } finally { warming = null }
    })()
    return warming
  }
  /** 要不要预读：窗口开着、能写、是当前战役（现在的小窗读过没有在 warmImport 里看）。 */
  const due = (ownerKey: string): boolean => ui.windowOpen && !campaign.readOnly && campaign.owner?.ownerKey === ownerKey

  // 打开人物、读完之后：现在的小窗没预读过就预读一次（之后从库加东西时已备好）
  watch(() => [person.id, person.loading] as const, ([id, loading]) => {
    if (id && !loading && warmOwner && due(warmOwner)) void warmImport(warmOwner)
  })

  /** 打开「从库加」选择页（物品 / 职业 / 种族 / 背景 / 专长 / 法术）时：没预读过就趁玩家挑条目时读。 */
  function ensureImport(): void {
    const owner = warmOwner ?? campaign.owner?.ownerKey
    if (owner && due(owner)) void warmImport(owner)
  }

  function stop(): void { warmOwner = null; warmed = null }

  /** 换战役 / 读档 / 内核开机后调；ownerKey = null 表示停。 */
  async function start(ownerKey: string | null): Promise<void> {
    const n = ++run
    stop()
    if (!ownerKey) return
    warmOwner = ownerKey
    const live = () => n === run && campaign.owner?.ownerKey === ownerKey
    const t0 = performance.now()
    // 人这边每一步之前也让库页（P7-8 ⑤：备显示资料一人一块，撞上正在读的书架一样卡）
    const idlePeople = async (): Promise<void> => { await leaveLibraryFirst(); await idle() }
    const people = async (): Promise<void> => {
      await roster.load()
      if (!live()) return
      const shown = roster.visible.map((r) => r.id)
      const ids = [...shown, ...roster.rows.map((r) => r.id).filter((id) => !shown.includes(id))]
      await app.svc().backend.views.prefetch(ownerKey, ids, idlePeople)
      if (!live()) return
      if (shown[0]) { await idlePeople(); await rehearse(ownerKey, shown[0]) }
    }
    const library = async (): Promise<void> => {
      const lib = await app.svc().backend.kernelSave.libraryOf(ownerKey)
      await idle()
      await Promise.all([app.svc().backend.library.scoped.shelf(lib, undefined, { allDownloads: true }), app.svc().backend.library.service.officialInstalled(lib.codeSet)])
      await idle()
      await app.svc().backend.library.scoped.search(lib, '火')
      await idle()
      await loadAllHits(app.svc(), lib, () => undefined)
    }
    try {
      // P7-8 ⑤：窗口停在库页就先预热库，装人放后面（装人本身也会等到离开库页，stores/library-first.ts）
      const libraryFirst = ui.windowOpen && ui.page === 'library'
      for (const step of libraryFirst ? [library, people] : [people, library]) {
        if (!live()) return
        await step()
      }
      if (!live()) return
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
    }, { background: true })
  }

  return { start, ensureImport }
})
