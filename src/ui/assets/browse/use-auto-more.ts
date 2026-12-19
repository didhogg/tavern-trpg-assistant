// 滚到底自动续读（设计 §R7.6，严禁「显示更多」按钮）：底部哨兵进入视野（提前一屏）就读下一批；读完一批后哨兵还在视野里（没铺满）就接着读。
import { nextTick, onBeforeUnmount, onMounted, watch, type Ref, type WatchSource } from 'vue'

export function useAutoMore(scroller: Ref<HTMLElement | null>, sentinel: Ref<HTMLElement | null>, ready: () => boolean, more: () => void, deps: WatchSource[]): void {
  let io: IntersectionObserver | null = null
  const check = (): void => {
    const el = sentinel.value; const root = scroller.value
    if (!el || !root || !ready()) return
    const r = el.getBoundingClientRect(); const rr = root.getBoundingClientRect()
    if (r.top < rr.bottom + rr.height) more()
  }
  onMounted(() => {
    if (typeof IntersectionObserver !== 'undefined' && scroller.value && sentinel.value) {
      io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) check() }, { root: scroller.value, rootMargin: '0px 0px 100% 0px' })
      io.observe(sentinel.value)
    }
  })
  onBeforeUnmount(() => io?.disconnect())
  watch(deps, async () => { await nextTick(); check() })
}
