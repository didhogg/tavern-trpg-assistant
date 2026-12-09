<script setup lang="ts">
import { computed } from 'vue'
import { DIE_SHAPES, resolveDieShape } from './die-shapes'

/**
 * 开源多切面骰子 SVG（Foundry dnd5e MIT 几何 + 主题色阶着色）：
 * 自动适配暖纸浅/深色主题并在正中清晰显示面数或掷出点数。
 */
const props = defineProps<{ sides: number; value?: number | string; special?: 'coin' | 'fate' }>()

const shape = computed(() => DIE_SHAPES[resolveDieShape(props.sides, props.special)])
const text = computed(() => (props.value === undefined ? '' : String(props.value)))
const fontSize = computed(() => {
  const len = text.value.length
  const factor = len >= 3 ? 0.72 : len === 2 ? 0.88 : 1
  return Math.round(shape.value.baseFont * factor)
})
</script>

<template>
  <svg class="trpg-die" :viewBox="shape.viewBox" aria-hidden="true" focusable="false">
    <component
      :is="f.tag"
      v-for="(f, i) in shape.facets"
      :key="i"
      v-bind="f.attrs"
      :class="`trpg-die__f--${f.shade ?? 'mid'}`"
    />
    <text
      v-if="text"
      class="trpg-die__num"
      :x="shape.textX"
      :y="shape.textY"
      :font-size="fontSize"
      text-anchor="middle"
      dominant-baseline="central"
    >
{{ text }}
</text>
  </svg>
</template>
