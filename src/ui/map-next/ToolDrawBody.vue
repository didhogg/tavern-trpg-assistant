<script setup lang="ts">
// T2 画图底栏正文（设计 D03 T2「四态完整工作台」，c22835b4）：点 / 线 / 面各自只摆自己的参数；[选择] 选中对象后按它的几何变身成同一套调整台。
// 画笔态改的是「下一笔」的类型与外观；选择态改的是选中那条要素（走 editFeatureProps，和拖顶点、删除同一套撤销栈）。
import { computed, nextTick, ref, watch } from 'vue'
import { BORDER_STYLES, FILL_OPACITIES, STROKE_STYLES, STROKE_WIDTHS, type FeatureStyle } from '../../core/map/layers'
import Icon from '../kit/Icon.vue'
import ToolSnap from './ToolSnap.vue'
import ToolWallEdit from './ToolWallEdit.vue'
import ToolLightEdit from './ToolLightEdit.vue'
import ToolZoneBar from './ToolZoneBar.vue'
import ToolStairBar from './ToolStairBar.vue'
import { useStairTool } from './stair-tool'
import WallHeightRow from './WallHeightRow.vue'
import { useLightTool } from './light-tool'
import { useWallSelect } from './wall-select'
import ToolColors from './ToolColors.vue'
import PointSize from './ToolPointSize.vue'
import { TYPE_NAME_MAX, TYPE_SETS, setsOf, swatches, type TypeSet } from './tool-draw'
import SelectField from '../kit/SelectField.vue'
import { DRAWN_COST } from '../../core/map/move-cost'
import { STROKE_PX } from './vector'
import { useMapTools } from './tools'
import PointIconImg from '../assets/PointIconImg.vue'
import { useIconActions } from './icon-actions'
import { useTileTools } from './tile-tools'
import { useTileAssets } from './tile-assets'
import { useMapStore } from '../../stores/map'
import { useToastStore } from '../../stores/toast'
import { FEATURE_STYLE_KEY, readFeatureStyle } from '../../core/map/layers'
import { countsText } from '../../core/map/batch'

