<script setup lang="ts">
// 底部「✎ 画图」工作台（UNIT 4，骨架 §7.5.1 定稿）：上辅助（吸附 ▾、删除选中）+ 中两行（地理要素 / 战术要素）+ 下栏按所选种类展开 + 提示一行。
// [↶][↷] 在工作台标题右侧（DrawActions，外壳 actions 位），[完成] 外壳画。界面不算数据：种类 / 画法 / 门态都是登记表，分类从本图图层读。
import { computed } from 'vue'
import { useMapStore } from '../../../stores/map'
import { categoriesOf, featureCategory } from '../../../core/map/layers'
import { DOOR_STATES, TEMPLATE_KINDS } from '../../../core/map/objects'
import Icon from '../../kit/Icon.vue'
import MoreMenu from '../../kit/MoreMenu.vue'
import SelectField from '../../kit/SelectField.vue'
import { reportError } from '../actions'
import { DRAW_KINDS, draw, drawKind, modeOf, type DrawKindId } from './state'

const map = useMapStore()
const kind = computed(() => drawKind(draw.kind))
const mode = computed(() => modeOf(kind.value))
const geo = DRAW_KINDS.filter((k) => k.group === 'geo')
const tactic = DRAW_KINDS.filter((k) => k.group === 'tactic')
const pick = (id: DrawKindId) => { draw.kind = id }

// 吸附 ▾：三个开关（网格只在校准过网格后有）
const SNAPS = [{ key: 'grid', label: '网格' }, { key: 'vertex', label: '顶点' }, { key: 'edge', label: '边' }] as const
const snapItems = computed(() => SNAPS.map((s) => ({ key: s.key, label: `${draw.snap[s.key] ? '✓' : '　'} ${s.label}`, ...(s.key === 'grid' && !map.gridOn ? { disabled: true, reason: '先校准网格' } : {}) })))
const snapText = computed(() => { const on = SNAPS.filter((s) => draw.snap[s.key] && (s.key !== 'grid' || map.gridOn)).map((s) => s.label); return `吸附：${on.length ? on.join('·') : '关'}` })
const toggleSnap = (k: string) => { if (k === 'grid' || k === 'vertex' || k === 'edge') draw.snap[k] = !draw.snap[k] }

// 选中的东西（删除 / 恢复原位）
const FEATURE = new Set(['region', 'road', 'river', 'terrain', 'place', 'custom'])
const selectedFeature = computed(() => (map.selected && FEATURE.has(map.selected.kind) ? map.selected.id : null))
const hasSelection = computed(() => !!draw.object || !!selectedFeature.value)
async function removeSelected(): Promise<void> {
  try {
    if (draw.object) await map.deleteObject(draw.object.type, draw.object.id)
    else if (selectedFeature.value) map.deleteFeatureAt(selectedFeature.value)
  } catch (e) { reportError(e, '删除没成功') }
}
const moved = computed(() => (selectedFeature.value ? map.featureMoved(selectedFeature.value) : false))
function restore(): void { if (selectedFeature.value) try { map.restoreFeatureAt(selectedFeature.value) } catch (e) { reportError(e, '恢复原位没成功') } }

// 下栏：图钉分类（本图地点层里的分类）、道路类型（本图道路层里出现过的）、门态、模板
const categoryOptions = computed(() => [{ value: '', label: '自定图钉（不分类）' }, ...map.sceneLayers.filter((l) => l.kind === 'place').flatMap((l) => categoriesOf(l).map((c) => ({ value: `${l.id}|${c.id}`, label: c.name })))])
const roadTypes = computed(() => {
  const want = kind.value.layer
  const seen = new Set<string>()
  for (const l of map.sceneLayers) if (l.kind === want) for (const f of l.features) { const t = featureCategory(l, f); if (t) seen.add(t) }
  return [{ value: '', label: '不写类型' }, ...[...seen].sort().map((t) => ({ value: t, label: t }))]
})
const doorOptions = DOOR_STATES.map((d) => ({ value: String(d.ds), label: d.label }))
const doorState = computed({ get: () => String(draw.ds), set: (v: string) => { draw.ds = Number(v) as 0 | 1 | 2 } })
const templateOk = computed(() => !!map.gridOn)
const units = computed(() => map.gridOn?.units?.trim() || '尺')
const hint = computed(() => {
  if (kind.value.id === 'place') return '单击放图钉；拖动已有图钉改位置'
  if (kind.value.id === 'template') return templateOk.value ? (draw.template.type === 'circle' ? '单击放圆心' : '单击定起点，再单击定方向') : '范围模板按网格的尺寸算：先在 [# 网格] 校准'
  if (mode.value === 'free') return '按住拖动画，松手完成；按住空格拖地图'
  if (mode.value === 'rect' || mode.value === 'circle') return '单击起点，再单击终点'
  if (mode.value === 'single') return '单击两点画一段'
  return '单击打点、双击闭合；按住空格拖地图不断笔，Backspace 撤上一点'
})
</script>

