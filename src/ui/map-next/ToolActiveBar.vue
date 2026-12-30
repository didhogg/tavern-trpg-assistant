<script setup lang="ts">
// 激活态控制条（设计 D03 双段骨架、D03-M3 第 1 条）：单行 34px「左固定 [←退出] ╷ 中部横滑 ╷ 右固定 [详情⌄]」。
// 画布宽 <460 时左右端与 T2 几何三选收为纯图标；T1 长读数移到终点气泡与药丸下轻条；T4 删静态文字，网格显隐收成眼睛。
//   T4 整行（退出 + 网格显示 + 线色三点 + 重置 + 取消 + 应用校准 + 参数）按现有按钮宽度算约要 520px，放不进设计稿写的 460，所以 T4 的紧凑档阈值是 540（实测定）。
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import Icon from '../kit/Icon.vue'
import GridKindMenu from './GridKindMenu.vue'
import { DRAW_MODES } from './tool-draw'
import { LINE_COLORS, lineColor } from './tool-calibrate'
import { toolDef } from './tool-sets'
import { useMapTools } from './tools'
import { MEASURE_MODES, useTemplateTool } from './template-tool'
import Switch from '../kit/Switch.vue'
import { FOG_MODES, useFogTool } from './fog-tool'
import { useMapStore } from '../../stores/map'

defineProps<{ narrow: boolean }>()
const tools = useMapTools(), fog = useFogTool(), map = useMapStore(), tpl = useTemplateTool()
const def = computed(() => toolDef(tools.active!))
const GRID_FULL = 540
const compact = computed(() => tools.env.canvasW < (tools.active === 'grid' ? GRID_FULL : 460))
/** 落笔 / 打点中的状态文字：画布够宽（≥600）才放得下，放不下就让位给 [取消][完成]，保证主按钮始终看得见。 */
const roomy = computed(() => tools.env.canvasW >= 600)
const tplRoomy = computed(() => tools.env.canvasW >= 920)
const scroller = ref<HTMLElement | null>(null)
const can = ref({ left: false, right: false })
let ro: ResizeObserver | undefined
// 右边还有没有看得见的东西：按最后一个按钮自己的框算（按钮为手指外扩的点击范围也会算进 scrollWidth，会误报）
function measure(): void { const el = scroller.value, last = el?.lastElementChild; can.value = el ? { left: el.scrollLeft > 1, right: !!last && last.getBoundingClientRect().right - el.getBoundingClientRect().right > 1 } : { left: false, right: false } }
function step(d: -1 | 1): void { scroller.value?.scrollBy({ left: d * 96, behavior: 'smooth' }) }
onMounted(() => { ro = new ResizeObserver(measure); if (scroller.value) ro.observe(scroller.value); measure() })
onBeforeUnmount(() => ro?.disconnect())
watch(() => [tools.active, tools.grid.kind, tools.strokeN > 0, tools.mPending, tools.mDone, tools.dMode, compact.value, tools.mText, tpl.mode, tpl.draftText], async () => { await nextTick(); measure() })
const uncalibrated = computed(() => !tools.snapAvail)
const applyTitle = computed(() => (tools.canApply ? '应用并退出 (Enter)' : Object.keys(tools.calibErrors).length ? '有参数没填对，先改正' : '尚未修改参数'))
</script>

