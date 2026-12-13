<script setup lang="ts">
// 地图编辑 · 吸顶头的规格行（骨架 §7.3.3-B）：「地图 · N 层 · 底图种类 · 所属：地图集」；看的不是当前图时带 [切换到此图]。
import { computed, nextTick } from 'vue'
import { useMapStore } from '../../../stores/map'
import { sceneFacts } from '../facts'
import { openMapEdit } from './actions'

const props = defineProps<{ id: string }>()
const map = useMapStore()
const scene = computed(() => map.scenes.find((s) => s._id === props.id) ?? null)
const specs = computed(() => (scene.value ? `地图 · ${sceneFacts(scene.value)} · 所属：${map.atlasName(map.atlasOf(scene.value))}` : ''))
// 换图会在侦听里清掉选中（stores/map.ts），等它清完再把右栏重新开成这张图的地图编辑
async function switchTo(): Promise<void> { const id = props.id; map.open(id); await nextTick(); openMapEdit(id) }
</script>

<template>
  <div v-if="scene" class="map-detail__where map-sedit__specs" data-testid="map-edit-specs">
    {{ specs }}
    <div v-if="scene._id !== map.current?._id" class="map-detail__acts"><button class="trpg-btn trpg-btn--small" type="button" data-testid="map-edit-switch" @click="switchTo">切换到此图</button></div>
  </div>
</template>
