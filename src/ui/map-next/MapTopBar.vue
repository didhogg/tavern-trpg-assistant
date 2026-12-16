<script setup lang="ts">
// 地图顶栏（设计 §4.3）：40px 单行，宽 / 中窄 / 极窄三档降级；中窄 / 极窄点 [search] 在顶栏原位展开全宽搜索条。
// 1A：[新建]、[search] 的展开收回是真的；历史、面包屑下拉、宽屏搜索框、视野开关是 1B 才接通的禁用件。[地图管理] 属 3A，不画。
import { nextTick, ref } from 'vue'
import { useMapStore } from '../../stores/map'
import Icon from '../kit/Icon.vue'
import type { Tier } from './layout'
import { openNewBlank } from './open-new-blank'
import { ADD_MAP, EYE_TIP, NO_MAPS_CRUMB, PHASE_1B, READ_ONLY_TIP } from './texts'

defineProps<{ tier: Tier }>()
const map = useMapStore()
const searching = ref(false)
const input = ref<HTMLInputElement | null>(null)
const query = ref('')
async function openSearch(): Promise<void> { searching.value = true; await nextTick(); input.value?.focus() }
function closeSearch(): void { searching.value = false; query.value = '' }
const sightLabel = (): string => (map.local?.sight === 'limited' ? '限知' : '全知')
defineExpose({ closeSearch, isSearching: () => searching.value })
</script>

<template>
  <header class="mn-top" :data-tier="tier" data-testid="map-topbar" @keydown.esc="closeSearch">
    <template v-if="!searching">
      <div class="mn-top__nav">
        <button class="mn-iconbtn" type="button" disabled :title="PHASE_1B" aria-label="后退（下一阶段开放）"><Icon name="arrow-left" :size="16" /></button>
        <button v-if="tier !== 'narrow'" class="mn-iconbtn" type="button" disabled :title="PHASE_1B" aria-label="前进（下一阶段开放）"><Icon name="arrow-right" :size="16" /></button>
      </div>
      <nav class="mn-crumb" aria-label="当前位置" data-testid="map-crumb">
        <template v-if="map.current">
          <template v-if="tier === 'wide'"><span class="mn-crumb__seg">{{ map.atlas?.name ?? '未归类' }}</span><span class="mn-crumb__sep">›</span></template>
          <template v-else-if="tier === 'mid'"><span class="mn-crumb__seg mn-crumb__more">⋯</span><span class="mn-crumb__sep">›</span></template>
          <span class="mn-crumb__cur" :title="map.current.name">{{ map.current.name }}</span>
        </template>
        <span v-else class="mn-crumb__cur" data-testid="map-crumb-none">{{ NO_MAPS_CRUMB }}</span>
      </nav>
      <div class="mn-top__tools">
        <label v-if="tier === 'wide'" class="mn-search is-disabled" :title="PHASE_1B"><Icon name="magnifying-glass" :size="14" /><input type="text" disabled placeholder="搜地点…" aria-label="搜索（下一阶段开放）" /></label>
        <button v-else class="mn-iconbtn" type="button" aria-label="搜索" title="搜索" data-testid="map-search-open" @click="openSearch"><Icon name="magnifying-glass" :size="16" /></button>
        <button class="mn-ghost" type="button" disabled :title="EYE_TIP" :aria-label="`视野：${sightLabel()}（${EYE_TIP}）`" data-testid="map-eye"><Icon :name="map.local?.sight === 'limited' ? 'eye-slash' : 'eye'" :size="16" /><span v-if="tier !== 'narrow'">{{ sightLabel() }}</span><Icon name="caret-down" :size="12" /></button>
        <button class="mn-add" type="button" :disabled="map.readOnly" :title="map.readOnly ? READ_ONLY_TIP : ADD_MAP" :aria-label="ADD_MAP" data-testid="map-top-new" @click="openNewBlank({ atlas: map.atlasId })"><Icon name="plus" :size="16" /><span v-if="tier === 'wide'">{{ ADD_MAP }}</span></button>
      </div>
    </template>
    <template v-else>
      <button class="mn-iconbtn" type="button" aria-label="收起搜索" data-testid="map-search-close" @click="closeSearch"><Icon name="arrow-left" :size="16" /></button>
      <label class="mn-search is-open"><Icon name="magnifying-glass" :size="14" /><input ref="input" v-model="query" type="text" placeholder="搜地点、区域或笔记…" aria-label="搜索地点、区域或笔记" data-testid="map-search-input" /><button v-if="query" class="mn-iconbtn" type="button" aria-label="清除" @click="query = ''"><Icon name="x" :size="14" /></button></label>
      <button class="mn-ghost" type="button" disabled :title="PHASE_1B" aria-label="范围：本图（下一阶段开放）">本图<Icon name="caret-down" :size="12" /></button>
    </template>
  </header>
</template>
