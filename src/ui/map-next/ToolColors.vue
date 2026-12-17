<script setup lang="ts">
// T2 底栏的颜色：一条浅胶囊里 6 个协调色点 + [自选] 小药丸（和类型药丸同一种样子；选完关闭取色器才算一步，不会拖一下记几十步撤销）。
// 选中 = 色点外一条细环（中间留 1px 缝，不撑大），没有粗外环；自选色生效时 [自选] 变成选中药丸并带一个当前色点。
import { computed } from 'vue'
const props = defineProps<{ palette: string[]; color: string }>()
const emit = defineEmits<{ pick: [patch: { color: string }] }>()
const custom = computed(() => !!props.color && !props.palette.some((c) => c.toLowerCase() === props.color))
</script>

<template>
  <span class="mn-dots" role="group" aria-label="颜色" data-testid="map-bench-colors"><button v-for="c in palette" :key="c" class="mn-dotbtn" :class="{ 'is-on': color === c.toLowerCase() }" type="button" :style="{ '--dot': c }" :title="c" :aria-label="`颜色 ${c}`" :aria-pressed="color === c.toLowerCase()" :data-testid="`map-bench-color-${c.slice(1).toLowerCase()}`" @click="emit('pick', { color: c })"><i /></button><label class="mn-colorpick" :class="{ 'is-on': custom }" title="自选颜色" data-testid="map-bench-color-custom"><i v-if="custom" class="mn-colorpick__dot" :style="{ '--dot': color }" />自选<input class="mn-colorpick__in" type="color" :value="color || '#8a3529'" aria-label="自选颜色" data-testid="map-bench-color-input" @change="emit('pick', { color: ($event.target as HTMLInputElement).value })" /></label></span>
</template>
