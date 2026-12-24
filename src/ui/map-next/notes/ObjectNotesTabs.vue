<script setup lang="ts">
// 对象详情里的「笔记」「关联」两个页签（驾驶员 12-21：横线下面左右依次排开，不是竖着往下排）：同一块用在地图要素、图块、图钉、整张地图、人物、物品、资料条目。
//   页签名后面带数量（笔记 = 挂着几篇；关联 = 四块加起来几个东西）；选中的页签本机记住（每种持有者各记各的）。
import { computed, ref } from 'vue'
import { useMapStore } from '../../../stores/map'
import { refKey, type HolderRef } from '../../../core/map/refs'
import MoreMenu from '../../kit/MoreMenu.vue'
import { ADD_NOTE, useAddNote } from '../object/add-note'
import NotesPane from '../object/NotesPane.vue'
import AddRelated from '../related/AddRelated.vue'
import RelatedView from '../related/RelatedView.vue'
import { useLinks } from '../related/use-links'

const props = defineProps<{ holder: HolderRef; title?: string; readonly?: boolean }>()
const map = useMapStore()
const KEY = 'trpg:nt-tab'
const read = (): 'notes' | 'related' => { try { return localStorage.getItem(`${KEY}:${props.holder.kind}`) === 'related' ? 'related' : 'notes' } catch { return 'notes' } }
const tab = ref<'notes' | 'related'>(read())
function pick(t: 'notes' | 'related'): void { tab.value = t; try { localStorage.setItem(`${KEY}:${props.holder.kind}`, t) } catch { /* 记不住只影响下次默认页签 */ } }
const links = useLinks(() => props.holder), add = useAddNote(() => props.holder, () => props.title ?? '')
const noteCount = computed(() => map.heldOf(props.holder).filter((h) => map.visibleById.has(h.note) || !(Array.isArray(map.rawJournal) ? map.rawJournal : []).some((j) => (j as { _id?: string })._id === h.note)).length)
const order: Array<'notes' | 'related'> = ['notes', 'related']
function onKey(e: KeyboardEvent): void {
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
  e.preventDefault()
  pick(order[(order.indexOf(tab.value) + (e.key === 'ArrowRight' ? 1 : order.length - 1)) % order.length]!)
}
</script>

<template>
  <div class="nt-tabs" data-testid="notes-tabs">
    <div class="nt-tabs__bar" role="tablist" aria-label="笔记和关联" @keydown="onKey">
      <button class="nt-tabs__tab" :class="{ 'is-on': tab === 'notes' }" type="button" role="tab" :aria-selected="tab === 'notes'" :tabindex="tab === 'notes' ? 0 : -1" data-testid="tab-notes" @click="pick('notes')">笔记<em v-if="noteCount">{{ noteCount }}</em></button>
      <button class="nt-tabs__tab" :class="{ 'is-on': tab === 'related' }" type="button" role="tab" :aria-selected="tab === 'related'" :tabindex="tab === 'related' ? 0 : -1" data-testid="tab-related" @click="pick('related')">关联<em v-if="links.count.value">{{ links.count.value }}</em></button>
      <span v-if="tab === 'notes' && !(holder.kind === 'embedded' && holder.field === 'notes')" class="nt-tabs__add"><MoreMenu v-if="!readonly && !map.readOnly" label="笔记" icon="plus" :items="ADD_NOTE" testid="notes-add" @select="add" /></span>
      <span v-if="tab === 'related' && !readonly && !map.readOnly" class="nt-tabs__add"><AddRelated :holder="holder" :block="links.block.value" :title="title ?? ''" /></span>
    </div>
    <div class="nt-tabs__panel" role="tabpanel">
      <NotesPane v-if="tab === 'notes'" :holder="holder" :title="title ?? ''" :readonly="readonly" />
      <RelatedView v-else :key="refKey(holder)" :holder="holder" :links="links" :title="title ?? ''" :readonly="readonly" />
    </div>
  </div>
</template>
