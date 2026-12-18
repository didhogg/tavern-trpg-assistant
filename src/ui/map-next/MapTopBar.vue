<script setup lang="ts">
// 地图顶栏（设计 §4.3 / D06）：40px 单行，宽 / 中窄 / 极窄三档降级。
// [←][→] 导航历史（纯内存 50 步）、面包屑（直属一层下拉）、搜地点（范围 ▾）、[eye 全知▾]（灰禁占位）、[books 地图管理]（宽 / 中窄 / 极窄三档：地图管理 / 管理 / 只留图标）、[＋ 添加地图]。
import { computed, inject, nextTick, ref, watch } from 'vue'
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from 'reka-ui'
import { shownPlayerOf } from '../../core/map/versions'
import { useMapStore } from '../../stores/map'
import Icon from '../kit/Icon.vue'
import MapCrumb from './MapCrumb.vue'
import MapSearchBox from './MapSearchBox.vue'
import type { Tier } from './layout'
import { useMapNav } from './nav'
import { openAddMap } from './add-map'
import { openManage } from './open-manage'
import { openSettings } from './open-settings'
import { ADD_MAP, READ_ONLY_TIP } from './texts'

const props = defineProps<{ tier: Tier }>()
const map = useMapStore()
const nav = useMapNav()
const searching = ref(false)
const box = ref<InstanceType<typeof MapSearchBox> | null>(null)
async function openSearch(): Promise<void> { searching.value = true; await nextTick(); box.value?.focus() }
function closeSearch(): void { searching.value = false }
// 窗口拉宽到宽屏档（搜索框本来就摆在顶栏里的档位）：窄屏的整行搜索形态自动退回宽屏的正常顶栏，不停留在整行搜索里
watch(() => props.tier, (t) => { if (t === 'wide' && searching.value) closeSearch() })
const limited = computed(() => map.local?.sight === 'limited')
const sightLabel = computed(() => (limited.value ? '限知' : '全知'))
/** 限知下真正显示的是不是玩家底图：本层（或当前 2V 版本）设了玩家底图才是；没设仍是完整底图。 */
const hasPlayer = computed(() => !!(map.level && shownPlayerOf(map.level)))
const portalTarget = inject<HTMLElement | undefined>('portalTarget', undefined)
const infoOpen = ref(false)
function toggleSight(): void { map.setSight(limited.value ? 'full' : 'limited'); infoOpen.value = false }
function setPlayerBase(): void { infoOpen.value = false; if (map.current && map.level) openSettings({ scene: map.current._id, level: map.level._id, tab: 'basic' }) }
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
        <button class="mn-ghost" type="button" :disabled="!map.local || !map.current" :title="`${sightLabel}（点一下切到${limited ? '全知' : '限知'}，Alt+V）`" :aria-label="`视野：${sightLabel}，点一下切到${limited ? '全知' : '限知'}`" data-testid="map-eye" :data-sight="limited ? 'limited' : 'full'" @click="toggleSight"><Icon :name="limited ? 'eye-slash' : 'eye'" :size="16" /><span v-if="tier !== 'narrow'">{{ sightLabel }}</span></button>
        <PopoverRoot v-if="limited" v-model:open="infoOpen">
          <PopoverTrigger as-child><button class="mn-iconbtn" type="button" aria-label="限知说明" title="限知说明" data-testid="map-eye-info"><Icon name="info" :size="16" /></button></PopoverTrigger>
          <PopoverPortal :to="portalTarget" :disabled="!portalTarget">
            <PopoverContent class="trpg-popover mn-eyeinfo" side="bottom" align="end" :side-offset="6" :collision-padding="8" data-testid="map-eye-info-pop">
              <template v-if="hasPlayer"><b>当前显示：玩家底图</b><p>限知视角下已自动切换为本层的玩家版地图</p></template>
              <template v-else>
                <b>当前显示：原底图</b><p>本层未设玩家底图，仍显示完整底图</p>
                <button v-if="!map.readOnly" class="trpg-btn trpg-btn--small" type="button" data-testid="map-eye-set-player" @click="setPlayerBase">设玩家底图…</button>
              </template>
            </PopoverContent>
          </PopoverPortal>
        </PopoverRoot>
        <button class="mn-ghost mn-manage-btn" type="button" title="地图管理" aria-label="地图管理" data-testid="map-top-manage" @click="openManage()"><Icon name="books" :size="16" /><span v-if="tier !== 'narrow'">{{ tier === 'wide' ? '地图管理' : '管理' }}</span></button>
        <button class="mn-add" type="button" :disabled="map.readOnly" :title="map.readOnly ? READ_ONLY_TIP : ADD_MAP" :aria-label="ADD_MAP" data-testid="map-top-new" @click="openAddMap({ atlas: map.atlasId })"><Icon name="plus" :size="16" /><span v-if="tier === 'wide'">{{ ADD_MAP }}</span></button>
      </div>
    </template>
    <template v-else>
      <button class="mn-iconbtn" type="button" aria-label="收起搜索" data-testid="map-search-close" @click="closeSearch"><Icon name="arrow-left" :size="16" /></button>
      <MapSearchBox ref="box" :tier="tier" expanded @done="closeSearch" @close="closeSearch" />
    </template>
  </header>
</template>
