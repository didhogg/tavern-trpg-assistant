<script setup lang="ts">
import { HoverCardContent, HoverCardPortal, HoverCardRoot, HoverCardTrigger } from 'reka-ui'
import { inject, ref } from 'vue'
import Icon from './Icon.vue'

/**
 * 圆圈小问号 `(?)` 互动说明浮窗（基于 Reka UI HoverCard，挂载于 Shadow DOM portal）：
 * 鼠标移入问号打开；移入浮窗本体不消失且可上下滚动；移开自动收起；触屏点击可切换开关。
 */
defineProps<{
  title: string
  lines: string[]
  label?: string
  testId?: string
}>()

const open = ref(false)
const portalTarget = inject<HTMLElement | undefined>('portalTarget', undefined)
</script>

<template>
  <HoverCardRoot v-model:open="open" :open-delay="120" :close-delay="240">
    <HoverCardTrigger as-child>
      <button
        type="button"
        class="trpg-help-btn"
        :aria-label="label || `${title} 说明`"
        :aria-expanded="open"
        :data-testid="testId"
        @click.stop="open = !open"
        @pointerdown.stop
      >
        <Icon name="question" :size="14" />
      </button>
    </HoverCardTrigger>
    <HoverCardPortal :to="portalTarget" :disabled="!portalTarget">
      <HoverCardContent class="trpg-help-card" side="top" align="end" :side-offset="6" :collision-padding="10">
        <div class="trpg-help-card__title">{{ title }}</div>
        <div class="trpg-help-card__body">
          <p v-for="(line, i) in lines" :key="i">{{ line }}</p>
        </div>
      </HoverCardContent>
    </HoverCardPortal>
  </HoverCardRoot>
</template>
