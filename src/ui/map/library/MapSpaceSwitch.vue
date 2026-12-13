<script setup lang="ts">
// 顶栏①最左的双空间切换（设计稿 §8.1.1）：有战役 = [本战役 | 地图库]（窄屏 [战役|库]）；没开战役 = 静态 [地图库] 徽标。
// 地图库专用小窗第一次启动时旁边显示「准备编辑环境…」，失败显示 [重试]（设计补稿第 4 条）。
import { computed, watch } from 'vue'
import { useMapStore } from '../../../stores/map'
import Icon from '../../kit/Icon.vue'
import Segmented from '../../kit/Segmented.vue'

const props = defineProps<{ narrow: boolean }>()
const map = useMapStore()
const options = computed(() => (props.narrow ? [{ value: 'campaign', label: '战役' }, { value: 'library', label: '库' }] : [{ value: 'campaign', label: '本战役' }, { value: 'library', label: '地图库' }]))
const space = computed({ get: () => map.space, set: (v: string) => { map.space = v === 'library' ? 'library' : 'campaign' } })
// 进地图库空间且没开战役：预热地图库小窗（浏览不等它，只锁写入）
watch(() => map.kernelKey, () => map.warmEditor(), { immediate: true })
const PREP = '首次进入地图库需几秒准备编辑环境，浏览不受影响'
</script>

<template>
  <div class="map-space" data-testid="map-space">
    <Segmented v-if="map.inCampaign" v-model="space" :options="options" label="看本战役的地图还是全局地图库" />
    <span v-else class="map-space__solo" title="打开或新建战役后可进入本战役地图" data-testid="map-space-solo">地图库</span>
    <span v-if="map.editorState === 'starting' || (map.editorPending && map.editorState === 'idle')" class="trpg-badge" :title="PREP" data-testid="map-editor-starting"><span class="trpg-spinner" aria-hidden="true" /><template v-if="!narrow">准备编辑环境…</template></span>
    <span v-else-if="map.editorState === 'failed'" class="trpg-badge" data-tone="warn" data-testid="map-editor-failed">
      <Icon name="warning" :size="14" /><template v-if="!narrow">编辑环境未启动</template>
      <button class="map-link" type="button" data-testid="map-editor-retry" @click="map.warmEditor()">重试</button>
    </span>
  </div>
</template>
