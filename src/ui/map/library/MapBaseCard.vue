<script setup lang="ts">
// 地图库空间右栏默认态：底本档案卡（设计稿 §8.1.1）。所属地图集 · 规格 · 被几个存档引用 · 版本记录。
// 「查看引用」「全部版本」「导出底本」属后面的单元（设计补稿第 5、8 条），先显示、点了说明。
import { computed, ref, watch } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useMapLibraryStore } from '../../../stores/map-library'
import { sceneFacts } from '../facts'
import { openSettings } from '../actions'
import { soon } from './actions'

const map = useMapStore()
const lib = useMapLibraryStore()
const s = computed(() => map.current)
const mark = computed(() => (s.value ? map.sceneMark(s.value._id) : null))
const versions = computed(() => (mark.value?.map ? lib.versionsOf(mark.value.map).slice(0, 3) : []))
const holders = ref<number | null>(null)
watch(() => [mark.value?.map, lib.bases] as const, async ([m]) => {
  holders.value = null
  if (!m) return
  try { holders.value = (await lib.holdersOf(m)).length } catch (e) { console.error('[trpg-assistant] 查底本引用失败', e) }
}, { immediate: true })
const day = (t: number) => new Date(t).toLocaleDateString('zh-CN')
</script>

<template>
  <section v-if="s && mark" class="map-base" data-testid="map-base-card">
    <div class="map-base__head">
      <h3 class="map-base__title">{{ s.name }}</h3>
      <span class="trpg-badge" data-testid="map-base-version">{{ mark.kind === 'new' ? '未发布' : `底本 v${mark.seq ?? '?'}` }}</span>
    </div>
    <dl class="map-base__facts">
      <dt>所属地图集</dt><dd>{{ map.atlas?.name ?? '未归类' }}</dd>
      <dt>规格</dt><dd>{{ sceneFacts(s) }}</dd>
      <template v-if="mark.map">
        <dt>引用</dt>
        <dd data-testid="map-base-holders">{{ holders === null ? '…' : holders ? `被 ${holders} 个存档引用` : '还没有存档在用' }} <button v-if="holders" class="map-link" type="button" @click="soon('版本历史与存档引用', 'L-B')">查看</button></dd>
      </template>
    </dl>
    <div v-if="mark.map" class="map-base__versions" data-testid="map-base-versions">
      <div class="map-base__sub">版本记录 <button v-if="versions.length" class="map-link" type="button" @click="soon('版本历史与存档引用', 'L-B')">全部</button></div>
      <div v-for="(v, i) in versions" :key="v.id" class="map-base__ver">v{{ v.seq }}<template v-if="i === 0"> 当前</template> · {{ day(v.createdAt) }}<span v-if="v.note" class="map-base__note"> · {{ v.note }}</span></div>
    </div>
    <p v-else class="map-empty-note">这张图还没发布过。点顶栏 [发布为 v1] 后，所有战役都能从地图库加入它。</p>
    <div class="map-base__actions">
      <button class="trpg-btn trpg-btn--small" type="button" :disabled="map.readOnly || map.editorPending" @click="openSettings(s._id)">地图设置与底图</button>
      <button v-if="mark.map" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" title="将在 L-C 开放" @click="soon('导出底本', 'L-C')">导出底本<span class="map-soon">待开放</span></button>
    </div>
  </section>
</template>
