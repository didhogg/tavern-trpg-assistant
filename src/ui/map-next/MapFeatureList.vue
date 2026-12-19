<script setup lang="ts">
// 左栏「要素」（设计 D17 + M4 第 1、5、6 条，12-17 驾驶员修正；12-18 驾驶员改成 3 级）：
//   第 1 行 [搜筛图层或要素…][⇅ 全部展开/收起]（和 [地图] 页顶行同一个位置），第 2 行 [全显][全隐] … [↺ 恢复默认]；
//   下面 3 级：组头（整组勾选）→ 图层行（▸/▾ + 勾选框 + 图标名称 + 个数，默认收起）→ 具体要素行（没有勾选框，只有小图标 + 名称）。
//   单击要素行 = 画布选中并居中 + 右栏切到详情；悬停 = 画布上轻脉冲（和右栏「附近」同一个联动）；画布上选中的要素，所在图层展开着时这一行同步高亮。
//   图层没勾选照样能展开、点开看详情，只是画布不画它也不画选中环。一层要素超过 50 条先摆前 50 条，其余 [加载更多]。
//   勾选只存本机（按图），不写存档，只读窗也能勾。1B 不画 [按图层▾]、[gear]、样式抽屉、分类半选（P8-5）。
import { computed, nextTick, onBeforeUnmount, reactive, ref, watch } from 'vue'
import { selectKindOf } from '../../core/map/layers'
import { useMapStore } from '../../stores/map'
import Checkbox from '../kit/Checkbox.vue'
import Icon from '../kit/Icon.vue'
import PointIconImg from '../assets/PointIconImg.vue'
import IssuePopover from '../kit/IssuePopover.vue'
import { withShown } from '../../core/map/visibility'
import { GEOM_ICON, ITEM_PAGE, itemsOf, matchItems, nameHit, rowOf, triOf, type FeatureRow, type ItemRow } from './feature-model'
import { hoverRow } from './party-hover'
import { NO_FEATURE_LAYERS } from './texts'
import { useTreeIssues } from './tree-issues'
import { colorMap } from './vector'

const map = useMapStore()
const issues = useTreeIssues()
const query = ref('')
const folded = ref(false)
const root = ref<HTMLElement | null>(null)
/** 展开着的图层（默认全收起；本机界面态，不记）。 */
const open = reactive(new Set<string>())
/** 每层已摆出来的条数（默认 ITEM_PAGE，[加载更多] 每次多 ITEM_PAGE）。 */
const limit = reactive<Record<string, number>>({})

const hidden = computed(() => map.hiddenKeys)
const colors = computed(() => colorMap(map.sceneLayers))
const searching = computed(() => !!query.value.trim())
interface LayerView { row: FeatureRow; open: boolean; list: ItemRow[]; shown: ItemRow[]; more: number }
/** 每个图层一条：搜索时层名命中 = 整层都留，否则只留名字命中的要素（有命中就自动展开）；没搜索时只在展开的层里才去取要素。 */
const views = computed<LayerView[]>(() => {
  const base = map.base
  if (!base) return []
  const q = query.value
  const out: LayerView[] = []
  for (const l of map.sceneLayers) {
    const row = rowOf(l, colors.value.get(l.id) ?? '', base)
    const layerHit = nameHit(row.name, q)
    const manual = open.has(l.id)
    let list: ItemRow[] = []
    let isOpen = manual
    if (searching.value) {
      const all = itemsOf(l)
      const hits = layerHit ? all : matchItems(all, q)
      if (!layerHit && !hits.length) continue
      list = manual || !layerHit ? hits : []
      if (!layerHit) isOpen = true
    } else if (manual) list = itemsOf(l)
    const n = limit[l.id] ?? ITEM_PAGE
    out.push({ row, open: isOpen, list, shown: list.slice(0, n), more: Math.max(0, list.length - n) })
  }
  return out
})
const levelTitle = computed(() => {
  const lv = map.level
  if (!lv) return '数据图层'
  const i = map.levels.findIndex((l) => l._id === lv._id)
  return map.levels.length > 1 ? `第 ${i + 1} 层 · ${lv.name}` : lv.name
})
/** 搜索时 [全显][全隐][组头框] 只作用于筛出来的图层；灰禁（暂不画）的不算。 */
const layerKeys = computed(() => views.value.filter((v) => !v.row.blocked).map((v) => v.row.id))
const groupState = computed(() => triOf(layerKeys.value, hidden.value))
const everyOpen = computed(() => views.value.length > 0 && views.value.every((v) => v.open))
const changed = computed(() => { const id = map.current?._id; return !!id && !!map.ui && map.ui.hidden[id] !== undefined })

