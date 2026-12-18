<script setup lang="ts">
// 缺原版的旧图在树里的位置（设计 §5.4 M7）：地图行前置 [!] + 副标「加载异常」，点 [!] 弹小窗写清缺什么 + [处理…] 进 D15-A；只有真缺的才出现，打开存档时能静默转独立的不会出现在这里。
import { useMapStore } from '../../stores/map'
import Icon from '../kit/Icon.vue'
import { openRecover } from './open-recover'

defineProps<{ compact?: boolean }>()
const map = useMapStore()
</script>

<template>
  <ul v-if="map.missingBases.length" class="mn-missing" data-testid="map-missing">
    <li v-for="m in map.missingBases" :key="m.ref.map" class="mn-missing__row" :data-testid="`map-missing-${m.ref.map}`">
      <Icon name="warning" :size="14" />
      <span class="mn-missing__name">{{ m.ref.name || '未命名地图' }}<em>加载异常</em></span>
      <button class="trpg-btn trpg-btn--small" type="button" :data-testid="`map-missing-fix-${m.ref.map}`" @click="openRecover({ missing: m.ref.map })">处理…</button>
    </li>
  </ul>
</template>
