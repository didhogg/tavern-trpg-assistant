<script setup lang="ts">
// 画图工作台标题右侧的 [↶] [↷]（骨架 §7.5.1：撤销 / 重做只在这一处）。每步 = 一件东西改前 / 改后，最多 10 步（stores/map.ts 画图历史）。
import { useMapStore } from '../../../stores/map'
import Icon from '../../kit/Icon.vue'
import { reportError } from '../actions'

const map = useMapStore()
const run = (f: () => Promise<void>, what: string) => { f().catch((e: unknown) => reportError(e, what)) }
</script>

<template>
  <!-- 地图库空间：撤销统一走顶栏草稿条的 [↶][↷]，这里不再放一套（设计补稿第 6 条） -->
  <template v-if="map.space !== 'library'">
  <button class="trpg-icon-btn" type="button" aria-label="撤销" title="撤销" :disabled="!map.drawHistory.past.length || map.readOnly" data-testid="map-draw-undo" @click="run(map.undoDraw, '撤销没成功')"><Icon name="arrow-counter-clockwise" :size="16" /></button>
  <button class="trpg-icon-btn" type="button" aria-label="重做" title="重做" :disabled="!map.drawHistory.future.length || map.readOnly" data-testid="map-draw-redo" @click="run(map.redoDraw, '重做没成功')"><Icon name="arrow-clockwise" :size="16" /></button>
  </template>
</template>