const tools = useMapTools()
const map = useMapStore()
const walls = useWallSelect()
const lamp = useLightTool()
const lightPanel = computed(() => tools.dMode === 'light' || (tools.dMode === 'select' && !!lamp.selectedId))
const stairs = useStairTool()
const stairSel = computed(() => tools.dMode === 'select' && !!stairs.doc)
const oldStair = computed(() => tools.dMode === 'select' && stairs.oldOne)
/** 正在画楼梯。 */
const stairPen = computed(() => !sel.value && !!kind.value && tools.setTypes(kind.value).some((t) => t.stair && t.name === typeName.value))
const zoneSel = computed(() => tools.dMode === 'select' && !!lamp.selectedZone)
/** 正在画明暗区。 */
const zonePen = computed(() => !sel.value && !!kind.value && tools.setTypes(kind.value).some((t) => t.darkness && t.name === typeName.value))
const wallSel = computed(() => tools.dMode === 'select' && walls.ids.length > 0)
/** 墙和要素混着选：只给收窄按钮。 */
const mixed = computed(() => tools.dMode === 'select' && map.multi.length >= 2 && map.multi.some((x) => x.kind === 'wall') && !walls.ids.length)
const keep = (wall: boolean): void => { const rest = map.multi.filter((x) => (x.kind === 'wall') === wall); if (rest.length === 1) { map.clearMulti(); if (rest[0]!.kind === 'wall') walls.select(rest[0]!.id); else tools.selectFeature(rest[0]!.id) } else map.setMulti(rest) }
const toast = useToastStore()
const tt = useTileTools()
const ta = useTileAssets()
// 选了一批（≥2）：工作台只列大家都有的外观项（颜色），再加复制 / 删除；每一下都是一次提交、一步撤销
const multiSel = computed(() => tools.dMode === 'select' && map.multi.length >= 2)
const multiFeatures = computed(() => map.multi.filter((x) => x.kind === 'feature').map((x) => x.id))
const multiColors = computed(() => new Set(multiFeatures.value.map((k) => String(readFeatureStyle(map.featureAt(k)?.feature.properties[FEATURE_STYLE_KEY])?.color ?? '').toLowerCase())))
const multiColor = computed(() => (multiColors.value.size === 1 ? [...multiColors.value][0]! : ''))
function pickMulti(patch: Partial<FeatureStyle>): void {
  try {
    const mark = map.undoMark()
    const r = map.batchStyle(patch)
    if (r.status === 'ok') map.undoToast(`${multiFeatures.value.length} 个已改`, mark)
  } catch (e) { toast.error(`没改成：${e instanceof Error ? e.message : String(e)}`) }
}
const multiDup = (): void => tools.duplicateFeatures(multiFeatures.value)
/** 触屏没有 Shift：选择态多出 [框选] [加选] 两个开关（设计 §4.2）。 */
const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches
// 图块：准备放置 / 调整选中的图块
const tileMode = computed(() => tools.dMode === 'tile')
// 第一次用图块工具（还没选过贴图）：自动打开「选择场景图块」；取消就留在准备放置，工作台上有[选择贴图…]
watch(tileMode, (on) => { if (on && tt.pen.state === 'none') ta.choosePen() })
const tileSel = computed(() => (tools.dMode === 'select' ? tt.selTile : null))
const pct = computed(() => Math.round((tt.alphaPreview?.alpha ?? tileSel.value?.alpha ?? 1) * 100))
const onAlpha = (e: Event): void => { const t = tileSel.value; if (t) tt.alphaPreview = { id: t.id, alpha: Number((e.target as HTMLInputElement).value) / 100 } }
async function commitAlpha(e: Event): Promise<void> { const id = tt.alphaPreview?.id ?? tileSel.value?.id; if (id) await tt.setAlpha(id, Number((e.target as HTMLInputElement).value) / 100); tt.alphaPreview = null }
const BANDS = [{ id: 'lower', label: '下层', hint: '画在前景下面' }, { id: 'upper', label: '上层', hint: '盖在前景上面' }] as const
const OCCS = [{ id: 'none', label: '不淡出' }, { id: 'fade', label: '进屋整块淡出' }, { id: 'radial', label: '棋子周围透开' }] as const
const occ = computed(() => (tileSel.value ? tt.occlusionOf(tileSel.value) : null))
const occPct = computed(() => Math.round((occ.value?.alpha ?? 0) * 100))
function setOccMode(m: 'none' | 'fade' | 'radial'): void { if (tileSel.value) void tt.setOcclusion(tileSel.value.id, m) }
function setOccAlpha(e: Event): void {
  const t = tileSel.value, cur = occ.value
  if (!t || !cur || (cur.mode !== 'fade' && cur.mode !== 'radial')) return
  void tt.setOcclusion(t.id, cur.mode, Number((e.target as HTMLInputElement).value) / 100)
}
const STACKS = [{ op: 'top', label: '置顶' }, { op: 'up', label: '上移' }, { op: 'down', label: '下移' }, { op: 'bottom', label: '置底' }] as const
const iconActions = useIconActions()
/** 点「图标」：以前选过图就直接换回；没选过 = 打开选图标页，取消则外观仍是圆点。 */
const lookIcon = (): void => { if (!tools.usePenIcon()) pickPen() }
const pickPen = (): void => iconActions.choosePen((ic) => tools.setPenIcon(ic))
const kind = computed(() => tools.benchKind)
const sel = computed(() => (tools.dMode === 'select' ? tools.selInfo : null))
const names = computed(() => (kind.value ? tools.setTypes(kind.value).map((t) => t.name) : []))
const set = computed<TypeSet>(() => (kind.value ? tools.dSet[kind.value] : 'common'))
const setOptions = computed(() => (kind.value ? setsOf(kind.value).map((s) => ({ value: s, label: TYPE_SETS[s].label })) : []))
const pickSet = (v?: string): void => { if (kind.value && v) tools.setTypeSet(kind.value, v as TypeSet) }
const wall = computed(() => tools.wallPreset)
const opening = computed(() => wall.value === 'door' || wall.value === 'secret' || wall.value === 'window')
/** 画法只给线和围墙。 */
const shapes = computed(() => !opening.value && kind.value === 'line')
const SHAPES = [{ id: 'line', label: '折线' }, { id: 'free', label: '手绘' }] as const
const SIDES = [{ id: 'left', label: '左' }, { id: 'right', label: '右' }] as const
const side = computed(() => tools.wallPen.options.side)
const pickSide = (v: 'left' | 'right'): void => { tools.wallPen.options.side = v }
const difficult = computed(() => !!kind.value && tools.setTypes(kind.value).some((t) => t.difficult && t.name === typeName.value))
const typeName = computed(() => (kind.value ? tools.dType[kind.value] : ''))
const style = computed<FeatureStyle>(() => (sel.value ? sel.value.style : kind.value ? tools.dStyle[kind.value] : {}))
/** 当前生效的颜色：选中的导入要素没写外观时就是它所在图层的颜色。 */
const color = computed(() => (style.value.color ?? (sel.value ? sel.value.follow.color : '') ?? '').toLowerCase())
const palette = computed(() => (kind.value ? swatches(kind.value) : []))
const open = computed(() => tools.customOpen && !sel.value)
const draft = ref('')
const input = ref<HTMLInputElement | null>(null)
watch(open, async (o) => { if (!o) return; draft.value = ''; await nextTick(); input.value?.focus() })
const pickType = (n: string): void => { if (kind.value) tools.setType(kind.value, n) }
const pick = (patch: { [K in keyof FeatureStyle]?: FeatureStyle[K] | undefined }, owner?: string): void => { const k = owner ?? sel.value?.key; if (k) tools.setSelStyle(k, patch); else if (kind.value) tools.setStyle(kind.value, patch) }
function commit(): void { const t = draft.value; tools.addDrawType(t); if (tools.customOpen) draft.value = t } // 不合格（空）= 输入框留着
const FILL_L = (v: number): string => (v === 0 ? '无' : `${Math.round(v * 100)}%`)
const STYLE_L = { solid: '实线', dashed: '虚线' } as const
const BORDER_L = { solid: '实线', dashed: '虚线', none: '无边线' } as const
const SIZE_T = (v: 'sm' | 'md' | 'lg', _k: 'line'): string => `${STROKE_PX[v]}px`
const effective = <K extends keyof FeatureStyle>(k: K, d: NonNullable<FeatureStyle[K]>): NonNullable<FeatureStyle[K]> => (style.value[k] ?? d) as NonNullable<FeatureStyle[K]>
</script>

