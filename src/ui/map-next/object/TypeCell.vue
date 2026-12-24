<script setup lang="ts">
// 类型：点一下出单子，点哪个就是哪个，马上生效（稿 §5.1.3）。先列这一层的全部类别，再列画图常用的，最下面加新的。
import { computed, inject, nextTick, ref } from 'vue'
import { ListboxContent, ListboxFilter, ListboxItem, ListboxRoot, PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from 'reka-ui'
import type { TypeItem } from '../../../core/map/layers'
import { hush } from '../../kit/hush-keys'
import Icon from '../../kit/Icon.vue'
import { TYPE_NAME_MAX, cleanTypeName } from '../tool-draw'

const props = defineProps<{ type: string; value?: string; types?: () => TypeItem[]; set?: (v: string) => void; settings?: () => void; why?: string; always?: boolean }>()
const portalTarget = inject<HTMLElement | undefined>('portalTarget', undefined)
const open = ref(false), q = ref(''), bad = ref(''), adding = ref<string | null>(null), field = ref<HTMLInputElement | null>(null), items = ref<TypeItem[]>([])
const found = computed(() => { const k = q.value.trim().toLowerCase(); return k ? items.value.filter((t) => t.name.toLowerCase().includes(k)) : items.value })
const own = computed(() => found.value.filter((t) => !t.common)), common = computed(() => found.value.filter((t) => t.common))
function flip(v: boolean): void { if (v) { items.value = props.types?.() ?? []; q.value = ''; bad.value = ''; adding.value = null } open.value = v }
function put(v: string): void {
  if (v === props.value) { open.value = false; return }
  try { props.set?.(v); open.value = false } catch (e) { bad.value = `没改成：${e instanceof Error ? e.message : String(e)}` }
}
function add(): void { adding.value = q.value.trim(); void nextTick(() => field.value?.focus()) }
function addKey(e: KeyboardEvent): void {
  if (e.isComposing || e.keyCode === 229) return
  if (e.key === 'Enter') { e.preventDefault(); const n = cleanTypeName(adding.value ?? ''); if (n) put(items.value.find((t) => t.name === n)?.value ?? n); else bad.value = `写 1 到 ${TYPE_NAME_MAX} 个字` }
  else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); adding.value = null; bad.value = '' }
}
/** 单子画在页面外层：按键到这里为止，不漏给酒馆。 */
function key(e: KeyboardEvent): void { hush(e); e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); open.value = false } }
function toSettings(): void { open.value = false; props.settings?.() }
</script>

<template>
  <PopoverRoot v-if="types" :open="open" @update:open="flip">
    <PopoverTrigger class="ob-type is-edit" :class="{ 'is-box': always || open }" title="点一下改类型" data-testid="object-type"><span>{{ type }}</span><Icon v-if="always || open" name="caret-down" :size="12" /></PopoverTrigger>
    <PopoverPortal :to="portalTarget" :disabled="!portalTarget">
      <PopoverContent class="trpg-popover ob-types" side="bottom" align="start" :side-offset="4" :collision-padding="8" data-hush data-testid="object-types" @keydown="key" @keyup.stop @keypress.stop>
        <p v-if="!items.length" class="ob-none">这一层没有分类 <button v-if="settings" class="ob-link" type="button" data-testid="object-type-settings" @click="toSettings">去图层设置</button></p>
        <template v-else>
          <ListboxRoot class="ob-list" :model-value="value" highlight-on-hover @update:model-value="put(String($event))">
            <label v-if="items.length > 8" class="mn-search"><Icon name="magnifying-glass" :size="14" /><ListboxFilter v-model="q" placeholder="搜类型…" aria-label="搜类型" auto-focus data-testid="object-type-q" /></label>
            <ListboxContent class="ob-opts" tabindex="0">
              <p v-if="own.length" class="ob-group">这一层的</p>
              <ListboxItem v-for="t in own" :key="t.value" class="ob-opt" :value="t.value"><span class="ob-tick"><Icon v-if="t.value === value" name="check" :size="14" /></span><span class="ob-optname">{{ t.name }}</span><small>{{ t.count }}</small></ListboxItem>
              <p v-if="common.length" class="ob-group">画图常用的</p>
              <ListboxItem v-for="t in common" :key="t.value" class="ob-opt" :value="t.value"><span class="ob-tick" /><span class="ob-optname">{{ t.name }}</span></ListboxItem>
              <p v-if="!found.length" class="ob-none">没有「{{ q }}」这一类。</p>
            </ListboxContent>
          </ListboxRoot>
          <div class="ob-add">
            <input v-if="adding !== null" ref="field" v-model="adding" class="ob-in" :maxlength="TYPE_NAME_MAX" placeholder="新类型的名字" aria-label="新类型的名字" data-testid="object-type-new" @keydown="addKey">
            <button v-else class="ob-opt" type="button" data-testid="object-type-add" @click="add"><span class="ob-tick"><Icon name="plus" :size="14" /></span>新类型…</button>
          </div>
        </template>
        <small v-if="bad" class="ob-bad" role="alert">{{ bad }}</small>
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
  <span v-else class="ob-type" :title="why" data-testid="object-type">{{ type }}</span>
</template>
