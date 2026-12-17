<script setup lang="ts">
// D03-0 半成品保护确认页（设计 D03、D03-M3 第 6 条）：严格双键。右键（主钮）= 继续编辑；Esc / ✕ / 遮罩 = 继续编辑，画布原样不动。
import Icon from '../kit/Icon.vue'

defineProps<{ message: string; discardLabel: string; keepLabel: string; onAnswer: (v: 'keep' | 'discard') => void }>()
</script>

<template>
  <div class="trpg-confirm mn-protect" data-testid="map-tool-protect">
    <p class="trpg-confirm__message"><Icon name="warning" :size="16" />{{ message }}</p>
    <div class="trpg-confirm__actions">
      <button class="trpg-btn" type="button" data-testid="map-tool-protect-discard" @click="onAnswer('discard')">{{ discardLabel }}</button>
      <button class="trpg-btn trpg-btn--primary" type="button" data-autofocus data-testid="map-tool-protect-keep" @click="onAnswer('keep')">{{ keepLabel }}</button>
    </div>
  </div>
</template>
