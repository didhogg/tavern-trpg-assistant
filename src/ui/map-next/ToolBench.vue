<script setup lang="ts">
// 底部可折详细工作台（设计 D03 双段骨架、D03-M3 第 2 条）：
//   宽 / 中窄：停靠在画布正下方（不盖画布）；展开默认 136px（T1 默认收起），上沿可拖高，双击还原；收起条固定 30px。
//   极窄（<440）：画布内底部悬浮小窗（float），收起 = 整个收进药丸的 [详情]。
import { computed, ref } from 'vue'
import { useMapStore } from '../../stores/map'
import { kindLabel } from '../../core/map/layers'
import Icon from '../kit/Icon.vue'
import { BENCH_DEFAULT, BENCH_FOLDED, BENCH_MIN, benchMax, clampBench } from './layout'
import { DRAW_CATS, DRAW_KINDS } from './tool-draw'
import { UNITS } from './tool-calibrate'
import { segmentLines } from './tool-measure'
import { toolDef } from './tool-sets'
import { useMapTools } from './tools'

const props = defineProps<{ float?: boolean; mainH: number }>()
const map = useMapStore()
const tools = useMapTools()
const def = computed(() => toolDef(tools.active!))
const folded = computed(() => !tools.benchOpen)
const max = computed(() => benchMax(props.mainH))
/** 默认高：多数工具 136；网格参数宽画布两行字段要 150、窄画布（字段折成三行）要 204 才不裁（设计：内容自适应 116–160 附近）。 */
const defaultH = computed(() => (tools.active === 'grid' ? (tools.env.canvasW < 460 ? 204 : 150) : BENCH_DEFAULT))
const height = computed(() => (folded.value ? BENCH_FOLDED : clampBench(map.local?.benchHeight ?? defaultH.value, props.mainH)))
const kindText = computed(() => DRAW_KINDS.find((k) => k.kind === tools.dKind)!.label)
const lines = computed(() => segmentLines(tools.mPts, map.gridOn, map.current?.width ?? 0))
const MSNAPS = [{ v: 'center', label: '格心' }, { v: 'vertex', label: '格点' }, { v: 'free', label: '自由' }] as const
const title = computed(() => {
  if (tools.active === 'measure') return '测距参数'
  if (tools.active === 'grid') return '网格与比例参数'
  if (tools.dMode === 'select') return tools.selInfo ? `已选：${tools.selInfo.name}（${tools.selInfo.layerName}）` : '选择与调整'
  return `画图 · ${({ point: '点标记', line: '线要素', area: '面区域' } as const)[tools.dKind]}`
})
const icon = computed(() => (tools.active === 'draw' && tools.dMode === 'select' ? 'cursor' : def.value.icon))
const summary = computed(() => {
  if (tools.active === 'measure') return `${tools.mMode === 'line' ? '直线' : '折线'}${tools.mPts.length >= 2 ? ` · ${tools.mPts.length - 1}段 · ${tools.mText}` : ''}`
  if (tools.active === 'draw') return tools.dMode === 'select' ? '选择' : `${kindText.value} · ${kindLabel(tools.dCat[tools.dKind])} · 吸附${tools.snapOn ? '开' : '关'}`
  const c = tools.calib
  return c ? `方格 · ${c.size}px · ${c.distance}${c.units}/格` : ''
})

// 拖高
const drag = ref<{ y: number; h: number } | null>(null)
function down(e: PointerEvent): void { drag.value = { y: e.clientY, h: height.value }; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId) }
function move(e: PointerEvent): void { const d = drag.value; if (d && map.local) map.local.benchHeight = clampBench(Math.round(d.h - (e.clientY - d.y)), props.mainH) }
const up = (): void => { drag.value = null }
const reset = (): void => { if (map.local) map.local.benchHeight = null }
function key(e: KeyboardEvent): void {
  if (!map.local) return
  const step = e.key === 'ArrowUp' ? 16 : e.key === 'ArrowDown' ? -16 : 0
  if (step) { e.preventDefault(); map.local.benchHeight = clampBench(height.value + step, props.mainH) }
}
const field = (k: 'size' | 'shiftX' | 'shiftY' | 'distance' | 'units', e: Event): void => tools.setCalibField(k, (e.target as HTMLInputElement).value)
void BENCH_MIN
</script>

