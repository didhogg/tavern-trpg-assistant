<script setup lang="ts">
// 左下视图胶囊最右的 [☰ 显示]（设计 v5 D01 / D24 入口位，P8-3 A2，驾驶员 12-16）：往上弹「地图显示」小窗。
// 只放现在已有的本机观看开关：快捷方案 = 左栏「要素」的内置镜片；地图网格 = 左下 [#] 同一个开关。字号 / 密度 / 底图亮度等滑杆 P8-5 才有后端，不画。
import { PopoverClose, PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from 'reka-ui'
import { computed, inject, ref } from 'vue'
import { useMapStore } from '../../../stores/map'
import Icon from '../../kit/Icon.vue'
import Switch from '../../kit/Switch.vue'
import { useLenses } from '../features/lenses'

const map = useMapStore()
const open = ref(false)
const portalTarget = inject<HTMLElement | undefined>('portalTarget', undefined)
const { builtin, current, apply } = useLenses()
const shown = computed({ get: () => map.gridShown, set: (v: boolean) => map.setGridShown(v) })
/** 去左栏「要素」：切到那个标签并打开左栏（中 / 窄档 = 盖出来）。 */
function toFeatures(): void {
  const u = map.ui, st = map.local
  if (!u || !st) return
  u.leftTab = 'features'
  st.left = true
  u.peek = true
  open.value = false
}
</script>

<template>
  <PopoverRoot v-model:open="open">
    <PopoverTrigger as-child>
      <button class="map-status__key" type="button" aria-label="地图显示" title="地图显示（只影响你的屏幕）" :aria-expanded="open" data-testid="map-display-btn"><Icon name="sliders-horizontal" :size="15" /></button>
    </PopoverTrigger>
    <PopoverPortal :to="portalTarget" :disabled="!portalTarget">
      <PopoverContent class="trpg-help-card map-display" side="top" align="start" :side-offset="8" :collision-padding="10" data-testid="map-display-pop">
        <div class="map-display__head">
          <strong>地图显示</strong>
          <PopoverClose class="trpg-icon-btn" aria-label="关闭"><Icon name="x" :size="14" /></PopoverClose>
        </div>
        <p class="map-display__note"><Icon name="info" :size="13" /> 只影响你自己的屏幕，不改战役和存档</p>
        <div class="map-display__row">
          <span class="map-display__label">快捷方案</span>
          <div class="map-display__lenses" role="group" aria-label="快捷方案">
            <button v-for="l in builtin" :key="l.name" class="map-draw__kind" type="button" :aria-pressed="current === l.name" :data-testid="`map-display-lens-${l.name}`" @click="apply(l.name)">{{ l.name }}</button>
          </div>
        </div>
        <div v-if="map.gridOn" class="map-display__row">
          <span class="map-display__label">地图网格</span>
          <Switch v-model="shown" label="地图网格" data-testid="map-display-grid" />
        </div>
        <button class="map-link map-display__link" type="button" data-testid="map-display-features" @click="toFeatures">想改单个图层颜色、图标 → 去左栏「要素」</button>
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>
