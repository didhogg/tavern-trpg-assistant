// 后台预备的节奏（驾驶员 12-29）：预加载是为了进来以后每一下都快（P7-6、P7-7 ⑦），内容一样不少；
//   只是窗口和骰盘都没开时，做一段歇一段，不把酒馆开机那会儿占满。窗口一打开马上全速。
import { watch } from 'vue'
import { useUiStore } from './ui'

/** 歇多久 = 刚才那一段的几倍，最多多久。 */
const TIMES = 1.5, MOST = 4000
let since = 0

/** 歇 ms 这么久；窗口或骰盘开了马上醒。 */
export function restUntilOpen(ms: number): Promise<void> {
  const ui = useUiStore(), open = (): boolean => ui.windowOpen || ui.diceOpen
  if (open()) return Promise.resolve()
  return new Promise((done) => {
    const end = (): void => { clearTimeout(timer); stop(); done() }
    const timer = setTimeout(end, ms), stop = watch(open, end, { flush: 'sync' })
  })
}
/** 每做完一段调一次。 */
export async function breathe(): Promise<void> {
  const spent = since ? performance.now() - since : 0
  await restUntilOpen(Math.min(MOST, Math.max(50, spent * TIMES)))
  since = performance.now()
}
