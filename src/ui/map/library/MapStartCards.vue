<script setup lang="ts">
// 一张图都没有时画布中央的起手卡（设计稿 §8.1.4 + 设计补稿第 4 条）。
//   本战役：库里有底本 = [从地图库加载] [导入地图文件] [新建空白地图]；库是空的 = 只有后两张。
//   地图库：[导入地图文件] [新建空白地图]，编辑环境第一次准备时下面写一句「约几秒」。
import { computed } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useMapLibraryStore } from '../../../stores/map-library'
import Icon from '../../kit/Icon.vue'
import { openImport } from '../actions'
import { openLibraryPicker } from './actions'

const map = useMapStore()
const lib = useMapLibraryStore()
const inLibrary = computed(() => map.space === 'library')
const fromLib = computed(() => !inLibrary.value && lib.shownBases.length > 0)
const off = computed(() => map.readOnly || map.editorPending)
</script>

<template>
  <div class="map-center map-start" data-testid="map-start">
    <div class="map-center__box">
      <div class="map-center__title">{{ inLibrary ? '全局地图库里还没有底本' : '当前战役还没有加载地图' }}</div>
      <div class="map-cards">
        <button v-if="fromLib" class="map-card" type="button" :disabled="map.readOnly" data-testid="map-start-library" @click="openLibraryPicker()"><Icon name="books" :size="24" />从地图库加载<span class="map-card__sub">选用已有地图集或单张底本（推荐）</span></button>
        <button class="map-card" type="button" :disabled="off" data-testid="map-start-import" @click="openImport()"><Icon name="upload-simple" :size="24" />导入地图文件<span class="map-card__sub">{{ inLibrary ? '图片或地图数据包，存成底本' : '图片或地图数据包，默认收进地图库' }}</span></button>
        <button class="map-card" type="button" :disabled="off" data-testid="map-start-blank" @click="openImport({ title: '新建空白地图' })"><Icon name="map-trifold" :size="24" />新建空白地图<span class="map-card__sub">从零新建，以后再补底图</span></button>
      </div>
      <div v-if="map.editorPending && map.editorState !== 'failed'" class="map-center__hint" data-testid="map-start-preparing"><span class="trpg-spinner" aria-hidden="true" /> 首次准备地图库编辑环境（约几秒），准备好后即可操作…</div>
    </div>
  </div>
</template>
