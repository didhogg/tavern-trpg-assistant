<script setup lang="ts">
// 在地图页上挑的时候的右栏（稿 §5.5.6）：停在给它挑的那个东西上，换图也不变；只看，点不了。
import { computed, ref } from 'vue'
import type { HolderRef } from '../../core/map/refs'
import { useMapStore } from '../../stores/map'
import NotesPane from './object/NotesPane.vue'
import TabRow from './object/TabRow.vue'
import { countNotes } from './object/count-notes'
import RelatedView from './related/RelatedView.vue'
import { useLinks } from './related/use-links'

const props = defineProps<{ holder: HolderRef; name: string }>()
const map = useMapStore(), links = useLinks(() => props.holder), page = ref<'notes' | 'related'>('related')
const tabs = computed(() => [{ id: 'notes' as const, label: '笔记', count: countNotes(map, props.holder) }, { id: 'related' as const, label: '关联', count: links.count.value }])
</script>

<template>
  <section class="ob" data-testid="map-pick-subject">
    <strong class="ob-name">{{ name }}</strong>
    <TabRow v-model="page" :tabs="tabs" label="笔记、关联" />
    <div class="ob-body">
      <NotesPane v-if="page === 'notes'" :holder="holder" :title="name" readonly />
      <RelatedView v-else :holder="holder" :links="links" :title="name" readonly />
    </div>
  </section>
</template>
