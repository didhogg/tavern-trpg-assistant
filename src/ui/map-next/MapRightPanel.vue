<script setup lang="ts">
// 右栏 / 极窄下栏里的「队伍」块（设计 D01、D04-A、D20 基础、Q4）。1A 没有可放置的坐标：位置与附近按设计写死的零虚构文案，
// 移动方式与三个操作是 1B 才接通的禁用件。
import { computed } from 'vue'
import { useMapStore } from '../../stores/map'
import Icon from '../kit/Icon.vue'
import { NEARBY_EMPTY, NOT_PLACED, NOT_PLACED_BLANK, NO_MAPS_NEARBY, NO_MAPS_WHERE, PHASE_1B } from './texts'

const props = defineProps<{ mode: 'none' | 'blank' | 'base' }>()
const map = useMapStore()
const count = computed(() => map.members.length)
const where = computed(() => (props.mode === 'none' ? NO_MAPS_WHERE : props.mode === 'blank' ? NOT_PLACED_BLANK : NOT_PLACED))
const nearby = computed(() => (props.mode === 'none' ? NO_MAPS_NEARBY : NEARBY_EMPTY))
</script>

<template>
  <div class="mn-right" data-testid="map-right">
    <div class="mn-right__head">
      <span class="mn-right__title"><Icon name="crosshair-simple" :size="16" />队伍（{{ count }}人）</span>
      <button class="mn-ghost" type="button" disabled :title="PHASE_1B" aria-label="移动方式：自由落点（下一阶段开放）">移动：自由落点<Icon name="caret-down" :size="12" /></button>
    </div>
    <p class="mn-right__where" data-testid="map-where">在：{{ where }}</p>
    <div class="mn-right__acts">
      <button v-for="a in ['居中', '放置', '清除']" :key="a" class="trpg-btn mn-small" type="button" disabled :title="PHASE_1B">{{ a }}</button>
    </div>
    <div class="mn-right__nearby">
      <h3>附近</h3>
      <p data-testid="map-nearby">{{ nearby }}</p>
    </div>
  </div>
</template>
