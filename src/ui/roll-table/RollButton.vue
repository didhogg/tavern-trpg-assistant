<script setup lang="ts">
// 一张表只有这一个掷的按钮，在左上角那一格里。表窄于 360 时只写「骰 1d6」。
import Icon from '../kit/Icon.vue'

defineProps<{ formula: string; disabled?: boolean }>()
defineEmits<{ roll: [] }>()
</script>

<template>
  <button class="trt-roll" type="button" :disabled="disabled" title="掷这张表" :aria-label="`掷这张表 ${formula}`" data-testid="roll-header" @click.stop="$emit('roll')"><Icon name="dice-five" :size="13" /><span><span class="trt-roll__say">掷 </span>{{ formula }}</span></button>
</template>
