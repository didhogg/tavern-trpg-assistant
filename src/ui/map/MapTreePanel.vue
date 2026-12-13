<script setup lang="ts">
// 左栏「地图」标签（骨架 §7.3.1，UNIT 2a 补）：本集地图树（只靠 ① 上级地图）；有搜索字 = 本集里搜到的图。
// 集名 + [＋] 是这个标签的头部（MapAtlasHead），搜索框由外壳画（UNIT 0）；收起的节点记在本机界面态，切页面回来还在。
import { computed } from 'vue'
import { useMapStore } from '../../stores/map'
import { breadcrumbOf } from '../../core/map/tree'
import MapTreeRow from './MapTreeRow.vue'
import { openManage } from './library/actions'

const props = defineProps<{ query: string }>()
const map = useMapStore()
const collapsed = computed(() => new Set(map.ui?.collapsed ?? []))
function toggle(id: string): void {
  const u = map.ui
  if (!u) return
  u.collapsed = u.collapsed.includes(id) ? u.collapsed.filter((x) => x !== id) : [...u.collapsed, id]
}
const found = computed(() => map.search(props.query))
const parentName = (id: string) => { const chain = breadcrumbOf(map.atlasScenes, id); return chain.length > 1 ? chain[chain.length - 2].name : '顶层' }
</script>

<template>
  <div class="map-panel" data-testid="map-tree-panel">
    <div v-if="query.trim()" class="map-tree" data-testid="map-tree-found">
      <button v-for="s in found" :key="s._id" class="map-line" type="button" @click="map.open(s._id)">{{ s.name }}<span class="map-line__sub">地图 · {{ parentName(s._id) }}</span></button>
      <div v-if="!found.length" class="map-empty-note">本集没有这张图 · <button class="map-link" type="button" @click="openManage({ view: 'campaign' })">去地图管理找</button></div>
    </div>
    <div v-else class="map-tree" role="tree" aria-label="地图树" data-testid="map-tree">
      <MapTreeRow v-for="n in map.tree" :key="n.scene._id" :node="n" :collapsed="collapsed" @toggle="toggle" />
      <div v-if="!map.tree.length && map.hasAny" class="map-empty-note">这个地图集里还没有地图</div>
    </div>
  </div>
</template>
