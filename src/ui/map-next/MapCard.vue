<script setup lang="ts">
// 居中羊皮纸起手卡（设计 D04）：同一款外观给「新建空白地图」「新建战役」「打开存档」和静默提示卡用。
// static = 只显示的静默卡（不可点、无按钮感）。
import Icon from '../kit/Icon.vue'

defineProps<{ icon: string; title: string; sub: string; disabled?: boolean; reason?: string; static?: boolean; testid?: string }>()
defineEmits<{ pick: [] }>()
</script>

<template>
  <div v-if="static" class="mn-card is-static" :data-testid="testid">
    <Icon :name="icon" :size="24" /><strong>{{ title }}</strong><span>{{ sub }}</span>
  </div>
  <button v-else class="mn-card" type="button" :disabled="disabled" :title="disabled ? reason : undefined" :data-testid="testid" @click="$emit('pick')">
    <Icon :name="icon" :size="24" /><strong>{{ title }}</strong><span>{{ sub }}</span>
  </button>
</template>