<template>
  <div class="map-draw" data-testid="map-draw">
    <div class="map-draw__aux">
      <MoreMenu label="吸附" :text="snapText" :items="snapItems" testid="map-draw-snap" @select="toggleSnap" />
      <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="!hasSelection || map.readOnly" data-testid="map-draw-delete" @click="removeSelected"><Icon name="trash" :size="14" /> 删除选中</button>
      <button v-if="moved" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="map.readOnly" data-testid="map-draw-restore" title="只还原位置和形状，不撤销文字属性的修改" @click="restore"><Icon name="arrow-counter-clockwise" :size="14" /> 恢复原位</button>
    </div>
    <div class="map-draw__row" role="group" aria-label="地理要素">
      <span class="map-draw__label">地理要素</span>
      <button v-for="k in geo" :key="k.id" class="map-draw__kind" type="button" :aria-pressed="draw.kind === k.id" :data-testid="`map-draw-kind-${k.id}`" @click="pick(k.id)"><Icon :name="k.icon" :size="15" /> {{ k.label }}</button>
    </div>
    <div class="map-draw__row" role="group" aria-label="战术要素">
      <span class="map-draw__label">战术要素</span>
      <button v-for="k in tactic" :key="k.id" class="map-draw__kind" type="button" :aria-pressed="draw.kind === k.id" :data-testid="`map-draw-kind-${k.id}`" @click="pick(k.id)"><Icon :name="k.icon" :size="15" /> {{ k.label }}</button>
    </div>
    <div class="map-draw__sub" data-testid="map-draw-sub">
      <template v-if="kind.id === 'place'">
        <SelectField v-model="draw.category" :options="categoryOptions" label="默认分类" prefix="默认分类" data-testid="map-draw-category" />
      </template>
      <template v-else-if="kind.id === 'template'">
        <span class="map-seg" role="group" aria-label="模板形状">
          <button v-for="t in TEMPLATE_KINDS" :key="t.type" type="button" :aria-pressed="draw.template.type === t.type" :disabled="!templateOk" :data-testid="`map-draw-tpl-${t.type}`" @click="draw.template.type = t.type"><Icon :name="t.icon" :size="14" /> {{ t.label }}</button>
        </span>
        <label class="map-draw__size">尺寸 <input v-model.number="draw.template.size" class="map-input" type="number" min="1" step="5" :disabled="!templateOk" aria-label="模板尺寸" data-testid="map-draw-tpl-size"> {{ units }}</label>
      </template>
      <template v-else>
        <span class="map-seg" role="group" aria-label="画法">
          <button v-for="m in kind.modes" :key="m.id" type="button" :aria-pressed="mode === m.id" :data-testid="`map-draw-mode-${m.id}`" @click="draw.modes[kind.id] = m.id"><Icon :name="m.icon" :size="14" /> {{ m.label }}</button>
        </span>
        <SelectField v-if="kind.id === 'road' || kind.id === 'river'" v-model="draw.roadType" :options="roadTypes" label="类型" prefix="类型" data-testid="map-draw-road-type" />
        <SelectField v-if="kind.door" v-model="doorState" :options="doorOptions" label="门态" prefix="门态" data-testid="map-draw-door" />
      </template>
    </div>
    <div class="map-draw__hint" data-testid="map-draw-hint">提示：{{ hint }}</div>
  </div>
</template>
