<script setup lang="ts">
// 左栏「地图」（设计 D05，1B M2）：顶部 [地图●] 与 [＋]；搜地图名框 + [⇅] 全部展开 / 收起；下面是一棵可裁剪树（MapTree）。
import { computed, ref, watch } from 'vue'
import { LOOSE_ID, allOpen } from './tree-model'
import { closedScene, openAtlas } from './tree-state'
import { useMapStore } from '../../stores/map'
import Icon from '../kit/Icon.vue'
import type { SceneData } from '../../core/map/data'
import MapFeatureList from './MapFeatureList.vue'
import MoreMenu from '../kit/MoreMenu.vue'
import NotesTree from './notes/NotesTree.vue'
import MapTree from './MapTree.vue'
import SortMenu from './SortMenu.vue'
import MissingMapRows from './MissingMapRows.vue'
import { openAddMap } from './add-map'
import { NO_MAPS, READ_ONLY_TIP } from './texts'

const emit = defineEmits<{ picked: []; away: [on: boolean] }>()
const map = useMapStore()
const query = ref(''), notes = ref<InstanceType<typeof NotesTree> | null>(null)
/** 左栏两个标签：地图（树）/ 要素（勾选列表）；记在本机界面态里。 */
watch(() => map.spotlight?.n, () => { if (map.spotlight && map.local) map.local.ui.leftTab = 'notes' }) // 「看笔记」：切到笔记页签
const tab = computed<'maps' | 'features' | 'notes'>({ get: () => (map.local?.ui.leftTab === 'features' ? 'features' : map.local?.ui.leftTab === 'notes' ? 'notes' : 'maps'), set: (v) => { if (map.local) map.local.ui.leftTab = v } })
const hasAnything = computed(() => map.atlasList.length > 0 || map.loose.length > 0 || map.missingBases.length > 0)
const atlasIds = computed(() => [...map.atlasList.map((a) => a._id), ...(map.loose.length ? [LOOSE_ID] : [])])
const scenesByAtlas = computed(() => { const m = new Map<string, readonly SceneData[]>(); for (const a of map.atlasList) m.set(a._id, map.scenesOf(a._id)); m.set(LOOSE_ID, map.loose); return m })
/** 现在是不是「全部展开」：所有集都开着、没有折叠的图。 */
const everythingOpen = computed(() => atlasIds.value.every((id) => openAtlas.value.has(id)) && closedScene.value.size === 0)
function toggleAll(): void {
  const r = allOpen(atlasIds.value, scenesByAtlas.value, !everythingOpen.value)
  openAtlas.value = r.openAtlas; closedScene.value = r.closedScene
}
</script>

<template>
  <div class="mn-left" data-testid="map-left">
    <div class="mn-left__tabs">
      <div class="mn-left__tablist" role="tablist" aria-label="左栏内容">
        <button class="mn-left__tab" type="button" role="tab" :aria-selected="tab === 'maps'" :aria-current="tab === 'maps' ? 'true' : undefined" data-testid="map-left-tab-maps" @click="tab = 'maps'">地图</button>
        <button class="mn-left__tab" type="button" role="tab" :aria-selected="tab === 'features'" :aria-current="tab === 'features' ? 'true' : undefined" data-testid="map-left-tab-features" @click="tab = 'features'">要素</button>
        <button class="mn-left__tab" type="button" role="tab" :aria-selected="tab === 'notes'" :aria-current="tab === 'notes' ? 'true' : undefined" data-testid="map-left-tab-notes" @click="tab = 'notes'">笔记</button>
      </div>
      <!-- 笔记页签：＋ 是写笔记，⋯ 是整页的导入导出；别的页签 ＋ 还是添加地图 -->
      <span v-if="tab === 'notes' && notes" class="mn-left__acts"><MoreMenu label="新建" icon="plus" :items="notes.plus" testid="notes-new" @select="notes.page($event)" /><MoreMenu label="笔记" :items="notes.more" testid="notes-more" @select="notes.page($event)" /></span>
      <button v-else class="mn-iconbtn" type="button" aria-label="添加地图" :title="map.readOnly ? READ_ONLY_TIP : '添加地图'" :disabled="map.readOnly" data-testid="map-left-new" @click="openAddMap({ atlas: map.atlasId })"><Icon name="plus" :size="16" /></button>
    </div>
    <MapFeatureList v-if="tab === 'features'" />
    <NotesTree v-else-if="tab === 'notes'" ref="notes" @picked="emit('picked')" @away="emit('away', $event)" />
    <template v-else>
    <div v-if="hasAnything" class="mn-left__find">
      <label class="mn-search mn-search--tree"><Icon name="magnifying-glass" :size="14" /><input v-model="query" type="text" placeholder="搜地图名…" aria-label="搜地图名" data-testid="map-tree-search" autocomplete="off" /><button v-if="query" class="mn-iconbtn" type="button" aria-label="清除搜索" data-testid="map-tree-search-x" @click="query = ''"><Icon name="x" :size="12" /></button></label>
      <SortMenu :mode="map.sceneOrder" testid="map-sort" @pick="map.setAtlasOrder($event)" />
      <button class="mn-iconbtn" type="button" :aria-label="everythingOpen ? '全部收起' : '全部展开'" :title="everythingOpen ? '全部收起' : '全部展开'" data-testid="map-tree-toggle-all" @click="toggleAll"><Icon name="arrows-down-up" :size="16" /></button>
    </div>
    <div class="mn-left__scroll">
      <MissingMapRows />
      <p v-if="!hasAnything && !map.missingBases.length" class="mn-left__none" data-testid="map-left-none">{{ NO_MAPS }}</p>
      <MapTree v-else-if="map.atlasList.length || map.loose.length" :query="query" @picked="emit('picked')" @clear="query = ''" />
    </div>
    </template>
  </div>
</template>
