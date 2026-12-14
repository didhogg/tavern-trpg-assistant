<script setup lang="ts">
// 起个名字（拆成独立地图等）：一个输入框 + 确定。
import { ref } from 'vue'
const props = defineProps<{ message: string; initial: string; confirmLabel: string; answer: (v: string | null) => void }>()
const text = ref(props.initial)
const ok = () => { if (text.value.trim()) props.answer(text.value.trim()) }
</script>

<template>
  <div class="map-form" data-testid="map-name-page">
    <label class="map-form__row"><span class="map-form__label">{{ message }}</span><input v-model="text" class="map-input" type="text" maxlength="80" data-testid="map-name-input" @keydown.enter.prevent="ok"></label>
    <div class="map-actions">
      <button class="trpg-btn" type="button" @click="answer(null)">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="button" :disabled="!text.trim()" data-testid="map-name-ok" @click="ok">{{ confirmLabel }}</button>
    </div>
  </div>
</template>
