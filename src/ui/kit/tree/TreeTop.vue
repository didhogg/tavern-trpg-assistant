<script setup lang="ts">
// 树顶上那一行（稿 §5.8.9）：搜索框、排序、⇅。搜之前的展开和滚动由它记着，清空时还回去。
import { computed, inject, ref, watch } from 'vue'
import { DropdownMenuContent, DropdownMenuItem, DropdownMenuPortal, DropdownMenuRoot, DropdownMenuTrigger } from 'reka-ui'
import Icon from '../Icon.vue'
import { hush } from '../hush-keys'

const props = defineProps<{ query: string; placeholder: string; /** 不给 = 没有排序按钮。 */ sort?: 'manual' | 'name'; /** 两种排法各叫什么。 */ sortNames?: readonly [string, string]; /** 现在是不是全展开着。 */ allOpen: boolean; /** 不要 ⇅（只有一样东西时）。 */ noAll?: boolean; /** 写在框里的“第几处/共几处”。 */ hits?: string; /** 这一行能收掉：空着按 Esc、点 ✕。 */ closable?: boolean; testid: string
  /** 记下、还回搜之前的样子（展开、滚动）。 */
  keep?: { save: () => unknown; back: (was: unknown) => void } }>()
const emit = defineEmits<{ 'update:query': [q: string]; sort: [mode: 'manual' | 'name']; all: []; down: []; /** 回车；按着 Shift = 往回。 */ enter: [back: boolean]; close: [] }>()
const portalTarget = inject<HTMLElement | undefined>('portalTarget', undefined), input = ref<HTMLInputElement | null>(null), sorting = ref(false)
const SORTS = computed(() => [{ mode: 'manual', label: props.sortNames?.[0] ?? '手动顺序' }, { mode: 'name', label: props.sortNames?.[1] ?? '按名称' }] as const)
let was: { v: unknown } | null = null
watch(() => !!props.query.trim(), (on) => { if (on) was = { v: props.keep?.save() }; else if (was) { props.keep?.back(was.v); was = null } }, { flush: 'sync' })
function clear(): void { emit('update:query', ''); input.value?.focus() }
function key(e: KeyboardEvent): void {
  if (e.isComposing || e.keyCode === 229) return
  if (e.key === 'ArrowDown') { e.preventDefault(); emit('down') }
  else if (e.key === 'Enter' && props.query.trim()) { e.preventDefault(); emit('enter', e.shiftKey) }
  else if (e.key === 'Escape' && (props.query || props.closable)) { e.preventDefault(); e.stopPropagation(); hush(e); if (props.closable) emit('close'); else emit('update:query', '') }
}
function menuKey(e: KeyboardEvent): void { hush(e); e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); sorting.value = false } }
defineExpose({ clear, focus: () => { input.value?.focus(); input.value?.select() } })
</script>

<template>
  <div class="tv-top">
    <label class="mn-search"><Icon name="magnifying-glass" :size="14" /><input ref="input" :value="query" type="text" :placeholder="placeholder" :aria-label="placeholder" autocomplete="off" :data-testid="`${testid}-search`" @input="emit('update:query', ($event.target as HTMLInputElement).value)" @keydown="key" /><small v-if="hits" class="tv-hits" role="status">{{ hits }}</small><button v-if="query || closable" class="mn-iconbtn" type="button" :aria-label="closable ? '收起搜索' : '清空搜索'" :data-testid="`${testid}-search-clear`" @click="closable ? emit('close') : clear()"><Icon name="x" :size="12" /></button></label>
    <DropdownMenuRoot v-if="sort" v-model:open="sorting">
      <DropdownMenuTrigger class="mn-iconbtn mn-sortbtn" :title="sort === 'name' ? '按名称排列中' : '排序'" :aria-label="sort === 'name' ? '排序（现在按名称）' : '排序（现在手动顺序）'" :data-testid="`${testid}-sort`"><Icon name="sort-ascending" :size="16" /><i v-if="sort === 'name'" class="mn-sortbtn__dot" aria-hidden="true" /></DropdownMenuTrigger>
      <DropdownMenuPortal :to="portalTarget">
        <DropdownMenuContent class="trpg-dropdown" align="end" :side-offset="4" :collision-padding="8" data-hush @keydown="menuKey" @keyup.stop @keypress.stop>
          <DropdownMenuItem v-for="s in SORTS" :key="s.mode" class="trpg-dropdown__item" role="menuitemradio" :aria-checked="sort === s.mode" :data-testid="`${testid}-sort-${s.mode}`" @select="emit('sort', s.mode)"><span class="trpg-dropdown__label">{{ s.label }}</span><span v-if="sort === s.mode" class="trpg-select-check"><Icon name="check" :size="14" /></span></DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenuPortal>
    </DropdownMenuRoot>
    <slot />
    <button v-if="!noAll" class="mn-iconbtn" type="button" :aria-label="allOpen ? '全部收起' : '全部展开'" :title="allOpen ? '全部收起' : '全部展开'" :data-testid="`${testid}-all`" @click="emit('all')"><Icon name="arrows-down-up" :size="16" /></button>
  </div>
</template>
