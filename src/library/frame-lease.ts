// P7-9 ②（驾驶员 12-10「按需加载作者小窗，不要一直开着挤爆内存」）：
// 作者程序取数是「用到哪类读哪类」，但读过的整类会一直留在小窗里（看过一条法术，全部法术就留在内存）。
// 共用的作者小窗（每套程序、每个库版本一个）原来开了就不关，越用越大（真机：三个小窗合计约 2.85GB）。
// 现在：要用时才开；所有调用都回来后空闲满 AUTHOR_FRAME_IDLE_MS 就关掉，整窗内存一起放掉；下次要用再开。
import type { AuthorFrame } from './runtime/host'

/** 共用作者小窗空闲多久关掉。 */
export const AUTHOR_FRAME_IDLE_MS = 2 * 60_000

const rearm = new WeakMap<AuthorFrame, () => void>()
/** 从表里取到小窗时调：重新计时（取到后马上就要调用，别在这空档里被关掉）。 */
export function touchFrame(frame: AuthorFrame): void { rearm.get(frame)?.() }

/**
 * 给小窗套一层「借用计数」：有调用在路上就不关；最后一个调用回来后开始计时，到点调 onIdle（由主人决定是否还是它、再关）。
 * 交回的对象和原小窗一样用；close 照旧立即关。
 */
export function leaseFrame(frame: AuthorFrame, onIdle: () => void, idleMs = AUTHOR_FRAME_IDLE_MS): AuthorFrame {
  let busy = 0
  let timer: ReturnType<typeof setTimeout> | null = null
  const stop = (): void => { if (timer) { clearTimeout(timer); timer = null } }
  const arm = (): void => { stop(); timer = setTimeout(() => { timer = null; if (!busy) onIdle() }, idleMs) }
  const call = ((fn: string, ...args: unknown[]) => {
    busy++
    stop()
    const done = (): void => { busy--; if (!busy) arm() }
    const r = (frame.call as (fn: string, ...a: unknown[]) => Promise<unknown>)(fn, ...args)
    r.then(done, done)
    return r
  }) as AuthorFrame['call']
  arm()
  const leased: AuthorFrame = { ...frame, call, close: () => { stop(); frame.close() } }
  rearm.set(leased, () => { if (!busy) arm() })
  return leased
}
