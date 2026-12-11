<script setup lang="ts">
import { inject, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useAiStore } from '../../stores/ai'
import { useToastStore } from '../../stores/toast'
import { bookConfirm } from './book-confirm'

/**
 * 整章 / 整本常驻前的轻确认气泡（执行文档 §6.7 第 5 条）：贴着点的那颗眼睛；点外面或 Esc = 取消。
 *   本章约 4,600 token，确定整章常驻？ [整章常驻] [改为各小节提到才送] [取消]
 */
const ai = useAiStore()
const toast = useToastStore()
const portalTarget = inject<HTMLElement | undefined>('portalTarget', undefined)
const box = ref<HTMLElement | null>(null)
const pos = ref<{ left: number; top: number } | null>(null)

function place(): void {
  const a = bookConfirm.value?.anchor?.getBoundingClientRect()
  const p = box.value?.getBoundingClientRect()
  if (!a || !p || !a.width) { pos.value = { left: Math.max(8, (window.innerWidth - (p?.width ?? 300)) / 2), top: Math.max(8, (window.innerHeight - (p?.height ?? 120)) / 2) }; return }
  const below = a.bottom + 6 + p.height <= window.innerHeight - 8
  pos.value = {
    left: Math.min(Math.max(8, a.right - p.width), window.innerWidth - p.width - 8),
    top: below ? a.bottom + 6 : Math.max(8, a.top - 6 - p.height),
  }
}
function close(): void {
  const anchor = bookConfirm.value?.anchor
  bookConfirm.value = null
  anchor?.focus({ preventScroll: true })
}
function pick(mode: 'constant' | 'mention'): void {
  const s = bookConfirm.value
  if (!s) return
  try { ai.set(s.target, { mode }) } catch (error) {
    console.warn('[trpg-assistant] 书的送法没改成', error)
    toast.error(`没改成：${error instanceof Error ? error.message : String(error)}`)
  }
  close()
}
function onKey(e: KeyboardEvent): void {
  if (e.key !== 'Escape' || !bookConfirm.value) return
  e.preventDefault()
  e.stopPropagation()
  close()
}
watch(bookConfirm, async (s) => {
  window.removeEventListener('keydown', onKey, true)
  window.removeEventListener('resize', place)
  if (!s) return
  pos.value = null
  await nextTick()
  place()
  box.value?.querySelector<HTMLElement>('button')?.focus({ preventScroll: true })
  window.addEventListener('keydown', onKey, true)
  window.addEventListener('resize', place)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey, true)
  window.removeEventListener('resize', place)
})
</script>

<template>
  <Teleport v-if="bookConfirm" :to="portalTarget" :disabled="!portalTarget">
    <div class="ai-pop__veil" @pointerdown.self.prevent="close" @contextmenu.prevent />
    <div
      ref="box"
      class="ai-pop ai-confirm"
      role="alertdialog"
      :aria-label="`确认整${bookConfirm.scope === '章' ? '章' : '本'}常驻`"
      :style="pos ? { left: `${pos.left}px`, top: `${pos.top}px` } : { visibility: 'hidden' }"
      data-testid="ai-book-confirm"
    >
      <p class="ai-confirm__q">
        {{ bookConfirm.scope === '章' ? '本章' : '这本书' }}约 {{ bookConfirm.tokens.toLocaleString() }} token，确定整{{ bookConfirm.scope === '章' ? '章' : '本' }}常驻？
      </p>
      <p class="ai-sub">{{ bookConfirm.name }}</p>
      <div class="ai-confirm__act">
        <button class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" data-testid="ai-book-confirm-constant" @click="pick('constant')">整{{ bookConfirm.scope === '章' ? '章' : '本' }}常驻</button>
        <button class="trpg-btn trpg-btn--small" type="button" data-testid="ai-book-confirm-mention" @click="pick('mention')">改为各小节提到才送</button>
        <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" @click="close">取消</button>
      </div>
    </div>
  </Teleport>
</template>
