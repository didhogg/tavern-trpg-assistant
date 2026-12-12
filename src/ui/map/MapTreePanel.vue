<script setup lang="ts">
// 左栏「地图」标签（骨架 §7.3.1）：顶部 = 搜地图名（12-12 修订：每个左栏标签都在自己顶部搜自己的内容），上 = 地图树（只靠 ① 上级地图），下 = ★ 星标收藏。
import { computed, reactive, ref } from 'vue'
import { useMapStore } from '../../stores/map'
import { breadcrumbOf } from '../../core/map/tree'
import Icon from '../kit/Icon.vue'
import MapTreeRow from './MapTreeRow.vue'
import { openImport } from './actions'

const map = useMapStore()
const filter = ref('')
const collapsed = reactive(new Set<string>())
const toggle = (id: string) => { if (collapsed.has(id)) collapsed.delete(id); else collapsed.add(id) }
const found = computed(() => map.search(filter.value))
const parentName = (id: string) => { const chain = breadcrumbOf(map.scenes, id); return chain.length > 1 ? chain[chain.length - 2].name : '顶层' }
</script>

<template>
  <div class="map-panel" data-testid="map-tree-panel">
    <input v-model="filter" class="map-input map-filter" type="search" placeholder="搜地图名…" aria-label="搜地图名" data-testid="map-tree-search">
    <div class="map-section-head">
      <span>地图树</span>
      <button class="trpg-icon-btn" type="button" aria-label="新建顶层地图" data-testid="map-new-top" :disabled="map.readOnly" @click="openImport({ title: '新建地图' })"><Icon name="plus" :size="16" /></button>
    </div>
    <div v-if="filter.trim()" class="map-tree" data-testid="map-tree-found">
      <button v-for="s in found" :key="s._id" class="map-line" type="button" @click="map.open(s._id)">{{ s.name }}<span class="map-line__sub">地图 · {{ parentName(s._id) }}</span></button>
      <div v-if="!found.length" class="map-empty-note">没有叫这个的地图</div>
    </div>
    <div v-else class="map-tree" role="tree" aria-label="地图树" data-testid="map-tree">
      <MapTreeRow v-for="n in map.tree" :key="n.scene._id" :node="n" :collapsed="collapsed" @toggle="toggle" />
    </div>
    <div v-if="map.starred.length" class="map-stars" data-testid="map-stars">
      <div class="map-section-head"><span>★ 星标（{{ map.starred.length }}）</span></div>
      <button v-for="s in map.starred" :key="s._id" class="map-line" type="button" @click="map.open(s._id)">{{ s.name }}<span class="map-line__sub">地图 · {{ parentName(s._id) }}</span></button>
    </div>
  </div>
</template>