const setKeys = (keys: string[], show: boolean): void => { if (keys.length) map.setHidden(withShown(hidden.value, keys, show)) }
/** 组头框：全显 → 全藏；全藏或部分 → 全显（和经典复选框一致）。 */
const toggleGroup = (): void => setKeys(layerKeys.value, groupState.value !== 'on')
const toggleOpen = (id: string): void => { if (open.has(id)) open.delete(id); else open.add(id) }
function toggleAll(): void {
  if (everyOpen.value) open.clear()
  else for (const v of views.value) open.add(v.row.id)
}
const more = (id: string): void => { limit[id] = (limit[id] ?? ITEM_PAGE) + ITEM_PAGE }
function rowIssues(r: FeatureRow) {
  const s = map.current, lv = map.level
  if (!s || !lv) return []
  const bad = map.mismatchLevels.get(s._id)?.get(lv._id) ?? []
  return bad.some((b) => b.layer === r.id) ? issues.levelIssues(s._id, lv._id, lv.name) : []
}
/** 点要素行：画布选中 + 平滑居中 + 右栏切详情（和右栏「附近」同一条路）。 */
function pick(key: string, layerId: string): void {
  const h = map.featureAt(key)
  const p = map.featurePoint(key)
  map.select(h ? selectKindOf(h.layer) : layerId, key)
  if (p) map.focusOn(p)
}
const hoverIn = (key: string): void => { hoverRow.key = key }
const hoverOut = (key: string): void => { if (hoverRow.key === key) hoverRow.key = null }
onBeforeUnmount(() => { hoverRow.key = null })
const selKey = computed(() => { const s = map.selected; return s && s.kind !== 'party' ? s.id : null })
watch(selKey, async (k) => { // 画布上选了要素，所在层展开着：这一行滚进视野
  if (!k) return
  await nextTick()
  for (const e of root.value?.querySelectorAll<HTMLElement>('[data-feat-key]') ?? []) if (e.dataset.featKey === k) { e.scrollIntoView({ block: 'nearest' }); break }
})
</script>

