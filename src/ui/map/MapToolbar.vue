<script setup lang="ts">
// 顶栏②工具条（骨架 §7.1.1，UNIT 0）：按工具登记表画；没登记工具 = 整行不出现（父级判断）。
// 选中一个：只它亮，其余变灰；最左出现 [← 退出工具]。窄档只显示图标、放不下横滑。
import { useMapStore } from '../../stores/map'
import Icon from '../kit/Icon.vue'
import { useMapShell } from './shell'

/** locked：正在只读查看一张缺地图原始版本的图（设计稿 §8.4.3 B）：工具整条禁用。 */
defineProps<{ narrow: boolean; compact?: boolean; locked?: boolean }>()
const map = useMapStore()
const shell = useMapShell()
</script>

<template>
  <div class="map-toolbar" role="toolbar" aria-label="地图工具" data-testid="map-toolbar">
    <button v-if="shell.tool.value" class="trpg-btn trpg-btn--small map-toolbar__exit" type="button" aria-label="退出工具" data-testid="map-tool-exit" @click="shell.exitTool()"><Icon name="caret-left" :size="14" /><template v-if="!narrow"> 退出工具</template></button>
    <button
      v-for="t in shell.tools.value" :key="t.id" class="map-tool" type="button"
      :aria-pressed="map.ui?.tool === t.id" :disabled="locked || (!!map.ui?.tool && map.ui.tool !== t.id) || !!shell.toolBlocker(t) || (map.readOnly && !t.readOnlyOk)"
      :title="locked ? '缺少地图原始版本，找回后可编辑' : shell.toolBlocker(t) ?? t.label" :aria-label="t.label" :data-testid="`map-tool-${t.id}`"
      @click="map.ui?.tool === t.id ? shell.exitTool() : shell.startTool(t.id)">
      <Icon :name="t.icon" :size="16" /><span v-if="!narrow">{{ t.label }}</span>
    </button>
  </div>
</template>
