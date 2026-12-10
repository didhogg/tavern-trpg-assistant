// P7-8 ⑤ 刷新后的先后次序：插件窗口开着、停在【库】页时，库先做，后台的重活往后放（驾驶员 12-10 批准）。
//   - 结算内核开机：书架还没读完就先等它（最多 8 秒；内核开机一块一块占住页面，撞上书架会让书架从 1 秒拖到 3 秒）。
//   - 后台往小窗装人（名单 / 预热）：停在库页就先等，离开库页（或关窗）再接着装，最多等 15 秒——装第一个人会整块卡 2 秒多，
//     撞上正在看的书架就是「点了库要等好几秒」。设上限是因为骰盘等处要等名单装完（不能在库页一直等下去）。
//     点开某个人时照常现装（roster.loadActor 不走这里）。
// 窗口关着、停在别的页：不等，和以前一样。
import type { Pinia } from 'pinia'
import { watch } from 'vue'
import { useLibViewStore } from './libview'
import { useUiStore } from './ui'

const SHELF_WAIT_MS = 8000
const LIBRARY_HOLD_MS = 15000

const onLibrary = (pinia?: Pinia): boolean => { const ui = useUiStore(pinia); return ui.windowOpen && ui.page === 'library' }

/** 等到条件不成立（立即不成立就直接返回）；timeoutMs 到了也返回。 */
function until(test: () => boolean, timeoutMs?: number): Promise<void> {
  if (!test()) return Promise.resolve()
  return new Promise<void>((resolve) => {
    let stop: (() => void) | null = null
    const timer = timeoutMs ? setTimeout(() => { stop?.(); resolve() }, timeoutMs) : null
    stop = watch(test, (still) => { if (still) return; if (timer) clearTimeout(timer); stop?.(); resolve() })
  })
}

/** 让页面先画一帧、浏览器空一下（书架数据刚到时，后台别马上接着占）。 */
const idleTick = (): Promise<void> => new Promise((resolve) => {
  const ric = (globalThis as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => void }).requestIdleCallback
  if (ric) ric(() => resolve(), { timeout: 500 }); else setTimeout(resolve, 30)
})

/** 结算内核开机前：停在库页且书架还没读完就先等书架（最多 8 秒）。 */
export async function shelfFirst(pinia?: Pinia): Promise<void> {
  const lib = useLibViewStore(pinia)
  const waiting = (): boolean => onLibrary(pinia) && (lib.loading || !lib.shelf)
  if (!waiting()) return
  await until(waiting, SHELF_WAIT_MS)
  await idleTick()
}

/** 这一次停在库页的让路截止时间（0 = 不在库页）：一次停留合计只让 15 秒，不按人头叠加。 */
let holdUntil = 0
/** 后台往小窗装人之前：停在库页就等到离开库页（这一次停留合计最多 15 秒）。 */
export async function leaveLibraryFirst(pinia?: Pinia): Promise<void> {
  if (!onLibrary(pinia)) { holdUntil = 0; return }
  if (!holdUntil) holdUntil = Date.now() + LIBRARY_HOLD_MS
  const left = holdUntil - Date.now()
  if (left > 0) await until(() => onLibrary(pinia), left)
  if (!onLibrary(pinia)) holdUntil = 0
  await idleTick()
}
