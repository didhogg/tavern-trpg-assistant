<script setup lang="ts">
// 【笔记】【关联】里面：限知时最上面多一行，下面和地图右栏是同一块。
import { computed } from 'vue'
import { refKey } from '../../../core/map/refs'
import RelatedView from '../related/RelatedView.vue'
import NotesPane from './NotesPane.vue'
import SightRow from './SightRow.vue'
import type { Held, HeldPage } from './use-held'

const props = defineProps<{ held: Held; page: HeldPage; readonly?: boolean }>()
const key = computed(() => refKey(props.held.holder.value))
</script>

<template>
  <div class="hp" role="tabpanel" :data-testid="`held-${page}`">
    <SightRow />
    <NotesPane v-if="page === 'notes'" :key="key" :holder="held.holder.value" :title="held.title.value" :readonly="readonly" />
    <RelatedView v-else :key="`r:${key}`" :holder="held.holder.value" :links="held.links" :title="held.title.value" :readonly="readonly" />
  </div>
</template>
