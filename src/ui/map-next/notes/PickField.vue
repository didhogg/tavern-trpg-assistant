<script setup lang="ts">
// 小窗里能搜的下拉（查什么、伤害类型）：点一下或按 ↓ 列出全部，打字就筛，↑ ↓ 回车选。就在小窗里展开，不再叠一层。
import { computed, nextTick, ref } from 'vue'
import Icon from '../../kit/Icon.vue'
import { moved } from './layers'

export interface PickGroup { id: string; label: string; options: ReadonlyArray<{ value: string; label: string }> }
const props = defineProps<{ modelValue: string | null; groups: readonly PickGroup[]; label: string; placeholder?: string; testid?: string }>()
const emit = defineEmits<{ 'update:modelValue': [v: string] }>()
const open = ref(false), q = ref(''), at = ref(0), list = ref<HTMLElement | null>(null), input = ref<HTMLInputElement | null>(null)
const current = computed(() => props.groups.flatMap((g) => g.options).find((o) => o.value === props.modelValue)?.label ?? '')
const shown = computed(() => { const s = q.value.trim(); return props.groups.map((g) => ({ ...g, options: g.options.filter((o) => !s || o.label.includes(s) || g.label.includes(s)) })).filter((g) => g.options.length) })
const flat = computed(() => shown.value.flatMap((g) => g.options))
function show(): void { if (open.value) return; open.value = true; q.value = ''; at.value = Math.max(0, flat.value.findIndex((o) => o.value === props.modelValue)); input.value?.select(); scroll() }
function scroll(): void { void nextTick(() => list.value?.querySelector('.is-on')?.scrollIntoView({ block: 'nearest' })) }
function pick(v: string): void { open.value = false; q.value = ''; emit('update:modelValue', v); void nextTick(() => input.value?.select()) }
function key(e: KeyboardEvent): void {
  if (e.isComposing || e.keyCode === 229) return
  if (!open.value) { if (e.key === 'ArrowDown') { e.preventDefault(); show() } return }
  const n = flat.value.length
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (n) { at.value = (at.value + (e.key === 'ArrowDown' ? 1 : -1) + n) % n; scroll() } }
  else if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); const o = flat.value[at.value]; if (o) pick(o.value) }
  else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); open.value = false }
}
defineExpose({ focus: () => { input.value?.focus() } })
</script>

<template>
  <div class="nw-pick" :data-open="open">
    <div class="nw-pick__box">
      <input ref="input" class="nw-field" type="text" role="combobox" autocomplete="off" :aria-label="label" :aria-expanded="open" :placeholder="open ? current || placeholder : placeholder" :value="open ? q : current" :data-testid="testid" @click="show" @input="open = true; q = ($event.target as HTMLInputElement).value; at = 0" @keydown="key" @blur="open = false">
      <Icon name="caret-down" :size="12" />
    </div>
    <div v-if="open" ref="list" class="nw-pick__list nw-one" role="listbox" :aria-label="label" @mousedown.prevent>
      <template v-for="g in shown" :key="g.id">
        <h6 v-if="groups.length > 1" class="nw-menu__head">{{ g.label }}</h6>
        <button v-for="o in g.options" :key="o.value" class="nw-menu__item" :class="{ 'is-on': flat[at]?.value === o.value }" type="button" role="option" :aria-selected="o.value === modelValue" tabindex="-1" @mousemove="moved($event) && (at = flat.findIndex((x) => x.value === o.value))" @click="pick(o.value)">{{ o.label }}</button>
      </template>
      <p v-if="!flat.length" class="nw-menu__note">没有叫这个的</p>
    </div>
  </div>
</template>
