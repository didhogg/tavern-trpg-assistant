<script setup lang="ts">
// 激活态控制条（设计 D03 双段骨架、D03-M3 第 1 条）：单行 34px「左固定 [←退出] ╷ 中部横滑 ╷ 右固定 [详情⌄]」。
// 画布宽 <460 时左右端与 T2 几何三选收为纯图标；T1 长读数移到终点气泡与药丸下轻条；T4 删静态文字，网格显隐收成眼睛。
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import Icon from '../kit/Icon.vue'
import Switch from '../kit/Switch.vue'
import { DRAW_KINDS, canFinish } from './tool-draw'
import { toolDef } from './tool-sets'
import { useMapTools } from './tools'

defineProps<{ narrow: boolean }>()
const tools = useMapTools()
const def = computed(() => toolDef(tools.active!))
const compact = computed(() => tools.env.canvasW < 460)
const scroller = ref<HTMLElement | null>(null)
const can = ref({ left: false, right: false })
let ro: ResizeObserver | undefined
function measure(): void { const el = scroller.value; can.value = el ? { left: el.scrollLeft > 1, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 1 } : { left: false, right: false } }
function step(d: -1 | 1): void { scroller.value?.scrollBy({ left: d * 96, behavior: 'smooth' }) }
onMounted(() => { ro = new ResizeObserver(measure); if (scroller.value) ro.observe(scroller.value); measure() })
onBeforeUnmount(() => ro?.disconnect())
watch(() => [tools.active, tools.strokeN > 0, compact.value, tools.mText], async () => { await nextTick(); measure() })
const uncalibrated = computed(() => !tools.snapAvail)
</script>

