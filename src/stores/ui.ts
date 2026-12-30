import { defineStore } from 'pinia'
import { ref } from 'vue'

// 人物页在 B2-9 旧格式退役时随旧界面删除，P6 再加回来；库页（P5）按新【库】重建；笔记页（P8-6 后重构）为全战役笔记总管
export type PageId = 'home' | 'people' | 'map' | 'notes' | 'settings' | 'library'

export const PAGE_TITLES: Record<PageId, string> = { home: '首页', people: '人物', map: '地图', notes: '笔记', settings: '设置', library: '库' }

/** 外壳状态：主窗口是否打开、当前页面。 */
export const useUiStore = defineStore('ui', () => {
  const windowOpen = ref(false)
  /** 主窗口画过了（P7-7 ⑦）：启动后空闲时先在后台画好，之后打开 / 收起只是显示 / 隐藏，不再每次重画。 */
  const windowMounted = ref(false)
  /** 结算内核正在开机（刷新后头几秒）：人物页页头显示「规则准备中」，改动排队、准备好马上生效（P7-7 ⑦）。 */
  const rulesStarting = ref(false)
  const page = ref<PageId>('home')
  /** 从别处（例：地图页添加地图的「去下载」）要求库页打开哪一页；库页读到后清掉。 */
  const libraryTabRequest = ref<'shelf' | 'mine' | 'download' | 'assets' | null>(null)
  const diceOpen = ref(false)
  /** 主窗口现在的宽度档（MainWindow 量出来写进来）：库页弹窗（编辑器左右 / 上下两栏）按它排。 */
  const layout = ref<'wide' | 'mid' | 'narrow'>('wide')
  /** 窄屏编辑态软键盘弹出时临时隐藏 56px 主底栏，保住正文空间。 */
  const keyboardOpen = ref(false)

  /**
   * 离开当前页前问一下（P8-3 A2，驾驶员 12-16：地图上画到一半时换页要拦）。页面自己登记；
   * 返回 false = 那一页去问了，玩家确认后它自己再调 go。没有登记的页面照旧直接换。
   */
  const leaveGuards = new Set<(next: PageId) => boolean>()
  function go(next: PageId): void {
    if (next !== page.value) for (const guard of leaveGuards) if (!guard(next)) return
    page.value = next
  }

  return { windowOpen, windowMounted, rulesStarting, page, libraryTabRequest, diceOpen, layout, keyboardOpen, go, leaveGuards }
})