<template>
  <!-- 已选一批（设计 §3.2 / §11）：只列大家都有的外观项 -->
  <ToolLightEdit v-if="lightPanel" />
  <template v-else-if="stairSel">
    <ToolZoneBar v-if="zoneSel" />
    <ToolStairBar />
  </template>
  <ToolZoneBar v-else-if="zoneSel" />
  <ToolStairBar v-else-if="oldStair" old />
  <ToolWallEdit v-else-if="wallSel" />
  <div v-else-if="mixed" class="mn-bench__row" data-testid="map-bench-mixed">
    <span class="mn-bench__hint">{{ countsText(map.plan.counts) }}</span>
    <button class="mn-pod mn-pod--tool" type="button" data-testid="map-bench-only-walls" @click="keep(true)">只留墙</button>
    <button class="mn-pod mn-pod--tool" type="button" data-testid="map-bench-only-features" @click="keep(false)">只留要素</button>
  </div>
  <template v-else-if="multiSel">
    <div class="mn-bench__row" data-testid="map-bench-multi">
      <b>颜色</b>
      <ToolColors :palette="swatches('point')" :color="multiColor" @pick="pickMulti" />
      <span v-if="multiColors.size > 1" class="mn-bench__hint" data-testid="map-bench-multi-mixed">多个值，点一个颜色统一改</span>
      <span v-if="!multiFeatures.length" class="mn-bench__hint">选的都是图块，没有颜色可改</span>
    </div>
    <div class="mn-bench__row" data-testid="map-bench-multi-acts">
      <span class="mn-bench__hint" data-testid="map-bench-multi-counts">{{ countsText(map.plan.counts) }}</span>
      <button class="mn-pod mn-pod--tool" type="button" :disabled="!multiFeatures.length || map.readOnly" data-testid="map-bench-multi-copy" @click="multiDup">复制</button>
      <button class="mn-pod mn-pod--tool" type="button" :disabled="map.readOnly" data-testid="map-bench-multi-delete" @click="tools.deleteMulti()">删除 {{ map.multi.length }} 个</button>
      <ToolSnap />
    </div>
  </template>
  <!-- 图块 · 准备放置（设计 §9.1 / §9.6）：贴图、大小、旋转、连续放置、吸附 -->
  <template v-else-if="tileMode">
    <div class="mn-bench__row" data-testid="map-bench-tile-pen">
      <b>贴图</b>
      <span v-if="tt.pen.state === 'ready'" class="mn-bench__follow mn-bench__follow--tile" data-testid="map-bench-tile-src" :title="tt.pen.src">{{ tt.pen.name }}<em class="mn-bench__sub">原图 {{ tt.pen.natW }} × {{ tt.pen.natH }}</em></span>
      <span v-else-if="tt.pen.state === 'loading'" class="mn-bench__hint" data-testid="map-bench-tile-state">正在读取贴图…</span>
      <span v-else-if="tt.pen.state === 'failed'" class="trpg-field__err" role="alert" data-testid="map-bench-tile-state">这张贴图读不出来：{{ tt.pen.why }}</span>
      <span v-else class="mn-bench__hint" data-testid="map-bench-tile-state">还没选贴图</span>
      <button class="trpg-btn mn-small" type="button" data-testid="map-bench-tile-pick" @click="ta.choosePen()">{{ tt.pen.state === 'none' ? '选择贴图…' : '换一张…' }}</button>
    </div>
    <div class="mn-bench__row" data-testid="map-bench-tile-size">
      <b>大小</b>
      <span class="mn-seg" role="group" aria-label="大小" data-testid="map-bench-tile-sizemode"><button class="mn-seg__b" :class="{ 'is-on': tt.pen.sizeMode === 'orig' }" type="button" :aria-pressed="tt.pen.sizeMode === 'orig'" data-testid="map-bench-tile-orig" @click="tt.pen.sizeMode = 'orig'">原图大小</button><button class="mn-seg__b" :class="{ 'is-on': tt.pen.sizeMode === 'custom' }" type="button" :aria-pressed="tt.pen.sizeMode === 'custom'" data-testid="map-bench-tile-custom" @click="tt.pen.sizeMode = 'custom'">自定</button></span>
      <template v-if="tt.pen.sizeMode === 'custom'">
        <input v-model.number="tt.pen.w" class="trpg-input mn-bench__num" inputmode="decimal" aria-label="宽" :aria-invalid="!(tt.pen.w > 0) ? 'true' : undefined" data-testid="map-bench-tile-w"><span>×</span>
        <input v-model.number="tt.pen.h" class="trpg-input mn-bench__num" inputmode="decimal" aria-label="高" :aria-invalid="!(tt.pen.h > 0) ? 'true' : undefined" data-testid="map-bench-tile-h">
        <span class="mn-seg" role="group" aria-label="单位" data-testid="map-bench-tile-unit"><button class="mn-seg__b" :class="{ 'is-on': tt.pen.unit === 'grid' }" type="button" :disabled="!tt.cell" :title="tt.cell ? '' : '网格没校准，只能用像素'" data-testid="map-bench-tile-unit-grid" @click="tt.pen.unit = 'grid'">格</button><button class="mn-seg__b" :class="{ 'is-on': tt.pen.unit === 'px' || !tt.cell }" type="button" data-testid="map-bench-tile-unit-px" @click="tt.pen.unit = 'px'">像素</button></span>
      </template>
      <span v-if="tt.pen.state === 'ready' && !tt.penSize" class="trpg-field__err" role="alert" data-testid="map-bench-tile-size-err">大小要填大于 0 的数；按格要先校准网格</span>
      <span v-if="tt.pen.note" class="mn-bench__hint" data-testid="map-bench-tile-note">{{ tt.pen.note }}</span>
      <span v-else-if="tt.pen.cardSize && tt.pen.sizeMode === 'custom'" class="mn-bench__hint" data-testid="map-bench-tile-cardsize">素材记的默认大小 {{ tt.pen.cardSize.width }} × {{ tt.pen.cardSize.height }} {{ tt.pen.cardSize.unit === 'grid' ? '格' : '像素' }}，可改</span>
    </div>
    <div class="mn-bench__row" data-testid="map-bench-tile-opts">
      <b>旋转</b>
      <input v-model.number="tt.pen.rotation" class="trpg-input mn-bench__num" inputmode="decimal" aria-label="旋转角度" data-testid="map-bench-tile-rot"><span>°</span>
      <label class="mn-bench__chk"><input v-model="tt.pen.continuous" type="checkbox" data-testid="map-bench-tile-continuous"> 连续放置</label>
      <label class="mn-bench__chk" title="缩放手柄默认锁比例；拖动时按住 Shift 临时反过来"><input v-model="tt.pen.lock" type="checkbox" data-testid="map-bench-tile-lock"> 缩放锁比例</label>
      <ToolSnap />
    </div>
  </template>
  <!-- 图块 · 正在调整选中的这一件（设计 §9.2）：透明度、叠放、锁比例、吸附、复制（删除在标题行） -->
  <template v-else-if="tileSel">
    <div class="mn-bench__row" data-testid="map-bench-tile-adjust">
      <b>透明度</b>
      <input class="mn-bench__range" type="range" min="0" max="100" step="1" :value="pct" aria-label="透明度" data-testid="map-bench-tile-alpha" @input="onAlpha" @change="commitAlpha">
      <span class="mn-bench__pct" data-testid="map-bench-tile-alpha-text">{{ pct }}%</span>
    </div>
    <div class="mn-bench__row" data-testid="map-bench-tile-stackrow">
      <b>叠放</b>
      <span class="mn-seg" role="group" aria-label="叠放" data-testid="map-bench-tile-stack"><button v-for="o in STACKS" :key="o.op" class="mn-seg__b" type="button" :disabled="!tt.canStack(o.op)" :data-testid="`map-bench-tile-${o.op}`" @click="tt.stack(o.op)">{{ o.label }}</button></span>
      <button class="mn-pod mn-pod--tool" type="button" title="复制这个图块 (Ctrl+D)" data-testid="map-bench-tile-copy" @click="tt.copy(tileSel.id)">复制</button>
    </div>
    <div class="mn-bench__row" data-testid="map-bench-tile-bandrow">
      <b>层</b>
      <span class="mn-seg" role="group" aria-label="上层下层" data-testid="map-bench-tile-band"><button v-for="o in BANDS" :key="o.id" class="mn-seg__b" :class="{ 'is-on': tt.band === o.id }" type="button" :aria-pressed="tt.band === o.id" :disabled="tt.fgElev === null" :title="tt.fgElev === null ? '在地图设置里填本层顶高后，即可把图块设为上层屋顶' : o.hint" :data-testid="`map-bench-tile-${o.id}`" @click="tt.setBand(o.id)">{{ o.label }}</button></span>
      <span v-if="tt.fgElev === null" class="mn-bench__hint" data-testid="map-bench-tile-band-hint">在地图设置里填本层顶高后，即可把图块设为上层屋顶</span>
    </div>
    <div v-if="tt.band === 'upper' && occ" class="mn-bench__row" data-testid="map-bench-tile-roofrow">
      <b>屋顶</b>
      <span class="mn-seg" role="group" aria-label="屋顶淡出" data-testid="map-bench-tile-occ"><button v-for="o in OCCS" :key="o.id" class="mn-seg__b" :class="{ 'is-on': occ.mode === o.id }" type="button" :aria-pressed="occ.mode === o.id" :data-testid="`map-bench-tile-occ-${o.id}`" @click="setOccMode(o.id)">{{ o.label }}</button></span>
      <template v-if="occ.mode === 'fade' || occ.mode === 'radial'">
        <span>淡出至</span>
        <input class="mn-bench__range" type="range" min="0" max="80" step="1" :value="occPct" aria-label="淡出透明度" data-testid="map-bench-tile-occ-alpha" @change="setOccAlpha">
        <span class="mn-bench__pct" data-testid="map-bench-tile-occ-text">{{ occPct }}%</span>
      </template>
      <span v-else-if="occ.mode === 'other'" class="mn-bench__hint" data-testid="map-bench-tile-occ-other">原件淡出模式：{{ occ.rawModes.join('/') }}（未改动）</span>
    </div>
    <div class="mn-bench__row" data-testid="map-bench-tile-adjust2">
      <label class="mn-bench__chk"><input v-model="tt.pen.lock" type="checkbox" data-testid="map-bench-tile-lock"> 锁定比例</label>
      <ToolSnap />
    </div>
  </template>
  <!-- 画笔态（点 / 线 / 面）：第 1 行 类型 + 吸附，第 2 行 颜色（点再加大小），第 3 行 线宽线型 / 填充边线 -->
  <template v-else-if="!sel">
    <div v-if="kind" class="mn-bench__row" data-testid="map-bench-typerow">
      <b>类型</b>
      <SelectField :model-value="set" :options="setOptions" label="类型集" class="mn-bench__set" data-testid="map-bench-typeset" @update:model-value="pickSet" />
      <span class="mn-seg mn-seg--wrap" role="group" aria-label="要素类型" data-testid="map-bench-types"><button v-for="n in names" :key="n" class="mn-seg__b" :class="{ 'is-on': typeName === n }" type="button" :aria-pressed="typeName === n" :data-testid="`map-bench-type-${n}`" @click="pickType(n)">{{ n }}</button><button v-if="!open && set !== 'tactic'" class="mn-seg__b mn-seg__b--add" type="button" data-testid="map-bench-custom-open" @click="tools.openCustom()">{{ set === 'custom' ? '＋ 新建…' : '＋ 自定义…' }}</button></span>
      <span v-if="open" class="mn-bench__custom" data-testid="map-bench-custom">
        <input ref="input" v-model="draft" class="trpg-input mn-bench__custom-in" type="text" :maxlength="TYPE_NAME_MAX" placeholder="类型名（最多 16 字）" aria-label="自定义要素类型名" data-testid="map-bench-custom-input" autocomplete="off" @keydown.enter.prevent.stop="commit()" @keydown.esc.prevent.stop="tools.closeCustom()" />
        <button class="mn-iconbtn" type="button" aria-label="确定" title="确定 (Enter)" data-testid="map-bench-custom-ok" @click="commit()"><Icon name="check" :size="14" /></button>
        <button class="mn-iconbtn" type="button" aria-label="取消" title="取消 (Esc)" data-testid="map-bench-custom-cancel" @click="tools.closeCustom()"><Icon name="x" :size="14" /></button>
      </span>
      <ToolSnap class="mn-bench__snap" />
    </div>
    <div v-else class="mn-bench__row" data-testid="map-bench-nosel">
      <ToolSnap />
      <span class="mn-bench__hint" data-testid="map-bench-selhint">单击画布上的点、线、面或图块以移动、改外观、调顶点或删除</span>
    </div>
    <template v-if="kind">
      <div class="mn-bench__row" data-testid="map-bench-penopts">
        <template v-if="shapes"><b>画法</b><span class="mn-seg" role="group" aria-label="画法" data-testid="map-bench-shape"><button v-for="o in SHAPES" :key="o.id" class="mn-seg__b" :class="{ 'is-on': tools.dShape === o.id }" type="button" :aria-pressed="tools.dShape === o.id" :data-testid="`map-bench-shape-${o.id}`" @click="tools.dShape = o.id">{{ o.label }}</button></span></template>
        <label class="mn-bench__chk"><input v-model="tools.wallPen.options.continuous[set]" type="checkbox" data-testid="map-bench-continuous"> 连续绘制</label>
        <label v-if="wall" class="mn-bench__chk"><input v-model="tools.wallPen.options.snapEnds" type="checkbox" data-testid="map-bench-snapends"> 吸附墙端点</label>
        <template v-if="wall === 'oneway'"><b class="mn-bench__sub">挡哪边</b><span class="mn-seg" role="group" aria-label="挡哪边" data-testid="map-bench-side"><button v-for="o in SIDES" :key="o.id" class="mn-seg__b" :class="{ 'is-on': side === o.id }" type="button" :aria-pressed="side === o.id" :data-testid="`map-bench-side-${o.id}`" @click="pickSide(o.id)">{{ o.label }}</button></span></template>
        <template v-if="wall === 'door' || wall === 'secret'"><b class="mn-bench__sub">画好后</b><span class="mn-seg" role="group" aria-label="画好后"><button class="mn-seg__b" :class="{ 'is-on': !tools.wallPen.options.locked }" type="button" :aria-pressed="!tools.wallPen.options.locked" data-testid="map-bench-unlocked" @click="tools.wallPen.options.locked = false">关着</button><button class="mn-seg__b" :class="{ 'is-on': tools.wallPen.options.locked }" type="button" :aria-pressed="tools.wallPen.options.locked" data-testid="map-bench-locked" @click="tools.wallPen.options.locked = true">锁着</button></span></template>
      </div>
      <WallHeightRow v-if="wall && !opening" :value="tools.wallPen.options.height" @set="tools.wallPen.options.height = $event" />
      <p v-if="wall && tools.wallPen.note" class="mn-bench__hint" role="alert" data-testid="map-bench-wallnote">{{ tools.wallPen.note }}</p>
    </template>
    <ToolZoneBar v-if="zonePen" />
    <p v-if="stairPen" class="mn-bench__hint" data-testid="map-bench-stair-pen">按住拖一个方框；点一下占一格</p>
    <template v-if="kind && !wall && !zonePen && !stairPen">
      <div v-if="kind === 'point'" class="mn-bench__row" data-testid="map-bench-appearance">
        <b>外观</b>
        <template v-if="tools.penFollow && tools.penLook === 'dot'">
          <span class="mn-bench__follow" data-testid="map-bench-follow">跟随「{{ tools.penFollow.name }}」<PointIconImg :icon="tools.penFollow.icon" :color="color" :size="18" /></span>
          <button class="mn-ghost mn-small" type="button" data-testid="map-bench-follow-change" @click="pickPen()">换一个</button>
        </template>
        <template v-else>
          <span class="mn-seg" role="group" aria-label="外观" data-testid="map-bench-look-seg">
            <button class="mn-seg__b" :class="{ 'is-on': tools.penLook === 'dot' }" type="button" :aria-pressed="tools.penLook === 'dot'" data-testid="map-bench-look-dot" @click="tools.setPenIcon(null)">● 圆点</button>
            <button class="mn-seg__b" :class="{ 'is-on': tools.penLook === 'icon' }" type="button" :aria-pressed="tools.penLook === 'icon'" data-testid="map-bench-look-icon" @click="lookIcon()">▣ 图标</button>
          </span>
          <button v-if="tools.dStyle.point.icon" class="mn-penicon" type="button" :title="tools.dStyle.point.icon.origin?.label || '换一个图标'" aria-label="换一个图标" data-testid="map-bench-pen-icon" @click="pickPen()"><PointIconImg :icon="tools.dStyle.point.icon" :color="color" :size="20" /><Icon name="caret-down" :size="12" /></button>
          <span v-if="tools.dStyle.point.icon && tools.penRecent.length" class="mn-bench__recent" data-testid="map-bench-recent"><b class="mn-bench__sub">最近</b><button v-for="ic in tools.penRecent" :key="ic.src" class="mn-recent" :class="{ 'is-on': tools.dStyle.point.icon.src === ic.src }" type="button" :title="ic.origin?.label || '图标'" :aria-label="`用「${ic.origin?.label || '图标'}」`" data-testid="map-bench-recent-item" @click="tools.setPenIcon(ic)"><PointIconImg :icon="ic" :color="color" :size="20" /></button></span>
        </template>
      </div>
      <div class="mn-bench__row" data-testid="map-bench-look">
        <b>颜色</b>
        <ToolColors :palette="palette" :color="color" @pick="pick" />
        <span v-if="difficult" class="mn-bench__hint" data-testid="map-bench-difficult">战术移动步数 ×{{ DRAWN_COST }}</span>
        <template v-if="kind === 'point'"><b class="mn-bench__sub">大小</b><PointSize :value="effective('pointSize', 'sm')" @pick="pick" /></template>
      </div>
      <div v-if="kind === 'line'" class="mn-bench__row" data-testid="map-bench-linelook">
        <b>线宽</b>
        <span class="mn-seg" role="group" aria-label="线宽" data-testid="map-bench-width"><button v-for="v in STROKE_WIDTHS" :key="v" class="mn-seg__b" :class="{ 'is-on': effective('strokeWidth', 'sm') === v }" type="button" :title="SIZE_T(v, 'line')" :aria-pressed="effective('strokeWidth', 'sm') === v" :data-testid="`map-bench-width-${v}`" @click="pick({ strokeWidth: v })">{{ { sm: '细', md: '中', lg: '粗' }[v] }}</button></span>
        <b class="mn-bench__sub">线型</b>
        <span class="mn-seg" role="group" aria-label="线型" data-testid="map-bench-dash"><button v-for="v in STROKE_STYLES" :key="v" class="mn-seg__b" :class="{ 'is-on': effective('strokeStyle', 'solid') === v }" type="button" :aria-pressed="effective('strokeStyle', 'solid') === v" :data-testid="`map-bench-dash-${v}`" @click="pick({ strokeStyle: v })">{{ STYLE_L[v] }}</button></span>
      </div>
      <div v-else-if="kind === 'area'" class="mn-bench__row" data-testid="map-bench-arealook">
        <b>填充透明</b>
        <span class="mn-seg" role="group" aria-label="填充透明" data-testid="map-bench-fill"><button v-for="v in FILL_OPACITIES" :key="v" class="mn-seg__b" :class="{ 'is-on': effective('fillOpacity', 0.15) === v }" type="button" :aria-pressed="effective('fillOpacity', 0.15) === v" :data-testid="`map-bench-fill-${Math.round(v * 100)}`" @click="pick({ fillOpacity: v })">{{ FILL_L(v) }}</button></span>
        <b class="mn-bench__sub">边线</b>
        <span class="mn-seg" role="group" aria-label="边线" data-testid="map-bench-border"><button v-for="v in BORDER_STYLES" :key="v" class="mn-seg__b" :class="{ 'is-on': effective('borderStyle', 'solid') === v }" type="button" :aria-pressed="effective('borderStyle', 'solid') === v" :data-testid="`map-bench-border-${v}`" @click="pick({ borderStyle: v })">{{ BORDER_L[v] }}</button></span>
      </div>
    </template>
  </template>
  <!-- 选择态选中对象：只有外观，名字和类型在右栏改。第 1 行 颜色，第 2 行 这种几何的外观 + 吸附 + [恢复原位*] [删除] -->
  <template v-else>
    <div class="mn-bench__row" data-testid="map-bench-colorrow">
      <b>颜色</b>
      <ToolColors :owner="sel.key" :follow="{ ...sel.follow, on: !sel.style.color }" :palette="palette" :color="color" @pick="pick" />
    </div>
    <div class="mn-bench__row" data-testid="map-bench-look">
      <template v-if="kind === 'point'"><b>大小</b><PointSize :value="effective('pointSize', 'sm')" @pick="pick" /></template>
      <template v-else-if="kind === 'line'">
        <b>线宽</b>
        <span class="mn-seg" role="group" aria-label="线宽" data-testid="map-bench-width"><button v-for="v in STROKE_WIDTHS" :key="v" class="mn-seg__b" :class="{ 'is-on': effective('strokeWidth', 'sm') === v }" type="button" :title="SIZE_T(v, 'line')" :aria-pressed="effective('strokeWidth', 'sm') === v" :data-testid="`map-bench-width-${v}`" @click="pick({ strokeWidth: v })">{{ { sm: '细', md: '中', lg: '粗' }[v] }}</button></span>
        <b class="mn-bench__sub">线型</b>
        <span class="mn-seg" role="group" aria-label="线型" data-testid="map-bench-dash"><button v-for="v in STROKE_STYLES" :key="v" class="mn-seg__b" :class="{ 'is-on': effective('strokeStyle', 'solid') === v }" type="button" :aria-pressed="effective('strokeStyle', 'solid') === v" :data-testid="`map-bench-dash-${v}`" @click="pick({ strokeStyle: v })">{{ STYLE_L[v] }}</button></span>
      </template>
      <template v-else-if="kind === 'area'">
        <b>填充</b>
        <span class="mn-seg" role="group" aria-label="填充透明" data-testid="map-bench-fill"><button v-for="v in FILL_OPACITIES" :key="v" class="mn-seg__b" :class="{ 'is-on': effective('fillOpacity', 0.15) === v }" type="button" :aria-pressed="effective('fillOpacity', 0.15) === v" :data-testid="`map-bench-fill-${Math.round(v * 100)}`" @click="pick({ fillOpacity: v })">{{ FILL_L(v) }}</button></span>
        <b class="mn-bench__sub">边线</b>
        <span class="mn-seg" role="group" aria-label="边线" data-testid="map-bench-border"><button v-for="v in BORDER_STYLES" :key="v" class="mn-seg__b" :class="{ 'is-on': effective('borderStyle', 'solid') === v }" type="button" :aria-pressed="effective('borderStyle', 'solid') === v" :data-testid="`map-bench-border-${v}`" @click="pick({ borderStyle: v })">{{ BORDER_L[v] }}</button></span>
      </template>
      <ToolSnap />
      <span class="mn-bench__sp" />
      <button v-if="tools.selVertex !== null" class="mn-pod mn-pod--tool" type="button" title="删除选中的顶点（Delete）" data-testid="map-bench-del-vertex" @click="tools.deleteVertex()">删顶点</button>
      <button v-if="sel.moved" class="mn-pod mn-pod--tool" type="button" data-testid="map-bench-restore" @click="tools.restoreSelected()">恢复原位</button>
    </div>
  </template>
  <div v-if="coarse && tools.dMode === 'select'" class="mn-bench__row" data-testid="map-bench-touch">
    <b>多选</b>
    <label class="mn-bench__chk"><input v-model="tools.boxMode" type="checkbox" data-testid="map-bench-boxmode"> 框选</label>
    <label class="mn-bench__chk"><input v-model="tools.addMode" type="checkbox" data-testid="map-bench-addmode"> 加选</label>
  </div>
</template>
