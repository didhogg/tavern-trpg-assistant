import { defineStore } from 'pinia'
import { computed, shallowRef, type Component } from 'vue'
import { useUiStore, type PageId } from './ui'

/** sheet = 库页的包 / 书 / 搜索弹窗：宽屏居中浮在整个窗口上，窄屏从底部上拉（P5）。 */
export type ModalVariant = 'dialog' | 'drawer' | 'confirm' | 'sheet'

export interface ModalPage {
  /** 同一弹窗内唯一；确认页以 `confirm:` 开头。 */
  key: string
  title: string
  component: Component
  props?: Record<string, unknown>
  /** 标题栏右侧的附加内容（如包详情的状态按钮与「⋯」）。 */
  header?: Component
  /** 栈底页显式允许没有自己标题组件的子页沿用。 */
  inheritHeader?: boolean
  /** 弹窗外观，只看栈底页。 */
  variant?: ModalVariant
  /** 抽屉宽度（px；不写 = 440）；`dialog` 变体写了就是居中弹窗的宽（U5R：窄屏变底部整页）。窗口更窄时取 100%。 */
  width?: number
  /** 居中弹窗的高度上限（px），不写用默认 800；内容少的弹窗写小一点，别留大片空白。 */
  height?: number
  /** 小窗：内容多高就多高（不超过主窗口），不留空。 */
  fit?: boolean
  /** 仅明确开启的页面允许点遮罩请求关闭。 */
  closeOnMask?: boolean
  /** 页面自带完整外壳（例如人物卡）时不显示宿主标题栏。 */
  bare?: boolean
  /** 用户用 ✕、遮罩或 Esc 关闭栈底页之前调用；返回 false 表示拦截（页面自行显示确认页）。 */
  guard?: () => boolean
  /** 页面离开栈（返回或关闭）时调用。 */
  onLeave?: () => void
  /**
   * 这一页要离开之前问一下：返回 false = 还有没处理完的东西（例如没保存），这次不离开，由这一页自己去问用户。
   * 不管怎么离开都问：‹ 返回、Esc、✕、遮罩、上面压着的页强行关窗、藏在别的页上时另开一个窗口。
   * again = 接着做刚才要做的那件事；用户选了“不要了”，这一页先记下可以走了，再叫它。
   */
  canLeave?: (again: () => void) => boolean
}

/** 一层窗口。平时只有一层；去地图页上挑的时候，原来那层收在下面。 */
export interface ModalLayer { id: number; stack: ModalPage[]; owner: PageId | null }

/**
 * 全局弹窗宿主的状态：一个页面栈。
 * 同一时间只有一个弹窗；弹窗内的前进、确认、详情都是入栈，「‹」与 Esc 出栈，不叠加第二个弹窗（开发规范 §5.3）。
 * 弹窗挂在页面内容区里（驾驶员 11-25：不盖侧栏），属于打开它的那一页：切到别的页先藏起来、状态原样保留，切回来再显示。
 * 弹窗开着时再打开任何页 = 在这个弹窗里前进一页（左上返回、右上关闭）；只有整个助手共用的窗口（存档、开局向导）用 openApp 另起。
 */
