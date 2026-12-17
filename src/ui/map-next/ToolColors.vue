<script setup lang="ts">
// T2 底栏的颜色：6 个协调色点 + [自选] 取色钮（选完关闭取色器才算一步，不会拖一下记几十步撤销）。
defineProps<{ palette: string[]; color: string }>()
const emit = defineEmits<{ pick: [patch: { color: string }] }>()
</script>

<template>
  <span class="mn-dots" role="group" aria-label="颜色" data-testid="map-bench-colors"><button v-for="c in palette" :key="c" class="mn-dotbtn" :class="{ 'is-on': color === c.toLowerCase() }" type="button" :style="{ '--dot': c }" :title="c" :aria-label="`颜色 ${c}`" :aria-pressed="color === c.toLowerCase()" :data-testid="`map-bench-color-${c.slice(1).toLowerCase()}`" @click="emit('pick', { color: c })"><i /></button></span>
  <label class="mn-pod mn-pod--tool mn-colorpick" :class="{ 'is-on': !!color && !palette.some((c) => c.toLowerCase() === color) }" title="自选颜色" data-testid="map-bench-color-custom">自选<input class="mn-colorpick__in" type="color" :value="color || '#8a3529'" aria-label="自选颜色" data-testid="map-bench-color-input" @change="emit('pick', { color: ($event.target as HTMLInputElement).value })" /></label>
</template>
