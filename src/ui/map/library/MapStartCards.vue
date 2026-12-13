<script setup lang="ts">
// 本战役一张图都没有时画布中央的起手卡（设计稿 §8.1.1 空战役起手态）：
//   书架里已有地图 = [从地图库书架选取] [导入地图文件] [新建空白地图]；书架也空 = 只有后两张。新地图默认只放当前战役（驾驶员 12-14）。
import { computed } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useMapLibraryStore } from '../../../stores/map-library'
import Icon from '../../kit/Icon.vue'
import { openImport } from '../actions'
import { openManage } from './actions'

const map = useMapStore()
const lib = useMapLibraryStore()
const fromLib = computed(() => lib.shownBases.length > 0)
</script>

<template>
  <div class="map-center map-start" data-testid="map-start">
    <div class="map-center__box">
      <div class="map-center__title">当前战役还没有加载地图</div>
      <div class="map-cards">
        <button v-if="fromLib" class="map-card" type="button" :disabled="map.readOnly" data-testid="map-start-library" @click="openManage({ view: 'shelf' })"><Icon name="books" :size="24" />从地图库书架选取<span class="map-card__sub">选用书架上的地图集或单张地图</span></button>
        <button class="map-card" type="button" :disabled="map.readOnly" data-testid="map-start-import" @click="openImport()"><Icon name="upload-simple" :size="24" />导入地图文件<span class="map-card__sub">图片或地图数据包</span></button>
        <button class="map-card" type="button" :disabled="map.readOnly" data-testid="map-start-blank" @click="openImport({ blank: true, title: '新建空白地图' })"><Icon name="map-trifold" :size="24" />新建空白地图<span class="map-card__sub">从零新建，以后再补底图</span></button>
      </div>
    </div>
  </div>
</template>
