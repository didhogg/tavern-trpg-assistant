<script setup lang="ts">
// 「调整值」输入框（驾驶员 12-06）：外观同数字框（「不填」占位 · 右边上下步进 · 聚焦金边），但官方这些字段是公式，
// 所以仍可直接敲公式（1d4、@abilities.int.mod）；步进只在空或整数时用，一次 ±1。
import { computed } from 'vue'
import Icon from '../kit/Icon.vue'

defineProps<{ id?: string; disabled?: boolean; label?: string }>()
const model = defineModel<string>({ default: '' })
const text = computed(() => String(model.value ?? '').trim())
const steppable = computed(() => text.value === '' || /^[+-]?\d+$/.test(text.value))
function bump(delta: number): void { model.value = String((text.value === '' ? 0 : Number(text.value)) + delta) }
</script>

<template>
  <span class="pf-adjust" :data-disabled="disabled || undefined">
    <input :id="id" v-model="model" class="trpg-input pf-adjust-in" placeholder="不填" autocomplete="off" :disabled="disabled" :aria-label="label" @keydown.up.prevent="steppable && !disabled && bump(1)" @keydown.down.prevent="steppable && !disabled && bump(-1)">
    <span class="pf-adjust-step">
      <button type="button" tabindex="-1" :disabled="disabled || !steppable" :aria-label="`${label ?? ''}加一`" :title="steppable ? '加一' : '写的是公式，不能步进'" @click="bump(1)"><Icon name="caret-up" :size="10" /></button>
      <button type="button" tabindex="-1" :disabled="disabled || !steppable" :aria-label="`${label ?? ''}减一`" :title="steppable ? '减一' : '写的是公式，不能步进'" @click="bump(-1)"><Icon name="caret-down" :size="10" /></button>
    </span>
  </span>
</template>
