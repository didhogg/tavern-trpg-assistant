<script setup lang="ts">
import { computed } from 'vue'
import type { AiViewBlock, AiViewNode } from '../../ai/view'
import { useAiStore } from '../../stores/ai'
import { useToastStore } from '../../stores/toast'
import HoverTip from '../kit/HoverTip.vue'
import Icon from '../kit/Icon.vue'
import { eyeLook, eyeTip } from './labels'
import { useAiPrefs } from './prefs'

/**
 * 眼睛（执行文档 §6.2 / §6.3）：一个节点或一块的送法开关。T5 先做单击（可见 ↔ 不送，恢复上次的送法）；
 * ⌘ / Ctrl + 点击、右键、长按的详细设置在 T6 接到这同一个组件上。
 */
const props = defineProps<{ target: AiViewNode | AiViewBlock; name: string }>()
const ai = useAiStore()
const toast = useToastStore()
const prefs = useAiPrefs()

const isNode = (t: AiViewNode | AiViewBlock): t is AiViewNode => 'check' in t
const look = computed(() => {
  const t = props.target
  return isNode(t)
    ? eyeLook({ mode: t.mode, check: t.check, triggered: t.triggered > 0, squeezed: t.squeezed > 0, overridden: t.overridden > 0 })
    : eyeLook({ mode: t.mode, triggered: t.status === 'triggered', squeezed: t.status === 'squeezed', overridden: t.overridden })
})
const tip = computed(() => {
  const t = props.target
  return isNode(t)
    ? eyeTip({ mode: t.mode, check: t.check, tokens: t.tokens, triggered: t.triggered, squeezed: t.squeezed, overridden: t.overridden })
    : eyeTip({ mode: t.mode, status: t.status, tokens: t.tokens, overridden: t.overridden ? 1 : 0 })
})
const shown = computed(() => (isNode(props.target) ? props.target.check === 'on' || props.target.check === 'mixed' : props.target.mode !== 'off'))

function click(): void {
  try { ai.flip(props.target.id, prefs.defaultLit) } catch (error) {
    console.warn('[trpg-assistant] 眼睛开关没改成', error)
    toast.error(`没改成：${error instanceof Error ? error.message : String(error)}`)
  }
}
</script>

<template>
  <HoverTip :lines="tip">
    <button
      class="ai-eye"
      type="button"
      :data-shape="look.shape"
      :data-tone="look.tone"
      :data-lit="look.lit ? 'true' : undefined"
      :aria-pressed="shown"
      :aria-label="`${name}：${tip[0]}，点一下${shown ? '改成不送' : '开启'}`"
      data-testid="ai-eye"
      @click.stop="click"
    >
      <Icon :name="look.shape === 'slash' ? 'eye-slash' : 'eye'" :size="18" />
      <span v-if="look.shape === 'spark'" class="ai-eye__spark" aria-hidden="true"><Icon name="sparkle" :size="10" /></span>
      <span v-if="look.dot" class="ai-eye__dot" aria-hidden="true" />
      <span v-if="look.alert" class="ai-eye__alert" aria-hidden="true">!</span>
    </button>
  </HoverTip>
</template>
