<script setup lang="ts">
// 左栏「要素」标签（UNIT 3，骨架 §7.4.1；驾驶员 12-12）：
//   头部「镜片」（FeatureLensHead，外壳画在搜索框上面）→ 外壳画的搜索框 → ▾ 要素层 [全显][全隐] → 每层一行（☑ 名称 (数) [⋯]），地点层展开分类（组头三态）。
//   没数据 = [导入数据]；有数据 = 标签右侧 [＋] 再导入。没底图 / 和底图对不上的层照样列出（标出原因），只是不画在画布上。
// 开关只改本机界面态（map.ui.hidden，不进存档）；数量、分类表由 core/map/layers.ts 算。
import { computed, ref } from 'vue'
import { useMapStore } from '../../../stores/map'
import { LAYER_KINDS, categoriesOf, hiddenKey, SOURCE_FEATURE, kindLabel, type MapLayer } from '../../../core/map/layers'
import Icon from '../../kit/Icon.vue'
import MoreMenu from '../../kit/MoreMenu.vue'
import Checkbox from '../../kit/Checkbox.vue'
import GroupCheck from '../../kit/GroupCheck.vue'
import { openBatch, openDataImport, openLayerStyle, confirmDeleteLayer, exportLayer } from './actions'
import { MAP_OBJECT_ROWS, objectKey } from './object-rows'

const props = defineProps<{ query: string }>()
const map = useMapStore()
const q = computed(() => props.query.trim().toLowerCase())
const hidden = computed(() => map.hiddenKeys)

// 层：按种类登记顺序；搜索字筛层名或分类名
const order = (l: MapLayer) => LAYER_KINDS.findIndex((k) => k.kind === l.kind)
const layers = computed(() => [...map.sceneLayers].sort((a, b) => order(a) - order(b)))
const rows = computed(() => layers.value.map((l) => {
  const cats = categoriesOf(l)
  const nameHit = !q.value || l.name.toLowerCase().includes(q.value) || (l.kind ? kindLabel(l.kind) : SOURCE_FEATURE.label).includes(q.value)
  const shownCats = q.value && !nameHit ? cats.filter((c) => c.name.toLowerCase().includes(q.value)) : cats
  const visibleCount = cats.length ? cats.filter((c) => !hidden.value.has(hiddenKey(l.id, c.id))).reduce((n, c) => n + c.count, 0) : l.features.length
  const state = map.layerDraw(l)
  return { layer: l, cats: shownCats, show: nameHit || shownCats.length > 0, visibleCount, state }
}).filter((r) => r.show))
const noBase = computed(() => map.base.kind === 'none')
const allIds = computed(() => layers.value.map((l) => l.id))
const shownCount = computed(() => allIds.value.filter((id) => !hidden.value.has(id)).length)

function setLayer(id: string, on: boolean): void {
  const keys = [...hidden.value].filter((k) => k !== id)
  map.setHidden(on ? keys : [...keys, id])
}
function setCat(l: MapLayer, cat: string, on: boolean): void {
  const k = hiddenKey(l.id, cat)
  const keys = [...hidden.value].filter((x) => x !== k && x !== l.id)
  map.setHidden(on ? keys : [...keys, k])
}
function setAllCats(l: MapLayer, on: boolean): void {
  const cats = categoriesOf(l).map((c) => hiddenKey(l.id, c.id))
  const keys = [...hidden.value].filter((x) => !cats.includes(x) && x !== l.id)
  map.setHidden(on ? keys : [...keys, ...cats])
}
const expanded = ref<Set<string>>(new Set())
function toggleOpen(id: string): void { const s = new Set(expanded.value); if (s.has(id)) s.delete(id); else s.add(id); expanded.value = s }
const off = computed(() => (map.readOnly ? { disabled: true, reason: '另一个窗口在改' } : {}))
const menu = (l: MapLayer) => [
  { key: 'batch', label: '打开批量清单' },
  { key: 'style', label: '样式与透明度…', ...off.value },
  { key: 'export', label: '导出 GeoJSON' },
  { key: 'delete', label: '删除这一层…', danger: true, ...off.value },
].filter((x) => x.key !== 'batch' || l.features.length > 0)
function onMenu(l: MapLayer, key: string): void {
  if (key === 'batch') openBatch(l.id)
  else if (key === 'style') openLayerStyle(l.id)
  else if (key === 'export') exportLayer(l.id)
  else if (key === 'delete') void confirmDeleteLayer(l.id)
}
// 物件层（UNIT 4 起登记：网格 / 墙与门 / 范围模板；骨架 §7.4 放在要素层上面）
const objectRows = computed(() => MAP_OBJECT_ROWS.flatMap((r) => { const label = r.label(); return label !== null && (!q.value || label.toLowerCase().includes(q.value)) ? [{ id: r.id, key: objectKey(r.id), icon: r.icon, label }] : [] }))
const allObjectKeys = computed(() => MAP_OBJECT_ROWS.filter((r) => r.label() !== null).map((r) => objectKey(r.id)))
function setObject(key: string, on: boolean): void { const keys = [...hidden.value].filter((k) => k !== key); map.setHidden(on ? keys : [...keys, key]) }
const setObjects = (on: boolean) => { const keys = [...hidden.value].filter((k) => !allObjectKeys.value.includes(k)); map.setHidden(on ? keys : [...keys, ...allObjectKeys.value]) }
const reasonOf = (r: (typeof rows.value)[number]) => (r.state.state === 'mismatch' ? r.state.reason : null)
</script>

