<script setup lang="ts">
// 底部「批量清单」（UNIT 3，骨架 §7.4.2）：一层的要素排成表，能搜名字、只看画布视野里的；
// 列 ☐ | 名称 | 上级 / 分类 | 通往（列登记表 BATCH_COLUMNS：UNIT 7 / 8 / 9 再加笔记 / 触发 / AI 列）；
// 勾选后 [改上级 / 分类 ▾] [链接到地图 ▾] [删除] [取消]；点行（非勾选处）= 画布居中 + 右栏详情。
// 写都走 store（setFeatures / removeFeatures），这里不算数据。
import { computed, ref, watch } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useToastStore } from '../../../stores/toast'
import { categoriesOf, categoryName, featureCategory, featureName, featureParent, featureTo, kindLabel, regionsOf, type MapFeature, type MapLayer } from '../../../core/map/layers'
import SelectField from '../../kit/SelectField.vue'
import Checkbox from '../../kit/Checkbox.vue'
import GroupCheck from '../../kit/GroupCheck.vue'
import MoreMenu from '../../kit/MoreMenu.vue'
import { askConfirm } from '../../kit/confirm'
import { reportError } from '../actions'

const map = useMapStore()
const toast = useToastStore()
const layerId = computed({
  get: () => { const s = map.current; const want = s ? map.ui?.batch[s._id] : undefined; return map.sceneLayers.find((l) => l.id === want)?.id ?? map.sceneLayers[0]?.id ?? '' },
  set: (v: string) => { const s = map.current, u = map.ui; if (s && u) u.batch[s._id] = v },
})
const layer = computed<MapLayer | null>(() => map.sceneLayers.find((l) => l.id === layerId.value) ?? null)
const layerOptions = computed(() => map.sceneLayers.map((l) => ({ value: l.id, label: `${l.name}（${kindLabel(l.kind)} ${l.features.length}）` })))
const q = ref('')
const inView = ref(false)
const picked = ref<Set<string>>(new Set())
watch(layerId, () => { picked.value = new Set() })

/** 上级的显示名：区块层按编号找名字（tavern-map 的 parentId / regionId 是区块编号）。 */
const regionNames = computed(() => new Map(map.sceneLayers.filter((l) => l.kind === 'region').flatMap(regionsOf).map((r) => [r.id, r.name])))
const sceneName = (id: string) => map.scenes.find((s) => s._id === id)?.name ?? null
const BATCH_COLUMNS = [
  { id: 'name', label: '名称', value: (l: MapLayer, f: MapFeature) => featureName(l, f) },
  { id: 'parent', label: '上级 / 分类', value: (l: MapLayer, f: MapFeature) => [featureParent(l, f) ? regionNames.value.get(featureParent(l, f)!) ?? featureParent(l, f) : null, categoryName(l, featureCategory(l, f))].filter(Boolean).join(' · ') },
  { id: 'to', label: '通往', value: (_l: MapLayer, f: MapFeature) => featureTo(f).map(sceneName).filter(Boolean).join('、') },
]
const LIMIT = 300
const all = computed(() => {
  const l = layer.value
  if (!l) return []
  const text = q.value.trim().toLowerCase()
  const box = inView.value ? map.viewBounds : null
  return l.features.filter((f) => {
    if (text && !featureName(l, f).toLowerCase().includes(text)) return false
    if (box) { const p = map.featurePoint(`${l.id}/${f.id}`); if (!p || p.x < box.minX || p.x > box.maxX || p.y < box.minY || p.y > box.maxY) return false }
    return true
  })
})
const shown = computed(() => all.value.slice(0, LIMIT))
const pickedInList = computed(() => all.value.filter((f) => picked.value.has(f.id)).length)
function setPick(id: string, on: boolean): void { const s = new Set(picked.value); if (on) s.add(id); else s.delete(id); picked.value = s }
function pickAll(on: boolean): void { picked.value = on ? new Set(all.value.map((f) => f.id)) : new Set() }
function openRow(f: MapFeature): void {
  const l = layer.value
  if (!l) return
  const key = `${l.id}/${f.id}`
  map.select(l.kind, key)
  const p = map.featurePoint(key)
  if (p) map.focusOn(p)
}

