<script setup lang="ts">
// 选分类（设计 §R6.8，详情 / 新建分类 / 存入确认 / 批量移动共用）：树形可搜索下拉弹层，不叠第二个模态窗。
//   只列这个用途的分类（隐藏 / 已删的不列）；单击一项即选中并关闭；底部「＋ 新建分类…」交给调用方打开新建分类页（建完回来自动选中）。
import { computed, inject, ref, watch } from 'vue'
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from 'reka-ui'
import { categoryPath, type CategoryNode } from '../../core/assets/registry/categories'
import Icon from '../kit/Icon.vue'
import { plainRows } from '../kit/tree/plain'
import TreeView from '../kit/tree/TreeView.vue'
import type { TreeApi } from '../kit/tree/types'

const props = defineProps<{ modelValue: string | null; nodes: readonly CategoryNode[]; disabled?: boolean; label?: string; /** 不给 = 不出「新建分类…」 */ canCreate?: boolean; testid?: string }>()
const emit = defineEmits<{ 'update:modelValue': [id: string | null]; create: [] }>()
const portalTarget = inject<HTMLElement | undefined>('portalTarget', undefined)
const open = ref(false)
const query = ref('')
/** 用户自己开过、收过的；没碰过的都开着。 */
const own = ref(new Map<string, boolean>()), tree = ref<TreeApi | null>(null)
const visible = computed(() => props.nodes.filter((n) => !n.hidden))
const rows = computed(() => plainRows(visible.value, { id: (n) => n.id, parent: (n) => n.parent, name: (n) => n.name, query: query.value, open: (id, fallback) => own.value.get(id) ?? fallback ?? true }).map((r) => ({ ...r, icon: 'folder-simple', ...(r.key === props.modelValue ? { current: true } : {}) })))
watch(query, () => { own.value = new Map() })
const text = computed(() => categoryPath(visible.value, props.modelValue))
function pick(id: string | null): void { emit('update:modelValue', id); open.value = false; query.value = '' }
const tog = (id: string, on: boolean): void => { own.value = new Map(own.value).set(id, on) }
function key(e: KeyboardEvent): void { if (e.key === 'ArrowDown') { e.preventDefault(); tree.value?.focus(true) } else if (e.key === 'Enter' && query.value.trim()) { e.preventDefault(); const r = rows.value.find((x) => x.hits); if (r) pick(r.key) } }
</script>

<template>
  <PopoverRoot v-model:open="open">
    <PopoverTrigger as-child>
      <button class="as-catpick__btn" type="button" :disabled="disabled" :aria-label="`${label ?? '分类'}：${text}`" :data-testid="testid ?? 'asset-catpick'"><span>{{ text }}</span><Icon name="caret-down" :size="12" /></button>
    </PopoverTrigger>
    <PopoverPortal :to="portalTarget" :disabled="!portalTarget">
      <PopoverContent class="as-catpick__panel" side="bottom" align="start" :side-offset="4" :collision-padding="8" data-testid="asset-catpick-panel">
        <label class="as-catpick__search"><Icon name="magnifying-glass" :size="14" /><input v-model="query" type="search" placeholder="搜分类名…" aria-label="搜分类名" @keydown="key"></label>
        <div class="as-catpick__list">
          <button class="as-catpick__row" :class="{ 'is-on': modelValue === null }" type="button" role="treeitem" :aria-selected="modelValue === null" @click="pick(null)"><span class="as-catpick__tog" /><span>未分类</span><Icon v-if="modelValue === null" name="check" :size="13" /></button>
          <TreeView v-if="rows.length" ref="tree" :rows="rows" :label="label ?? '分类'" testid="asset-catpick-tree" @open="(r) => pick(r.key)" @toggle="(r) => tog(r.key, !r.open)" />
          <p v-else-if="query.trim()" class="as-catpick__none">没有找到「{{ query.trim() }}」</p>
        </div>
        <button v-if="canCreate" class="as-catpick__new" type="button" data-testid="asset-catpick-new" @click="open = false; emit('create')"><Icon name="plus" :size="13" />新建分类…</button>
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>
