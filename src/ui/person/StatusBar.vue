<script setup lang="ts">
// 状态栏（P8-6A，页头与效果页同一个组件，以后棋子也用它）：一项一个药丸，一个样。
// 页头固定一行左右滑动（驾驶员 2026-12-28）；效果页 wrap = 换行全部列出，力竭带加减。
import type { ActiveRow, StatusSource } from '../../core/status'
import ShellRail from './ShellRail.vue'
import StatusPill from './StatusPill.vue'

defineProps<{ rows: ActiveRow[]; readonly?: boolean; busy?: boolean; wrap?: boolean; about: (row: ActiveRow) => string; canSee: (s: StatusSource) => boolean }>()
const emit = defineEmits<{ dismiss: [row: ActiveRow]; level: [row: ActiveRow, value: number]; see: [source: StatusSource] }>()
</script>

<template>
  <component :is="wrap ? 'div' : ShellRail" v-bind="wrap ? {} : { label: '状态', wheel: true }" class="ps-status" :data-wrap="wrap || undefined" data-testid="ps-shell-status">
    <span v-if="!rows.length" class="ps-shell-empty">无</span>
    <StatusPill
      v-for="row in rows" :key="row.key" :row="row" :readonly="readonly" :busy="busy" :stepper="wrap" :about="about(row)" :can-see="canSee"
      @dismiss="emit('dismiss', row)" @level="(v: number) => emit('level', row, v)" @see="(s: StatusSource) => emit('see', s)" />
    <template v-if="!wrap" #end><slot name="end" /></template>
  </component>
</template>
