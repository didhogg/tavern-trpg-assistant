<script setup lang="ts">
// 图层设置（P8-F3 前端②，设计 P03-A）：三个页签。
//   基本：名字（editLayer）、显示名称用哪个字段（setSpatial name，只改显示、不重读）、在地图上显示（setHidden）、参与「附近」（setSpatial nearby）、
//         坐标怎么解释（新来源：按数据坐标 / 直接按底图位置，setSpatial coords；对不上去对齐页）。去掉了「当前所在区域」（位置链照旧在后台算）。
//   外观样式：颜色、透明度（现有样式字段；按点 / 线 / 面分别开关、线宽等扩展待批，未批不画成能点）。
//   图层信息：读取器 / 存档里真实有的档案（只读）。
import { computed, ref } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useModalStore } from '../../../stores/modal'
import { levelsOf } from '../../../core/map/data'
import Segmented from '../../kit/Segmented.vue'
import Checkbox from '../../kit/Checkbox.vue'
import SelectField from '../../kit/SelectField.vue'
import { openSettings, reportError } from '../actions'
import { openAlign } from './align'
import { countText, fieldNames, layerFormat } from './layer-info'

const props = defineProps<{ layerId: string; tab?: 'basic' | 'style' | 'info' }>()
const map = useMapStore()
const modal = useModalStore()
const layer = computed(() => map.allLayers.find((l) => l.id === props.layerId) ?? null)
const isSource = computed(() => props.layerId.startsWith('src.'))
const tab = ref<'basic' | 'style' | 'info'>(props.tab ?? 'basic')
const name = ref(layer.value?.name ?? '')
const color = ref(layer.value?.style.color ?? '')
const opacity = ref(Math.round((layer.value?.style.opacity ?? 1) * 100))
const AUTO = '__auto__'
const fields = computed(() => (layer.value ? fieldNames(layer.value) : []))
const nameField = computed({
  get: () => layer.value?.fields.name ?? AUTO,
  set: (v: string) => run(() => map.setSpatial([props.layerId], { name: v === AUTO ? undefined : v })),
})
const fieldOptions = computed(() => [{ value: AUTO, label: '默认（格式自己的名称字段；没有就显示编号）' }, ...fields.value.map((f) => ({ value: f, label: f }))])
const preview = computed(() => { const l = layer.value, k = l?.fields.name; return l && k ? l.features.slice(0, 3).map((f) => String(f.properties?.[k] ?? '—')).join(' · ') : '' })
const shown = computed({ get: () => !map.hiddenKeys.has(props.layerId), set: (v: boolean) => { const keys = [...map.hiddenKeys].filter((k) => k !== props.layerId); map.setHidden(v ? keys : [...keys, props.layerId]) } })
const nearby = computed({ get: () => !!layer.value?.spatial?.nearby, set: (v: boolean) => run(() => map.setSpatial([props.layerId], { nearby: v })) })
const COORDS = [{ value: 'data', label: '按数据坐标（经楼层对齐换算）' }, { value: 'pixel', label: '直接按底图位置' }]
const coords = computed({ get: () => (layer.value?.space === 'px' && isSource.value ? 'pixel' : 'data'), set: (v: string) => run(() => map.setSpatial([props.layerId], { coords: v === 'pixel' ? 'pixel' : undefined })) })
const where = computed(() => { const l = layer.value; if (!l) return ''; const s = map.scenes.find((x) => x._id === l.scene); const lv = l.level && s ? levelsOf(s).find((x) => x._id === l.level)?.name : null; return `${s?.name ?? '?'} › ${lv ?? '整张图共用'}` })
const source = computed(() => { const p = layer.value?.origin?.source; return p ? map.mapSources.find((s) => s.id === p) ?? null : null })
function run(fn: () => void): void { try { fn() } catch (e) { reportError(e, '设置没成功') } }
function save(): void {
  const l = layer.value
  if (!l) return
  try {
    const style = { ...l.style, opacity: opacity.value / 100 }
    if (color.value) style.color = color.value; else delete style.color
    map.editLayer(l.id, { name: name.value, style })
    modal.close(true)
  } catch (e) { reportError(e, '保存没成功') }
}
function reset(): void { color.value = ''; opacity.value = 100 }
</script>

