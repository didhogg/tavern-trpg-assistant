<script setup lang="ts">
// D08 页签③「笔记与关联」（P8-5E 取代原来「选一条笔记当说明」的单选界面）：这张地图自己的「笔记」「相关」两节，和对象详情是同一块（NotesSection / RelatedSection）。
//   官方 Scene.journal 仍是主笔记槽；再挂的笔记走统一入口追加，不覆盖首篇。
import { useMapStore } from '../../stores/map'
import NotesSection from './notes/NotesSection.vue'
import RelatedSection from './notes/RelatedSection.vue'

const props = defineProps<{ scene: string }>()
const map = useMapStore()
</script>

<template>
  <div class="mn-form mn-setn" data-testid="set-notes">
    <NotesSection :holder="{ kind: 'scene', scene: props.scene }" :title="map.scenes.find((s) => s._id === props.scene)?.name ?? ''" />
    <RelatedSection :holder="{ kind: 'scene', scene: props.scene }" />
  </div>
</template>