<template>
  <div class="mn-pill__body mn-pill__body--active" :data-compact="compact ? 'true' : undefined" :data-tool="tools.active ?? undefined" data-testid="map-toolbar">
    <button class="mn-pod mn-pod--exit" type="button" :title="`退出工具 (Esc)`" aria-label="退出工具" data-testid="map-tool-exit" @click="tools.exit()"><Icon name="arrow-left" :size="14" /><span v-if="!compact">退出</span></button>
    <i class="mn-pill__gsep" />
    <button v-if="can.left" class="mn-pill__arrow" type="button" aria-label="向左滚动" @click="step(-1)"><Icon name="caret-left" :size="12" /></button>
    <div ref="scroller" class="mn-pill__tools mn-pill__tools--scroll" data-testid="map-toolbar-mid" @scroll.passive="measure">
      <!-- T1 测距 -->
      <template v-if="tools.active === 'measure'">
        <button class="mn-pod mn-pod--tool" :class="{ 'is-on': tools.mMode === 'line' }" type="button" :aria-pressed="tools.mMode === 'line'" data-testid="map-measure-line" @click="tools.setMeasureMode('line')">直线</button>
        <i class="mn-pill__tsep" />
        <button class="mn-pod mn-pod--tool" :class="{ 'is-on': tools.mMode === 'poly' }" type="button" :aria-pressed="tools.mMode === 'poly'" data-testid="map-measure-poly" @click="tools.setMeasureMode('poly')">折线</button>
        <template v-if="!compact">
          <i class="mn-pill__gsep" />
          <span class="mn-read" data-testid="map-measure-read">{{ tools.mText || '点击地图设起点' }}</span>
          <button v-if="!tools.snapAvail && !tools.mText" class="mn-link" type="button" data-testid="map-measure-calibrate" @click="tools.select('grid')">去校准</button>
        </template>
        <i class="mn-pill__gsep" />
        <button class="mn-pod mn-pod--tool" type="button" :disabled="!tools.mPts.length" data-testid="map-measure-clear" @click="tools.clearMeasure()">清除</button>
      </template>
      <!-- T2 画图 -->
      <template v-else-if="tools.active === 'draw'">
        <template v-if="tools.strokeN > 0">
          <button class="mn-pod mn-pod--tool" type="button" data-testid="map-draw-cancel" @click="tools.cancelStroke()">{{ compact ? '取消' : '取消本笔' }}</button>
          <i class="mn-pill__tsep" />
          <button class="mn-pod mn-pod--tool is-primary" type="button" :disabled="!canFinish(tools.dKind, tools.strokeN)" data-testid="map-draw-finish" @click="tools.finishStroke()">{{ compact ? '完成' : '完成本笔' }}</button>
        </template>
        <template v-else>
          <template v-for="(k, i) in DRAW_KINDS" :key="k.kind">
            <i v-if="i" class="mn-pill__tsep" />
            <button class="mn-pod mn-pod--tool" :class="{ 'is-on': tools.dKind === k.kind }" type="button" :title="k.label" :aria-label="k.label" :aria-pressed="tools.dKind === k.kind" :data-testid="`map-draw-${k.kind}`" @click="tools.setDrawKind(k.kind)"><Icon :name="k.icon" :size="15" /><span v-if="!compact">{{ k.label }}</span></button>
          </template>
        </template>
        <i class="mn-pill__gsep" />
        <button class="mn-pod mn-pod--icon" type="button" :disabled="!tools.canUndo" title="撤销" aria-label="撤销" data-testid="map-draw-undo" @click="tools.undoStep()"><Icon name="arrow-counter-clockwise" :size="14" /></button>
        <button class="mn-pod mn-pod--icon" type="button" :disabled="!tools.canRedo" title="重做" aria-label="重做" data-testid="map-draw-redo" @click="tools.redoStep()"><Icon name="arrow-clockwise" :size="14" /></button>
        <i class="mn-pill__gsep" />
        <button class="mn-pod mn-pod--tool" :class="{ 'is-on': tools.snapOn, 'is-dim': uncalibrated }" type="button" :aria-pressed="tools.snapOn" :title="uncalibrated ? '当前地图未校准网格，无法开启吸附' : '吸附网格（按住 Alt 临时自由落点）'" data-testid="map-draw-snap" @click="tools.toggleSnap()"><Icon name="magnet" :size="14" /><span v-if="!compact">吸附</span></button>
      </template>
      <!-- T4 网格 -->
      <template v-else-if="tools.active === 'grid'">
        <span v-if="!compact" class="mn-pod mn-pod--label">网格显示</span>
        <Switch v-if="!compact" :model-value="tools.gridShown" label="网格显示" data-testid="map-grid-show" @update:model-value="tools.setGridShown($event)" />
        <button v-else class="mn-pod mn-pod--icon" type="button" :title="tools.gridShown ? '隐藏网格' : '显示网格'" :aria-label="tools.gridShown ? '隐藏网格' : '显示网格'" data-testid="map-grid-show" @click="tools.setGridShown(!tools.gridShown)"><Icon :name="tools.gridShown ? 'eye' : 'eye-slash'" :size="14" /></button>
        <i class="mn-pill__gsep" />
        <button class="mn-pod mn-pod--tool" type="button" :disabled="!tools.calibTouched" data-testid="map-grid-cancel" @click="tools.cancelCalib()">{{ compact ? '取消' : '取消调整' }}</button>
        <i class="mn-pill__tsep" />
        <button class="mn-pod mn-pod--tool is-primary" type="button" :disabled="!tools.canApply" data-testid="map-grid-apply" @click="tools.applyCalib()">{{ compact ? '应用' : '应用校准' }}</button>
      </template>
    </div>
    <button v-if="can.right" class="mn-pill__arrow" type="button" aria-label="向右滚动" @click="step(1)"><Icon name="caret-right" :size="12" /></button>
    <i class="mn-pill__gsep" />
    <button class="mn-pod mn-pod--detail" :class="{ 'is-on': tools.benchOpen }" type="button" :aria-pressed="tools.benchOpen" :title="tools.benchOpen ? '收起详细工作台' : '展开详细工作台'" :aria-label="tools.benchOpen ? '收起详细工作台' : '展开详细工作台'" data-testid="map-tool-detail" @click="tools.toggleBench()">
      <Icon v-if="compact" name="sliders-horizontal" :size="14" /><template v-else>{{ def.id === 'grid' ? '参数' : '详情' }}<Icon :name="tools.benchOpen ? 'caret-up' : 'caret-down'" :size="10" /></template>
    </button>
  </div>
</template>
