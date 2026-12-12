<script setup lang="ts">
// 左栏「地图」标签（骨架 §7.3.1，UNIT 2a 补）：顶部 = 当前地图集名 + [＋]，搜本集地图名，下面 = 本集地图树（只靠 ① 上级地图）。
// 跨集找图去「地图集管理」（标签栏右侧 [管理]）。星标 12-12 晚去掉。
import { computed, reactive, ref } from 'vue'
import { useMapStore } from '../../stores/map'
import { breadcrumbOf } from '../../core/map/tree'
import Icon from '../kit/Icon.vue'
import MapTreeRow from './MapTreeRow.vue'
import { openAtlasManager, openImport } from './actions'

const map = useMapStore()
const filter = ref('')
const collapsed = reactive(new Set<string>())
const toggle = (id: string) => { if (collapsed.has(id)) collapsed.delete(id); else collapsed.add(id) }
const found = computed(() => map.search(filter.value))
const parentName = (id: string) => { const chain = breadcrumbOf(map.atlasScenes, id); return chain.length > 1 ? chain[chain.length - 2].name : '顶层' }
const title = computed(() => map.atlas?.name ?? (map.loose.length ? '未归类' : '还没有地图集'))
</script>

<template>
  <div class="map-panel" data-testid="map-tree-panel">
    <div class="map-section-head map-atlas-head">
      <span class="map-atlas-head__name" data-testid="map-atlas-name">{{ title }}</span>
      <button class="trpg-icon-btn" type="button" aria-label="在本集新建或导入地图" data-testid="map-new-top" :disabled="map.readOnly" @click="openImport({ atlas: map.atlasId, title: '新建地图' })"><Icon name="plus" :size="16" /></button>
    </div>
    <input v-model="filter" class="map-input map-filter" type="search" placeholder="搜本集地图名…" aria-label="搜本集地图名" data-testid="map-tree-search">
    <div v-if="filter.trim()" class="map-tree" data-testid="map-tree-found">
      <button v-for="s in found" :key="s._id" class="map-line" type="button" @click="map.open(s._id)">{{ s.name }}<span class="map-line__sub">地图 · {{ parentName(s._id) }}</span></button>
      <div v-if="!found.length" class="map-empty-note">本集没有这张图 · <button class="map-link" type="button" @click="openAtlasManager()">去地图集管理找</button></div>
    </div>
    <div v-else class="map-tree" role="tree" aria-label="地图树" data-testid="map-tree">
      <MapTreeRow v-for="n in map.tree" :key="n.scene._id" :node="n" :collapsed="collapsed" @toggle="toggle" />
      <div v-if="!map.tree.length && map.hasAny" class="map-empty-note">这个地图集里还没有地图</div>
    </div>
  </div>
</template>
