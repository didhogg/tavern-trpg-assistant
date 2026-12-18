<script setup lang="ts">
// 包弹窗「地图」类别的多列表（设计 D16-B，复用库原生 .lib-table）：名称 / 章节 / 区块 / 玩家版 / 状态 / 来源。
//   数据整理在 library/map-view.ts；这里只排版、点行进详情。状态（用没用、缓存没缓存）后台逐行补，补好前显示「—」。
import { computed, ref, watch } from 'vue'
import ErrorBanner from './ErrorBanner.vue'
import Icon from '../kit/Icon.vue'
import { chapterCell, listingState, playerCell, regionsCell, sortRows, stateText, statusLabel, type MapListing, type MapRow, type MapSortKey } from '../../library/map-view'
import { useMapStore } from '../../stores/map'
import { rowStatuses } from './map-actions'
import { openMapDetail } from './open'

const props = defineProps<{ listing: MapListing; rows: MapRow[]; pack: { set: string; source: string; name: string } }>()
const emit = defineEmits<{ retry: []; manage: [] }>()
const map = useMapStore()

const sortKey = ref<MapSortKey | null>(null)
const dir = ref<'asc' | 'desc'>('asc')
function sortOn(k: MapSortKey): void {
  if (sortKey.value !== k) { sortKey.value = k; dir.value = 'asc' } else if (dir.value === 'asc') dir.value = 'desc'
  else sortKey.value = null
}
const shown = computed(() => sortRows(props.rows, sortKey.value, dir.value))
const state = computed(() => listingState(props.listing))

const status = ref<Record<string, string>>({})
let seq = 0
watch(() => props.listing, async (l) => {
  if (l.loaded < l.total || !l.rows.length) return
  const mine = ++seq
  try {
    const got = await rowStatuses(map, l.rows)
    if (mine === seq) status.value = Object.fromEntries(Object.entries(got).map(([k, v]) => [k, statusLabel(v.uses, v.cached)]))
  } catch (e) { console.error('[trpg-assistant] 读取地图使用状态失败', e) }
}, { immediate: true })
const ariaSort = (k: MapSortKey): 'ascending' | 'descending' | undefined => (sortKey.value === k ? (dir.value === 'asc' ? 'ascending' : 'descending') : undefined)
const open = (r: MapRow): void => openMapDetail({ ...r.map.ref, name: r.name, pack: props.pack })
const problemText = computed(() => props.listing.problems.map((p) => `《${p.name}》：${'message' in p.state ? p.state.message : p.state.state}`).join('；'))
const broken = computed(() => (state.value.kind === 'broken' ? stateText(state.value.outcome.state.state as Exclude<typeof state.value.outcome.state.state, 'ok'>, 'message' in state.value.outcome.state ? state.value.outcome.state.message : '') : null))
</script>

<template>
  <div data-testid="pack-map-table">
    <ErrorBanner v-if="listing.problems.length && state.kind === 'rows'" :text="`有 ${listing.problems.length} 本资料的地图目录未能读取（${problemText}）`" what="读取地图目录" :actions="[{ label: '重试', run: async () => emit('retry') }]" />
    <div v-if="state.kind === 'loading'" class="lib-skel" aria-busy="true"><i /><i style="width:80%" /><i style="width:60%" /></div>
    <div v-else-if="broken" class="lib-state" data-testid="map-state">
      <h3>{{ broken.title }}</h3><p class="lib-muted">{{ broken.body }}</p>
      <button v-if="broken.action === 'retry'" class="trpg-btn" type="button" @click="emit('retry')"><Icon name="arrow-clockwise" :size="14" />重试</button>
      <button v-else-if="broken.action" class="trpg-btn" type="button" @click="emit('manage')">{{ broken.action === 'download' ? '去下载' : '去重新安装' }}</button>
    </div>
    <div v-else-if="state.kind === 'none'" class="lib-state"><h3>这个包里没有收录地图</h3></div>
    <div v-else-if="!shown.length" class="lib-state"><h3>没有符合的</h3></div>
    <div v-else class="lib-tablewrap">
      <table class="lib-table">
        <thead>
          <tr>
            <th :aria-sort="ariaSort('name')"><button class="lib-th" type="button" @click="sortOn('name')">名称<Icon :name="sortKey === 'name' && dir === 'desc' ? 'sort-descending' : 'sort-ascending'" :size="14" :class="{ 'lib-sortable': sortKey !== 'name' }" /></button></th>
            <th :aria-sort="ariaSort('chapter')"><button class="lib-th" type="button" @click="sortOn('chapter')">章节<Icon :name="sortKey === 'chapter' && dir === 'desc' ? 'sort-descending' : 'sort-ascending'" :size="14" :class="{ 'lib-sortable': sortKey !== 'chapter' }" /></button></th>
            <th>区块</th><th>玩家版</th><th>状态</th><th class="lib-src">来源</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in shown" :key="r.key" tabindex="0" data-testid="map-row" @click="open(r)" @keydown.enter="open(r)">
            <td class="lib-name">{{ r.name }}<span v-if="r.orphanPlayer" class="trpg-badge" style="margin-left: var(--sp-2)">玩家版</span></td>
            <td :title="r.chapterAll">{{ chapterCell(r) }}</td>
            <td>{{ regionsCell(r) }}</td>
            <td>{{ playerCell(r) }}</td>
            <td data-testid="map-status">{{ status[r.key] ?? '—' }}</td>
            <td class="lib-src">{{ r.source }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