// ───── 批量操作（操作登记表；后面 UNIT 加 [批量设 AI] [打标签] [链接到库 / 网页]） ─────
const ids = computed(() => [...picked.value])
const off = computed(() => map.readOnly)
/** 改上级 / 分类：有分类列 = 改分类；只有上级列（区块）= 改上级区块。 */
const reassignItems = computed(() => {
  const l = layer.value
  if (!l) return []
  if (l.fields.category) return categoriesOf(l).map((c) => ({ key: `cat:${c.id}`, label: `分类 → ${c.name}` }))
  if (l.fields.parent) return [{ key: 'parent:', label: '上级 → （无）' }, ...[...regionNames.value].map(([id, name]) => ({ key: `parent:${id}`, label: `上级 → ${name}` }))]
  return []
})
function reassign(key: string): void {
  const l = layer.value
  if (!l) return
  try {
    if (key.startsWith('cat:') && l.fields.category) map.setFeatures(l.id, ids.value, { [l.fields.category]: key.slice(4) })
    else if (key.startsWith('parent:') && l.fields.parent) map.setFeatures(l.id, ids.value, { [l.fields.parent]: key.slice(7) || undefined })
    toast.push('success', `已改 ${ids.value.length} 项`)
  } catch (e) { reportError(e, '批量修改没成功') }
}
const linkItems = computed(() => [...map.flat.filter((n) => n.scene._id !== map.current?._id).map((n) => ({ key: n.scene._id, label: `${'　'.repeat(n.depth)}${n.scene.name}` })), { key: '__clear__', label: '清除「通往」' }])
function linkTo(key: string): void {
  const l = layer.value
  if (!l) return
  try {
    map.setFeatures(l.id, ids.value, { to: key === '__clear__' ? undefined : [key] })
    toast.push('success', key === '__clear__' ? `已清除 ${ids.value.length} 项的「通往」` : `${ids.value.length} 项已链接到「${sceneName(key) ?? ''}」`)
  } catch (e) { reportError(e, '链接没成功') }
}
async function remove(): Promise<void> {
  const l = layer.value
  if (!l) return
  const ok = await askConfirm({ title: '删除要素', message: `从「${l.name}」删除选中的 ${ids.value.length} 项？删了可以重新导入这一层。`, confirmLabel: '删除', danger: true })
  if (!ok) return
  try { map.removeFeatures(l.id, ids.value); picked.value = new Set(); toast.push('success', '已删除') } catch (e) { reportError(e, '删除没成功') }
}
</script>

<template>
  <div class="map-batch" data-testid="map-batch">
    <div v-if="!picked.size" class="map-batch__bar">
      <SelectField v-model="layerId" :options="layerOptions" label="哪一层" data-testid="map-batch-layer" />
      <input v-model="q" class="map-input" type="search" placeholder="搜名称…" aria-label="搜名称" data-testid="map-batch-search">
      <Checkbox v-model="inView" label="只看画布视野内">只看视野内</Checkbox>
      <span class="map-row__meta" data-testid="map-batch-count">{{ all.length }} 项</span>
    </div>
    <div v-else class="map-batch__bar map-batch__bar--ops" data-testid="map-batch-ops">
      <strong>已选 {{ picked.size }} 项</strong>
      <MoreMenu v-if="reassignItems.length" label="改上级 / 分类" text="改上级 / 分类" :items="reassignItems.map((x) => ({ ...x, disabled: off }))" testid="map-batch-reassign" @select="reassign" />
      <MoreMenu label="链接到地图" text="链接到地图" :items="linkItems.map((x) => ({ ...x, disabled: off }))" testid="map-batch-link" @select="linkTo" />
      <button class="trpg-btn trpg-btn--small" type="button" :disabled="off" data-testid="map-batch-delete" @click="remove">删除</button>
      <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="map-batch-cancel" @click="picked = new Set()">取消</button>
    </div>
    <div class="map-batch__table">
      <table v-if="layer">
        <thead>
          <tr>
            <th class="map-batch__check"><GroupCheck :selected="pickedInList" :total="all.length" :label="layer.name" @change="pickAll" /></th>
            <th v-for="c in BATCH_COLUMNS" :key="c.id">{{ c.label }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="f in shown" :key="f.id" :data-feature="f.id" :aria-selected="map.selected?.id === `${layer.id}/${f.id}`" data-testid="map-batch-row" @click="openRow(f)">
            <td class="map-batch__check" @click.stop><Checkbox :model-value="picked.has(f.id)" :label="`选 ${featureName(layer, f)}`" @update:model-value="(v: boolean) => setPick(f.id, v)" /></td>
            <td v-for="c in BATCH_COLUMNS" :key="c.id">{{ c.value(layer, f) }}</td>
          </tr>
        </tbody>
      </table>
      <div v-if="all.length > LIMIT" class="map-recog">只列前 {{ LIMIT }} 项，继续输入名字可以缩小范围</div>
      <div v-if="layer && !all.length" class="map-empty">没有符合的要素</div>
    </div>
  </div>
</template>
