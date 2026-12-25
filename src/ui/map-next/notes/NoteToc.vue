<script setup lang="ts">
// 目录那一栏（稿 §5.4.16）：和全插件同一种树，默认全部展开，有下级的才有箭头。
import { computed, ref, watch } from 'vue'
import Icon from '../../kit/Icon.vue'
import TreeView from '../../kit/tree/TreeView.vue'
import { freshFolds, useFolds } from '../../kit/tree/folds'
import type { TreeApi, TreeRow } from '../../kit/tree/types'
import type { TocItem } from './outline'

const props = defineProps<{ items: readonly TocItem[]; current: string }>()
const emit = defineEmits<{ jump: [key: string] }>()
type Row = TreeRow & { secret: boolean }
const folds = ref(freshFolds()), tree = ref<TreeApi | null>(null)
const state = useFolds(folds, { query: ref(''), first: () => true, all: () => props.items.filter((x) => x.kids).map((x) => x.key), stay: () => [] })
const rows = computed((): Row[] => {
  const out: Row[] = [], path: string[] = []
  /** 收起来的那一层：它下面的都不画。 */
  let shut = Infinity
  for (const x of props.items) {
    path.length = x.depth; path[x.depth] = x.name
    if (x.depth > shut) { if (x.key === props.current) { const up = out.at(-1); if (up) up.current = true } continue }
    const open = x.kids ? state.isOpen(x.key) : undefined
    shut = open === false ? x.depth : Infinity
    out.push({ key: x.key, kind: 'head', depth: x.depth, name: x.name, path: path.join(' › '), secret: x.secret, ...(open === undefined ? {} : { open }), ...(x.key === props.current ? { current: true } : {}) })
  }
  return out
})
// 正看到的那一节跟着正文滚进目录里
watch(() => props.current, (key) => { if (rows.value.some((r) => r.key === key)) tree.value?.reveal(key, false) })
</script>

<template>
  <nav class="nw-toc trpg-toc" aria-label="目录" data-testid="note-toc">
    <TreeView ref="tree" :rows="rows" label="目录" testid="note-toc-tree" @open="(r) => emit('jump', r.key)" @toggle="(r) => state.setOpen(r.key, !r.open)">
      <template #mark="{ row }"><Icon v-if="row.secret" name="lock" :size="12" class="nw-toc__lock" aria-label="秘密" /></template>
    </TreeView>
  </nav>
</template>
