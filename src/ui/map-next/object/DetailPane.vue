<script setup lang="ts">
// 【详情】（稿 §5.1.7）：分好几类时上面一排小页签，全部列出、放不下就换行；一行一格，点哪格改哪格。数据表里看一条也是它。
import { computed, nextTick, ref } from 'vue'
import { useMapStore } from '../../../stores/map'
import Icon from '../../kit/Icon.vue'
import IconPage from '../IconPage.vue'
import CellRow from './CellRow.vue'
import type { ObjectModel } from './object-model'

const props = defineProps<{ model: ObjectModel; /** 正在图上编辑。 */ editing?: boolean; /** 不放 [在图上编辑]（数据表里）。 */ plain?: boolean }>()
const emit = defineEmits<{ edited: []; done: [] }>()
const map = useMapStore(), groups = computed(() => props.model.groups()), root = ref<HTMLElement | null>(null)
/** 停在上次点的那一个（按名字记）；它没有就从最左边；还没点过时先看属性。 */
const want = ref(map.ui?.detailTab.sub ?? '属性')
const now = computed(() => groups.value.find((g) => g.label === want.value) ?? groups.value[0]!)
const inner = ref<'icon' | null>(null), q = ref(''), all = ref(false)
function pick(label: string): void { want.value = label; q.value = ''; all.value = false; if (map.ui) map.ui.detailTab.sub = label }
function onKey(e: KeyboardEvent): void {
  const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0, l = groups.value
  if (!d) return
  e.preventDefault(); pick(l[(l.indexOf(now.value) + d + l.length) % l.length]!.label)
  void nextTick(() => root.value?.querySelector<HTMLElement>('.dp-tab[aria-selected="true"]')?.focus())
}
const found = computed(() => { const k = q.value.trim().toLowerCase(); return k ? now.value.rows.filter((r) => r.label.toLowerCase().includes(k) || r.value.toLowerCase().includes(k)) : now.value.rows })
const rows = computed(() => (all.value || q.value.trim() ? found.value : found.value.filter((r) => !r.blank))), blanks = computed(() => (all.value || q.value.trim() ? 0 : found.value.length - rows.value.length))
defineExpose({ toIcon: () => { inner.value = 'icon' } })
</script>

<template>
  <IconPage v-if="inner === 'icon' && model.icon === 'point'" :feature-key="model.key" @back="inner = null" />
  <div v-else ref="root" class="dp" data-testid="detail-pane">
    <div v-if="groups.length > 1" class="dp-tabs" role="tablist" aria-label="详情的几类" @keydown="onKey">
      <button v-for="g in groups" :key="g.id" class="dp-tab" type="button" role="tab" :aria-selected="g === now" :tabindex="g === now ? 0 : -1" :title="g.label" :data-testid="`detail-tab-${g.id}`" @click="pick(g.label)"><span>{{ g.label }}</span><em v-if="g.count">{{ g.count }}</em></button>
    </div>
    <div v-if="now.edit && !plain && (model.edit || editing)" class="dp-edit"><span>搬动、改外观</span>
      <button v-if="editing" class="trpg-btn trpg-btn--primary mn-small" type="button" data-testid="object-done" @click="emit('done')">完成</button>
      <button v-else class="trpg-btn mn-small" type="button" data-testid="object-edit" @click="model.edit!()">在图上编辑</button>
    </div>
    <label v-if="now.rows.length > 20" class="mn-search dp-search"><Icon name="magnifying-glass" :size="14" /><input v-model="q" type="text" :placeholder="`搜${now.label}…`" :aria-label="`搜${now.label}`" autocomplete="off" data-testid="detail-search" @keydown.esc.stop.prevent="q = ''"><button v-if="q" class="mn-iconbtn" type="button" aria-label="清空搜索" @click="q = ''"><Icon name="x" :size="12" /></button></label>
    <dl class="dp-rows">
      <CellRow v-for="r in rows" :key="`${now.id}:${r.key}`" :row="r" @into="(p) => (inner = p)" @edited="emit('edited')" />
    </dl>
    <p v-if="q.trim() && !rows.length" class="np-soft">没有「{{ q.trim() }}」。</p>
    <button v-if="blanks" class="dp-more" type="button" data-testid="detail-blanks" @click="all = true">另有 {{ blanks }} 项空着</button>
  </div>
</template>