<template>
  <section class="mn-bench" :class="{ 'mn-bench--float': float, 'is-folded': folded }" :style="float ? undefined : { height: height + 'px' }" :data-tool="tools.active ?? undefined" :data-folded="folded ? 'true' : 'false'" data-testid="map-bench">
    <div v-if="!float && !folded" class="mn-bench__grip" role="separator" aria-orientation="horizontal" tabindex="0" aria-label="拖动调整工作台高度" :aria-valuenow="height" :aria-valuemin="BENCH_MIN" :aria-valuemax="max" data-testid="map-bench-grip" @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up" @dblclick="reset" @keydown="key" />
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
      <!-- T4 网格 -->
      <template v-else-if="tools.active === 'grid' && tools.calibText">
        <div class="mn-bench__grid">
          <label class="mn-bench__fld"><span>网格类型</span><span class="mn-seg"><button class="mn-seg__b is-on" type="button" aria-pressed="true">方格</button></span></label>
          <label class="mn-bench__fld"><span>每格尺寸 (px)</span><input class="trpg-input" :value="tools.calibText.size" inputmode="decimal" :aria-invalid="tools.calibErrors.size ? 'true' : undefined" data-testid="map-bench-size" @input="field('size', $event)" /><em v-if="tools.calibErrors.size" class="mn-bench__err" data-testid="map-bench-size-err">{{ tools.calibErrors.size }}</em></label>
          <label class="mn-bench__fld"><span>偏移 X (px)</span><input class="trpg-input" :value="tools.calibText.shiftX" inputmode="numeric" :aria-invalid="tools.calibErrors.shiftX ? 'true' : undefined" data-testid="map-bench-shiftx" @input="field('shiftX', $event)" /><em v-if="tools.calibErrors.shiftX" class="mn-bench__err" data-testid="map-bench-shiftx-err">{{ tools.calibErrors.shiftX }}</em></label>
          <label class="mn-bench__fld"><span>偏移 Y (px)</span><input class="trpg-input" :value="tools.calibText.shiftY" inputmode="numeric" :aria-invalid="tools.calibErrors.shiftY ? 'true' : undefined" data-testid="map-bench-shifty" @input="field('shiftY', $event)" /><em v-if="tools.calibErrors.shiftY" class="mn-bench__err" data-testid="map-bench-shifty-err">{{ tools.calibErrors.shiftY }}</em></label>
          <label class="mn-bench__fld"><span>每格代表距离</span><input class="trpg-input" :value="tools.calibText.distance" inputmode="decimal" :aria-invalid="tools.calibErrors.distance ? 'true' : undefined" data-testid="map-bench-distance" @input="field('distance', $event)" /><em v-if="tools.calibErrors.distance" class="mn-bench__err" data-testid="map-bench-distance-err">{{ tools.calibErrors.distance }}</em></label>
          <label class="mn-bench__fld"><span>单位</span><input class="trpg-input" :value="tools.calibText.units" list="mn-units" maxlength="6" :aria-invalid="tools.calibErrors.units ? 'true' : undefined" data-testid="map-bench-units" @input="field('units', $event)" /><datalist id="mn-units"><option v-for="u in UNITS" :key="u" :value="u" /></datalist><em v-if="tools.calibErrors.units" class="mn-bench__err" data-testid="map-bench-units-err">{{ tools.calibErrors.units }}</em></label>
          <div class="mn-bench__fld"><span>样格框</span><span class="mn-seg"><button class="mn-seg__b" :class="{ 'is-on': tools.calib?.box === 1 }" type="button" :aria-pressed="tools.calib?.box === 1" data-testid="map-bench-box1" @click="tools.setBoxMode(1)">1×1 格</button><button class="mn-seg__b" :class="{ 'is-on': tools.calib?.box === 3 }" type="button" :aria-pressed="tools.calib?.box === 3" data-testid="map-bench-box3" @click="tools.setBoxMode(3)">3×3 格</button></span></div>
        </div>
      </template>
    </div>
  </section>
</template>
