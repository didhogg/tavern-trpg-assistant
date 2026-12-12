// 滚动位置记在地图本机界面态（UNIT 0：切页面 / 关窗口再回来停在原处）。键变了（换标签、换工作台）就恢复那个键的位置。
import { nextTick, onBeforeUnmount, watch, type Ref } from 'vue'
import { useMapStore } from '../../stores/map'

export function useKeepScroll(el: Ref<HTMLElement | null>, key: () => string): void {
  const map = useMapStore()
  const save = () => { const e = el.value, u = map.ui; if (e && u) u.scroll[key()] = Math.round(e.scrollTop) }
  const restore = () => void nextTick(() => { const e = el.value; if (e) e.scrollTop = map.ui?.scroll[key()] ?? 0 })
  watch(el, (e, old) => { old?.removeEventListener('scroll', save); e?.addEventListener('scroll', save, { passive: true }); restore() }, { immediate: true })
  watch(key, restore)
  onBeforeUnmount(() => el.value?.removeEventListener('scroll', save))
}
