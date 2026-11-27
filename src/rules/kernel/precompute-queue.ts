// T2 补：改自制 / 房规后的补换算放后台，不卡住保存；跑着的时候又改了，跑完再来一遍（连续改合并成一次）。
// 同一批实际载入的自制内容使用同一份换算缓存；后台补换算只扫自制和带备选的条目。
// P5.5：改完先等一会儿没有新改动再开始（quietMs），连着存几条只跑一次；跑的时候抢主线程，别和保存撞上。
// - 还有下载任务在跑（hold）就继续等，装完再补算；运行时遇到新下载（interrupt）会暂停并保留已经写好的缓存。
// - 官方全量换算由主动安装或显式任务触发，启动不自动重跑。
import type { PrecomputeMode } from './precompute'

export interface PrecomputeQueueState {
  /** 正在跑哪一套（没在跑 = null）。 */
  running: { codeSet: string; mode: PrecomputeMode } | null
  /** 排着队的（含在等下载任务结束、等安静的）。 */
  pending: Array<{ codeSet: string; mode: PrecomputeMode }>
  /** 最近一次跑完的结果（或出错原因）。 */
  last: unknown
}

export class PrecomputeQueue {
  private running: Promise<void> | null = null
  private readonly pending = new Map<string, PrecomputeMode>()
  private current: { codeSet: string; mode: PrecomputeMode; abort: AbortController } | null = null
  private timer: ReturnType<typeof setTimeout> | null = null
  private waiting: Promise<void> | null = null
  private release: (() => void) | null = null
  /** 最近一次跑完的结果（或出错原因）。 */
  last: unknown = null

  /**
   * @param run 换一套（codeSet）；signal 用来在又开始装资料时停下。
   * @param hold 现在要不要先别跑（还有下载任务在跑）；为真时每隔 quietMs 再看一次。
   */
  constructor(
    private readonly run: (codeSet: string, mode: PrecomputeMode, signal: AbortSignal) => Promise<unknown>,
    private readonly quietMs = 0,
    private readonly hold: () => boolean = () => false,
  ) {}

  /** 排一轮；同一套已在排队时取范围大的（full 盖过 changed）。 */
  trigger(codeSet: string, mode: PrecomputeMode = 'changed'): void {
    if (this.pending.get(codeSet) !== 'full') this.pending.set(codeSet, mode)
    if (this.running) return // 跑着的这一轮做完会接着做
    this.arm()
  }

  /** 又开始装资料了：停下正在跑的这一轮，把它放回队里（已写的缓存保留，下次从没换的接着换）。 */
  interrupt(): void {
    const c = this.current
    if (!c) return
    if (this.pending.get(c.codeSet) !== 'full') this.pending.set(c.codeSet, c.mode)
    c.abort.abort()
  }

  /** 安装任务已取消，不再补它的全量换算；自制补算仍可继续。 */
  cancelFull(): void {
    for (const [codeSet, mode] of this.pending) if (mode === 'full') this.pending.delete(codeSet)
    if (this.current?.mode === 'full') this.current.abort.abort()
  }

  state(): PrecomputeQueueState {
    return {
      running: this.current ? { codeSet: this.current.codeSet, mode: this.current.mode } : null,
      pending: [...this.pending].map(([codeSet, mode]) => ({ codeSet, mode })),
      last: this.last,
    }
  }

  /** 等后台换算全部跑完（含还在等安静、等下载任务的那一段；测试、诊断用）。 */
  async settled(): Promise<unknown> {
    while (this.waiting || this.running) {
      if (this.waiting) await this.waiting
      if (this.running) await this.running
    }
    return this.last
  }

  private arm(): void {
    if (this.timer) clearTimeout(this.timer)
    this.waiting ??= new Promise((r) => { this.release = r })
    this.timer = setTimeout(() => {
      this.timer = null
      if (this.hold()) { this.arm(); return }
      const done = this.release
      this.release = null
      this.waiting = null
      this.running = this.loop().finally(() => {
        this.running = null
        if (this.pending.size) this.arm() // 中途让出（又在装资料）：装完再接着
      })
      done?.()
    }, this.quietMs)
  }

  private async loop(): Promise<void> {
    while (this.pending.size && !this.hold()) {
      const [[codeSet, mode]] = this.pending
      this.pending.delete(codeSet)
      const abort = new AbortController()
      this.current = { codeSet, mode, abort }
      try {
        this.last = await this.run(codeSet, mode, abort.signal)
      } catch (e) {
        this.last = { codeSet, mode, error: e instanceof Error ? e.message : String(e) }
      } finally {
        this.current = null
      }
    }
  }
}
