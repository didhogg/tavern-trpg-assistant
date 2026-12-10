// P7-9 ②：共用作者小窗空闲满时长才关；有调用在路上不关；取到时重新计时。
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { leaseFrame, touchFrame } from '../../../src/library/frame-lease'
import type { AuthorFrame } from '../../../src/library/runtime/host'

function fake(): { frame: AuthorFrame; release: () => void } {
  let release = (): void => undefined
  const frame = {
    codeSet: 'cn', frame: null, ready: null, failures: [],
    call: (async (fn: string) => {
      if (fn === 'slow') await new Promise<void>((r) => { release = r })
      return fn
    }) as unknown as AuthorFrame['call'],
    close: () => undefined,
  } as unknown as AuthorFrame
  return { frame, release: () => release() }
}

describe('作者小窗空闲自动关', () => {
  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => { vi.useRealTimers() })

  it('空闲满时长才通知关；中途有调用就重新计时', async () => {
    const onIdle = vi.fn()
    const f = leaseFrame(fake().frame, onIdle, 1000)
    await vi.advanceTimersByTimeAsync(900)
    await (f.call as unknown as (fn: string) => Promise<unknown>)('x')
    await vi.advanceTimersByTimeAsync(900)
    expect(onIdle).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(200)
    expect(onIdle).toHaveBeenCalledTimes(1)
  })

  it('调用还没回来时不关；回来后再计时', async () => {
    const onIdle = vi.fn()
    const raw = fake()
    const f = leaseFrame(raw.frame, onIdle, 1000)
    const pending = (f.call as unknown as (fn: string) => Promise<unknown>)('slow')
    await vi.advanceTimersByTimeAsync(5000)
    expect(onIdle).not.toHaveBeenCalled()
    raw.release()
    await pending
    await vi.advanceTimersByTimeAsync(1000)
    expect(onIdle).toHaveBeenCalledTimes(1)
  })

  it('从表里取到时重新计时', async () => {
    const onIdle = vi.fn()
    const f = leaseFrame(fake().frame, onIdle, 1000)
    await vi.advanceTimersByTimeAsync(900)
    touchFrame(f)
    await vi.advanceTimersByTimeAsync(900)
    expect(onIdle).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(100)
    expect(onIdle).toHaveBeenCalledTimes(1)
  })
})