<template>
  <div v-if="layer" class="map-form" data-testid="map-layer-style">
    <Segmented v-model="tab" :options="[{ value: 'basic', label: '基本' }, { value: 'style', label: '外观样式' }, { value: 'info', label: '图层信息' }]" label="图层设置页签" data-testid="map-layer-tab" />
    <template v-if="tab === 'basic'">
      <label class="map-form__row"><span class="map-form__label">图层名字</span><input v-model="name" class="map-input" type="text" maxlength="60" data-testid="map-layer-style-name"></label>
      <div class="map-form__row">
        <span class="map-form__label">地图上显示的名字用哪一列</span>
        <SelectField v-model="nameField" :options="fieldOptions" label="名称字段" :disabled="map.readOnly" data-testid="map-layer-namefield" />
        <span v-if="preview" class="map-pos__hint">预览：{{ preview }}</span>
      </div>
      <div class="map-form__row">
        <span class="map-form__label">显示与位置（只影响这张图）</span>
        <Checkbox v-model="shown" data-testid="map-layer-shown">在地图上显示</Checkbox>
        <Checkbox v-model="nearby" :disabled="map.readOnly" data-testid="map-layer-nearby">在「附近」列表里出现</Checkbox>
      </div>
      <div v-if="isSource" class="map-form__row">
        <span class="map-form__label">坐标怎么对到底图上</span>
        <Segmented v-model="coords" :options="COORDS" label="坐标解释" data-testid="map-layer-coords" />
        <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="map-layer-align" @click="openAlign(layerId, true)">对齐位置…</button>
      </div>
    </template>
    <template v-else-if="tab === 'style'">
      <div class="map-form__row">
        <span class="map-form__label">颜色（留空 = 自动配色）</span>
        <div class="map-form__inline">
          <input v-model="color" type="color" aria-label="颜色" data-testid="map-layer-style-color">
          <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="!color" @click="color = ''">自动配色</button>
        </div>
      </div>
      <label class="map-form__row"><span class="map-form__label">不透明度 {{ opacity }}%</span><input v-model.number="opacity" type="range" min="10" max="100" step="5" data-testid="map-layer-style-opacity"></label>
      <p class="map-pos__hint">按点 / 线 / 面分别设置（是否显示名字、填色、描边、线宽）还没开放。</p>
    </template>
    <dl v-else class="map-info" data-testid="map-layer-info">
      <dt>所在位置</dt><dd>{{ where }}</dd>
      <template v-if="layer.meta"><dt>原始图层名</dt><dd>{{ layer.meta.originalName }}</dd></template>
      <template v-if="source"><dt>所属文件</dt><dd>{{ source.name }}<template v-if="layer.meta?.deps.length"> · 用到：{{ layer.meta.deps.join('、') }}</template></dd></template>
      <dt>数据格式</dt><dd>{{ layerFormat(layer) }}<template v-if="layer.meta"> · {{ layer.meta.readerKind }}</template></dd>
      <dt>条目</dt><dd>{{ countText(layer) }}<template v-if="layer.loaded"> · {{ layer.loaded === 'all' ? '已全部读出' : layer.loaded === 'some' ? '只读出用到的几个' : '还没读出' }}</template></dd>
      <dt>有没有几何</dt><dd>{{ layer.meta ? { yes: '有', no: '没有（不能画在地图上，可查表）', unknown: '还不知道' }[layer.meta.geometry] : '有' }}</dd>
      <template v-if="layer.crs"><dt>坐标系</dt><dd class="map-info__long">{{ layer.crs.slice(0, 160) }}{{ layer.crs.length > 160 ? '…' : '' }}</dd></template>
      <template v-if="layer.meta?.group?.length"><dt>原工程分组</dt><dd>{{ layer.meta.group.join(' › ') }}</dd></template>
      <template v-if="layer.meta?.exclusive"><dt>单选分组</dt><dd>{{ layer.meta.exclusive }}</dd></template>
      <template v-if="fields.length"><dt>属性字段</dt><dd>{{ fields.slice(0, 12).join('、') }}<template v-if="fields.length > 12">…（共 {{ fields.length }} 列）</template></dd></template>
      <template v-if="layer.meta?.problems.length"><dt>读取时的问题</dt><dd>{{ layer.meta.problems.join('；') }}</dd></template>
    </dl>
    <div class="map-actions">
      <button v-if="tab === 'info'" class="trpg-btn trpg-btn--quiet" type="button" data-testid="map-layer-files" @click="openSettings(layer.scene, true, 'files')">管理文件与数据…</button>
      <button v-if="tab === 'style'" class="trpg-btn trpg-btn--quiet" type="button" @click="reset">恢复默认样式</button>
      <button class="trpg-btn" type="button" @click="modal.close(true)">{{ tab === 'info' ? '关闭' : '取消' }}</button>
      <button v-if="tab !== 'info'" class="trpg-btn trpg-btn--primary" type="button" :disabled="map.readOnly || !name.trim()" data-testid="map-layer-style-save" @click="save">保存名字与样式</button>
    </div>
  </div>
</template>
