<script setup lang="ts">
// 底部可折详细工作台（设计 D03 双段骨架、D03-M3 第 2 条）：
//   宽 / 中窄：停靠在画布正下方（不盖画布）；展开默认 136px（T1 默认收起），上沿可拖高，双击还原；收起条固定 30px。
//   T4 网格：默认只一行字段（宽画布约 74px），[▸更多] 才露第 2 行偏移 X / Y；画布窄到一行放不下时字段自己折行，默认高度跟着加。
//   极窄（<440）：画布内底部悬浮小窗（float），收起 = 整个收进药丸的 [详情]。
import type { DiagonalRule } from '../../core/map/path-cost'
import { computed, ref } from 'vue'
import { useMapStore } from '../../stores/map'
import Icon from '../kit/Icon.vue'
import Switch from '../kit/Switch.vue'
import { GRID_KINDS } from './grid-tool'
import type { HexText } from './tool-calibrate-hex'
import { BENCH_DEFAULT, BENCH_FOLDED, BENCH_MIN, benchMax, clampBench } from './layout'
import { ERR_LABEL } from './texts'
import { DRAW_KINDS } from './tool-draw'
import ToolDrawBody from './ToolDrawBody.vue'
import ToolFogBody from './ToolFogBody.vue'
import { FOG_MODES, FOG_SHAPES, useFogTool } from './fog-tool'
import { useWallSelect } from './wall-select'
import { useLightTool } from './light-tool'
import { useStairTool } from './stair-tool'
import { presetOf, WALL_PRESETS } from '../../core/map/wall-edits'
import { asSeen } from '../../core/map/wall-props'
import { UNITS, type CalibText } from './tool-calibrate'
import { segmentLines } from './tool-measure'
import { toolDef } from './tool-sets'
import { useMapTools } from './tools'
import { useTileTools } from './tile-tools'
import { MEASURE_MODES, TEMPLATE_COLORS, useTemplateTool } from './template-tool'
import { countsText } from '../../core/map/batch'

