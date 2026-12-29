<script setup lang="ts">
// 左栏的四个页签：地图、要素、笔记、棋子，和那一行最右边的 ＋、⋯。每一页自己的搜索、排序、树在各自的文件里。
import { computed, ref, watch } from 'vue'
import { useMapStore } from '../../stores/map'
import Icon from '../kit/Icon.vue'
import MapFeatureList from './MapFeatureList.vue'
import MoreMenu from '../kit/MoreMenu.vue'
import NotesTree from './notes/NotesTree.vue'
import MapTree from './MapTree.vue'
import TokenSourceList from './token/TokenSourceList.vue'
import { openAddMap } from './add-map'
import { READ_ONLY_TIP } from './texts'

const emit = defineEmits<{ picked: []; away: [on: boolean] }>()
const map = useMapStore()
const query = ref(''), notes = ref<InstanceType<typeof NotesTree> | null>(null)
/** 左栏两个标签：地图（树）/ 要素（勾选列表）；记在本机界面态里。 */
watch(() => map.spotlight?.n, () => { if (map.spotlight && map.local) map.local.ui.leftTab = 'notes' }) // 「看笔记」：切到笔记页签
const tab = computed<'maps' | 'features' | 'notes' | 'tokens'>({ get: () => { const at = map.local?.ui.leftTab; return at === 'features' || at === 'notes' || at === 'tokens' ? at : 'maps' }, set: (v) => { if (map.local) map.local.ui.leftTab = v } })
</script>

<template>
  <div class="mn-left" data-testid="map-left">
    <div class="mn-left__tabs">
      <div class="mn-left__tablist" role="tablist" aria-label="左栏内容">
        <button class="mn-left__tab" type="button" role="tab" :aria-selected="tab === 'maps'" :aria-current="tab === 'maps' ? 'true' : undefined" data-testid="map-left-tab-maps" @click="tab = 'maps'">地图</button>
        <button class="mn-left__tab" type="button" role="tab" :aria-selected="tab === 'features'" :aria-current="tab === 'features' ? 'true' : undefined" data-testid="map-left-tab-features" @click="tab = 'features'">要素</button>
        <button class="mn-left__tab" type="button" role="tab" :aria-selected="tab === 'notes'" :aria-current="tab === 'notes' ? 'true' : undefined" data-testid="map-left-tab-notes" @click="tab = 'notes'">笔记</button>
        <button class="mn-left__tab" type="button" role="tab" :aria-selected="tab === 'tokens'" :aria-current="tab === 'tokens' ? 'true' : undefined" data-testid="map-left-tab-tokens" @click="tab = 'tokens'">棋子</button>
      </div>
      <!-- 笔记页签：＋ 是写笔记，⋯ 是整页的导入导出；别的页签 ＋ 还是添加地图 -->
      <span v-if="tab === 'notes' && notes" class="mn-left__acts"><MoreMenu label="新建" icon="plus" :items="notes.plus" testid="notes-new" @select="notes.page($event)" /><MoreMenu label="笔记" :items="notes.more" testid="notes-more" @select="notes.page($event)" /></span>
      <button v-else class="mn-iconbtn" type="button" aria-label="添加地图" :title="map.readOnly ? READ_ONLY_TIP : '添加地图'" :disabled="map.readOnly" data-testid="map-left-new" @click="openAddMap({ atlas: map.atlasId })"><Icon name="plus" :size="16" /></button>
    </div>
    <MapFeatureList v-if="tab === 'features'" />
    <NotesTree v-else-if="tab === 'notes'" ref="notes" @picked="emit('picked')" @away="emit('away', $event)" />
    <TokenSourceList v-else-if="tab === 'tokens'" @picked="emit('picked')" />
    <MapTree v-else v-model:query="query" @picked="emit('picked')" />
  </div>
</template>
