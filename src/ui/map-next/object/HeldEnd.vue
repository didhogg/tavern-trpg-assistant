<script setup lang="ts">
// 页签那一行最右边的 ＋：停在【笔记】加笔记，停在【关联】加关联；停在别的页签没有。
import { useMapStore } from '../../../stores/map'
import MoreMenu from '../../kit/MoreMenu.vue'
import AddRelated from '../related/AddRelated.vue'
import { RO_EDIT } from '../texts'
import { ADD_NOTE } from './add-note'
import type { Held } from './use-held'

defineProps<{ held: Held; page: string }>()
const map = useMapStore()
</script>

<template>
  <MoreMenu v-if="page === 'notes'" label="笔记" icon="plus" :items="ADD_NOTE.map((a) => (map.readOnly ? { ...a, disabled: true, reason: RO_EDIT } : a))" testid="notes-add" @select="held.add" />
  <AddRelated v-else-if="page === 'related' && !map.readOnly" :holder="held.holder.value" :block="held.links.block.value" :title="held.title.value" />
</template>