<template>
  <div class="mn-pill__body mn-pill__body--active" :data-compact="compact ? 'true' : undefined" :data-tool="tools.active ?? undefined" data-testid="map-toolbar">
    <button class="mn-pod mn-pod--exit" type="button" :title="`退出工具 (Esc)`" aria-label="退出工具" data-testid="map-tool-exit" @click="tools.exit()"><Icon name="arrow-left" :size="14" /><span v-if="!compact">退出</span></button>
    <i class="mn-pill__gsep" />
    <button v-if="can.left" class="mn-pill__arrow" type="button" aria-label="向左滚动" @click="step(-1)"><Icon name="caret-left" :size="12" /></button>
    <div ref="scroller" class="mn-pill__tools mn-pill__tools--scroll" data-testid="map-toolbar-mid" @scroll.passive="measure">
      <!-- T1 测距：五形状（折线 + 圆形 / 锥形 / 线形 / 方形）；折线行为不变，范围模板默认临时测，可留图 -->
      <template v-if="tools.active === 'measure'">
        <template v-for="(m, i) in MEASURE_MODES" :key="m.id">
          <i v-if="i" class="mn-pill__tsep" />
          <button class="mn-pod mn-pod--tool" :class="{ 'is-on': tpl.mode === m.id }" type="button" :title="m.label" :aria-label="m.label" :aria-pressed="tpl.mode === m.id" :data-testid="`map-measure-mode-${m.id}`" @click="tpl.setMode(m.id)"><Icon :name="m.icon" :size="14" /><span v-if="!compact">{{ m.label }}</span></button>
        </template>
        <i class="mn-pill__gsep" />
        <template v-if="tpl.isShape">
          <template v-if="tpl.draft">
            <span v-if="tplRoomy" class="mn-read" data-testid="map-measure-read">{{ tpl.draftText }}</span>
            <i v-if="tplRoomy" class="mn-pill__gsep" />
            <button class="mn-pod mn-pod--tool is-primary" type="button" :disabled="map.readOnly" :title="map.readOnly ? '只读窗口不能留在图上' : '把范围留在图上（可挪动、修改、删除、一步撤销）'" data-testid="map-measure-pin" @click="tpl.pinDraft()"><Icon name="push-pin" :size="14" /><span v-if="!compact">留图</span></button>
            <i class="mn-pill__tsep" />
            <button class="mn-pod mn-pod--tool" type="button" data-testid="map-measure-clear" @click="tpl.clearDraft()">清除</button>
          </template>
          <template v-else>
            <span class="mn-read" data-testid="map-measure-read">点击或拖出范围</span>
            <button v-if="!tools.snapAvail" class="mn-link" type="button" data-testid="map-measure-calibrate" @click="tools.select('grid')">去校准</button>
          </template>
        </template>
        <template v-else-if="tools.mPending">
          <span v-if="roomy" class="mn-read" data-testid="map-measure-read">{{ tools.mSegs > 0 ? `${tools.mSegs} 段 · ${tools.mText}` : (tools.mText || '点击下一点') }}</span>
          <i v-if="roomy" class="mn-pill__gsep" />
          <button class="mn-pod mn-pod--icon" type="button" :disabled="!tools.canMeasureUndo" title="撤销上一点 (Ctrl+Z / Backspace)" aria-label="撤销上一点" data-testid="map-measure-undo" @click="tools.measureUndo()"><Icon name="arrow-counter-clockwise" :size="14" /></button>
          <button class="mn-pod mn-pod--icon" type="button" :disabled="!tools.canMeasureRedo" title="重做这一点 (Ctrl+Shift+Z / Ctrl+Y)" aria-label="重做这一点" data-testid="map-measure-redo" @click="tools.measureRedo()"><Icon name="arrow-clockwise" :size="14" /></button>
          <i class="mn-pill__gsep" />
          <button class="mn-pod mn-pod--tool" type="button" data-testid="map-measure-cancel" @click="tools.clearMeasure()">取消</button>
          <i class="mn-pill__tsep" />
          <button class="mn-pod mn-pod--tool is-primary" type="button" :disabled="tools.mPts.length < 2" data-testid="map-measure-finish" @click="tools.finishMeasure()">{{ compact ? '结束' : '结束测量' }}</button>
        </template>
        <template v-else-if="tools.mDone">
          <span class="mn-read" data-testid="map-measure-read">{{ tools.mText }}</span>
          <i class="mn-pill__gsep" />
          <button class="mn-pod mn-pod--tool" type="button" data-testid="map-measure-clear" @click="tools.clearMeasure()">清除</button>
        </template>
        <template v-else>
          <span class="mn-read" data-testid="map-measure-read">点击起点测距</span>
          <button v-if="!tools.snapAvail" class="mn-link" type="button" data-testid="map-measure-calibrate" @click="tools.select('grid')">去校准</button>
        </template>
      </template>
      <!-- 迷雾：开关 · 揭开 / 遮盖 · 撤销重做（和画图同一套） -->
      <template v-else-if="tools.active === 'fog'">
        <span class="mn-pod mn-pod--tool mn-pod--switch"><span>迷雾</span><Switch :model-value="map.fogNow" label="迷雾" data-testid="map-fog-on" @update:model-value="map.setFogFlags({ fog: $event })" /></span>
        <i class="mn-pill__gsep" />
        <template v-for="(m, i) in FOG_MODES" :key="m.v">
          <i v-if="i" class="mn-pill__tsep" />
          <button class="mn-pod mn-pod--tool" :class="{ 'is-on': fog.mode === m.v }" type="button" :title="`${m.label}（按住 Alt 临时反过来）`" :aria-label="m.label" :aria-pressed="fog.mode === m.v" :data-testid="`map-fog-${m.v}`" @click="fog.mode = m.v"><Icon :name="m.icon" :size="15" /><span v-if="!compact">{{ m.label }}</span></button>
        </template>
        <i class="mn-pill__gsep" />
        <button class="mn-pod mn-pod--icon" type="button" :disabled="!tools.canUndo" title="撤销上一笔 (Ctrl+Z)" aria-label="撤销上一笔" data-testid="map-fog-bar-undo" @click="tools.undoStep()"><Icon name="arrow-counter-clockwise" :size="14" /></button>
        <button class="mn-pod mn-pod--icon" type="button" :disabled="!tools.canRedo" title="重做 (Ctrl+Shift+Z / Ctrl+Y)" aria-label="重做" data-testid="map-fog-bar-redo" @click="tools.redoStep()"><Icon name="arrow-clockwise" :size="14" /></button>
      </template>
      <!-- T2 画图 -->
      <template v-else-if="tools.active === 'draw'">
        <template v-if="tools.strokeN > 0">
          <span v-if="roomy" class="mn-read" data-testid="map-draw-read">画{{ tools.dType[tools.dKind] }} · 已点 {{ tools.strokeN }} 处</span>
          <i v-if="roomy" class="mn-pill__gsep" />
          <button class="mn-pod mn-pod--icon" type="button" :disabled="!tools.canUndo" title="撤销上一点 (Ctrl+Z / Backspace)" aria-label="撤销上一点" data-testid="map-draw-undo" @click="tools.undoStep()"><Icon name="arrow-counter-clockwise" :size="14" /></button>
          <button class="mn-pod mn-pod--icon" type="button" :disabled="!tools.canRedo" title="重做这一点 (Ctrl+Shift+Z / Ctrl+Y)" aria-label="重做这一点" data-testid="map-draw-redo" @click="tools.redoStep()"><Icon name="arrow-clockwise" :size="14" /></button>
          <i class="mn-pill__gsep" />
          <button class="mn-pod mn-pod--tool" type="button" data-testid="map-draw-cancel" @click="tools.cancelStroke()">{{ compact ? '取消' : '取消本笔' }}</button>
          <i class="mn-pill__tsep" />
          <button class="mn-pod mn-pod--tool is-primary" type="button" :disabled="!tools.canFinishStroke" data-testid="map-draw-finish" @click="tools.finishStroke()">{{ compact ? '完成' : '完成本笔' }}</button>
        </template>
        <template v-else>
          <template v-for="(m, i) in DRAW_MODES" :key="m.mode">
            <i v-if="i === 1" class="mn-pill__dot" />
            <i v-else-if="i > 1" class="mn-pill__tsep" />
            <button class="mn-pod mn-pod--tool" :class="{ 'is-on': tools.dMode === m.mode }" type="button" :title="m.mode === 'select' ? '选择（V）' : m.label" :aria-label="m.label" :aria-pressed="tools.dMode === m.mode" :data-testid="`map-draw-${m.mode}`" @click="tools.setDrawMode(m.mode)"><Icon :name="m.icon" :size="15" /><span v-if="!compact">{{ m.label }}</span></button>
          </template>
          <i class="mn-pill__gsep" />
          <button class="mn-pod mn-pod--icon" type="button" :disabled="!tools.canUndo" title="撤销上一笔 (Ctrl+Z)" aria-label="撤销上一笔" data-testid="map-draw-undo" @click="tools.undoStep()"><Icon name="arrow-counter-clockwise" :size="14" /></button>
          <button class="mn-pod mn-pod--icon" type="button" :disabled="!tools.canRedo" title="重做 (Ctrl+Shift+Z / Ctrl+Y)" aria-label="重做" data-testid="map-draw-redo" @click="tools.redoStep()"><Icon name="arrow-clockwise" :size="14" /></button>
        </template>
        <i class="mn-pill__gsep" />
        <button class="mn-pod mn-pod--tool" :class="{ 'is-on': tools.snapOn, 'is-dim': uncalibrated }" type="button" :aria-pressed="tools.snapOn" :title="uncalibrated ? '当前地图未校准网格，无法开启吸附' : tools.snapOn ? '吸附网格已开（按住 Alt 临时放开）' : '吸附网格已关（按住 Alt 临时吸上）'" aria-label="吸附网格" data-testid="map-draw-snap" @click="tools.toggleSnap()"><Icon name="magnet" :size="14" /><span v-if="!compact">吸附</span></button>
      </template>
      <!-- T4 网格：零步骤，进来就是标尺 + 预览网格；顶栏放种类 / 显隐 / 线色 / 重置 / 取消 / 应用 -->
      <template v-else-if="tools.active === 'grid'">
        <GridKindMenu :compact="compact" />
        <i class="mn-pill__gsep" />
        <button class="mn-pod mn-pod--icon" type="button" :title="tools.gridShown ? '隐藏网格' : '显示网格'" :aria-label="tools.gridShown ? '隐藏网格' : '显示网格'" :aria-pressed="tools.gridShown" data-testid="map-grid-show" @click="tools.setGridShown(!tools.gridShown)"><Icon :name="tools.gridShown ? 'eye' : 'eye-slash'" :size="14" /></button>
        <span v-if="!compact" class="mn-dots" role="group" aria-label="预览线色" data-testid="map-grid-colors"><button v-for="c in LINE_COLORS" :key="c.id" class="mn-dotbtn" :class="{ 'is-on': tools.lineColorId === c.id }" type="button" :style="{ '--dot': c.swatch }" :title="`预览线色：${c.label}`" :aria-label="`预览线色：${c.label}`" :aria-pressed="tools.lineColorId === c.id" :data-testid="`map-grid-color-${c.id}`" @click="tools.setLineColor(c.id)"><i /></button></span>
        <button v-else class="mn-pod mn-pod--tool" type="button" :title="`预览线色：${lineColor(tools.lineColorId).label}（点一下换色）`" aria-label="预览线色" data-testid="map-grid-color" @click="tools.cycleLineColor()"><span class="mn-dotbtn is-on" :style="{ '--dot': lineColor(tools.lineColorId).swatch }"><i /></span><Icon name="caret-down" :size="9" /></button>
        <i class="mn-pill__gsep" />
        <template v-if="!compact">
          <button class="mn-pod mn-pod--tool" type="button" :disabled="!tools.calibTouched" title="回到刚进来时的数值" data-testid="map-grid-reset" @click="tools.resetCalib()">重置</button>
          <i class="mn-pill__gsep" />
        </template>
        <button class="mn-pod mn-pod--tool" type="button" title="放弃调整并退出 (Esc)" data-testid="map-grid-cancel" @click="tools.forceExit()">取消</button>
        <i class="mn-pill__tsep" />
        <button class="mn-pod mn-pod--tool is-primary" type="button" :disabled="!tools.canApply" :title="applyTitle" data-testid="map-grid-apply" @click="tools.applyCalib()">{{ compact ? '应用' : '应用校准' }}</button>
      </template>
    </div>
    <button v-if="can.right" class="mn-pill__arrow" type="button" aria-label="向右滚动" @click="step(1)"><Icon name="caret-right" :size="12" /></button>
    <i class="mn-pill__gsep" />
    <button class="mn-pod mn-pod--detail" :class="{ 'is-on': tools.benchOpen }" type="button" :aria-pressed="tools.benchOpen" :title="tools.benchOpen ? '收起详细工作台' : '展开详细工作台'" :aria-label="tools.benchOpen ? '收起详细工作台' : '展开详细工作台'" data-testid="map-tool-detail" @click="tools.toggleBench()">
      <Icon v-if="compact" name="sliders-horizontal" :size="14" /><template v-else>{{ def.id === 'grid' ? '参数' : '详情' }}<Icon :name="tools.benchOpen ? 'caret-up' : 'caret-down'" :size="10" /></template>
    </button>
  </div>
</template>
