<script setup lang="ts">
// 在地图页上挑的时候的右栏（稿 §5.5.6）：停在给它挑的那个东西上，换图也不变；只看，点不了。
import type { HolderRef } from '../../core/map/refs'
import ObjectNotesTabs from './notes/ObjectNotesTabs.vue'

defineProps<{ holder: HolderRef; name: string }>()
</script>

<template>
  <section class="mn-detail" data-testid="map-pick-subject">
    <div class="mn-detail__head"><strong class="mn-detail__name">{{ name }}</strong></div>
    <ObjectNotesTabs :holder="holder" :title="name" readonly />
  </section>
</template>
