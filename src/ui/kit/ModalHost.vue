<script setup lang="ts">
import { hush } from './hush-keys'
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useModalStore, type ModalLayer } from '../../stores/modal'
import Icon from './Icon.vue'
import { backTo, FOCUSABLE, focusOf, strayed } from './modal-focus'

const emit = defineEmits<{ drag: [event: PointerEvent] }>()
const props = defineProps<{ layer: ModalLayer }>()
const store = useModalStore()
/** 收在一边的那层：只留着，不收键盘和焦点。 */
const under = computed(() => store.layers[store.layers.length - 1]?.id !== props.layer.id)
const stack = computed(() => props.layer.stack)
/** 这一层自己的样子；动作仍归 store（它只管最上面那层，收着的那层点不到）。 */
const modal = reactive({
  stack, depth: computed(() => stack.value.length), top: computed(() => stack.value[stack.value.length - 1]), isOpen: computed(() => stack.value.length > 0), variant: computed(() => stack.value[0]?.variant ?? 'dialog'),
  visible: computed(() => under.value || (stack.value.length > 0 && store.visible)), pop: () => store.pop(), escape: () => store.escape(), requestClose: () => store.requestClose(),
})
/** 收下去时记住光标在谁身上，回来还给它。 */
let held: HTMLElement | null = null
watch(under, async (v) => { if (v) { held = deepActive(); return } await nextTick(); if (held?.isConnected) held.focus({ preventScroll: true }); held = null }, { flush: 'sync' })
const rootEl = ref<HTMLElement | null>(null)
const cardEl = ref<HTMLElement | null>(null)
const titleId = `trpg-modal-title-${Math.random().toString(36).slice(2, 8)}`

let opener: HTMLElement | null = null
const pushedFrom: Array<HTMLElement | null> = []
const scrolls = new Map<string, number>()

const backLabel = computed(() => (modal.depth > 1 ? modal.stack[modal.depth - 2].title : ''))
const headerPage = computed(() => modal.top?.header ? modal.top : modal.stack[0]?.inheritHeader ? modal.stack[0] : undefined)

/** 最近一次被点按的控件：macOS 的 WebKit 点按按钮不会让它获得焦点，打开弹窗时用它来还焦点。 */
let lastPressed: HTMLElement | null = null
function rememberPressed(event: Event): void {
  const origin = event.composedPath()[0]
  // 点中的可能是按钮里的图标（SVG 元素不是 HTMLElement），一律往上找所属控件
  if (origin instanceof Node && !cardEl.value?.contains(origin)) left = true
  lastPressed = origin instanceof Element ? origin.closest<HTMLElement>('button, a[href], input, select, textarea, [tabindex]') : null
}
let listenRoot: Node | undefined
onMounted(() => {
  listenRoot = rootEl.value?.getRootNode()
  listenRoot?.addEventListener('pointerdown', rememberPressed, true)
})
onBeforeUnmount(() => listenRoot?.removeEventListener('pointerdown', rememberPressed, true))

function deepActive(): HTMLElement | null {
  const root = rootEl.value?.getRootNode()
  const active = (root instanceof ShadowRoot ? root.activeElement : document.activeElement) as HTMLElement | null
  const pressed = lastPressed && lastPressed.isConnected ? lastPressed : null
  // WebKit 点按按钮时焦点可能落在外层容器上，此时以被点按的控件为准
  if (pressed && (!active || active === document.body || (active !== pressed && active.contains(pressed)))) return pressed
  return active && active !== document.body ? active : null
}

function topFocusables(): HTMLElement[] {
  const card = cardEl.value
  if (!card) return []
  const scopes = [card.querySelector('.trpg-modal__head'), card.querySelector('.trpg-modal__page:not(.is-under)')]
  return scopes.flatMap((scope) => (scope ? [...scope.querySelectorAll<HTMLElement>(FOCUSABLE)] : [])).filter((el) => el.getClientRects().length > 0 && el.tabIndex >= 0 && el.getAttribute('aria-hidden') !== 'true')
}

