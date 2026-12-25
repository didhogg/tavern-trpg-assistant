// 长单子只画看得见的那几行：上面下面用高度撑着。资料表、筛选的值、挑对方那一行都用它。
import { computed, ref, type Ref } from 'vue'

export function useWindow(count: Ref<number>, rowH: Ref<number>, over = 6) {
  const top = ref(0), height = ref(400)
  const first = computed(() => Math.max(0, Math.floor(top.value / rowH.value) - over))
  const last = computed(() => Math.min(count.value, Math.ceil((top.value + height.value) / rowH.value) + over))
  const indexes = computed(() => Array.from({ length: Math.max(0, last.value - first.value) }, (_, i) => first.value + i))
  const onScroll = (e: Event): void => { const el = e.target as HTMLElement; top.value = el.scrollTop; height.value = el.clientHeight || height.value }
  const measure = (el: HTMLElement | null): void => { if (el) { top.value = el.scrollTop; height.value = el.clientHeight || height.value } }
  return { first, last, indexes, onScroll, measure, top }
}
