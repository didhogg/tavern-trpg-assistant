// 右栏整个是一个滚动区（P8-6A §8.1）：详情的头吸顶；换了选中的东西回到详情开头；退回来时停在走开的那一行。
//   极窄下栏里由下栏自己滚，这里跟着它。
import { nextTick, onBeforeUnmount, onMounted, type ObjectDirective, type Ref } from 'vue'
import { useMapStore } from '../../../stores/map'

/** 头有多高记到父元素上，里面其余吸顶的行排在它下面。 */
export const vObTop: ObjectDirective<HTMLElement & { _ro?: ResizeObserver }> = {
  mounted(el) {
    el._ro = new ResizeObserver(() => el.parentElement?.style.setProperty('--ob-top', `${el.offsetHeight}px`))
    el._ro.observe(el)
  },
  unmounted(el) { el._ro?.disconnect() },
}

export function usePaneScroll(root: Ref<HTMLElement | null>): { toStart: () => void } {
  const map = useMapStore()
  let box: HTMLElement | null = null
  const save = (): void => { if (box) map.paneTop = box.scrollTop }
  /** 已经滚过了详情开头才往回带；没滚到就不动。 */
  function toStart(): void {
    if (!box || !root.value) return
    const at = box.scrollTop + root.value.getBoundingClientRect().top - box.getBoundingClientRect().top
    if (box.scrollTop > at) box.scrollTop = at
  }
  onMounted(() => {
    box = root.value?.closest<HTMLElement>('.mn-sheet__body') ?? root.value?.closest<HTMLElement>('.mn-right') ?? null
    box?.addEventListener('scroll', save, { passive: true })
    const top = map.paneTop
    void nextTick(() => { if (!box) return; if (top) box.scrollTop = top; else toStart() })
  })
  onBeforeUnmount(() => box?.removeEventListener('scroll', save))
  return { toStart }
}
