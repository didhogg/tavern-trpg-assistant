<script setup lang="ts">
// 底部可折详细工作台（设计 D03 双段骨架、D03-M3 第 2 条）：
//   宽 / 中窄：停靠在画布正下方（不盖画布）；展开默认 136px（T1 默认收起），上沿可拖高，双击还原；收起条固定 30px。
//   T4 网格：默认只一行字段（宽画布约 74px），[▸更多] 才露第 2 行偏移 X / Y；画布窄到一行放不下时字段自己折行，默认高度跟着加。
//   极窄（<440）：画布内底部悬浮小窗（float），收起 = 整个收进药丸的 [详情]。
import { computed, ref } from 'vue'
import { useMapStore } from '../../stores/map'
import { kindLabel } from '../../core/map/layers'
import Icon from '../kit/Icon.vue'
import { BENCH_DEFAULT, BENCH_FOLDED, BENCH_MIN, benchMax, clampBench } from './layout'
import { ERR_LABEL } from './texts'
import { DRAW_CATS, DRAW_KINDS } from './tool-draw'
import { UNITS, type CalibText } from './tool-calibrate'
import { segmentLines } from './tool-measure'
import { toolDef } from './tool-sets'
import { useMapTools } from './tools'

const props = defineProps<{ float?: boolean; mainH: number }>()
const map = useMapStore()
const tools = useMapTools()
const def = computed(() => toolDef(tools.active!))
const folded = computed(() => !tools.benchOpen)
const max = computed(() => benchMax(props.mainH))
/** 默认高：多数工具 136；网格默认一行字段（≥580px 约 74px，再窄字段折两行约 112px）；[▸更多] 再加一行、有填错的再加一行出错文案。 */
const GRID_ONE_ROW = 580
// [▸更多] = 偏移行 + 方向键提示（宽画布上提示也要折到下一行）约 62；出错文案每行放两条，一条约 18
const gridH = computed(() => { const n = Object.keys(tools.calibErrors).length; return (tools.env.canvasW >= GRID_ONE_ROW ? 74 : 112) + (tools.moreOpen ? 62 : 0) + (n ? 8 + 18 * Math.ceil(n / 2) : 0) })
const gridMin = 72
const defaultH = computed(() => (tools.active === 'grid' ? gridH.value : BENCH_DEFAULT))
const minH = computed(() => (tools.active === 'grid' ? gridMin : BENCH_MIN))
const height = computed(() => (folded.value ? BENCH_FOLDED : clampBench(map.local?.benchHeight ?? defaultH.value, props.mainH, minH.value)))
const kindText = computed(() => DRAW_KINDS.find((k) => k.kind === tools.dKind)!.label)
const lines = computed(() => segmentLines(tools.mPts, map.gridOn, map.current?.width ?? 0))
const MSNAPS = [{ v: 'center', label: '格心' }, { v: 'vertex', label: '格点' }, { v: 'free', label: '自由' }] as const
const title = computed(() => {
  if (tools.active === 'measure') return '测距参数'
  if (tools.active === 'grid') return '网格校准'
  if (tools.dMode === 'select') return tools.selInfo ? `已选：${tools.selInfo.name}（${tools.selInfo.layerName}）` : '选择与调整'
  return `画图 · ${({ point: '点标记', line: '线要素', area: '面区域' } as const)[tools.dKind]}`
})
const icon = computed(() => (tools.active === 'draw' && tools.dMode === 'select' ? 'cursor' : def.value.icon))
const summary = computed(() => {
  if (tools.active === 'measure') return `${tools.mMode === 'line' ? '直线' : '折线'}${tools.mPts.length >= 2 ? ` · ${tools.mPts.length - 1}段 · ${tools.mText}` : ''}`
  if (tools.active === 'draw') return tools.dMode === 'select' ? '选择' : `${kindText.value} · ${kindLabel(tools.dCat[tools.dKind])} · 吸附${tools.snapOn ? '开' : '关'}`
  const c = tools.calib
  return c ? `${c.size} px/格` : ''
})

// 拖高
const drag = ref<{ y: number; h: number } | null>(null)
function down(e: PointerEvent): void { drag.value = { y: e.clientY, h: height.value }; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId) }
function move(e: PointerEvent): void { const d = drag.value; if (d && map.local) map.local.benchHeight = clampBench(Math.round(d.h - (e.clientY - d.y)), props.mainH, minH.value) }
const up = (): void => { drag.value = null }
const reset = (): void => { if (map.local) map.local.benchHeight = null }
function key(e: KeyboardEvent): void {
  if (!map.local) return
  const step = e.key === 'ArrowUp' ? 16 : e.key === 'ArrowDown' ? -16 : 0
  if (step) { e.preventDefault(); map.local.benchHeight = clampBench(height.value + step, props.mainH, minH.value) }
}
const field = (k: keyof CalibText, e: Event): void => tools.setCalibField(k, (e.target as HTMLInputElement).value)
void BENCH_MIN
</script>

