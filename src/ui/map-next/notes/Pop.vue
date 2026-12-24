<script setup lang="ts">
// 从正文、工具条上弹出来的单子和小窗，共用这一个壳（稿 §5.4.3～§5.4.5）：贴着给的那一块放，放不下就换到另一边；点外面、Esc 收起。
//   画在弹窗外面那一层（不被窗口裁掉），所以按键在这里就拦住，不漏给酒馆；焦点默认留在正文里（按下时不抢），小窗里有框要填时由内容自己拿焦点。
import { computed, inject, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { useUiStore } from '../../../stores/ui'
import { hush } from '../../kit/hush-keys'
import { pushLayer } from './layers'

const props = withDefaults(defineProps<{ /** 贴着谁（屏幕上的位置）。每次重排都重新问。 */ at: () => DOMRect | null; side?: 'below' | 'above'; align?: 'start' | 'center'; label: string; role?: 'menu' | 'dialog' | 'toolbar'; /** 不当成一层（选字浮条：Esc 先取消选中，不先收它）。 */ loose?: boolean; /** 不出这一块（浮条不伸到窗口外面，也不盖住工具条）。 */ within?: () => DOMRect | null; /** 贴着的那一块自己会变大变小时（资料画好了、图读进来了），给它本身，好跟着重新摆。 */ follow?: () => HTMLElement | null }>(), { side: 'below', align: 'start', role: 'menu' })
const emit = defineEmits<{ close: [] }>()
const phone = computed(() => useUiStore().layout === 'narrow')
const portal = inject<HTMLElement | undefined>('portalTarget', undefined)
const el = ref<HTMLElement | null>(null)
/** 摆好位置以前先透明着（不能用 visibility：藏着的框拿不到焦点）。 */
const style = ref<Record<string, string>>({ opacity: '0' })
const GAP = 4, EDGE = 8

function place(): void {
  const r = props.at(), me = el.value
  if (!r || !me) { if (!r) emit('close'); return }
  const vv = window.visualViewport, W = vv?.width ?? innerWidth, H = vv?.height ?? innerHeight, X = vv?.offsetLeft ?? 0, Y = vv?.offsetTop ?? 0
  const box = props.within?.(), roof = Math.max(Y, box?.top ?? Y), floor = Math.min(Y + H, box ? Math.max(box.bottom, box.top + 60) : Y + H)
  const w = me.offsetWidth, h = me.scrollHeight + 2, below = (props.side === 'above' ? floor : Y + H) - r.bottom - GAP - EDGE, above = r.top - (props.side === 'above' ? roof : Y) - GAP - (props.side === 'above' ? 0 : EDGE)
  const up = props.side === 'above' ? above >= h || below < h : h > below && above > below
  const min = Math.max(X, box?.left ?? 0) + EDGE, max = Math.min(X + W, box?.right ?? Infinity) - w - EDGE
  // 上下都放不下（贴着的那块比看得见的地方还高）：停在上沿，横着摆到正中间，左右两头的字都露得出来
  const pinned = props.side === 'above' && above < h && below < h
  const left = Math.max(X + EDGE, Math.min(Math.max(min, props.align === 'center' || pinned ? r.left + r.width / 2 - w / 2 : r.left), max))
  const room = Math.max(120, up ? above : below)
  // 贴着的那一块比看得见的地方还高：浮条停在看得见的上沿
  const top = props.side === 'above' ? Math.max(roof + GAP, up ? r.top - GAP - h : r.bottom + GAP) : up ? r.top - GAP - Math.min(h, room) : r.bottom + GAP
  style.value = { left: `${Math.round(left)}px`, top: `${Math.round(top)}px`, maxHeight: `${Math.round(room)}px` }
}
defineExpose({ place, el })
let off: (() => void) | undefined, watcher: ResizeObserver | undefined, root: Node | undefined
/** 点在外面就收。弹出它的那个按钮自己管开关，不在这里抢（data-pop-owner）。 */
function outside(e: Event): void { if (!e.composedPath().some((x) => x === el.value || (x instanceof HTMLElement && (x.dataset.popOwner !== undefined || x.classList.contains('nw-pop'))))) emit('close') }
function scrolled(e: Event): void { if (!(e.target instanceof Node && el.value?.contains(e.target))) place() }
onMounted(() => {
  if (!props.loose) off = pushLayer(() => emit('close'))
  root = el.value?.getRootNode()
  root?.addEventListener('pointerdown', outside, true)
  document.addEventListener('pointerdown', outsidePage, true)
  root?.addEventListener('scroll', scrolled, true)
  window.addEventListener('resize', place)
  window.visualViewport?.addEventListener('resize', place)
  if (el.value) { watcher = new ResizeObserver(() => requestAnimationFrame(() => { if (el.value) place() })); watcher.observe(el.value); const f = props.follow?.(); if (f) watcher.observe(f) }
  void nextTick(place)
})
/** 点到插件外面（酒馆的页面上）。 */
function outsidePage(e: Event): void { if (root instanceof ShadowRoot && !e.composedPath().includes(root)) emit('close') }
onBeforeUnmount(() => {
  off?.(); watcher?.disconnect()
  root?.removeEventListener('pointerdown', outside, true); document.removeEventListener('pointerdown', outsidePage, true); root?.removeEventListener('scroll', scrolled, true)
  window.removeEventListener('resize', place); window.visualViewport?.removeEventListener('resize', place)
})
/** 按着单子里的字不抢正文的焦点；要填的框照常能点。 */
function keepFocus(e: PointerEvent | MouseEvent): void { if (!(e.target as HTMLElement).closest('input, textarea, select, [data-focus]')) e.preventDefault() }
function key(e: KeyboardEvent): void { hush(e); e.stopPropagation(); if (e.key === 'Escape' && !e.isComposing) { e.preventDefault(); emit('close') } }
</script>

<template>
  <Teleport :to="portal" :disabled="!portal">
    <div ref="el" class="nw-pop" :data-phone="phone" :role="role" :aria-label="label" :style="style" @mousedown="keepFocus" data-hush @keydown="key" @keyup.stop @keypress.stop>
      <slot />
    </div>
  </Teleport>
</template>
