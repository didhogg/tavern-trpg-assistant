<script setup lang="ts">
// 起名小页（新建 / 改名分类）：一个输入框 + [确定]；空名字不给确定。Enter 确定。
import { computed, ref } from 'vue'

const props = defineProps<{ label: string; initial?: string; hint?: string; confirmLabel?: string; maxlength?: number; onAnswer: (v: string | null) => void }>()
const text = ref(props.initial ?? '')
const ok = computed(() => !!text.value.trim())
</script>

<template>
  <div class="trpg-confirm" data-testid="asset-name-page">
    <label class="as-name"><span>{{ label }}</span><input v-model="text" type="text" :maxlength="maxlength ?? 40" data-autofocus data-testid="asset-name-input" @keydown.enter="ok && onAnswer(text.trim())"></label>
    <p v-if="hint" class="as-edit__hint">{{ hint }}</p>
    <div class="trpg-confirm__actions">
      <button class="trpg-btn" type="button" @click="onAnswer(null)">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="button" :disabled="!ok" data-testid="asset-name-ok" @click="onAnswer(text.trim())">{{ confirmLabel ?? '确定' }}</button>
    </div>
  </div>
</template>
