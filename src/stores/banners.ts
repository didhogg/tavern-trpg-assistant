import { defineStore } from 'pinia'
import { computed, ref, shallowRef } from 'vue'

export interface BannerAction { label: string; run: () => void; testid?: string }

/** 一条错误横幅：页面登记，宿主层（酒馆顶部栏下方，和提示条同一处）统一显示。 */
export interface HostBanner {
  id: number
  text: string
  what?: string
  actions: BannerAction[]
  /** 有它才显示【×】。 */
  dismiss?: () => void
  /** 排在所有红条最前，不会被收进「还有 N 条提示」：会丢东西的才用。 */
  first?: boolean
  testid?: string
}

/**
 * 错误横幅（错误一律用横幅）：不画在插件里，全部放到插件外酒馆顶部栏下方，和提示条同一位置、同一样式。
 * 页面里的 ErrorBanner 只负责登记 / 更新 / 撤销；页面关掉、错误消失时横幅跟着消失。
 */
export const useBannerStore = defineStore('banners', () => {
  const banners = shallowRef<HostBanner[]>([])
  /** 显示的先后：first 的最前，其余新的在前。 */
  const ordered = computed(() => [...banners.value].sort((a, b) => Number(!!b.first) - Number(!!a.first) || b.id - a.id))
  /** 横幅那一块在屏幕上的下沿（px，没有 = 0）：手机上弹窗要让出这一截，标题和 ✕ 才点得到（ToastHost 量，App 写成 CSS 变量）。 */
  const bottom = ref(0)
  let nextId = 1
  function add(): number { return nextId++ }
  function set(b: HostBanner): void {
    const i = banners.value.findIndex((x) => x.id === b.id)
    banners.value = i < 0 ? [...banners.value, b] : banners.value.map((x) => (x.id === b.id ? b : x))
  }
  function remove(id: number): void { banners.value = banners.value.filter((x) => x.id !== id) }
  return { banners, ordered, bottom, add, set, remove }
})