<template>
  <div class="map-features" data-testid="map-features">
    <div v-if="!map.current" class="map-empty">先打开一张地图</div>
    <template v-else>
    <div v-if="allObjectKeys.length" class="map-group" role="group" aria-label="物件层" data-testid="map-object-group">
      <div class="map-group__head">
        <span>物件层</span>
        <span class="map-group__acts">
          <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="!allObjectKeys.some((k) => hidden.has(k))" data-testid="map-objects-all" @click="setObjects(true)">全显</button>
          <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="allObjectKeys.every((k) => hidden.has(k))" data-testid="map-objects-none" @click="setObjects(false)">全隐</button>
        </span>
      </div>
      <div v-for="r in objectRows" :key="r.id" class="map-layer" :data-object="r.id" data-testid="map-object-row">
        <div class="map-layer__row">
          <span class="map-row__twist" aria-hidden="true" />
          <Checkbox :model-value="!hidden.has(r.key)" :label="`显示 ${r.label}`" @update:model-value="(v: boolean) => setObject(r.key, v)" />
          <Icon :name="r.icon" :size="14" />
          <span class="map-layer__name">{{ r.label }}</span>
        </div>
      </div>
    </div>
    <div v-if="!layers.length" class="map-empty" data-testid="map-features-empty">
      <div>这张图还没有要素数据</div>
      <button class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" :disabled="map.readOnly" data-testid="map-features-import" @click="openDataImport(map.current._id)"><Icon name="upload-simple" :size="14" /> 导入数据</button>
    </div>
    <template v-else>
      <div v-if="noBase" class="map-note" data-testid="map-features-nobase">这张图还没有底图：数据先列在这里，导入底图后才画到图上</div>

      <div class="map-group" role="group" aria-label="要素层">
        <div class="map-group__head">
          <span>要素层</span>
          <span class="map-group__acts">
            <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="shownCount === allIds.length && !hidden.size" data-testid="map-features-all" @click="map.setHidden([])">全显</button>
            <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="shownCount === 0" data-testid="map-features-none" @click="map.setHidden(allIds)">全隐</button>
          </span>
        </div>
        <div v-for="r in rows" :key="r.layer.id" class="map-layer" :data-layer="r.layer.id" :data-kind="r.layer.kind" data-testid="map-layer-row">
          <div class="map-layer__row">
            <button v-if="r.cats.length" class="map-row__twist" type="button" :aria-label="expanded.has(r.layer.id) || q ? '收起分类' : '展开分类'" @click="toggleOpen(r.layer.id)"><Icon :name="expanded.has(r.layer.id) || q ? 'caret-down' : 'caret-right'" :size="14" /></button>
            <span v-else class="map-row__twist" aria-hidden="true" />
            <Checkbox :model-value="!hidden.has(r.layer.id)" :label="`显示 ${r.layer.name}`" @update:model-value="(v: boolean) => setLayer(r.layer.id, v)" />
            <Icon :name="LAYER_KINDS.find((k) => k.kind === r.layer.kind)?.icon ?? 'stack'" :size="14" />
            <span class="map-layer__name">{{ r.layer.name }} <span class="map-row__meta">({{ r.cats.length ? `${r.visibleCount}/${r.layer.features.length}` : r.layer.features.length }})</span></span>
            <span v-if="reasonOf(r)" class="map-layer__bad" :title="reasonOf(r)!" data-testid="map-layer-bad"><Icon name="warning" :size="13" /></span>
            <MoreMenu :label="`${r.layer.name} 的更多操作`" :items="menu(r.layer)" icon="dots-three" :testid="`map-layer-more-${r.layer.id}`" @select="(k: string) => onMenu(r.layer, k)" />
          </div>
          <div v-if="reasonOf(r)" class="map-layer__why">和底图对不上，没画出来：{{ reasonOf(r) }}</div>
          <div v-if="r.cats.length && (expanded.has(r.layer.id) || q)" class="map-cats">
            <div class="map-cats__head">
              <GroupCheck :selected="r.cats.filter((c) => !hidden.has(`${r.layer.id}|${c.id}`)).length" :total="r.cats.length" :label="r.layer.name" @change="(all: boolean) => setAllCats(r.layer, all)" />
              <span class="map-row__meta">分类</span>
            </div>
            <div v-for="c in r.cats" :key="c.id" class="map-cat" :data-cat="c.id">
              <Checkbox :model-value="!hidden.has(`${r.layer.id}|${c.id}`) && !hidden.has(r.layer.id)" :label="`显示 ${c.name}`" @update:model-value="(v: boolean) => setCat(r.layer, c.id, v)">
                <span class="map-cat__dot" :style="{ background: c.color ?? 'var(--accent)' }" />{{ c.name }} <span class="map-row__meta">({{ c.count }})</span>
              </Checkbox>
            </div>
          </div>
        </div>
        <div v-if="!rows.length" class="map-empty">没有符合「{{ query }}」的图层或分类</div>
      </div>
    </template>
    </template>
  </div>
</template>
