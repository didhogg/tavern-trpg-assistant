<script setup lang="ts">
// 顶栏②工具条（骨架 §7.1.1，UNIT 0）：按工具登记表画；没登记工具 = 整行不出现（父级判断）。
// 地图库空间右侧是草稿条（P8-L1）。选中一个：只它亮，其余变灰；最左出现 [← 退出工具]。窄档只显示图标、放不下横滑。
import { useMapStore } from '../../stores/map'
import Icon from '../kit/Icon.vue'
import { useMapShell } from './shell'
import MapDraftBar from './library/MapDraftBar.vue'

/** compact：不是宽档时草稿条用短字（中档放不下整句，P8-L1）。 */
defineProps<{ narrow: boolean; compact?: boolean }>()
const map = useMapStore()
const shell = useMapShell()
</script>

<template>
  <div class="map-toolbar" role="toolbar" aria-label="地图工具" data-testid="map-toolbar">
    <button v-if="shell.tool.value" class="trpg-btn trpg-btn--small map-toolbar__exit" type="button" aria-label="退出工具" data-testid="map-tool-exit" @click="shell.exitTool()"><Icon name="caret-left" :size="14" /><template v-if="!narrow"> 退出工具</template></button>
    <button
      v-for="t in shell.tools.value" :key="t.id" class="map-tool" type="button"
      :aria-pressed="map.ui?.tool === t.id" :disabled="(!!map.ui?.tool && map.ui.tool !== t.id) || !!shell.toolBlocker(t) || (map.readOnly && !t.readOnlyOk)"
      :title="shell.toolBlocker(t) ?? t.label" :aria-label="t.label" :data-testid="`map-tool-${t.id}`"
      @click="map.ui?.tool === t.id ? shell.exitTool() : shell.startTool(t.id)">
      <Icon :name="t.icon" :size="16" /><span v-if="!narrow">{{ t.label }}</span>
    </button>
    <MapDraftBar :narrow="narrow || !!compact" />
  </div>
</template>
