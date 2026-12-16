<script setup lang="ts">
// 网格校准的药丸控制条（设计 v5 D03 · T4）：「校准中 │ [网格显示 ━●] │ [取消调整] [应用校准●] │ [参数 ⌄]」。
// 改动只在画布预览（stores/map.ts 网格草稿）；[应用校准] 一次写进存档并退出工具；[取消调整] 回到进入前、留在工具里。
// 「网格显示」= 左下 [#] 同一个本机观看开关（驾驶员 12-16：只留设计稿里的这两个网格开关）；校准时网格总会临时显示，开关管退出后显不显示。
import { computed } from 'vue'
import { useMapStore } from '../../../stores/map'
import Icon from '../../kit/Icon.vue'
import MoreMenu from '../../kit/MoreMenu.vue'
import Switch from '../../kit/Switch.vue'
import { reportError } from '../actions'
import { useMapShell } from '../shell'

const props = defineProps<{ compact?: boolean }>()
const map = useMapStore()
const shell = useMapShell()
const folded = computed(() => !!map.ui?.folded)
const shown = computed({ get: () => map.gridShown, set: (v: boolean) => map.setGridShown(v) })
async function apply(): Promise<void> {
  try { await map.flushGrid(); shell.exitTool() } catch (e) { reportError(e, '网格没存上') }
}
const more = computed(() => [{ key: 'fold', label: folded.value ? '展开参数' : '收起参数', icon: folded.value ? 'caret-up' : 'caret-down' }])
</script>

<template>
  <!-- 窄到要收起时「校准中」先让位（药丸最前面的 [‹ 退出] 已说明在工具里） -->
  <template v-if="!props.compact">
    <span class="map-pill__label" data-testid="map-pill-label"><Icon name="grid-four" :size="15" /> 校准中</span>
    <span class="map-pill__sep" aria-hidden="true" />
  </template>
  <span class="map-pill__switch" title="校准时网格总会显示；这里管退出后显不显示"><span v-if="!props.compact">网格显示</span><Switch v-model="shown" label="网格显示" data-testid="map-grid-shown" /></span>
  <span class="map-pill__sep" aria-hidden="true" />
  <button class="map-tool" type="button" :disabled="!map.gridDirty" data-testid="map-grid-cancel" @click="map.discardGrid()">取消调整</button>
  <button class="map-tool map-tool--primary" type="button" :disabled="map.readOnly" data-testid="map-grid-apply" @click="apply">应用校准</button>
  <template v-if="!props.compact">
    <span class="map-pill__sep" aria-hidden="true" />
    <button class="map-tool" type="button" :aria-expanded="!folded" data-testid="map-pill-fold" @click="shell.setFolded(!folded)">参数 <Icon :name="folded ? 'caret-up' : 'caret-down'" :size="12" /></button>
  </template>
  <MoreMenu v-else label="更多" icon="dots-three" :items="more" testid="map-pill-more" @select="shell.setFolded(!folded)" />
</template>
