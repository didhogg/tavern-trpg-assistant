<script setup lang="ts">
// 顶左轻条（设计 D07 / D28，a5fe6510 M1-2）：在工具丸正下方 6px，非阻断。只放真能做的按钮，后续阶段的按钮不画。
//   仅数据画布：只有文字；解析缓存缺失：[重新读取数据]（真可用，由用户主动点，绝不自动重建）；坐标未对齐：只有文字。
import { computed, ref } from 'vue'
import { baseOf } from '../../core/map/base'
import { useMapStore } from '../../stores/map'
import Icon from '../kit/Icon.vue'
import { useMapTools } from './tools'
import { openAddMap } from './add-map'
import { openAlign } from './open-b2'

const map = useMapStore()
const tools = useMapTools()
const busy = ref(false)
const failed = ref('')
const hasVector = computed(() => { const i = map.featureItems; return i.regions.length + i.streets.length + i.markers.length > 0 })
const dataOnly = computed(() => !!map.level && hasVector.value && baseOf(map.level).kind !== 'image')
const dataCount = computed(() => map.sceneLayers.length)
/** 这张图用到的、读取缓存不在了的来源。 */
const needBuild = computed(() => {
  const sc = map.current?._id
  if (!sc) return [] as string[]
  return [...map.sourceErrors.entries()].filter(([id, e]) => e.needsBuild && map.mapSources.some((s) => s.id === id && s.uses.some((u) => u.scene === sc))).map(([id]) => id)
})
/** 工具轻提示（D03-M3 第 1 条）：画线 / 面落笔中的操作提示；窄画布上 T1 的读数与 [去校准] 移到这里。 */
const strokeHint = computed(() => (tools.strokeN > 0 ? `已点 ${tools.strokeN} 处 · 双击/Enter 完成 · Backspace/Ctrl+Z 撤上一点` : ''))
const measureHint = computed(() => (tools.active === 'measure' && tools.env.canvasW < 460 && tools.mText ? `总长 ${tools.mText}${tools.snapAvail ? '' : '（比例未校准）'}` : ''))
/** 文件名里认出的网格规格（T4 未校准图的一键套用）：「24×16（约 140 px/格）」/「140 ppi（约 140 px/格）」。 */
const fnText = computed(() => {
  const g = tools.filenameGrid
  if (!g) return ''
  const n = (v: number): string => (Number.isInteger(v) ? String(v) : v.toFixed(1))
  return `${g.via === 'ppi' ? `${Math.round(g.size)} ppi` : `${n(g.cols)}×${n(g.rows)}`}（约 ${Math.round(g.size)} px/格）`
})
const misaligned = computed(() => !!map.current && !!map.level && (map.mismatchLevels.get(map.current._id)?.get(map.level._id)?.length ?? 0) > 0)

async function rebuild(): Promise<void> {
  if (busy.value) return
  busy.value = true; failed.value = ''
  try { for (const id of needBuild.value) await map.rebuildSource(id) } catch (e) { failed.value = e instanceof Error ? e.message : String(e) } finally { busy.value = false }
}
</script>

<template>
  <div v-if="dataOnly || needBuild.length || misaligned || strokeHint || measureHint || fnText" class="mn-notices" data-testid="map-notices">
    <p v-if="fnText" class="mn-notice" data-testid="map-notice-filename"><Icon name="info" :size="14" />检测到文件名标注 {{ fnText }}<button class="mn-notice__btn" type="button" data-testid="map-notice-filename-apply" @click="tools.applyFilenameGrid()">一键套用</button></p>
    <p v-if="strokeHint" class="mn-notice" data-testid="map-notice-stroke"><Icon name="info" :size="14" />{{ strokeHint }}</p>
    <p v-if="measureHint" class="mn-notice" data-testid="map-notice-measure"><Icon name="ruler" :size="14" />{{ measureHint }}<button v-if="!tools.snapAvail" class="mn-notice__btn" type="button" data-testid="map-notice-calibrate" @click="tools.select('grid')">去校准</button></p>
    <p v-if="dataOnly" class="mn-notice" data-testid="map-notice-data"><Icon name="info" :size="14" />仅数据画布（共 {{ dataCount }} 份数据）<button v-if="!map.readOnly && map.current && map.level" class="mn-notice__btn" type="button" data-testid="map-notice-add-base" @click="openAddMap({ scene: map.current._id, level: map.level._id })">添加底图…</button></p>
    <p v-if="needBuild.length" class="mn-notice is-warn" data-testid="map-notice-cache">
      <Icon name="warning" :size="14" /><span>{{ busy ? '正在重新读取…' : failed ? `读取失败：${failed}` : '部分原始图层需要重新读取后才能在画布显示' }}</span>
      <button class="mn-notice__btn" type="button" :disabled="busy" data-testid="map-notice-rebuild" @click="rebuild">重新读取数据</button>
    </p>
    <p v-if="misaligned" class="mn-notice is-warn" data-testid="map-notice-mismatch"><Icon name="warning" :size="14" />部分图层坐标与底图对不上，暂未显示<button v-if="!map.readOnly && map.current && map.level" class="mn-notice__btn" type="button" data-testid="map-notice-align" @click="openAlign(map.current._id, map.level._id)">手动对齐位置…</button></p>
  </div>
</template>