<template>
  <section class="mn-bench" :class="{ 'mn-bench--float': float, 'is-folded': folded }" :style="float ? undefined : { height: height + 'px' }" :data-tool="tools.active ?? undefined" :data-folded="folded ? 'true' : 'false'" data-testid="map-bench">
    <div v-if="!float && !folded" class="mn-bench__grip" role="separator" aria-orientation="horizontal" tabindex="0" aria-label="拖动调整工作台高度" :aria-valuenow="height" :aria-valuemin="minH" :aria-valuemax="max" data-testid="map-bench-grip" @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up" @dblclick="reset" @keydown="key" />
    <header class="mn-bench__head" :class="{ 'is-click': folded }" data-testid="map-bench-head" @click="folded && tools.toggleBench()">
      <Icon :name="icon" :size="15" /><b data-testid="map-bench-title">{{ title }}</b>
      <span v-if="folded || !float" class="mn-bench__sum" data-testid="map-bench-summary">{{ summary }}</span>
      <span class="mn-bench__sp" />
      <template v-if="tools.active === 'draw'">
        <button class="mn-iconbtn" type="button" :disabled="!tools.canUndo" :title="tools.strokeN > 0 ? '撤销上一点 (Ctrl+Z)' : '撤销上一笔 (Ctrl+Z)'" aria-label="撤销" data-testid="map-bench-undo" @click.stop="tools.undoStep()"><Icon name="arrow-counter-clockwise" :size="14" /></button>
        <button class="mn-iconbtn" type="button" :disabled="!tools.canRedo" title="重做 (Ctrl+Shift+Z)" aria-label="重做" data-testid="map-bench-redo" @click.stop="tools.redoStep()"><Icon name="arrow-clockwise" :size="14" /></button>
      </template>
      <button class="mn-iconbtn" type="button" :aria-label="folded ? '展开工作台' : '收起工作台'" :title="folded ? '展开' : '收起'" data-testid="map-bench-toggle" @click.stop="tools.toggleBench()"><Icon :name="folded ? 'caret-up' : 'caret-down'" :size="14" /></button>
      <button v-if="float" class="mn-iconbtn" type="button" aria-label="退出工具" title="退出工具" data-testid="map-bench-exit" @click.stop="tools.exit()"><Icon name="x" :size="14" /></button>
    </header>
    <div v-if="!folded" class="mn-bench__body">
      <!-- T1 测距 -->
      <template v-if="tools.active === 'measure'">
        <div class="mn-bench__row">
          <b>吸附</b>
          <span class="mn-seg" role="group" aria-label="吸附" data-testid="map-bench-msnap"><button v-for="o in MSNAPS" :key="o.v" class="mn-seg__b" :class="{ 'is-on': tools.mSnapEff === o.v }" type="button" :disabled="o.v !== 'free' && !tools.snapAvail" :aria-pressed="tools.mSnapEff === o.v" :data-testid="`map-bench-msnap-${o.v}`" @click="tools.setMeasureSnap(o.v)">{{ o.label }}</button></span>
          <button v-if="!tools.snapAvail" class="mn-link" type="button" data-testid="map-bench-calibrate" @click="tools.select('grid')">去校准</button>
          <span class="mn-bench__hint">计距：自动随战役体系（未校准显 % 图宽）</span>
        </div>
        <ol v-if="tools.mMode === 'poly' && lines.length >= 2" class="mn-bench__segs" data-testid="map-bench-segs"><li v-for="l in lines" :key="l">{{ l }}</li></ol>
      </template>
      <!-- T2 画图：严格跟随顶栏子操作（不重复放 [选择/点/线/面]） -->
      <template v-else-if="tools.active === 'draw'">
        <div v-if="tools.dMode === 'point'" class="mn-bench__row"><b>写入图层</b><span data-testid="map-bench-layer">手画 · 地点</span></div>
        <div v-else-if="tools.dMode !== 'select'" class="mn-bench__row">
          <b>写入图层</b>
          <span class="mn-seg" role="group" aria-label="写入图层"><button v-for="c in DRAW_CATS[tools.dKind]" :key="c" class="mn-seg__b" :class="{ 'is-on': tools.dCat[tools.dKind] === c }" type="button" :disabled="tools.strokeN > 0" :aria-pressed="tools.dCat[tools.dKind] === c" :data-testid="`map-bench-cat-${c}`" @click="tools.dCat[tools.dKind] = c">手画 · {{ kindLabel(c) }}</button></span>
        </div>
        <div class="mn-bench__row">
          <b>吸附</b>
          <span class="mn-seg" role="group" aria-label="吸附" data-testid="map-bench-snap"><button class="mn-seg__b" :class="{ 'is-on': tools.snapOn }" type="button" :disabled="!tools.snapAvail" :aria-pressed="tools.snapOn" data-testid="map-bench-snap-grid" @click="tools.setSnap(true)">吸附网格</button><button class="mn-seg__b" :class="{ 'is-on': !tools.snapOn }" type="button" :aria-pressed="!tools.snapOn" data-testid="map-bench-snap-free" @click="tools.setSnap(false)">自由</button></span>
          <button v-if="!tools.snapAvail" class="mn-link" type="button" data-testid="map-bench-snap-calibrate" @click="tools.select('grid')">去校准</button>
          <template v-if="tools.dMode === 'select' && tools.selInfo">
            <button v-if="tools.selInfo.moved" class="mn-pod mn-pod--tool" type="button" data-testid="map-bench-restore" @click="tools.restoreSelected()">恢复原位</button>
            <button class="mn-pod mn-pod--tool is-danger" type="button" data-testid="map-bench-delete" @click="tools.deleteSelected()">删除</button>
          </template>
          <span v-else-if="tools.dMode === 'select'" class="mn-bench__hint" data-testid="map-bench-selhint">提示：单击画布上的点、线或面以移动、调顶点或删除</span>
        </div>
      </template>
      <!-- T4 网格：1 行（整图格数 × 每格 px · 比例）+ [▸更多]（偏移 X / Y） -->
      <template v-else-if="tools.active === 'grid' && tools.calibText">
        <div class="mn-bench__g1" data-testid="map-bench-grid">
          <label class="mn-gf"><span>整图格数</span><input class="trpg-input mn-gf__n" :value="tools.calibText.cols" inputmode="decimal" :aria-invalid="tools.calibErrors.cols ? 'true' : undefined" aria-label="整图列数" data-testid="map-bench-cols" @input="field('cols', $event)" /><i>×</i><input class="trpg-input mn-gf__n" :value="tools.calibText.rows" inputmode="decimal" :aria-invalid="tools.calibErrors.rows ? 'true' : undefined" aria-label="整图行数" data-testid="map-bench-rows" @input="field('rows', $event)" /></label>
          <label class="mn-gf"><span>每格</span><input class="trpg-input mn-gf__n" :value="tools.calibText.size" inputmode="numeric" :aria-invalid="tools.calibErrors.size ? 'true' : undefined" data-testid="map-bench-size" @input="field('size', $event)" /><span>px</span></label>
          <label class="mn-gf"><span>比例</span><input class="trpg-input mn-gf__d" :value="tools.calibText.distance" inputmode="decimal" :aria-invalid="tools.calibErrors.distance ? 'true' : undefined" aria-label="每格代表距离" data-testid="map-bench-distance" @input="field('distance', $event)" /><input class="trpg-input mn-gf__u" :value="tools.calibText.units" list="mn-units" maxlength="6" :aria-invalid="tools.calibErrors.units ? 'true' : undefined" aria-label="单位" data-testid="map-bench-units" @input="field('units', $event)" /><datalist id="mn-units"><option v-for="u in UNITS" :key="u" :value="u" /></datalist></label>
          <button class="mn-link mn-gf__more" type="button" :aria-expanded="tools.moreOpen" data-testid="map-bench-more" @click="tools.toggleMore()">{{ tools.moreOpen ? '▾更多' : '▸更多' }}</button>
        </div>
        <div v-if="tools.moreOpen" class="mn-bench__g2" data-testid="map-bench-more-row">
          <label class="mn-gf"><span>偏移 X</span><input class="trpg-input mn-gf__n" :value="tools.calibText.shiftX" inputmode="numeric" :aria-invalid="tools.calibErrors.shiftX ? 'true' : undefined" data-testid="map-bench-shiftx" @input="field('shiftX', $event)" /><span>px</span></label>
          <label class="mn-gf"><span>偏移 Y</span><input class="trpg-input mn-gf__n" :value="tools.calibText.shiftY" inputmode="numeric" :aria-invalid="tools.calibErrors.shiftY ? 'true' : undefined" data-testid="map-bench-shifty" @input="field('shiftY', $event)" /><span>px</span></label>
          <button class="mn-pod mn-pod--tool" type="button" :disabled="!tools.calibTouched" data-testid="map-bench-reset" @click="tools.resetCalib()">重置初始</button>
          <span class="mn-bench__hint">方向键 1px / Shift+方向键 5px / +/- 调格宽 / Ctrl 慢拖</span>
        </div>
        <p v-if="Object.keys(tools.calibErrors).length" class="mn-bench__errs" data-testid="map-bench-errs"><em v-for="(msg, k) in tools.calibErrors" :key="k" class="mn-bench__err" :data-testid="`map-bench-${String(k).toLowerCase()}-err`">{{ ERR_LABEL[k] }}：{{ msg }}</em></p>
      </template>
    </div>
  </section>
</template>
