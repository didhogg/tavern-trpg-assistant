<script setup lang="ts">
// 左栏「要素」标签（P8-F3 前端②，设计 P02）：
//   上面：物件层（网格 / 墙与门…）；工具条 [按层级与分组 | 按格式类别] + [⚙ 批量设置]。
//   中间：这张图的全部图层（导入的数据、手画、存档里直接存的统一列，不另分区）。能画的有勾选框（显隐，写战役）；读取器明确说没几何的原位灰显、
//         勾选框禁用，悬停写原因，[⋯] 里仍能查表 / 下载原件。和底图对不上、读取有问题的行尾 [!]：点开小窗看原因，直达对齐 / 文件与数据。
//   底部：回收站（移除的层，[还原] / [⋯] → 彻底删除）。开关、数量、分类表都由 store / core 给，这里只排版和接线。
import { computed, ref } from 'vue'
import { useMapStore } from '../../../stores/map'
import { LAYER_KINDS, categoriesOf, hiddenKey, type MapLayer } from '../../../core/map/layers'
import Icon from '../../kit/Icon.vue'
import MoreMenu from '../../kit/MoreMenu.vue'
import Checkbox from '../../kit/Checkbox.vue'
import GroupCheck from '../../kit/GroupCheck.vue'
import Segmented from '../../kit/Segmented.vue'
import IssuePopover, { type Issue } from '../../kit/IssuePopover.vue'
import { openImport, openSettings } from '../actions'
import { downloadOriginal, exportLayer, moveToBin, openBatch, openBatchSettings, openLayerStyle, openLayerTable, purgeFromBin } from './actions'
import { openAlign } from './align'
import { MAP_OBJECT_ROWS, objectKey } from './object-rows'
import { countText, drawableLayer, layerFormat } from './layer-info'

const props = defineProps<{ query: string }>()
const map = useMapStore()
const q = computed(() => props.query.trim().toLowerCase())
const hidden = computed(() => map.hiddenKeys)
/** 两种看法（本机偏好，这一页记住）。 */
const view = ref<'group' | 'format'>('group')
const NO_DRAW = '目前暂不支持在地图上显示这一类数据（文件完好，可从 [⋯] 查表或下载原文件）'

