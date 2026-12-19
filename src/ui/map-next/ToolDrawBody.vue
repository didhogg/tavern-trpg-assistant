<script setup lang="ts">
// T2 画图底栏正文（设计 D03 T2「四态完整工作台」，c22835b4）：点 / 线 / 面各自只摆自己的参数；[选择] 选中对象后按它的几何变身成同一套调整台。
// 画笔态改的是「下一笔」的类型与外观；选择态改的是选中那条要素（走 editFeatureProps，和拖顶点、删除同一套撤销栈）。
import { computed, nextTick, ref, watch } from 'vue'
import { BORDER_STYLES, FILL_OPACITIES, STROKE_STYLES, STROKE_WIDTHS, type FeatureStyle } from '../../core/map/layers'
import Icon from '../kit/Icon.vue'
import SelectField from '../kit/SelectField.vue'
import ToolSnap from './ToolSnap.vue'
import ToolColors from './ToolColors.vue'
import PointSize from './ToolPointSize.vue'
import { TYPE_NAME_MAX, swatches } from './tool-draw'
import { STROKE_PX } from './vector'
import { useMapTools } from './tools'
import PointIconImg from '../assets/PointIconImg.vue'
import { useIconActions } from './icon-actions'

const tools = useMapTools()
const iconActions = useIconActions()
/** 点「图标」：以前选过图就直接换回；没选过 = 打开选图标页，取消则外观仍是圆点。 */
const lookIcon = (): void => { if (!tools.usePenIcon()) pickPen() }
const pickPen = (): void => iconActions.choosePen((ic) => tools.setPenIcon(ic))
const kind = computed(() => tools.benchKind)
const sel = computed(() => (tools.dMode === 'select' ? tools.selInfo : null))
const scope = computed<'draw' | 'select'>(() => (sel.value ? 'select' : 'draw'))
const names = computed(() => (sel.value ? tools.selTypeNames : kind.value ? tools.typeNames(kind.value) : []))
const typeName = computed(() => (sel.value ? sel.value.typeName : kind.value ? tools.dType[kind.value] : ''))
const style = computed<FeatureStyle>(() => (sel.value ? sel.value.style : kind.value ? tools.dStyle[kind.value] : {}))
/** 当前生效的颜色：选中的导入要素没写外观时就是它所在图层的颜色。 */
const color = computed(() => (style.value.color ?? (sel.value ? sel.value.layerColor : '') ?? '').toLowerCase())
const palette = computed(() => (kind.value ? swatches(kind.value) : []))
const open = computed(() => tools.customOpen === scope.value)
const draft = ref('')
const input = ref<HTMLInputElement | null>(null)
watch(open, async (o) => { if (!o) return; draft.value = ''; await nextTick(); input.value?.focus() })
const CUSTOM = '__custom__'
const options = computed(() => [...names.value.map((n) => ({ value: n, label: n })), { value: CUSTOM, label: '＋ 自定义…' }])
const dropdown = computed({
  get: () => typeName.value,
  set: (v: string) => { if (v === CUSTOM) tools.openCustom('select'); else tools.setSelType(v) },
})
const pickType = (n: string): void => { if (sel.value) tools.setSelType(n); else if (kind.value) tools.setType(kind.value, n) }
const pick = (patch: Partial<FeatureStyle>): void => { if (sel.value) tools.setSelStyle(patch); else if (kind.value) tools.setStyle(kind.value, patch) }
function commit(): void { const t = draft.value; if (sel.value) tools.addSelType(t); else tools.addDrawType(t); if (tools.customOpen) draft.value = t } // 不合格（空）= 输入框留着
const FILL_L = (v: number): string => (v === 0 ? '无' : `${Math.round(v * 100)}%`)
const STYLE_L = { solid: '实线', dashed: '虚线' } as const
const BORDER_L = { solid: '实线', dashed: '虚线', none: '无边线' } as const
const SIZE_T = (v: 'sm' | 'md' | 'lg', _k: 'line'): string => `${STROKE_PX[v]}px`
const effective = <K extends keyof FeatureStyle>(k: K, d: NonNullable<FeatureStyle[K]>): NonNullable<FeatureStyle[K]> => (style.value[k] ?? d) as NonNullable<FeatureStyle[K]>
</script>

