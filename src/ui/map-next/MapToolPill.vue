<script setup lang="ts">
// 顶左锚定、可水平展开 / 收起的工具集药丸（设计 §3.3、D02-C 方案 T-L、D03-M3 第 1 条）。
//   待命态：[‹] ╷ [通用▾] ╷ 画图 网格 测距 ╷ [gear]；点一个工具 = 变形成该工具的控制条（ToolActiveBar）。
//   宽 / 中窄（页宽 ≥440）始终「图标 + 文字」，仅极窄（<440）切紧凑纯图标。工具激活时无视「收起」，退出后回到原来的开合态。
import Icon from '../kit/Icon.vue'
import MapToolSetMenu from './ToolSetMenu.vue'
import ToolActiveBar from './ToolActiveBar.vue'
import { openToolSettings } from './tool-dialogs'
import { PLACE_HINT, PLACE_HINT_SHORT } from './texts'
import { useMapStore } from '../../stores/map'
import { useMapTools } from './tools'

defineProps<{ collapsed: boolean; narrow: boolean }>()
defineEmits<{ toggle: [] }>()
const tools = useMapTools()
const map = useMapStore()
</script>

<template>
  <div class="mn-pill" :class="{ 'is-collapsed': collapsed && !tools.active && !tools.placing, 'is-active': !!tools.active || tools.placing }" data-testid="map-toolpill" :data-collapsed="collapsed && !tools.active && !tools.placing ? 'true' : 'false'" :data-active="tools.active ?? undefined">
    <ToolActiveBar v-if="tools.active" :narrow="narrow" />
    <div v-else-if="tools.placing" class="mn-pill__body mn-pill__body--active" data-tool="place" data-testid="map-place-bar">
      <button class="mn-pod mn-pod--exit" type="button" title="取消放置 (Esc)" aria-label="取消放置" data-testid="map-place-cancel" @click="map.stopPicking()"><Icon name="arrow-left" :size="14" /><span v-if="!narrow">取消</span></button>
      <i class="mn-pill__gsep" />
      <Icon name="map-pin" :size="14" class="mn-pill__pinico" />
      <span class="mn-read" data-testid="map-place-hint">{{ narrow ? PLACE_HINT_SHORT : (map.pickRequest ? map.pickHint : PLACE_HINT) }}</span>
    </div>
    <button v-else-if="collapsed" class="mn-pill__open" type="button" aria-label="展开工具栏" title="展开工具栏" data-testid="map-toolpill-open" @click="$emit('toggle')">
      <Icon name="wrench" :size="16" /><span v-if="!narrow">工具</span><Icon name="caret-right" :size="12" />
    </button>
    <div v-else class="mn-pill__body" :data-narrow="narrow ? 'true' : undefined">
      <button class="mn-pod mn-pod--close" type="button" aria-label="收起工具栏" title="收起工具栏" data-testid="map-toolpill-close" @click="$emit('toggle')"><Icon name="caret-left" :size="12" /></button>
      <i class="mn-pill__gsep" />
      <MapToolSetMenu :narrow="narrow" />
      <i class="mn-pill__gsep" />
      <div class="mn-pill__tools" data-testid="map-toolpill-tools">
        <template v-for="(t, i) in tools.visibleTools" :key="t.id">
          <i v-if="i" class="mn-pill__tsep" />
          <button class="mn-pod mn-pod--tool" type="button" :disabled="!tools.availability(t.id).ok" :title="tools.availability(t.id).ok ? `${t.label}（${t.key}）` : tools.availability(t.id).reason" :aria-label="tools.availability(t.id).ok ? t.label : `${t.label}（${tools.availability(t.id).reason}）`" :data-testid="`map-tool-${t.id}`" @click="tools.select(t.id)"><Icon :name="t.icon" :size="15" /><span v-if="!narrow">{{ t.label }}</span></button>
        </template>
      </div>
      <i class="mn-pill__gsep" />
      <button class="mn-pod mn-pod--icon" type="button" title="工具总设置" aria-label="工具总设置" data-testid="map-toolpill-gear" @click="openToolSettings()"><Icon name="gear" :size="14" /></button>
    </div>
  </div>
</template>
