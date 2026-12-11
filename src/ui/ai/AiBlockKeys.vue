<script setup lang="ts">
import { computed, ref } from 'vue'
import { useAiStore } from '../../stores/ai'
import { useToastStore } from '../../stores/toast'
import Icon from '../kit/Icon.vue'

/**
 * 一块的触发词（提到才送时；眼睛浮窗与书籍管理器共用）：自动生成的照列，点 ✕ = 进「不当触发词」名单（P11-2 ②）；加一个词 = 改成手改；手改的可删、可「回到自动」。
 * 只对单独一块：词从 ai.view 的块读（后端给），写走 ai.set(id, { keys })。
 */
const props = defineProps<{ id: string }>()
const ai = useAiStore()
const toast = useToastStore()
const block = computed(() => ai.view.blocks.find((b) => b.id === props.id) ?? null)
const keys = computed(() => block.value?.keys ?? [])
const newKey = ref('')
const keyInput = ref<HTMLInputElement | null>(null)
/** 点 ✕ 后那颗按钮会消失：焦点回到加词框，不让焦点掉出浮窗。 */
const refocus = (): void => { keyInput.value?.focus() }

function safely(run: () => void): void {
  try { run() } catch (error) {
    console.warn('[trpg-assistant] 触发词没改成', error)
    toast.error(`没改成：${error instanceof Error ? error.message : String(error)}`)
  }
}
function addKey(): void {
  const k = newKey.value.trim()
  if (!k) return
  safely(() => ai.set(props.id, { keys: [...keys.value, k] }))
  newKey.value = ''
}
const dropKey = (k: string): void => { safely(() => ai.set(props.id, { keys: keys.value.filter((x) => x !== k) })); refocus() }
const autoKeys = (): void => safely(() => ai.set(props.id, { keys: null }))
/** 自动的词点 ✕ = 以后所有块都不自动拿它当触发词（进「不当触发词」名单，通道与偏好里可拿掉）。 */
function banKey(k: string): void {
  safely(() => {
    ai.banKey(k)
    toast.push('undo', `以后不再自动拿「${k}」当触发词（「通道与偏好」里也能拿掉）`, () => ai.unbanKey(k))
  })
  refocus()
}
</script>

<template>
  <div v-if="block && block.mode === 'mention'" class="ai-pop__keys" data-testid="ai-eye-keys">
    <span class="ai-pop__label">触发词{{ block.ownKeys ? '（手改）' : '（自动）' }}</span>
    <span v-for="k in keys" :key="k" class="trpg-pill ai-key">
      {{ k }}<button v-if="block.ownKeys" class="ai-key__x" type="button" :aria-label="`去掉触发词「${k}」`" @click="dropKey(k)"><Icon name="x" :size="12" /></button><button v-else class="ai-key__x" type="button" :title="`以后不拿「${k}」当触发词`" :aria-label="`以后不拿「${k}」当触发词`" data-testid="ai-eye-key-ban" @click="banKey(k)"><Icon name="x" :size="12" /></button>
    </span>
    <form class="ai-key__add" @submit.prevent="addKey">
      <input ref="keyInput" v-model="newKey" class="trpg-input" maxlength="40" placeholder="+ 加词" aria-label="加一个触发词" data-testid="ai-eye-key-input" />
    </form>
    <button v-if="block.ownKeys" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" @click="autoKeys">回到自动</button>
  </div>
</template>