<template>
  <!-- 画笔态（点 / 线 / 面）：第 1 行 类型 + 吸附，第 2 行 颜色（点再加大小），第 3 行 线宽线型 / 填充边线 -->
  <template v-if="!sel">
    <div v-if="kind" class="mn-bench__row" data-testid="map-bench-typerow">
      <b>要素类型</b>
      <span class="mn-seg mn-seg--wrap" role="group" aria-label="要素类型" data-testid="map-bench-types"><button v-for="n in names" :key="n" class="mn-seg__b" :class="{ 'is-on': typeName === n }" type="button" :aria-pressed="typeName === n" :data-testid="`map-bench-type-${n}`" @click="pickType(n)">{{ n }}</button><button v-if="!open" class="mn-seg__b mn-seg__b--add" type="button" data-testid="map-bench-custom-open" @click="tools.openCustom('draw')">＋ 自定义…</button></span>
      <span v-if="open" class="mn-bench__custom" data-testid="map-bench-custom">
        <input ref="input" v-model="draft" class="trpg-input mn-bench__custom-in" type="text" :maxlength="TYPE_NAME_MAX" placeholder="类型名（最多 16 字）" aria-label="自定义要素类型名" data-testid="map-bench-custom-input" autocomplete="off" @keydown.enter.prevent.stop="commit()" @keydown.esc.prevent.stop="tools.closeCustom()" />
        <button class="mn-iconbtn" type="button" aria-label="确定" title="确定 (Enter)" data-testid="map-bench-custom-ok" @click="commit()"><Icon name="check" :size="14" /></button>
        <button class="mn-iconbtn" type="button" aria-label="取消" title="取消 (Esc)" data-testid="map-bench-custom-cancel" @click="tools.closeCustom()"><Icon name="x" :size="14" /></button>
      </span>
      <ToolSnap class="mn-bench__snap" />
    </div>
    <div v-else class="mn-bench__row" data-testid="map-bench-nosel">
      <ToolSnap />
      <span class="mn-bench__hint" data-testid="map-bench-selhint">单击画布上的点、线或面以移动、改外观、调顶点或删除</span>
    </div>
    <template v-if="kind">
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
  <!-- 选择态选中对象：第 1 行 类型下拉 + 颜色，第 2 行 这种几何的外观 + 吸附 + [恢复原位*] [删除] -->
  <template v-else>
    <div class="mn-bench__row" data-testid="map-bench-typerow-sel">
      <template v-if="sel.typeEditable">
        <b>要素类型</b>
        <SelectField v-model="dropdown" class="mn-bench__sel" label="要素类型" :options="options" data-testid="map-bench-typesel" />
        <span v-if="open" class="mn-bench__custom" data-testid="map-bench-custom">
          <input ref="input" v-model="draft" class="trpg-input mn-bench__custom-in" type="text" :maxlength="TYPE_NAME_MAX" placeholder="类型名（最多 16 字）" aria-label="自定义要素类型名" data-testid="map-bench-custom-input" autocomplete="off" @keydown.enter.prevent.stop="commit()" @keydown.esc.prevent.stop="tools.closeCustom()" />
          <button class="mn-iconbtn" type="button" aria-label="确定" title="确定 (Enter)" data-testid="map-bench-custom-ok" @click="commit()"><Icon name="check" :size="14" /></button>
          <button class="mn-iconbtn" type="button" aria-label="取消" title="取消 (Esc)" data-testid="map-bench-custom-cancel" @click="tools.closeCustom()"><Icon name="x" :size="14" /></button>
        </span>
      </template>
      <b :class="{ 'mn-bench__sub': sel.typeEditable }">颜色</b>
      <ToolColors :palette="palette" :color="color" @pick="pick" />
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
      <button v-if="sel.moved" class="mn-pod mn-pod--tool" type="button" data-testid="map-bench-restore" @click="tools.restoreSelected()">恢复原位</button>
    </div>
  </template>
</template>
