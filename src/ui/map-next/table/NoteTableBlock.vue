<script setup lang="ts">
// 笔记里的一块资料表：认出是哪张表，编辑时的排、筛、列交回去存进这一块（行的内容不进正文）。只指着一行的画成数据行块。
import { computed } from 'vue'
import { readRowBlock, readTableBlock, type TableBlock } from '../../../core/map/note-table'
import DataTable, { type Settings } from './DataTable.vue'
import RowBlock from './RowBlock.vue'
import { sourceModel, type RowRef } from './model'

const props = defineProps<{ data: Record<string, unknown>; editing: boolean; zoomable?: boolean }>()
const emit = defineEmits<{ save: [data: Record<string, unknown>]; remove: []; open: [ref: RowRef, name: string]; zoom: [] }>()
const block = computed<TableBlock | null>(() => readTableBlock(props.data)), line = computed(() => readRowBlock(props.data))
const model = computed(() => (block.value ? sourceModel({ source: block.value.source, item: block.value.item }) : null))
const saved = computed<Settings>(() => { const b = block.value; return b ? { ...(b.cols ? { cols: b.cols } : {}), ...(b.filter ? { filter: b.filter } : {}), ...(b.sort ? { sort: b.sort } : {}) } : {} })
function save(s: Settings): void { const b = block.value; if (b) emit('save', { type: 'trpgTable', source: b.source, item: b.item, ...s }) }
</script>

<template>
  <RowBlock v-if="line" :key="`${line.source}/${line.item}/${line.id}`" :block="line" />
  <DataTable v-else-if="model" :key="`${block!.source}/${block!.item}`" :model="model" :editing="editing" :saved="saved" :zoomable="zoomable" removable @zoom="emit('zoom')" @save="save" @remove="emit('remove')" @open="(r, n) => emit('open', r, n)" />
  <p v-else class="trt-fail">这一块认不出是哪张表</p>
</template>
