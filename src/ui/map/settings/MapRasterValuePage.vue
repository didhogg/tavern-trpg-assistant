<script setup lang="ts">
// 读取高度 / 数值（设计 P05-C）：按像素位置读原文件里的原始数值（rasterWindow），完整精度照写，不换算成米数、不猜单位。
import { ref } from 'vue'
import { useMapStore } from '../../../stores/map'
import { reportError } from '../actions'

const props = defineProps<{ sourceId: string }>()
const map = useMapStore()
const x = ref(0), y = ref(0), band = ref(1)
const result = ref<string | null>(null)
const busy = ref(false)
async function read(): Promise<void> {
  busy.value = true
  try { const r = await map.rasterWindow(props.sourceId, Math.floor(x.value), Math.floor(y.value), 1, 1, Math.max(1, Math.floor(band.value))); result.value = JSON.stringify(r) } catch (e) { reportError(e, '读数值没成功') } finally { busy.value = false }
}
</script>

<template>
  <div class="map-form" data-testid="map-raster">
    <div class="map-form__inline">
      <label>位置 X <input v-model.number="x" class="map-input" type="number" min="0" step="1" style="width:7em"></label>
      <label>位置 Y <input v-model.number="y" class="map-input" type="number" min="0" step="1" style="width:7em"></label>
      <label>通道 <input v-model.number="band" class="map-input" type="number" min="1" step="1" style="width:5em"></label>
      <button class="trpg-btn trpg-btn--primary trpg-btn--small" type="button" :disabled="busy" data-testid="map-raster-read" @click="read">读取数值</button>
    </div>
    <p v-if="result !== null" class="map-recog" data-testid="map-raster-result">读取结果：{{ result }}（直接读文件里的原始数值，保留完整精度）</p>
  </div>
</template>
