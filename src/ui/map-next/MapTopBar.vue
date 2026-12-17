<script setup lang="ts">
// 地图顶栏（设计 §4.3 / D06）：40px 单行，宽 / 中窄 / 极窄三档降级。
// [←][→] 导航历史（纯内存 50 步）、面包屑（直属一层下拉）、搜地点（范围 ▾）、[eye 全知▾]（灰禁占位）、[＋ 添加地图]。[地图管理] 属 3A，不画。
import { nextTick, ref, watch } from 'vue'
import { useMapStore } from '../../stores/map'
import Icon from '../kit/Icon.vue'
import MapCrumb from './MapCrumb.vue'
import MapSearchBox from './MapSearchBox.vue'
import type { Tier } from './layout'
import { useMapNav } from './nav'
import { openNewBlank } from './open-new-blank'
import { ADD_MAP, EYE_TIP, READ_ONLY_TIP } from './texts'

const props = defineProps<{ tier: Tier }>()
const map = useMapStore()
const nav = useMapNav()
const searching = ref(false)
const box = ref<InstanceType<typeof MapSearchBox> | null>(null)
async function openSearch(): Promise<void> { searching.value = true; await nextTick(); box.value?.focus() }
function closeSearch(): void { searching.value = false }
// 窗口拉宽到宽屏档（搜索框本来就摆在顶栏里的档位）：窄屏的整行搜索形态自动退回宽屏的正常顶栏，不停留在整行搜索里
watch(() => props.tier, (t) => { if (t === 'wide' && searching.value) closeSearch() })
const sightLabel = (): string => (map.local?.sight === 'limited' ? '限知' : '全知')
defineExpose({ closeSearch, isSearching: () => searching.value })
</script>

<template>
  <header class="mn-top" :data-tier="tier" data-testid="map-topbar">
    <template v-if="!searching">
      <div class="mn-top__nav">
        <button class="mn-iconbtn" type="button" :disabled="!nav.hasBack" :title="nav.backName ? `返回「${nav.backName}」（Alt+←）` : '后退'" aria-label="后退" data-testid="map-nav-back" @click="nav.back()"><Icon name="arrow-left" :size="16" /></button>
        <button v-if="tier !== 'narrow'" class="mn-iconbtn" type="button" :disabled="!nav.hasForward" :title="nav.forwardName ? `前进到「${nav.forwardName}」（Alt+→）` : '前进'" aria-label="前进" data-testid="map-nav-forward" @click="nav.forward()"><Icon name="arrow-right" :size="16" /></button>
      </div>
      <MapCrumb :tier="tier" />
      <div class="mn-top__tools">
        <MapSearchBox v-if="tier === 'wide'" ref="box" :tier="tier" />
        <button v-else class="mn-iconbtn" type="button" aria-label="搜索" title="搜索" data-testid="map-search-open" @click="openSearch"><Icon name="magnifying-glass" :size="16" /></button>
        <button class="mn-ghost" type="button" disabled :title="EYE_TIP" :aria-label="`视野：${sightLabel()}（${EYE_TIP}）`" data-testid="map-eye"><Icon :name="map.local?.sight === 'limited' ? 'eye-slash' : 'eye'" :size="16" /><span v-if="tier !== 'narrow'">{{ sightLabel() }}</span><Icon name="caret-down" :size="12" /></button>
        <button class="mn-add" type="button" :disabled="map.readOnly" :title="map.readOnly ? READ_ONLY_TIP : ADD_MAP" :aria-label="ADD_MAP" data-testid="map-top-new" @click="openNewBlank({ atlas: map.atlasId })"><Icon name="plus" :size="16" /><span v-if="tier === 'wide'">{{ ADD_MAP }}</span></button>
      </div>
    </template>
    <template v-else>
      <button class="mn-iconbtn" type="button" aria-label="收起搜索" data-testid="map-search-close" @click="closeSearch"><Icon name="arrow-left" :size="16" /></button>
      <MapSearchBox ref="box" :tier="tier" expanded @done="closeSearch" @close="closeSearch" />
    </template>
  </header>
</template>
