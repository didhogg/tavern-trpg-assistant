<script setup lang="ts">
// 笔记里的一块资料表：认出是哪张表，编辑时的排、筛、列交回去存进这一块（行的内容不进正文）。
import { computed } from 'vue'
import { readTableBlock, type TableBlock } from '../../../core/map/note-table'
import DataTable, { type Settings } from './DataTable.vue'
import { sourceModel, type RowRef } from './model'

const props = defineProps<{ data: Record<string, unknown>; editing: boolean; zoomable?: boolean }>()
const emit = defineEmits<{ save: [data: Record<string, unknown>]; remove: []; open: [ref: RowRef, name: string]; zoom: [] }>()
const block = computed<TableBlock | null>(() => readTableBlock(props.data))
const model = computed(() => (block.value ? sourceModel({ source: block.value.source, item: block.value.item }) : null))
const saved = computed<Settings>(() => { const b = block.value; return b ? { ...(b.cols ? { cols: b.cols } : {}), ...(b.filter ? { filter: b.filter } : {}), ...(b.sort ? { sort: b.sort } : {}) } : {} })
function save(s: Settings): void { const b = block.value; if (b) emit('save', { type: 'trpgTable', source: b.source, item: b.item, ...s }) }
</script>

<template>
  <DataTable v-if="model" :key="`${block!.source}/${block!.item}`" :model="model" :editing="editing" :saved="saved" :zoomable="zoomable" removable @zoom="emit('zoom')" @save="save" @remove="emit('remove')" @open="(r, n) => emit('open', r, n)" />
  <p v-else class="trt-fail">这一块认不出是哪张表</p>
</template>