<template>
  <div ref="root" class="mn-feat" data-testid="map-feat">
    <div class="mn-left__find">
      <label class="mn-search mn-search--tree"><Icon name="magnifying-glass" :size="14" /><input v-model="query" type="text" placeholder="筛图层或要素…" aria-label="筛图层或要素" data-testid="map-feat-search" autocomplete="off" /><button v-if="query" class="mn-iconbtn" type="button" aria-label="清除搜索" @click="query = ''"><Icon name="x" :size="12" /></button></label>
      <button class="mn-iconbtn" type="button" :aria-label="everyOpen ? '全部收起' : '全部展开'" :title="everyOpen ? '全部收起' : '全部展开'" data-testid="map-feat-toggle-all" @click="toggleAll"><Icon name="arrows-down-up" :size="16" /></button>
    </div>
    <div class="mn-feat__bar">
      <button class="mn-ghost mn-small" type="button" data-testid="map-feat-all" @click="setKeys(layerKeys, true)">全显</button>
      <button class="mn-ghost mn-small" type="button" data-testid="map-feat-none" @click="setKeys(layerKeys, false)">全隐</button>
      <span class="mn-feat__sp" />
      <button class="mn-feat__reset" type="button" :disabled="!changed" title="回到数据原样的勾选" data-testid="map-feat-reset" @click="map.resetHidden()"><Icon name="arrow-counter-clockwise" :size="13" />恢复默认</button>
    </div>
    <div class="mn-left__scroll">
      <p v-if="!views.length && !searching" class="mn-left__none" data-testid="map-feat-none-text">{{ NO_FEATURE_LAYERS }}</p>
      <p v-else-if="searching && !views.length" class="mn-left__none" data-testid="map-feat-nomatch">没有找到匹配的图层或要素</p>
      <section v-else class="mn-feat__group" data-testid="map-feat-gis">
        <div class="mn-feat__head">
          <button class="mn-feat__fold" type="button" :aria-expanded="!folded" :aria-label="folded ? `展开${levelTitle}` : `收起${levelTitle}`" @click="folded = !folded"><Icon :name="folded ? 'caret-right' : 'caret-down'" :size="12" /></button>
          <Checkbox :model-value="groupState === 'on'" :indeterminate="groupState === 'mixed'" :label="`${levelTitle}整组显示`" data-testid="map-feat-gis-check" @update:model-value="toggleGroup">{{ levelTitle }}</Checkbox>
        </div>
        <template v-if="!folded">
          <template v-for="v in views" :key="v.row.id">
            <div class="mn-feat__row" :class="{ 'is-blocked': v.row.blocked, 'is-open': v.open }" :data-testid="`map-feat-row-${v.row.id}`">
              <button class="mn-feat__fold" type="button" :aria-expanded="v.open" :aria-label="v.open ? `收起${v.row.name}` : `展开${v.row.name}`" :data-testid="`map-feat-fold-${v.row.id}`" @click="toggleOpen(v.row.id)"><Icon :name="v.open ? 'caret-down' : 'caret-right'" :size="12" /></button>
              <IssuePopover v-if="rowIssues(v.row).length" :title="v.row.name" :issues="rowIssues(v.row)" :test-id="`map-feat-issue-${v.row.id}`" :size="13" />
              <Checkbox class="mn-feat__check" :model-value="!hidden.has(v.row.id) && !v.row.blocked" :disabled="v.row.blocked" :label="v.row.name" :data-testid="`map-feat-check-${v.row.id}`" @update:model-value="setKeys([v.row.id], $event)" />
              <button class="mn-feat__lbl" type="button" :title="v.row.name" :data-testid="`map-feat-label-${v.row.id}`" @click="toggleOpen(v.row.id)">
                <Icon v-if="v.row.geom" :name="GEOM_ICON[v.row.geom]" :size="14" class="mn-feat__glyph" :style="{ color: v.row.color }" /><i v-else class="mn-feat__glyph" aria-hidden="true" /><span class="mn-feat__name">{{ v.row.name }}</span>
              </button>
              <span v-if="v.row.blocked" class="mn-feat__count">暂不画</span>
              <span v-else-if="v.row.count !== null" class="mn-feat__count">{{ v.row.count }}</span>
            </div>
            <template v-if="v.open">
              <button v-for="it in v.shown" :key="it.key" class="mn-feat__item" :class="{ 'is-sel': selKey === it.key }" type="button" :data-feat-key="it.key" :data-testid="`map-feat-item-${it.key}`" @click="pick(it.key, v.row.id)" @mouseenter="hoverIn(it.key)" @mouseleave="hoverOut(it.key)" @focus="hoverIn(it.key)" @blur="hoverOut(it.key)">
                <PointIconImg v-if="it.icon" :icon="it.icon" :color="it.color ?? v.row.color" :size="14" class="mn-feat__ico" /><i v-else class="mn-feat__dot" :style="{ background: v.row.color }" aria-hidden="true" /><span class="mn-feat__name" :title="it.name">{{ it.name }}</span>
              </button>
              <p v-if="!v.list.length" class="mn-feat__empty" :data-testid="`map-feat-empty-${v.row.id}`">这一层没有要素</p>
              <div v-if="v.more" class="mn-feat__more" :data-testid="`map-feat-more-${v.row.id}`">还有 {{ v.more }} 项，可输入上方关键词筛选 <button class="mn-link" type="button" :data-testid="`map-feat-more-btn-${v.row.id}`" @click="more(v.row.id)">加载更多</button></div>
            </template>
          </template>
        </template>
      </section>
    </div>
  </div>
</template>
