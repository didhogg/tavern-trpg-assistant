<script setup lang="ts">
import { computed, inject, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import type { AiSendMode } from '../../ai/settings'
import { useAiStore } from '../../stores/ai'
import { useToastStore } from '../../stores/toast'
import Icon from '../kit/Icon.vue'
import Segmented from '../kit/Segmented.vue'
import { openAiCenter } from './center'
import { SEND_MODE } from './labels'

/**
 * 眼睛的详细设置浮窗（执行文档 §6.3）：约 260px 贴着眼睛；触屏长按时从底部滑出（sheet）。
 * 透明遮罩盖住其余部分：点外面只关浮窗；Esc 关，焦点回到眼睛。
 *   送法四选一 → 提到才送时改触发词（只对单独一块）→ 手改过时「↺ 恢复自动」→ 看送出的纯文字 / 去 AI 中心。
 */
const props = defineProps<{ target: string | readonly string[]; name: string; anchor: HTMLElement | null; sheet: boolean }>()
const emit = defineEmits<{ close: [] }>()
const ai = useAiStore()
const toast = useToastStore()
const portalTarget = inject<HTMLElement | undefined>('portalTarget', undefined)
const panel = ref<HTMLElement | null>(null)
const pos = ref<{ left: number; top: number } | null>(null)

const node = computed(() => ai.look(props.target))
/** 单独一块（不是人、不是几块合起来）才能改触发词、看原文。 */
const block = computed(() => (typeof props.target === 'string' ? ai.view.blocks.find((b) => b.id === props.target) ?? null : null))
const mode = computed(() => (node.value?.mode && node.value.mode !== 'mixed' ? node.value.mode : node.value ? '' : 'off'))
const modeOptions = (['constant', 'mention', 'names', 'off'] as const).map((m) => ({ value: m, label: SEND_MODE[m].label }))
const tokens = computed(() => node.value?.tokens ?? 0)
const overridden = computed(() => !!node.value && (typeof node.value.overridden === 'number' ? node.value.overridden > 0 : node.value.overridden))
const manual = computed(() => ai.view.mode === 'manual')
const keys = computed(() => block.value?.keys ?? [])
const newKey = ref('')
const showText = ref(false)

function safely(run: () => void): void {
  try { run() } catch (error) {
    console.warn('[trpg-assistant] 眼睛设置没改成', error)
    toast.error(`没改成：${error instanceof Error ? error.message : String(error)}`)
  }
}
const setMode = (v: string | undefined): void => { if (v) safely(() => ai.set(props.target, { mode: v as AiSendMode })) }
function addKey(): void {
  const k = newKey.value.trim()
  if (!k || typeof props.target !== 'string') return
  safely(() => ai.set(props.target as string, { keys: [...keys.value, k] }))
  newKey.value = ''
}
const dropKey = (k: string): void => { if (typeof props.target === 'string') safely(() => ai.set(props.target as string, { keys: keys.value.filter((x) => x !== k) })) }
const autoKeys = (): void => { if (typeof props.target === 'string') safely(() => ai.set(props.target as string, { keys: null })) }
const reset = (): void => safely(() => ai.set(props.target, { reset: true }))
function center(): void {
  emit('close')
  openAiCenter('visibility')
}

function place(): void {
  if (props.sheet) { pos.value = null; return }
  const a = props.anchor?.getBoundingClientRect()
  const p = panel.value?.getBoundingClientRect()
  if (!a || !p) return
  const gap = 6
  const below = a.bottom + gap + p.height <= window.innerHeight - 8
  const top = below ? a.bottom + gap : Math.max(8, a.top - gap - p.height)
  const left = Math.min(Math.max(8, a.right - p.width), window.innerWidth - p.width - 8)
  pos.value = { left, top }
}
function onKey(e: KeyboardEvent): void {
  if (e.key !== 'Escape') return
  e.preventDefault()
  e.stopPropagation()
  emit('close')
}
onMounted(async () => {
  await nextTick()
  place()
  panel.value?.querySelector<HTMLElement>('button, input')?.focus({ preventScroll: true })
  window.addEventListener('resize', place)
  // 浮窗开着时 Esc 先归它（捕获阶段）：焦点不在浮窗里（点了会消失的按钮）也能关，也不会顺带关掉背后的弹窗
  window.addEventListener('keydown', onKey, true)
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', place)
  window.removeEventListener('keydown', onKey, true)
})
</script>

<template>
  <Teleport :to="portalTarget" :disabled="!portalTarget">
    <div class="ai-pop__veil" :data-sheet="sheet ? 'true' : undefined" @pointerdown.self.prevent="emit('close')" @contextmenu.prevent />
    <div
      ref="panel"
      class="ai-pop"
      :data-sheet="sheet ? 'true' : undefined"
      role="dialog"
      :aria-label="`${name} 的 AI 送法`"
      :style="pos ? { left: `${pos.left}px`, top: `${pos.top}px` } : undefined"
      data-testid="ai-eye-panel"
    >
      <div class="ai-pop__head">
        <span class="ai-pop__name">{{ name }}</span>
        <span v-if="tokens" class="ai-detail__tok">~{{ tokens.toLocaleString() }} tok</span>
      </div>
      <Segmented :model-value="mode" :options="modeOptions" label="AI 显示模式" @update:model-value="setMode" />
      <p v-if="node && node.mode === 'mixed'" class="ai-sub">几块的送法不一样；点一个就全部改成它。</p>
      <div v-if="block && block.mode === 'mention'" class="ai-pop__keys" data-testid="ai-eye-keys">
        <span class="ai-pop__label">触发词{{ block.ownKeys ? '（手改）' : '（自动）' }}</span>
        <span v-for="k in keys" :key="k" class="trpg-pill ai-key">
          {{ k }}<button v-if="block.ownKeys" class="ai-key__x" type="button" :aria-label="`去掉触发词「${k}」`" @click="dropKey(k)"><Icon name="x" :size="12" /></button>
        </span>
        <form class="ai-key__add" @submit.prevent="addKey">
          <input v-model="newKey" class="trpg-input" maxlength="40" placeholder="+ 加词" aria-label="加一个触发词" data-testid="ai-eye-key-input" />
        </form>
        <button v-if="block.ownKeys" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" @click="autoKeys">回到自动</button>
      </div>
      <div v-if="overridden && !manual" class="ai-pop__rule">
        <span class="ai-sub">规则：已手动微调</span>
        <button class="trpg-btn trpg-btn--small" type="button" data-testid="ai-eye-reset" @click="reset"><Icon name="arrow-counter-clockwise" :size="14" />恢复自动</button>
      </div>
      <pre v-if="showText && block?.text" class="ai-ctx__text">{{ block.title }}
{{ block.text }}</pre>
      <div class="ai-pop__foot">
        <button v-if="block?.text" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :aria-expanded="showText" @click="showText = !showText">{{ showText ? '收起纯文字' : '查看送出纯文字' }}</button>
        <button class="trpg-btn trpg-btn--small" type="button" @click="center">AI 中心<Icon name="caret-right" :size="14" /></button>
      </div>
    </div>
  </Teleport>
</template>