/** 现在光标真在谁身上；哪儿都不在 = null。 */
function activeNow(): Element | null {
  const root = rootEl.value?.getRootNode(), a = root instanceof ShadowRoot ? root.activeElement : document.activeElement
  return a === document.body ? null : a
}
function focusInto(): void { focusOf(cardEl.value, activeNow())?.focus({ preventScroll: true }) }

// ───── 窗口看得见的时候，光标总在窗口里（或者在用户自己点去的地方） ─────
/** 光标最后停在窗口里的哪一格；用户是不是自己点到窗口外面去了。 */
let last: HTMLElement | null = null, left = false
function focusedIn(e: FocusEvent): void { if (e.target instanceof HTMLElement) { last = e.target; left = false } }
const shown = computed(() => modal.isOpen && modal.visible && !under.value)
// 去了别的页又回来：光标还在左边的导航上。收在一边的那层回来有自己的还原（held），已经在里面的不动
watch(shown, async (v) => { if (!v) return; await nextTick(); await nextTick(); if (shown.value) backTo(cardEl.value, last, activeNow())?.focus({ preventScroll: true }) })
let gone: MutationObserver | null = null
watch(cardEl, (el) => { gone?.disconnect(); if (!el) return; gone = new MutationObserver(() => { if (strayed({ shown: shown.value, left, last, active: activeNow() })) { last = null; cardEl.value?.focus({ preventScroll: true }) } }); gone.observe(el, { childList: true, subtree: true }) }, { flush: 'post' })
onBeforeUnmount(() => gone?.disconnect())

function pageElements(): HTMLElement[] {
  return cardEl.value ? [...cardEl.value.querySelectorAll<HTMLElement>('.trpg-modal__page')] : []
}

/** 页面换页时浏览器会重置被隐藏页的滚动位置，这里手动记下并在返回时恢复。 */
function saveScrolls(): void {
  pageElements().forEach((el, i) => {
    const key = modal.stack[i]?.key
    if (key && !el.classList.contains('is-under')) scrolls.set(key, el.scrollTop)
  })
}

function restoreScrolls(): void {
  pageElements().forEach((el, i) => {
    const key = modal.stack[i]?.key
    const saved = key ? scrolls.get(key) : undefined
    if (saved !== undefined && !el.classList.contains('is-under')) el.scrollTop = saved
  })
}

function restore(el: HTMLElement | null): void {
  if (el && el.isConnected && el.getClientRects().length > 0) el.focus({ preventScroll: true })
}

watch(
  () => [modal.depth, modal.top?.key] as const,
  async ([now, key], [before, beforeKey]) => {
    saveScrolls()
    if (now === 0) {
      scrolls.clear()
      const target = opener
      opener = null
      pushedFrom.length = 0
      await nextTick()
      restore(target)
      return
    }
    if (before === 0) opener = deepActive()
    else if (now > before) pushedFrom.push(deepActive())
    await nextTick()
    if (now < before) restoreScrolls()
    if (now < before && before > 0) {
      const target = pushedFrom.pop() ?? null
      // 只把焦点还回弹窗里面的元素：一打开就推二级页时（例：[+ 导入] = 地图管理 + 二级页），记下的是弹窗外的按钮，还回去 Esc 就失灵了
      if (target && target.isConnected && target.getClientRects().length > 0 && cardEl.value?.contains(target)) restore(target)
      else focusInto()
      // 退回时上一页还没拆完，焦点可能落在正被拆掉的元素上：拆完若焦点不在弹窗里，再放回来（同下面换页的做法）
      setTimeout(() => {
        const active = deepActive()
        if (rootEl.value && modal.depth > 0 && (!active || !active.closest('.trpg-modal, .trpg-dice'))) focusInto()
      }, 200)
    } else if (now !== before || key !== beforeKey) {
      focusInto()
      // 从下拉菜单里选了项再换页时，菜单关闭的瞬间会把焦点带走（焦点陷阱 + 元素被移除）：关完后若焦点不在弹窗里，再放回来
      setTimeout(() => {
        const active = deepActive()
        if (rootEl.value && (!active || !active.closest('.trpg-modal, .trpg-dice'))) focusInto()
      }, 200)
    }
  },
)

