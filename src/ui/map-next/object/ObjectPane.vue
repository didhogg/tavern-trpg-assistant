<script setup lang="ts">
// 右栏里的一个东西（稿 §5.1）：名字那一段、页签那一行一直停在上面，只有底下的内容滚，没有底栏。
import { computed, nextTick, onMounted, ref } from 'vue'
import { useMapStore } from '../../../stores/map'
import MoreMenu from '../../kit/MoreMenu.vue'
import { RO_EDIT } from '../texts'
import { useMapTools } from '../tools'
import AddRelated from '../related/AddRelated.vue'
import RelatedView from '../related/RelatedView.vue'
import { useLinks } from '../related/use-links'
import ObjectHead from './ObjectHead.vue'
import DetailPane from './DetailPane.vue'
import NotesPane from './NotesPane.vue'
import TabRow from './TabRow.vue'
import { ADD_NOTE, useAddNote } from './add-note'
import { countNotes } from './count-notes'
import { refKey } from '../../../core/map/refs'
import type { ObjectModel } from './object-model'

type Page = 'notes' | 'related' | 'detail'
const props = defineProps<{ model: ObjectModel }>()
const map = useMapStore(), tools = useMapTools(), holder = props.model.holder, at = computed(() => (props.model.at && map.current ? { scene: map.current._id, ...props.model.at } : undefined))
const links = useLinks(() => holder ?? { kind: 'scene', scene: '' }, () => !!holder), add = useAddNote(() => holder ?? at.value!, () => props.model.name)
const notes = computed(() => countNotes(map, holder, props.model.pin))
const tabs = computed(() => [{ id: 'notes' as const, label: '笔记', count: notes.value }, ...(holder ? [{ id: 'related' as const, label: '关联', count: links.count.value }] : []), { id: 'detail' as const, label: '详情' }])
/** 停在上次用的那一页；那一页是空的，就换到有内容的：先笔记，再详情。自动换的不算“上次用的”。 */
const was = (map.ui?.detailTab.page ?? 'notes') as Page
const now = ref<Page>(was === 'related' && holder && links.count.value ? 'related' : was === 'detail' || !notes.value ? 'detail' : 'notes')
const page = computed<Page>({ get: () => now.value, set: (v) => { now.value = v; map.paneTop = 0; if (box.value) box.value.scrollTop = 0; if (map.ui) map.ui.detailTab.page = v } })
const editing = computed(() => !map.readOnly && tools.active === 'draw' && tools.dMode === 'select')
const box = ref<HTMLElement | null>(null), detail = ref<InstanceType<typeof DetailPane> | null>(null)
/** 从别处退回来的：停在走开时那一行。 */
onMounted(() => { const top = map.paneTop; if (top) void nextTick(() => { if (box.value) box.value.scrollTop = top }) })
function adjust(): void { page.value = 'detail'; void nextTick(() => detail.value?.toIcon()) }
</script>

<template>
  <section class="ob" data-testid="object-pane" :data-notes-drop="holder && !model.pin ? refKey(holder) : undefined" :data-editing="editing || undefined">
    <ObjectHead :model="model" :editing="editing" :fresh="tools.born === model.key" @took="tools.born = null" @adjust="adjust" />
    <TabRow v-model="page" :tabs="tabs" :label="tabs.map((x) => x.label).join('、')">
      <template #end>
        <MoreMenu v-if="page === 'notes' && !model.pin" label="笔记" icon="plus" :items="ADD_NOTE.map((a) => (map.readOnly ? { ...a, disabled: true, reason: RO_EDIT } : a))" testid="notes-add" @select="add" />
        <AddRelated v-else-if="page === 'related' && holder && !map.readOnly" :holder="holder" :block="links.block.value" :title="model.name" />
        <MoreMenu v-else-if="page === 'detail' && model.menu().length" :label="model.name" :items="model.menu()" testid="map-detail-menu" @select="model.act" />
      </template>
    </TabRow>
    <div ref="box" class="ob-body" role="tabpanel" tabindex="-1" @scroll.passive="map.paneTop = ($event.target as HTMLElement).scrollTop">
      <NotesPane v-if="page === 'notes'" :holder="holder" :spot="at" :pin="model.pin" :title="model.name" />
      <RelatedView v-else-if="page === 'related' && holder" :holder="holder" :links="links" :title="model.name" />
      <DetailPane v-else ref="detail" :model="model" :editing="editing" @done="tools.exit()" />
    </div>
  </section>
</template>