const props = defineProps<{ float?: boolean; mainH: number }>()
const map = useMapStore()
const tools = useMapTools()
const fog = useFogTool()
const tt = useTileTools()
const tpl = useTemplateTool()
const walls = useWallSelect()
const lamp = useLightTool(), stairs = useStairTool()
/** 选中的墙叫什么：单段 = 种类名（对不上七种 = 自定义组合），多段 = 段数。 */
const wallName = computed(() => {
  if (walls.ids.length > 1) return `已选 ${walls.ids.length} 段墙`
  const w = walls.one
  if (!w) return ''
  const k = presetOf(asSeen(w, map.local?.sight === 'limited') as never)
  return `正在调整 · ${WALL_PRESETS.find((p) => p.id === k)?.label ?? '自定义组合的墙'}`
})
const delCount = computed(() => walls.ids.length)
const def = computed(() => toolDef(tools.active!))
const folded = computed(() => !tools.benchOpen)
const max = computed(() => benchMax(props.mainH))
/** 默认高：多数工具 136；网格默认一行字段（≥580px 约 74px，再窄字段折两行约 112px）；[▸更多] 再加一行、有填错的再加一行出错文案。 */
const GRID_ONE_ROW = 580
// [▸更多] = 偏移行 + 方向键提示（宽画布上提示也要折到下一行）约 62；出错文案每行放两条，一条约 18
const gridH = computed(() => { if (tools.grid.kind === 'none') return 72; const n = Object.keys(tools.calibErrors).length; return (tools.env.canvasW >= GRID_ONE_ROW ? 74 : 112) + (tools.moreOpen ? 62 : 0) + (n ? 8 + 18 * Math.ceil(n / 2) : 0) })
const gridMin = 72
/** 画图底栏默认高：头栏 30 + 最满那一态（线 / 面）的行数 × 约 30。四态共用一个高度，选中对象时底栏不跳、画布不跟着伸缩；宽画布（≥600）4 行（战术线多一行墙高）；窄一点类型 + 吸附、填充 + 边线都会折行，最多 5 行，封顶 210。 */
const drawH = computed(() => Math.min(210, 30 + 12 + (tools.env.canvasW >= 600 ? 4 : 5) * 35))
const defaultH = computed(() => (tools.active === 'grid' ? gridH.value : tools.active === 'draw' || tools.active === 'fog' ? drawH.value : BENCH_DEFAULT))
const minH = computed(() => (tools.active === 'grid' ? gridMin : tools.active === 'draw' || tools.active === 'fog' ? 72 : BENCH_MIN))
const height = computed(() => (folded.value ? BENCH_FOLDED : clampBench(map.local?.benchHeight ?? defaultH.value, props.mainH, minH.value)))
const kindText = computed(() => DRAW_KINDS.find((k) => k.kind === tools.dKind)!.label)
const lines = computed(() => segmentLines(tools.mPts, map.gridOn, map.current?.width ?? 0))
const MSNAPS = [{ v: 'center', label: '格心' }, { v: 'vertex', label: '格点' }, { v: 'free', label: '自由' }] as const
const title = computed(() => {
  if (tools.active === 'measure' && tpl.isShape) return `测距 · ${MEASURE_MODES.find((m) => m.id === tpl.mode)!.label}`
  if (tools.active === 'measure') return '测距参数'
  if (tools.active === 'fog') return `${FOG_MODES.find((m) => m.v === fog.mode)!.label} · ${FOG_SHAPES.find((s) => s.v === fog.shape)!.label}`
  if (tools.active === 'grid') return '网格校准'
  if (tools.dMode === 'tile') return '图块 · 准备放置'
  if (tools.dMode === 'light') return '灯光 · 准备放置'
  if (tools.dMode === 'select' && lamp.selectedId) return '正在调整 · 灯'
  if (tools.dMode === 'select' && stairs.doc) return `正在调整 · ${stairs.doc.name || '楼梯'}`
  if (tools.dMode === 'select' && lamp.selectedZone) return '正在调整 · 明暗区'
  // 标题行写明作用范围（设计 §3.2）：接下来画 / 正在调整某某 / 已选 N 个，三者互不串写
  if (tools.dMode === 'select' && walls.ids.length) return wallName.value
  if (tools.dMode === 'select' && map.multi.length >= 2) return `已选 ${map.multi.length} 个 · ${countsText(map.plan.counts)}`
  if (tools.dMode === 'select' && tt.selTile) return `正在调整 · 图块 ${tt.labelOf(tt.selTile)}`
  if (tools.dMode === 'select') { const i = tools.selInfo; return i ? `正在调整 · ${i.name}` : '选择与调整' }
  return `${kindText.value} · 接下来画`
})
const icon = computed(() => (tools.active === 'draw' && tools.dMode === 'select' ? 'cursor' : tools.active === 'draw' && tools.dMode === 'tile' ? 'image' : tools.active === 'draw' && tools.dMode === 'light' ? 'lightbulb' : def.value.icon))
const summary = computed(() => {
  if (tools.active === 'fog') return fog.shape === 'brush' ? fog.sizeText : ''
  if (tools.active === 'measure' && tpl.isShape) return tpl.draft ? tpl.draftText : '点击或拖出范围'
  if (tools.active === 'measure') return tools.mPts.length >= 2 ? `${tools.mSegs} 段 · ${tools.mText}` : '点击地图设起点'
  if (tools.active === 'draw' && tools.dMode === 'light') return lamp.pen?.label ?? '灯光'
  if (tools.active === 'draw' && tools.dMode === 'tile') return tt.pen.state === 'ready' ? `图块 · ${tt.pen.name} · 吸附${tools.snapOn ? '开' : '关'}` : '图块 · 还没选贴图'
  if (tools.active === 'draw') return tools.dMode === 'select' ? (walls.ids.length ? '选择' : map.multi.length >= 2 ? `已选 ${map.multi.length} 个` : '选择') : `${kindText.value} · ${tools.dType[tools.dKind]} · 吸附${tools.snapOn ? '开' : '关'}`
  const kind = tools.grid.kind
  if (kind === 'none') return '无网格'
  if (kind !== 'square') return tools.hexText ? `${GRID_KINDS.find((k) => k.kind === kind)!.label} · ${tools.hexText.size} px/格` : ''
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
const hexField = (k: keyof HexText, e: Event): void => tools.grid.setHexField(k, (e.target as HTMLInputElement).value)
const errLabel = (k: string): string => ERR_LABEL[k as keyof typeof ERR_LABEL]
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
        <!-- 选择态：删除放在撤销 / 重做左边，中间一条极细竖线隔开（第 1 行统一管「对象与面板操作」：删除 | 撤销 重做 | 收起） -->
        <template v-if="tools.dMode === 'select'">
          <button class="mn-bench__del" type="button" :disabled="(!tools.sel && !tt.selTile && !delCount && !lamp.selectedId && !lamp.selectedZone && !stairs.doc) || ((!!delCount || !!lamp.selectedId || !!lamp.selectedZone || !!stairs.doc) && map.readOnly)" :title="tools.sel || tt.selTile || delCount || lamp.selectedId || lamp.selectedZone || stairs.doc ? '删除选中的对象 (Delete)' : '先选中一个对象'" aria-label="删除" data-testid="map-bench-delete" @click.stop="stairs.doc ? stairs.remove() : lamp.selectedZone ? lamp.removeZone() : lamp.selectedId ? lamp.remove() : delCount ? walls.remove() : tt.selTile ? tt.remove(tt.selTile.id) : tools.deleteSelected()"><Icon name="trash" :size="14" /><span v-if="!float">删除{{ delCount > 1 ? ` ${delCount} 段` : '' }}</span></button>
          <button v-if="delCount && !map.readOnly" class="mn-iconbtn" type="button" title="复制 (Ctrl+D)" aria-label="复制" data-testid="map-wall-copy" @click.stop="walls.copy()"><Icon name="copy" :size="14" /></button>
          <i class="mn-bench__vsep" aria-hidden="true" />
        </template>
        <button class="mn-iconbtn" type="button" :disabled="!tools.canUndo" :title="tools.strokeN > 0 ? '撤销上一点 (Ctrl+Z)' : '撤销上一笔 (Ctrl+Z)'" aria-label="撤销" data-testid="map-bench-undo" @click.stop="tools.undoStep()"><Icon name="arrow-counter-clockwise" :size="14" /></button>
        <button class="mn-iconbtn" type="button" :disabled="!tools.canRedo" title="重做 (Ctrl+Shift+Z)" aria-label="重做" data-testid="map-bench-redo" @click.stop="tools.redoStep()"><Icon name="arrow-clockwise" :size="14" /></button>
      </template>
      <template v-if="tools.active === 'fog'">
        <button class="mn-iconbtn" type="button" :disabled="!tools.canUndo" title="撤销 (Ctrl+Z)" aria-label="撤销" data-testid="map-fog-undo" @click.stop="tools.undoStep()"><Icon name="arrow-counter-clockwise" :size="14" /></button>
        <button class="mn-iconbtn" type="button" :disabled="!tools.canRedo" title="重做 (Ctrl+Shift+Z)" aria-label="重做" data-testid="map-fog-redo" @click.stop="tools.redoStep()"><Icon name="arrow-clockwise" :size="14" /></button>
      </template>
      <button class="mn-iconbtn" type="button" :aria-label="folded ? '展开工作台' : '收起工作台'" :title="folded ? '展开' : '收起'" data-testid="map-bench-toggle" @click.stop="tools.toggleBench()"><Icon :name="folded ? 'caret-up' : 'caret-down'" :size="14" /></button>
      <button v-if="float" class="mn-iconbtn" type="button" aria-label="退出工具" title="退出工具" data-testid="map-bench-exit" @click.stop="tools.exit()"><Icon name="x" :size="14" /></button>
    </header>
    <div v-if="!folded" class="mn-bench__body">
      <!-- T1 测距 -->
      <template v-if="tools.active === 'measure' && tpl.isShape">
        <div class="mn-bench__row" data-testid="map-bench-tpl-row1">
          <b>吸附</b>
          <span class="mn-seg" role="group" aria-label="吸附" data-testid="map-bench-msnap"><button v-for="o in MSNAPS" :key="o.v" class="mn-seg__b" :class="{ 'is-on': tools.mSnapEff === o.v }" type="button" :disabled="o.v !== 'free' && !tools.snapAvail" :aria-pressed="tools.mSnapEff === o.v" :data-testid="`map-bench-msnap-${o.v}`" @click="tools.setMeasureSnap(o.v)">{{ o.label }}</button></span>
          <template v-if="tpl.shapeKind === 'circle'">
            <label class="mn-gf"><span>半径</span><input class="trpg-input mn-gf__n" type="number" min="0.1" step="any" :value="tpl.displayValue('radius')" placeholder="…" data-testid="map-tpl-radius" @change="tpl.setFieldValue('radius', ($event.target as HTMLInputElement).value)"><span>{{ tpl.unitLabel }}</span></label>
          </template>
          <template v-else-if="tpl.shapeKind === 'cone'">
            <label class="mn-gf"><span>长</span><input class="trpg-input mn-gf__n" type="number" min="0.1" step="any" :value="tpl.displayValue('radius')" placeholder="…" data-testid="map-tpl-length" @change="tpl.setFieldValue('radius', ($event.target as HTMLInputElement).value)"><span>{{ tpl.unitLabel }}</span></label>
            <span class="mn-seg" role="group" aria-label="锥角">
              <button v-for="deg in [53, 60, 90]" :key="deg" class="mn-seg__b" :class="{ 'is-on': Math.round(Number(tpl.displayValue('angle'))) === deg }" type="button" :data-testid="`map-tpl-angle-${deg}`" @click="tpl.setFieldValue('angle', deg)">{{ deg }}°</button>
            </span>
            <input class="trpg-input mn-gf__n" type="number" min="1" max="359" :value="tpl.displayValue('angle')" aria-label="锥角" data-testid="map-tpl-angle" @change="tpl.setFieldValue('angle', ($event.target as HTMLInputElement).value)">
            <span class="mn-seg" role="group" aria-label="外端">
              <button class="mn-seg__b" :class="{ 'is-on': tpl.coneCurvature === 'round' }" type="button" data-testid="map-tpl-curve-round" @click="tpl.setConeCurvature('round')">圆弧</button>
              <button class="mn-seg__b" :class="{ 'is-on': tpl.coneCurvature === 'flat' }" type="button" data-testid="map-tpl-curve-flat" @click="tpl.setConeCurvature('flat')">平底</button>
            </span>
          </template>
          <template v-else-if="tpl.shapeKind === 'line'">
            <label class="mn-gf"><span>长</span><input class="trpg-input mn-gf__n" type="number" min="0.1" step="any" :value="tpl.displayValue('length')" placeholder="…" data-testid="map-tpl-length" @change="tpl.setFieldValue('length', ($event.target as HTMLInputElement).value)"><span>{{ tpl.unitLabel }}</span></label>
            <span class="mn-gf"><span>宽</span>
              <span class="mn-seg" role="group" aria-label="线宽">
                <button v-for="c in [1, 2]" :key="c" class="mn-seg__b" :class="{ 'is-on': Math.abs(tpl.lineWidthCells - c) < 0.01 }" type="button" :data-testid="`map-tpl-width-${c}cell`" @click="tpl.setLineWidthCells(c)">{{ c }} 格</button>
              </span>
              <input class="trpg-input mn-gf__n" type="number" min="0.1" step="any" :value="tpl.displayValue('width')" aria-label="线宽" data-testid="map-tpl-width" @change="tpl.setFieldValue('width', ($event.target as HTMLInputElement).value)"><span>{{ tpl.unitLabel }}</span>
            </span>
          </template>
          <template v-else-if="tpl.shapeKind === 'rectangle'">
            <span class="mn-seg" role="group" aria-label="方形模式">
              <button class="mn-seg__b" :class="{ 'is-on': tpl.rectSquare }" type="button" data-testid="map-tpl-rect-square" @click="tpl.setRectSquare(true)">正方形</button>
              <button class="mn-seg__b" :class="{ 'is-on': !tpl.rectSquare }" type="button" data-testid="map-tpl-rect-free" @click="tpl.setRectSquare(false)">任意矩形</button>
            </span>
            <label v-if="tpl.rectSquare" class="mn-gf"><span>边长</span><input class="trpg-input mn-gf__n" type="number" min="0.1" step="any" :value="tpl.displayValue('side')" placeholder="…" data-testid="map-tpl-side" @change="tpl.setFieldValue('side', ($event.target as HTMLInputElement).value)"><span>{{ tpl.unitLabel }}</span></label>
            <template v-else>
              <label class="mn-gf"><span>宽</span><input class="trpg-input mn-gf__n" type="number" min="0.1" step="any" :value="tpl.displayValue('width')" placeholder="…" data-testid="map-tpl-width" @change="tpl.setFieldValue('width', ($event.target as HTMLInputElement).value)"></label>
              <label class="mn-gf"><span>高</span><input class="trpg-input mn-gf__n" type="number" min="0.1" step="any" :value="tpl.displayValue('height')" placeholder="…" data-testid="map-tpl-height" @change="tpl.setFieldValue('height', ($event.target as HTMLInputElement).value)"><span>{{ tpl.unitLabel }}</span></label>
            </template>
          </template>
        </div>
        <div class="mn-bench__row" data-testid="map-bench-tpl-row2">
          <b>颜色</b>
          <span class="mn-dots" role="group" aria-label="模板颜色">
            <button v-for="c in TEMPLATE_COLORS" :key="c" class="mn-dotbtn" :class="{ 'is-on': tpl.color === c }" type="button" :style="{ '--dot': c }" :aria-label="`颜色 ${c}`" :aria-pressed="tpl.color === c" :data-testid="`map-tpl-color-${c.slice(1)}`" @click="tpl.color = c"><i /></button>
          </span>
          <label class="mn-bench__chk"><input v-model="tpl.clipWalls" type="checkbox" data-testid="map-tpl-clipwalls"> 受墙阻挡</label>
          <span class="mn-bench__sp" />
          <button v-if="tpl.savedOnLevel.length" class="mn-pod mn-pod--tool" type="button" :disabled="map.readOnly" data-testid="map-tpl-clear-all" @click="tpl.clearAllSaved()">清空图上 {{ tpl.savedOnLevel.length }} 个</button>
        </div>
      </template>
      <template v-else-if="tools.active === 'measure'">
        <div class="mn-bench__row">
          <b>吸附</b>
          <span class="mn-seg" role="group" aria-label="吸附" data-testid="map-bench-msnap"><button v-for="o in MSNAPS" :key="o.v" class="mn-seg__b" :class="{ 'is-on': tools.mSnapEff === o.v }" type="button" :disabled="o.v !== 'free' && !tools.snapAvail" :aria-pressed="tools.mSnapEff === o.v" :data-testid="`map-bench-msnap-${o.v}`" @click="tools.setMeasureSnap(o.v)">{{ o.label }}</button></span>
          <button v-if="!tools.snapAvail" class="mn-link" type="button" data-testid="map-bench-calibrate" @click="tools.select('grid')">去校准</button>
          <span class="mn-bench__hint">计距：自动随战役体系（未校准显 % 图宽）</span>
        </div>
        <ol v-if="lines.length >= 2" class="mn-bench__segs" data-testid="map-bench-segs"><li v-for="l in lines" :key="l">{{ l }}</li></ol>
      </template>
      <!-- T2 画图：严格跟随顶栏子操作（不重复放 [选择/点/线/面]）；点 / 线 / 面 / 选择四态各摆自己的参数 -->
      <ToolDrawBody v-else-if="tools.active === 'draw'" />
      <ToolFogBody v-else-if="tools.active === 'fog'" />
      <!-- T4 网格：1 行（整图格数 × 每格 px · 比例）+ [▸更多]（偏移 X / Y） -->
      <p v-else-if="tools.active === 'grid' && tools.grid.kind === 'none'" class="mn-bench__hint" data-testid="map-bench-grid-none">应用后这张图没有网格，测距和附近范围按图宽的百分比算</p>
      <template v-else-if="tools.active === 'grid' && tools.grid.kind !== 'square' && tools.hexText">
        <div class="mn-bench__g1" data-testid="map-bench-hex">
          <label class="mn-gf"><span>每格</span><input class="trpg-input mn-gf__n" :value="tools.hexText.size" inputmode="decimal" :aria-invalid="tools.calibErrors.size ? 'true' : undefined" data-testid="map-bench-size" @input="hexField('size', $event)" @change="tools.grid.record()" /><span>px</span></label>
          <label class="mn-gf"><span>比例</span><input class="trpg-input mn-gf__d" :value="tools.hexText.distance" inputmode="decimal" :aria-invalid="tools.calibErrors.distance ? 'true' : undefined" aria-label="每格代表距离" data-testid="map-bench-distance" @input="hexField('distance', $event)" @change="tools.grid.record()" /><input class="trpg-input mn-gf__u" :value="tools.hexText.units" list="mn-units" maxlength="6" :aria-invalid="tools.calibErrors.units ? 'true' : undefined" aria-label="单位" data-testid="map-bench-units" @input="hexField('units', $event)" @change="tools.grid.record()" /><datalist id="mn-units"><option v-for="u in UNITS" :key="u" :value="u" /></datalist></label>
          <button class="mn-pod mn-pod--tool" type="button" :disabled="tools.grid.auto === 'running'" data-testid="map-bench-auto" @click="tools.grid.startAuto()">自动对齐</button>
          <button class="mn-link mn-gf__more" type="button" :aria-expanded="tools.moreOpen" data-testid="map-bench-more" @click="tools.toggleMore()">{{ tools.moreOpen ? '▾更多' : '▸更多' }}</button>
        </div>
        <div v-if="tools.moreOpen" class="mn-bench__g2" data-testid="map-bench-more-row">
          <label class="mn-gf"><span>偏移 X</span><input class="trpg-input mn-gf__n" :value="tools.hexText.shiftX" inputmode="decimal" :aria-invalid="tools.calibErrors.shiftX ? 'true' : undefined" data-testid="map-bench-shiftx" @input="hexField('shiftX', $event)" @change="tools.grid.record()" /><span>px</span></label>
          <label class="mn-gf"><span>偏移 Y</span><input class="trpg-input mn-gf__n" :value="tools.hexText.shiftY" inputmode="decimal" :aria-invalid="tools.calibErrors.shiftY ? 'true' : undefined" data-testid="map-bench-shifty" @input="hexField('shiftY', $event)" @change="tools.grid.record()" /><span>px</span></label>
          <span class="mn-gf"><span>锁定格子形状</span><Switch :model-value="tools.grid.locked" label="锁定格子形状" data-testid="map-bench-lock" @update:model-value="tools.grid.locked = $event" /></span>
          <button class="mn-pod mn-pod--tool" type="button" :disabled="!tools.calibTouched" data-testid="map-bench-reset" @click="tools.resetCalib()">重置初始</button>
          <span class="mn-bench__hint">方向键 1px / Shift+方向键 5px / +/- 1px / Alt+/- 0.1px / Ctrl 慢拖</span>
        </div>
        <p v-if="Object.keys(tools.calibErrors).length" class="mn-bench__errs" data-testid="map-bench-errs"><em v-for="(msg, k) in tools.calibErrors" :key="k" class="mn-bench__err" :data-testid="`map-bench-${String(k).toLowerCase()}-err`">{{ errLabel(String(k)) }}：{{ msg }}</em></p>
      </template>
      <template v-else-if="tools.active === 'grid' && tools.calibText">
        <div class="mn-bench__g1" data-testid="map-bench-grid">
          <label class="mn-gf"><span>整图格数</span><input class="trpg-input mn-gf__n" :value="tools.calibText.cols" inputmode="decimal" :aria-invalid="tools.calibErrors.cols ? 'true' : undefined" aria-label="整图列数" data-testid="map-bench-cols" @input="field('cols', $event)" @change="tools.grid.record()" /><i>×</i><input class="trpg-input mn-gf__n" :value="tools.calibText.rows" inputmode="decimal" :aria-invalid="tools.calibErrors.rows ? 'true' : undefined" aria-label="整图行数" data-testid="map-bench-rows" @input="field('rows', $event)" @change="tools.grid.record()" /></label>
          <label class="mn-gf"><span>每格</span><input class="trpg-input mn-gf__n" :value="tools.calibText.size" inputmode="numeric" :aria-invalid="tools.calibErrors.size ? 'true' : undefined" data-testid="map-bench-size" @input="field('size', $event)" @change="tools.grid.record()" /><span>px</span></label>
          <label class="mn-gf"><span>比例</span><input class="trpg-input mn-gf__d" :value="tools.calibText.distance" inputmode="decimal" :aria-invalid="tools.calibErrors.distance ? 'true' : undefined" aria-label="每格代表距离" data-testid="map-bench-distance" @input="field('distance', $event)" @change="tools.grid.record()" /><input class="trpg-input mn-gf__u" :value="tools.calibText.units" list="mn-units" maxlength="6" :aria-invalid="tools.calibErrors.units ? 'true' : undefined" aria-label="单位" data-testid="map-bench-units" @input="field('units', $event)" @change="tools.grid.record()" /><datalist id="mn-units"><option v-for="u in UNITS" :key="u" :value="u" /></datalist></label>
          <button class="mn-link mn-gf__more" type="button" :aria-expanded="tools.moreOpen" data-testid="map-bench-more" @click="tools.toggleMore()">{{ tools.moreOpen ? '▾更多' : '▸更多' }}</button>
        </div>
        <div v-if="tools.moreOpen" class="mn-bench__g2" data-testid="map-bench-more-row">
          <label class="mn-gf"><span>对角线</span><select class="trpg-input mn-gf__diag" :value="tools.grid.diagonals" aria-label="斜着走怎么算" data-testid="map-bench-diagonals" @change="tools.grid.setDiagonals(($event.target as HTMLSelectElement).value as DiagonalRule)"><option value="equidistant">5-5-5</option><option value="alternating">5-10-5 交替</option><option value="euclidean">直线</option></select></label>
          <label class="mn-gf"><span>偏移 X</span><input class="trpg-input mn-gf__n" :value="tools.calibText.shiftX" inputmode="numeric" :aria-invalid="tools.calibErrors.shiftX ? 'true' : undefined" data-testid="map-bench-shiftx" @input="field('shiftX', $event)" @change="tools.grid.record()" /><span>px</span></label>
          <label class="mn-gf"><span>偏移 Y</span><input class="trpg-input mn-gf__n" :value="tools.calibText.shiftY" inputmode="numeric" :aria-invalid="tools.calibErrors.shiftY ? 'true' : undefined" data-testid="map-bench-shifty" @input="field('shiftY', $event)" @change="tools.grid.record()" /><span>px</span></label>
          <button class="mn-pod mn-pod--tool" type="button" :disabled="!tools.calibTouched" data-testid="map-bench-reset" @click="tools.resetCalib()">重置初始</button>
          <span class="mn-bench__hint">方向键 1px / Shift+方向键 5px / +/- 调格宽 / Ctrl 慢拖</span>
        </div>
        <p v-if="Object.keys(tools.calibErrors).length" class="mn-bench__errs" data-testid="map-bench-errs"><em v-for="(msg, k) in tools.calibErrors" :key="k" class="mn-bench__err" :data-testid="`map-bench-${String(k).toLowerCase()}-err`">{{ errLabel(String(k)) }}：{{ msg }}</em></p>
      </template>
    </div>
  </section>
</template>