/** 遮罩：点一下（没拖动）关当前弹窗；按住拖动仍是挪主窗口（UI 里的窗口拖动走同一个 pointerdown）。 */
let maskDown: { x: number; y: number } | null = null
function onMaskDown(event: PointerEvent): void {
  if (event.target !== event.currentTarget) return
  maskDown = modal.top?.closeOnMask && event.button === 0 ? { x: event.clientX, y: event.clientY } : null
  emit('drag', event)
}
function onMaskUp(event: PointerEvent): void {
  const down = maskDown
  maskDown = null
  if (!down || !modal.top?.closeOnMask || event.target !== event.currentTarget) return
  if (Math.hypot(event.clientX - down.x, event.clientY - down.y) < 5) modal.requestClose()
}
function onMaskCancel(): void { maskDown = null }

function onKeydown(event: KeyboardEvent): void {
  if (event.defaultPrevented) return // 里面的正文、单子已经收了这个键（笔记里的 Tab 缩进、Esc 退一层）
  if (event.key === 'Escape') {
    event.preventDefault()
    event.stopPropagation()
    modal.escape()
    return
  }
  if (event.key !== 'Tab') return
  // 一律由我们移动焦点：macOS 的 WebKit 默认不会让 Tab 停在按钮上，焦点会跑出弹窗
  event.preventDefault()
  const items = topFocusables()
  if (!items.length) return
  const active = deepActive()
  const index = active ? items.indexOf(active) : -1
  const next = event.shiftKey ? (index <= 0 ? items.length - 1 : index - 1) : index === -1 || index === items.length - 1 ? 0 : index + 1
  items[next].focus()
}
</script>

<template>
  <div ref="rootEl" class="trpg-modal-root">
    <div v-if="modal.isOpen" v-show="modal.visible" class="trpg-modal" :inert="under" :style="under ? { visibility: 'hidden' } : undefined" :data-variant="modal.variant" data-hush @pointerdown.self="onMaskDown" @pointerup.self="onMaskUp" @pointercancel.self="onMaskCancel" @keydown.capture="hush" @keydown.stop="onKeydown" @keyup.stop @keypress.stop>
      <section
        ref="cardEl"
        class="trpg-modal__card"
        @focusin="focusedIn"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="titleId"
        :data-sized="modal.variant !== 'confirm' && modal.top?.width ? 'true' : undefined"
        :data-fit="modal.top?.fit && modal.depth === 1 ? 'true' : undefined"
        :style="modal.variant !== 'confirm' && modal.top?.width ? { '--trpg-drawer-width': `${modal.top.width}px`, ...(modal.top.height ? { '--trpg-dlg-h': `${modal.top.height}px` } : {}) } : undefined"
        tabindex="-1"
      >
        <i class="trpg-sheet-grip" aria-hidden="true" />
        <header v-if="!modal.top?.bare" class="trpg-modal__head">
          <button v-if="modal.depth > 1" class="trpg-modal__back" type="button" :aria-label="`返回：${backLabel}`" @click="modal.pop()">
            <Icon name="caret-left" :size="16" /><span>{{ backLabel }}</span>
          </button>
          <h2 :id="titleId" class="trpg-modal__title">{{ modal.top?.title }}</h2>
          <component v-if="headerPage?.header" :is="headerPage.header" v-bind="headerPage.props" />
          <button class="trpg-icon-btn trpg-modal__close" type="button" aria-label="关闭" @click="modal.requestClose()">
            <Icon name="x" :size="18" />
          </button>
        </header>
        <TransitionGroup tag="div" name="trpg-page" class="trpg-modal__pages">
          <div
            v-for="(page, i) in modal.stack"
            :key="page.key"
            class="trpg-modal__page"
            :class="{ 'is-under': i < modal.depth - 1 }"
            :inert="i < modal.depth - 1"
            :aria-hidden="i < modal.depth - 1 ? 'true' : undefined"
          >
            <component :is="page.component" v-bind="page.props" />
          </div>
        </TransitionGroup>
      </section>
    </div>
  </div>
</template>
