<script setup lang="ts">
// 顶栏下的暖色横幅（设计稿 §8.4.3）：本战役有图找不到地图库原始版本时常驻一条，点 [处理缺少的地图…] 进抽屉内页。
import { useMapStore } from '../../../stores/map'
import Icon from '../../kit/Icon.vue'
import { missingPage } from './actions'

const map = useMapStore()
</script>

<template>
  <div v-if="map.missingBases.length" class="map-missing-bar" role="status" data-testid="map-missing-bar">
    <Icon name="warning" :size="14" />
    <span>本战役有 {{ map.missingBases.length }} 张地图缺少地图库原始版本，您的修改与笔记已原样保留</span>
    <button class="trpg-btn trpg-btn--small" type="button" data-testid="map-missing-open" @click="missingPage()">处理缺少的地图…</button>
  </div>
</template>
