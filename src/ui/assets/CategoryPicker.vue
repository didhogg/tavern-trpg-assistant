<script setup lang="ts">
// 选分类（设计 §R6.8，详情 / 新建分类 / 存入确认 / 批量移动共用）：树形可搜索下拉弹层，不叠第二个模态窗。
//   只列这个用途的分类（隐藏 / 已删的不列）；单击一项即选中并关闭；底部「＋ 新建分类…」交给调用方打开新建分类页（建完回来自动选中）。
import { computed, inject, ref } from 'vue'
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from 'reka-ui'
import { categoryPath, type CategoryNode } from '../../core/assets/registry/categories'
import Icon from '../kit/Icon.vue'

const props = defineProps<{ modelValue: string | null; nodes: readonly CategoryNode[]; disabled?: boolean; label?: string; /** 不给 = 不出「新建分类…」 */ canCreate?: boolean; testid?: string }>()
const emit = defineEmits<{ 'update:modelValue': [id: string | null]; create: [] }>()
const portalTarget = inject<HTMLElement | undefined>('portalTarget', undefined)
const open = ref(false)
const query = ref('')
const closed = ref(new Set<string>())
const visible = computed(() => props.nodes.filter((n) => !n.hidden))
const byParent = computed(() => { const m = new Map<string | null, CategoryNode[]>(); for (const n of visible.value) { const k = n.parent && visible.value.some((x) => x.id === n.parent) ? n.parent : null; m.set(k, [...(m.get(k) ?? []), n]) } return m })
const f = computed(() => query.value.normalize('NFKC').trim().toLowerCase())
const keep = computed<Set<string> | null>(() => {
  if (!f.value) return null
  const k = new Set<string>()
  for (const n of visible.value) if (n.name.toLowerCase().includes(f.value)) { let c: CategoryNode | undefined = n; while (c && !k.has(c.id)) { k.add(c.id); c = visible.value.find((x) => x.id === c!.parent) } }
  return k
})
interface Row { n: CategoryNode; depth: number; kids: boolean; open: boolean }
const rows = computed<Row[]>(() => {
  const out: Row[] = []
  const walk = (p: string | null, depth: number): void => {
    for (const n of byParent.value.get(p) ?? []) {
      if (keep.value && !keep.value.has(n.id)) continue
      const kids = (byParent.value.get(n.id)?.length ?? 0) > 0
      const isOpen = !!keep.value || !closed.value.has(n.id)
      out.push({ n, depth, kids, open: isOpen })
      if (kids && isOpen) walk(n.id, depth + 1)
    }
  }
  walk(null, 0)
  return out
})
const text = computed(() => categoryPath(visible.value, props.modelValue))
function pick(id: string | null): void { emit('update:modelValue', id); open.value = false; query.value = '' }
function tog(id: string): void { const s = new Set(closed.value); if (s.has(id)) s.delete(id); else s.add(id); closed.value = s }
</script>

<template>
  <PopoverRoot v-model:open="open">
    <PopoverTrigger as-child>
      <button class="as-catpick__btn" type="button" :disabled="disabled" :aria-label="`${label ?? '分类'}：${text}`" :data-testid="testid ?? 'asset-catpick'"><span>{{ text }}</span><Icon name="caret-down" :size="12" /></button>
    </PopoverTrigger>
    <PopoverPortal :to="portalTarget" :disabled="!portalTarget">
      <PopoverContent class="as-catpick__panel" side="bottom" align="start" :side-offset="4" :collision-padding="8" data-testid="asset-catpick-panel">
        <label class="as-catpick__search"><Icon name="magnifying-glass" :size="14" /><input v-model="query" type="search" placeholder="筛选分类名…" aria-label="筛选分类名"></label>
        <div class="as-catpick__list" role="tree">
          <button class="as-catpick__row" :class="{ 'is-on': modelValue === null }" type="button" role="treeitem" :aria-selected="modelValue === null" @click="pick(null)"><span class="as-catpick__tog" /><span>未分类</span><Icon v-if="modelValue === null" name="check" :size="13" /></button>
          <div v-for="r in rows" :key="r.n.id" class="as-catpick__row" :class="{ 'is-on': modelValue === r.n.id }" role="treeitem" :aria-selected="modelValue === r.n.id" :aria-expanded="r.kids ? r.open : undefined" :style="{ paddingLeft: `${6 + Math.min(r.depth, 4) * 14}px` }">
            <button v-if="r.kids" class="as-catpick__tog" type="button" :aria-label="r.open ? '收起' : '展开'" @click.stop="tog(r.n.id)"><Icon :name="r.open ? 'caret-down' : 'caret-right'" :size="12" /></button><span v-else class="as-catpick__tog" />
            <button class="as-catpick__name" type="button" :data-testid="`asset-catpick-${r.n.id}`" @click="pick(r.n.id)"><span>{{ r.n.name }}</span><Icon v-if="modelValue === r.n.id" name="check" :size="13" /></button>
          </div>
          <p v-if="f && !rows.length" class="as-catpick__none">没有找到匹配的分类</p>
        </div>
        <button v-if="canCreate" class="as-catpick__new" type="button" data-testid="asset-catpick-new" @click="open = false; emit('create')"><Icon name="plus" :size="13" />新建分类…</button>
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>
