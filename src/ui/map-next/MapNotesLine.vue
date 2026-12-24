<script setup lang="ts">
// 右栏里“这张图的笔记 2 ›”（稿 §5.1.9）：没选东西时在队伍和附近之间；点了打开地图设置的【笔记】；这张图没有笔记，这一行不出现。
import { computed } from 'vue'
import { useMapStore } from '../../stores/map'
import Icon from '../kit/Icon.vue'
import { countNotes } from './object/count-notes'
import { openSettings } from './open-settings'

const map = useMapStore(), n = computed(() => (map.current ? countNotes(map, { kind: 'scene', scene: map.current._id }) : 0))
</script>

<template>
  <button v-if="n" class="np-book mn-mapnotes" type="button" data-testid="map-notes-line" @click="openSettings({ scene: map.current!._id, tab: 'notes' })"><span>这张图的笔记 {{ n }}</span><Icon name="caret-right" :size="14" /></button>
</template>