const layers = computed(() => [...map.sceneLayers].sort((a, b) => (a.meta?.order ?? 1e9) - (b.meta?.order ?? 1e9)))
function issuesOf(l: MapLayer): Issue[] {
  const out: Issue[] = []
  const st = map.layerDraw(l)
  // 读取器说没有几何的层本来就不画（原位灰显），不报「坐标对不上」
  if (st.state === 'mismatch' && drawableLayer(l)) out.push({ text: `这层数据的坐标和当前底图对不上，暂时没画出来：${st.reason}`, actions: [{ label: '手动对齐位置…', run: () => openAlign(l.id), testid: 'issue-align' }, { label: '查看文件与数据…', run: () => openSettings(l.scene, false, 'files') }] })
  const src = l.origin?.source
  const err = src ? map.sourceErrors.get(src) : undefined
  if (err) out.push({ text: err.needsBuild ? '本机的临时读取数据不在了，要从原文件重新读取' : `文件打开失败：${err.message}（原始文件已保留，没改动地图）`, actions: [{ label: '重新读取', run: () => { void map.rebuildSource(src!) } }, { label: '查看文件与数据…', run: () => openSettings(l.scene, false, 'files') }] })
  for (const p of l.meta?.problems ?? []) out.push({ text: p, actions: [{ label: '查看文件与数据…', run: () => openSettings(l.scene, false, 'files') }] })
  return out
}
const rows = computed(() => layers.value.filter((l) => !q.value || l.name.toLowerCase().includes(q.value) || categoriesOf(l).some((c) => c.name.toLowerCase().includes(q.value))).map((l) => {
  const cats = categoriesOf(l)
  const shownCats = q.value && !l.name.toLowerCase().includes(q.value) ? cats.filter((c) => c.name.toLowerCase().includes(q.value)) : cats
  const visibleCount = cats.length ? cats.filter((c) => !hidden.value.has(hiddenKey(l.id, c.id))).reduce((n, c) => n + c.count, 0) : null
  return { layer: l, cats: shownCats, visibleCount, drawable: drawableLayer(l), issues: issuesOf(l), format: layerFormat(l) }
}))
type Row = (typeof rows.value)[number]
const levelName = (id: string | undefined) => (id ? map.levels.find((l) => l._id === id)?.name || '（没起名的层）' : null)
/** 分组：按层级与工程分组（整张图共用 / 某一层 › 原工程分组），或按格式。 */
const groups = computed(() => {
  const by = new Map<string, Row[]>()
  for (const r of rows.value) {
    const l = r.layer
    const k = view.value === 'format' ? r.format : [levelName(l.level) ?? (map.levels.length > 1 ? '整张图共用' : ''), ...(l.meta?.group ?? [])].filter(Boolean).join(' › ')
    by.set(k, [...(by.get(k) ?? []), r])
  }
  return [...by.entries()].map(([label, list]) => ({ label, rows: list }))
})
const allIds = computed(() => layers.value.filter(drawableLayer).map((l) => l.id))
const shownCount = computed(() => allIds.value.filter((id) => !hidden.value.has(id)).length)
function setLayer(id: string, on: boolean): void { const keys = [...hidden.value].filter((k) => k !== id); map.setHidden(on ? keys : [...keys, id]) }
function setCat(l: MapLayer, cat: string, on: boolean): void { const k = hiddenKey(l.id, cat); const keys = [...hidden.value].filter((x) => x !== k && x !== l.id); map.setHidden(on ? keys : [...keys, k]) }
function setAllCats(l: MapLayer, on: boolean): void { const cats = categoriesOf(l).map((c) => hiddenKey(l.id, c.id)); const keys = [...hidden.value].filter((x) => !cats.includes(x) && x !== l.id); map.setHidden(on ? keys : [...keys, ...cats]) }
const setGroup = (list: Row[], on: boolean) => { const ids = list.filter((r) => r.drawable).map((r) => r.layer.id); const keys = [...hidden.value].filter((k) => !ids.includes(k)); map.setHidden(on ? keys : [...keys, ...ids]) }
const open = ref<Set<string>>(new Set())
const toggleOpen = (id: string) => { const s = new Set(open.value); if (s.has(id)) s.delete(id); else s.add(id); open.value = s }
const off = computed(() => (map.readOnly ? { disabled: true, reason: '另一个窗口在改' } : {}))
const menu = (r: Row) => {
  const l = r.layer
  return [
    { key: 'style', label: '图层设置…' },
    ...(r.drawable ? [{ key: 'align', label: '对齐位置…', ...off.value }] : []),
    { key: 'table', label: '查看表格…' },
    ...(l.caps?.original === 'has' ? [{ key: 'download', label: '下载原始文件（.zip）' }] : []),
    ...(l.caps?.geojson ? [{ key: 'export', label: '导出 GeoJSON' }] : []),
    ...(l.features.length ? [{ key: 'batch', label: '打开批量清单' }] : []),
    { key: 'bin', label: '移入回收站', sep: true, ...off.value },
  ]
}
function onMenu(l: MapLayer, key: string): void {
  if (key === 'style') openLayerStyle(l.id)
  else if (key === 'align') openAlign(l.id)
  else if (key === 'table') openLayerTable(l.id)
  else if (key === 'download') void downloadOriginal(l.id)
  else if (key === 'export') exportLayer(l.id)
  else if (key === 'batch') openBatch(l.id)
  else if (key === 'bin') moveToBin(l.id)
}
// 物件层（UNIT 4 起登记：网格 / 墙与门 / 范围模板）
const objectRows = computed(() => MAP_OBJECT_ROWS.flatMap((r) => { const label = r.label(); return label !== null && (!q.value || label.toLowerCase().includes(q.value)) ? [{ id: r.id, key: objectKey(r.id), icon: r.icon, label }] : [] }))
const allObjectKeys = computed(() => MAP_OBJECT_ROWS.filter((r) => r.label() !== null).map((r) => objectKey(r.id)))
function setObject(key: string, on: boolean): void { const keys = [...hidden.value].filter((k) => k !== key); map.setHidden(on ? keys : [...keys, key]) }
const setObjects = (on: boolean) => { const keys = [...hidden.value].filter((k) => !allObjectKeys.value.includes(k)); map.setHidden(on ? keys : [...keys, ...allObjectKeys.value]) }
// 回收站（这张图上移除的层）
const bin = computed(() => (map.current ? map.removedLayers.filter((l) => l.scene === map.current!._id) : []))
const binOpen = ref(false)
function restore(l: MapLayer): void { try { map.restoreLayer(l.id) } catch (e) { console.error(e) } }
const iconOf = (l: MapLayer) => LAYER_KINDS.find((k) => k.kind === l.kind)?.icon ?? (l.origin?.type === 'drawn' ? 'scribble' : 'stack')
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
        <button class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" :disabled="map.readOnly" data-testid="map-features-import" @click="openImport({ into: map.current._id, title: `给「${map.current.name}」导入` })"><Icon name="upload-simple" :size="14" /> 导入数据</button>
      </div>
      <template v-else>
        <div class="map-features__bar">
          <Segmented v-model="view" :options="[{ value: 'group', label: '按层级与分组' }, { value: 'format', label: '按格式类别' }]" label="图层看法" data-testid="map-features-view" />
          <button class="trpg-icon-btn" type="button" aria-label="批量设置图层" title="批量设置图层" :disabled="map.readOnly" data-testid="map-features-batch" @click="openBatchSettings()"><Icon name="gear" :size="16" /></button>
        </div>
        <div class="map-group" role="group" aria-label="要素层">
          <div class="map-group__head">
            <span>要素层</span>
            <span class="map-group__acts">
              <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="shownCount === allIds.length" data-testid="map-features-all" @click="setGroup(rows, true)">全显</button>
              <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="shownCount === 0" data-testid="map-features-none" @click="setGroup(rows, false)">全隐</button>
            </span>
          </div>
          <template v-for="g in groups" :key="g.label">
            <div v-if="g.label" class="map-features__group" data-testid="map-features-group">
              <span>{{ g.label }}</span>
              <span class="map-group__acts">
                <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" @click="setGroup(g.rows, true)">全显</button>
                <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" @click="setGroup(g.rows, false)">全隐</button>
              </span>
            </div>
            <div v-for="r in g.rows" :key="r.layer.id" class="map-layer" :data-layer="r.layer.id" :data-kind="r.layer.kind" :data-drawable="r.drawable" data-testid="map-layer-row">
              <div class="map-layer__row" :title="r.drawable ? undefined : NO_DRAW">
                <button v-if="r.cats.length" class="map-row__twist" type="button" :aria-label="open.has(r.layer.id) || q ? '收起分类' : '展开分类'" @click="toggleOpen(r.layer.id)"><Icon :name="open.has(r.layer.id) || q ? 'caret-down' : 'caret-right'" :size="14" /></button>
                <span v-else class="map-row__twist" aria-hidden="true" />
                <Checkbox :model-value="r.drawable && !hidden.has(r.layer.id)" :disabled="!r.drawable" :label="r.drawable ? `显示 ${r.layer.name}` : `${r.layer.name}：${NO_DRAW}`" @update:model-value="(v: boolean) => setLayer(r.layer.id, v)" />
                <Icon :name="iconOf(r.layer)" :size="14" />
                <span class="map-layer__name" :data-muted="!r.drawable">{{ r.layer.name }} <span class="map-row__meta">{{ r.visibleCount !== null ? `${r.visibleCount}/` : '' }}{{ countText(r.layer) }} · {{ r.format }}</span></span>
                <IssuePopover v-if="r.issues.length" :title="`「${r.layer.name}」有问题`" :issues="r.issues" test-id="map-layer-bad" />
                <MoreMenu :label="`${r.layer.name} 的更多操作`" :items="menu(r)" icon="dots-three" :testid="`map-layer-more-${r.layer.id}`" @select="(k: string) => onMenu(r.layer, k)" />
              </div>
              <div v-if="r.cats.length && (open.has(r.layer.id) || q)" class="map-cats">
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
          </template>
          <div v-if="!rows.length" class="map-empty">没有符合「{{ query }}」的图层或分类</div>
        </div>
      </template>
      <div v-if="bin.length" class="map-removed" data-testid="map-bin">
        <button class="map-removed__toggle" type="button" :aria-expanded="binOpen" data-testid="map-bin-toggle" @click="binOpen = !binOpen"><Icon :name="binOpen ? 'caret-down' : 'caret-right'" :size="14" /><Icon name="trash" :size="14" /> 回收站 ({{ bin.length }})</button>
        <template v-if="binOpen">
          <div v-for="l in bin" :key="l.id" class="map-removed__row" data-testid="map-bin-row">
            <span class="map-removed__name">{{ l.name }} <span class="map-row__meta">{{ countText(l) }} · {{ layerFormat(l) }}</span></span>
            <button class="map-link" type="button" :disabled="map.readOnly" data-testid="map-bin-restore" @click="restore(l)">还原</button>
            <MoreMenu :label="`${l.name} 的更多操作`" :items="[{ key: 'purge', label: '彻底删除…', danger: true, ...off }]" testid="map-bin-more" @select="() => purgeFromBin(l.id)" />
          </div>
        </template>
      </div>
    </template>
  </div>
</template>
