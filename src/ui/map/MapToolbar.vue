<script setup lang="ts">
// 画布顶部悬浮工具药丸（P8-3 A1，设计 v5 D01；原顶栏②工具条整行取消）：按工具登记表画；没登记工具 = 不出现（父级判断）。
// 行为照旧：选中一个只它亮、其余变灰，最左出现 [← 退出工具]（A3 再重整工具内部）。
// labels：画布放得下才带文字，放不下只显示图标（悬停提示名字，读屏照读名字）。
import { useMapStore } from '../../stores/map'
import Icon from '../kit/Icon.vue'
import { useMapShell } from './shell'

/** locked：正在只读查看一张缺地图原始版本的图（设计稿 §8.4.3 B）：工具整条禁用。 */
defineProps<{ labels: boolean; locked?: boolean }>()
const map = useMapStore()
const shell = useMapShell()
const readOnlyBlocked = (t: { readOnlyOk?: boolean }): boolean => map.readOnly && !t.readOnlyOk
</script>

<template>
  <div class="map-toolbar" role="toolbar" aria-label="地图工具" data-testid="map-toolbar" :data-labels="labels ? 'true' : undefined">
    <button v-if="shell.tool.value" class="map-tool map-toolbar__exit" type="button" aria-label="退出工具" title="退出工具" data-testid="map-tool-exit" @click="shell.exitTool()"><Icon name="caret-left" :size="14" /><span v-if="labels">退出工具</span></button>
    <button
      v-for="t in shell.tools.value" :key="t.id" class="map-tool" type="button"
      :aria-pressed="map.ui?.tool === t.id" :disabled="locked || (!!map.ui?.tool && map.ui.tool !== t.id) || !!shell.toolBlocker(t) || readOnlyBlocked(t)"
      :title="locked ? '缺少地图原始版本，找回后可编辑' : readOnlyBlocked(t) ? `${t.label}：只读，另一个窗口在改` : shell.toolBlocker(t) ?? t.label" :aria-label="t.label" :data-testid="`map-tool-${t.id}`"
      @click="map.ui?.tool === t.id ? shell.exitTool() : shell.startTool(t.id)">
      <Icon :name="t.icon" :size="16" /><span v-if="labels">{{ t.label }}</span>
    </button>
  </div>
</template>