export const useModalStore = defineStore('modal', () => {
  const layers = shallowRef<readonly ModalLayer[]>([{ id: 0, stack: [], owner: null }])
  let made = 0
  const now = (): ModalLayer => layers.value[layers.value.length - 1]!
  const change = (more: Partial<ModalLayer>): void => { layers.value = [...layers.value.slice(0, -1), { ...now(), ...more }] }
  /** 下面所有方法只管最上面那层。 */
  const stack = computed<ModalPage[]>({ get: () => now().stack, set: (v) => change({ stack: v }) })
  const direction = shallowRef<'forward' | 'back'>('forward')
  const ui = useUiStore()
  /** 弹窗属于哪一页（切到别的页时藏起来）；null = 整个助手共用（存档、开局向导），哪一页都显示。 */
  const owner = computed<PageId | null>({ get: () => now().owner, set: (v) => change({ owner: v }) })
  /** 收在一边的那一页：换到地图页以后不拆它，滚到哪、没存完的字都还在。 */
  const kept = shallowRef<PageId | null>(null)
  /** 把现在这一页和它的窗口收在一边，上面放一层空的（去地图页上挑）。 */
  function shelve(): void { kept.value = ui.page; layers.value = [...layers.value, { id: ++made, stack: [], owner: null }] }
  /** 去掉上面那层，下面那层原样回来。back = 回原来那一页；自己去了别的页的不拉回来。 */
  function unshelve(back = true): void {
    if (layers.value.length < 2) return
    clear()
    layers.value = layers.value.slice(0, -1)
    const page = kept.value
    if (back && page) ui.go(page)
    kept.value = null
  }

  const isOpen = computed(() => stack.value.length > 0)
  const top = computed(() => stack.value[stack.value.length - 1])
  const depth = computed(() => stack.value.length)
  const variant = computed<ModalVariant>(() => stack.value[0]?.variant ?? 'dialog')
  /** 现在是否显示：只在它所属的页面显示（共用窗口哪一页都显示）。 */
  const visible = computed(() => stack.value.length > 0 && (owner.value === null || owner.value === ui.page))

  function leave(page: ModalPage | undefined): void {
    page?.onLeave?.()
  }

  function clear(): void {
    const pages = [...stack.value].reverse()
    stack.value = []
    owner.value = null
    for (const page of pages) leave(page)
  }

  /** 打开：当前页已有弹窗 = 在它里面前进一页；没有（或别的页藏着一个）= 换成新弹窗，属于当前页。 */
  function open(page: ModalPage): void {
    if (visible.value) { push(page); return }
    start(page, ui.page)
  }

  /** 这几页里有没有不肯走的；从上往下问，问到第一个为止。 */
  const refuses = (pages: readonly ModalPage[], again: () => void): boolean => [...pages].reverse().some((p) => p.canLeave?.(again) === false)

  /** 整个助手共用的窗口（存档、开局向导）：总是另起，哪一页都显示。 */
  function openApp(page: ModalPage): void {
    start(page, null)
  }

  /** 正在问“能不能走”时，那几页要弹的问话先放这里，等回到它们那一页再弹。 */
  let parked: ModalPage[] | null = null
  /** 有不肯走的 = true，由它去问。窗口藏在别的页上的，先回到它那一页，问话才看得见；用户选了“不要了”再回到这里接着做。 */
  function blocked(pages: readonly ModalPage[], again: () => void): boolean {
    if (visible.value) return refuses(pages, again)
    const here = ui.page, home = owner.value, asks: ModalPage[] = parked = []
    let stays: boolean
    try { stays = refuses(pages, () => { if (ui.page !== here) ui.go(here); again() }) } finally { parked = null }
    if (!stays) return false
    if (home && ui.page !== home) ui.go(home)
    for (const a of asks) if (visible.value) push(a); else leave(a)
    return true
  }
  function start(page: ModalPage, by: PageId | null): void {
    if (parked) { parked.push(page); return }
    if (stack.value.length) {
      if (blocked(stack.value, () => start(page, by))) return
      clear()
    }
    direction.value = 'forward'
    owner.value = by
    stack.value = [page]
  }

  /** 在当前弹窗内前进一页；没有弹窗时等同于 open。 */
  function push(page: ModalPage): void {
    if (parked) { parked.push(page); return }
    if (!visible.value) {
      start(page, ui.page)
      return
    }
    direction.value = 'forward'
    stack.value = [...stack.value, page]
  }

  /** 把栈顶页换成另一页（语言切换用：不增加返回层数）。 */
  function replace(page: ModalPage): void {
    if (!visible.value) { start(page, ui.page); return }
    const removed = stack.value[stack.value.length - 1]
    direction.value = 'forward'
    stack.value = [...stack.value.slice(0, -1), page]
    leave(removed)
  }

  /** 返回上一页；已在第一页时关闭弹窗。 */
  function pop(): void {
    if (refuses(stack.value.slice(-1), pop)) return
    if (stack.value.length <= 1) {
      clear()
      return
    }
    direction.value = 'back'
    const removed = stack.value[stack.value.length - 1]
    stack.value = stack.value.slice(0, -1)
    leave(removed)
  }

  /** 回到栈底页（保留第一页的状态）。 */
  function popToRoot(): void {
    while (stack.value.length > 1) { const n = stack.value.length; pop(); if (stack.value.length === n) break } // 有页拦着不让走就停在那一页
  }

  /** 这一页做完了（保存 / 取消 / 选好）：是翻进来的页就回上一页，已是第一页就关掉弹窗。 */
  function done(): void {
    if (stack.value.length > 1) pop()
    else close()
  }

  /** 关闭整个弹窗。force = 最上面那一页自己做完了，不问它，也不经过栈底页的 guard；下面几页照样问。没关成 = false，后面的事别接着做（要接着做的用 closeThen）。 */
  function close(force = false, again: () => void = () => void close(force)): boolean {
    if (!stack.value.length) return true
    if (!force && stack.value[0].guard && stack.value[0].guard() === false) return false
    if (blocked(force ? stack.value.slice(0, -1) : stack.value, again)) return false
    clear()
    return true
  }
  /** 关掉窗口再去别处：有没保存的先问，用户选了“不要了”就接着去，选“回去”就作罢。 */
  function closeThen(then: () => void, force = false): void { if (close(force, () => closeThen(then, force))) then() }

  /** ✕ 与遮罩：确认页上等同于取消（返回），其余页走栈底页的 guard 后关闭。 */
  function requestClose(): void {
    const page = top.value
    if (page && page.key.startsWith('confirm:') && stack.value.length > 1) pop()
    else if (page && page.key.startsWith('confirm:')) close(true)
    else close()
  }

  /** Esc：逐页返回；到第一页再关闭。 */
  function escape(): void {
    if (stack.value.length > 1) pop()
    else requestClose()
  }

  function setTitle(key: string, title: string): void {
    stack.value = stack.value.map((p) => (p.key === key ? { ...p, title } : p))
  }

  /** 改栈顶页的高度上限（居中弹窗按内容定高用）；页面对象是浅层响应，换一个新对象才会更新。 */
  function setTopHeight(height: number): void {
    const page = stack.value[stack.value.length - 1]
    if (!page || page.height === height) return
    stack.value = [...stack.value.slice(0, -1), { ...page, height }]
  }

  return { layers, kept, shelve, unshelve, stack, direction, isOpen, visible, top, depth, variant, open, openApp, push, replace, pop, popToRoot, done, close, closeThen, requestClose, escape, setTitle, setTopHeight }
})
