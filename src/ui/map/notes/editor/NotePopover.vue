<script setup lang="ts">
// 写作框的轻浮层（骨架 §7.8.4-3）：骰式 / 检定小气泡、「/」插入菜单。走全站顶层（portalTarget，同下拉菜单），盖在按钮或光标下方，绝不把正文往下顶。
// 锚点 = 写作框里一个看不见的小点，放在光标 / 按钮的位置（at = 相对写作框左上角）。
import { inject } from 'vue'
import { PopoverAnchor, PopoverContent, PopoverPortal, PopoverRoot } from 'reka-ui'

defineProps<{ open: boolean; at: { left: number; top: number; height: number } | null; label: string }>()
const emit = defineEmits<{ close: [] }>()
const portalTarget = inject<HTMLElement | undefined>('portalTarget', undefined)
/**
 * 气泡里的下拉（检定种类 / 属性）弹在顶层别处：点它们、焦点进它们不算「到浮层外面」。
 * 界面在 Shadow DOM 里：弹层组件拿到的事件目标是宿主，真目标要自己在事件发生时记下（按下的元素）/ 从 shadowRoot 取（得到焦点的元素）。
 */
let lastDown: Element | null = null
if (typeof window !== 'undefined') window.addEventListener('pointerdown', (e) => { const t = e.composedPath()[0]; lastDown = t instanceof Element ? t : null }, true)
function deepActive(): Element | null { let a: Element | null = document.activeElement; while (a?.shadowRoot?.activeElement) a = a.shadowRoot.activeElement; return a }
const INSIDE = '.trpg-select-content, .trpg-dropdown, .map-note-pop'
function keepOpen(e: Event): void {
  const t = e.type.includes('focus') ? deepActive() : lastDown
  if (t?.closest(INSIDE)) e.preventDefault()
}
</script>

<template>
  <PopoverRoot :open="open && !!at" @update:open="(v) => { if (!v) emit('close') }">
    <PopoverAnchor as-child>
      <span class="map-note-pop__anchor" :style="at ? { left: `${at.left}px`, top: `${at.top}px`, height: `${at.height}px` } : undefined" aria-hidden="true" />
    </PopoverAnchor>
    <PopoverPortal :to="portalTarget">
      <PopoverContent class="trpg-popover map-note-pop" side="bottom" align="start" :side-offset="4" :collision-padding="8" :aria-label="label" @close-auto-focus.prevent @interact-outside="keepOpen">
        <slot />
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>
