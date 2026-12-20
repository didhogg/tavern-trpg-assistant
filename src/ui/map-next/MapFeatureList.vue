<script setup lang="ts">
// 左栏「要素」（设计 D17 + M4 + P8-5A §4 / §4A / §12）：图层 → 分类 → 要素，只做显示、勾选、搜索（图层 [⋯] 只有「图层设置…」「查看数据表…」）。
//   第 1 行 [搜 筛图层、分类或要素…][⇅ 全部展开/收起（含分类级）]，第 2 行 [全显][全隐] … [↺ 恢复默认]；下面是摊平后的固定行高列表，连续滚动、只画看得见的那一段（没有 [加载更多]，不藏内容）。
//   没有分类列的层保持两级；有分类列的层，分类行下才是要素；有点没分类才有「未分类」。行首图标一律是统一有效图标（icon-resolve.ts），和画布永远一致。
//   单击要素行 = 画布选中并居中 + 右栏详情；悬停 = 画布上轻脉冲；勾选只存本机（按图），不写存档，只读窗也能勾。
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { DropdownMenuContent, DropdownMenuItem, DropdownMenuPortal, DropdownMenuRoot, DropdownMenuTrigger } from 'reka-ui'
import { featureCategory, selectKindOf, type MapLayer } from '../../core/map/layers'
import { missingIcons } from '../../core/map/icon-resolve'
import { useMapStore } from '../../stores/map'
import Checkbox from '../kit/Checkbox.vue'
import Icon from '../kit/Icon.vue'
import PointIconImg from '../assets/PointIconImg.vue'
import IssuePopover from '../kit/IssuePopover.vue'
import { withShown } from '../../core/map/visibility'
import { exclusiveSiblings } from '../../core/map/layer-groups'
import { GEOM_ICON, ROW_PX, catHiddenKey, catRowsOf, flatRows, type FeatureRow, type FlatRow, type Tri } from './feature-model'
import { tileCorners } from '../../core/map/scene-frame'
import LayerSettingsPage from './LayerSettingsPage.vue'
import FeatureDisplayPage from './FeatureDisplayPage.vue'
import { hoverRow } from './party-hover'
import { openDataTable } from './open-b2'
import { NO_FEATURE_LAYERS } from './texts'
import { useTreeIssues } from './tree-issues'
import { colorMap } from './vector'

const map = useMapStore()
const issues = useTreeIssues()
const query = ref('')
const folded = ref(false)
const scroller = ref<HTMLElement | null>(null)
const listEl = ref<HTMLElement | null>(null)
/** 展开着的图层和分类（图层编号 / 「图层编号|分类」；默认全收起；本机界面态，不记）。 */
const open = reactive(new Set<string>())
/** 正在看哪一层的图层设置页（原位换页；null = 要素列表）。 */
const settingsId = ref<string | null>(null)
const settingsFocus = ref<'name' | 'category' | 'icon' | null>(null)
/** 正在看「要素显示设置」页（D24，本机观看偏好）。 */
const displayOpen = ref(false)

const hidden = computed(() => map.hiddenKeys)
/** 收起着的作者分组（分组默认展开）。 */
const closedGroups = reactive(new Set<string>())
/** 场景物件里的图块（官方 Tile）：按贴图文件名列，同名加「#2」；整类显隐记在本机勾选里。 */
const tilesKey = computed(() => `tiles:${map.current?._id ?? ''}`)
const tilesCtx = computed(() => {
  const list = map.sceneTiles
  if (!list.length) return undefined
  const seen = new Map<string, number>()
  const rows = list.map((t) => { const base = (t.src.split('/').pop() ?? '').trim() || '没有贴图'; const n = (seen.get(base) ?? 0) + 1; seen.set(base, n); return { id: t.id, name: n > 1 ? `${base} #${n}` : base } })
  return { hiddenKey: tilesKey.value, rows, missing: map.sceneMissing.srcs.length }
})
const colors = computed(() => colorMap(map.sceneLayers))
const searching = computed(() => !!query.value.trim())
const rows = computed<FlatRow[]>(() => (map.base ? flatRows(map.sceneLayers, { q: query.value, open, hidden: hidden.value, colors: colors.value, base: map.base, closedGroups, ...(tilesCtx.value ? { tiles: tilesCtx.value } : {}) }) : []))
const layerRows = computed(() => rows.value.filter((r): r is Extract<FlatRow, { kind: 'layer' }> => r.kind === 'layer'))
const levelTitle = computed(() => {
  const lv = map.level
  if (!lv) return '数据图层'
  const i = map.levels.findIndex((l) => l._id === lv._id)
  return map.levels.length > 1 ? `第 ${i + 1} 层 · ${lv.name}` : lv.name
})
const layerOf = (id: string): MapLayer | undefined => map.sceneLayers.find((l) => l.id === id)
/** 搜索时 [全显][全隐][组头框] 只作用于筛出来的图层；灰禁（暂不画）的不算。 */
const shownLayers = computed(() => layerRows.value.filter((v) => !v.row.blocked))
const layerKeys = computed(() => shownLayers.value.map((v) => v.row.id))
const groupState = computed<Tri>(() => {
  const t = shownLayers.value.map((v) => v.tri)
  return !t.length || t.every((x) => x === 'on') ? 'on' : t.every((x) => x === 'off') ? 'off' : 'mixed'
})
const allOpenKeys = computed(() => { const k: string[] = []; for (const v of layerRows.value) { k.push(v.row.id); const l = layerOf(v.row.id); if (l) for (const c of catRowsOf(l)) k.push(catHiddenKey(l.id, c.id)) } return k })
const everyOpen = computed(() => allOpenKeys.value.length > 0 && allOpenKeys.value.every((k) => open.has(k)))
const changed = computed(() => { const id = map.current?._id; return !!id && !!map.ui && map.ui.hidden[id] !== undefined })

/** 这一批图层的全部隐藏键（整层 + 各分类）：显示 = 全去掉，隐藏 = 只加整层键。 */
const keysOfLayers = (ids: readonly string[]): string[] => ids.flatMap((id) => { const l = layerOf(id); return l ? [id, ...catRowsOf(l).map((c) => catHiddenKey(id, c.id))] : [id] })
function showLayers(ids: readonly string[]): void { map.setHidden(withShown(hidden.value, keysOfLayers(ids), true)) }
function hideLayers(ids: readonly string[]): void { map.setHidden(withShown(hidden.value, ids, false)) }
const toggleGroup = (): void => (groupState.value === 'on' ? hideLayers(layerKeys.value) : showLayers(layerKeys.value))
/** 开一个图层：作者设了互斥组的（QGIS 图层树「同组只开一个」），同组同名的别的图层一起关掉；关一个不影响别的。 */
const onLayerCheck = (v: Extract<FlatRow, { kind: 'layer' }>): void => {
  if (v.tri === 'on') { hideLayers([v.row.id]); return }
  showLayers([v.row.id])
  const others = exclusiveSiblings(map.sceneLayers, v.row.id)
  if (others.length) hideLayers(others)
}
/** 分组框：整组开关。显示时互斥组里每个互斥名只开第一个（同组同名一次只显示一个）；隐藏 = 整组关。 */
function onGroupCheck(g: Extract<FlatRow, { kind: 'group' }>): void {
  if (g.scene) { const ids = g.layerIds; const on = g.tri === 'on'; map.setHidden(withShown(withShown(hidden.value, ids, !on), [tilesKey.value], !on && !!tilesCtx.value)); if (!on) showLayers(ids); return }
  if (g.tri === 'on') { hideLayers(g.layerIds); return }
  const firstOf = new Set<string>(), keep: string[] = [], off: string[] = []
  for (const id of g.layerIds) { const ex = layerOf(id)?.meta?.exclusive; if (ex && firstOf.has(ex)) off.push(id); else { if (ex) firstOf.add(ex); keep.push(id) } }
  showLayers(keep); if (off.length) hideLayers(off)
}
const toggleGroupOpen = (key: string): void => { if (closedGroups.has(key)) closedGroups.delete(key); else closedGroups.add(key) }
const onTilesCheck = (on: boolean): void => map.setHidden(withShown(hidden.value, [tilesKey.value], on))
function pickTile(id: string): void {
  const t = map.sceneTiles.find((x) => x.id === id)
  map.select('tile', id)
  if (t) { const c = tileCorners(t); map.focusOn({ x: (c[0]![0] + c[2]![0]) / 2, y: (c[0]![1] + c[2]![1]) / 2 }) }
}
/** 分类勾选：层是整层隐藏的，勾一个分类 = 层显示出来、只显示这一类（别的分类取消勾）。 */
function onCatCheck(r: Extract<FlatRow, { kind: 'cat' }>, on: boolean): void {
  const l = layerOf(r.layerId)
  if (!l) return
  const mine = catHiddenKey(l.id, r.cat.id)
  if (on && hidden.value.has(l.id)) {
    const others = catRowsOf(l).map((c) => catHiddenKey(l.id, c.id)).filter((k) => k !== mine)
    map.setHidden(withShown(withShown(hidden.value, [l.id, mine], true), others, false))
  } else map.setHidden(withShown(hidden.value, [mine], on))
}
const toggleOpen = (id: string): void => { if (open.has(id)) open.delete(id); else open.add(id) }
function toggleAll(): void {
  if (everyOpen.value) open.clear()
  else for (const k of allOpenKeys.value) open.add(k)
}
const layerIssues = (r: FeatureRow) => {
  const out = rowIssues(r)
  const l = layerOf(r.id)
  const miss = l?.meta?.icons ? missingFor(l) : 0
  if (l && miss) out.push({ text: `有 ${miss} 个点的图标文件找不到，这些点改画圆点`, actions: [{ label: '去图层设置', run: () => openSettings(l.id, 'icon') }] })
  return out
}
const missCache = new WeakMap<MapLayer, number>()
const missingFor = (l: MapLayer): number => { let n = missCache.get(l); if (n === undefined) { n = missingIcons(l).length; missCache.set(l, n) } return n }
function rowIssues(r: FeatureRow) {
  const s = map.current, lv = map.level
  if (!s || !lv) return []
  const bad = map.mismatchLevels.get(s._id)?.get(lv._id) ?? []
  return bad.some((b) => b.layer === r.id) ? [...issues.levelIssues(s._id, lv._id, lv.name)] : []
}
function openSettings(id: string, focus: 'name' | 'category' | 'icon' | null = null): void { settingsId.value = id; settingsFocus.value = focus }
function openTable(l: MapLayer): void { openDataTable(l.id, l.name, !!l.pending, l.origin?.type === 'source' ? l.origin.source ?? null : null) }
/** 点要素行：画布选中 + 平滑居中 + 右栏切详情（和右栏「附近」同一条路）。 */
function pick(key: string, layerId: string): void {
  const h = map.featureAt(key)
  const p = map.featurePoint(key)
  map.select(h ? selectKindOf(h.layer) : layerId, key)
  if (p) map.focusOn(p)
}
const hoverIn = (key: string): void => { hoverRow.key = key }
const hoverOut = (key: string): void => { if (hoverRow.key === key) hoverRow.key = null }
onBeforeUnmount(() => { hoverRow.key = null; ro?.disconnect() })

// ───────── 连续滚动：固定行高，只画看得见的那一段（总行数不限，搜索与计数覆盖完整数据）─────────
const scrollTop = ref(0)
const viewH = ref(480)
let listTop = 0
let ro: ResizeObserver | null = null
function measure(): void {
  const sc = scroller.value
  if (!sc) return
  scrollTop.value = sc.scrollTop
  viewH.value = sc.clientHeight || viewH.value
  if (listEl.value) listTop = listEl.value.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop
}
let raf = 0
const onScroll = (): void => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; measure() }) }
onMounted(() => { measure(); if (scroller.value && typeof ResizeObserver !== 'undefined') { ro = new ResizeObserver(() => measure()); ro.observe(scroller.value) } })
const OVER = 8
const range = computed(() => {
  const n = rows.value.length
  const first = Math.floor((scrollTop.value - listTop) / ROW_PX)
  const last = Math.ceil((scrollTop.value + viewH.value - listTop) / ROW_PX)
  const start = Math.max(0, Math.min(n, first - OVER))
  return { start, end: Math.max(start, Math.min(n, last + OVER)) }
})
const slice = computed(() => rows.value.slice(range.value.start, range.value.end))
watch([() => rows.value.length, folded], async () => { await nextTick(); measure() })

const selKey = computed(() => { const s = map.selected; return s && s.kind !== 'party' ? s.id : null })
watch(selKey, async (k) => { // 画布上选了要素，所在层（和分类）展开着：这一行滚进视野
  if (!k) return
  const h = map.featureAt(k)
  if (h && open.has(h.layer.id) && h.layer.fields.category) open.add(catHiddenKey(h.layer.id, featureCategory(h.layer, h.feature)))
  await nextTick()
  const i = rows.value.findIndex((r) => r.kind === 'item' && r.key === k)
  const sc = scroller.value
  if (i < 0 || !sc) return
  measure()
  const top = listTop + i * ROW_PX
  if (top < sc.scrollTop) sc.scrollTop = top
  else if (top + ROW_PX > sc.scrollTop + sc.clientHeight) sc.scrollTop = top + ROW_PX - sc.clientHeight + ROW_PX
})
</script>

<template>
  <LayerSettingsPage v-if="settingsId" :layer-id="settingsId" :focus="settingsFocus" @back="settingsId = null" />
  <FeatureDisplayPage v-else-if="displayOpen" @back="displayOpen = false" />
  <div v-show="!settingsId && !displayOpen" class="mn-feat" data-testid="map-feat">
    <div class="mn-left__find">
      <label class="mn-search mn-search--tree"><Icon name="magnifying-glass" :size="14" /><input v-model="query" type="text" placeholder="筛图层、分类或要素…" aria-label="筛图层、分类或要素" data-testid="map-feat-search" autocomplete="off" /><button v-if="query" class="mn-iconbtn" type="button" aria-label="清除搜索" @click="query = ''"><Icon name="x" :size="14" /></button></label>
      <button class="mn-iconbtn" type="button" aria-label="要素显示设置" title="要素显示设置" data-testid="map-feat-display" @click="displayOpen = true"><Icon name="gear" :size="16" /></button>
      <button class="mn-iconbtn" type="button" :aria-label="everyOpen ? '全部收起' : '全部展开'" :title="everyOpen ? '全部收起' : '全部展开'" data-testid="map-feat-toggle-all" @click="toggleAll"><Icon name="arrows-down-up" :size="16" /></button>
    </div>
    <div class="mn-feat__bar">
      <button class="mn-ghost mn-small" type="button" data-testid="map-feat-all" @click="showLayers(layerKeys)">全显</button>
      <button class="mn-ghost mn-small" type="button" data-testid="map-feat-none" @click="hideLayers(layerKeys)">全隐</button>
      <span class="mn-feat__sp" />
      <button class="mn-feat__reset" type="button" :disabled="!changed" title="回到数据原样的勾选" data-testid="map-feat-reset" @click="map.resetHidden()"><Icon name="arrow-counter-clockwise" :size="13" />恢复默认</button>
    </div>
    <div ref="scroller" class="mn-left__scroll" @scroll.passive="onScroll">
      <p v-if="!rows.length && !searching" class="mn-left__none" data-testid="map-feat-none-text">{{ NO_FEATURE_LAYERS }}</p>
      <p v-else-if="searching && !rows.length" class="mn-left__none" data-testid="map-feat-nomatch">没有找到匹配的图层、分类或要素</p>
      <section v-else class="mn-feat__group" data-testid="map-feat-gis">
        <div class="mn-feat__head">
          <button class="mn-feat__fold" type="button" :aria-expanded="!folded" :aria-label="folded ? `展开${levelTitle}` : `收起${levelTitle}`" @click="folded = !folded"><Icon :name="folded ? 'caret-right' : 'caret-down'" :size="12" /></button>
          <Checkbox :model-value="groupState === 'on'" :indeterminate="groupState === 'mixed'" :label="`${levelTitle}整组显示`" data-testid="map-feat-gis-check" @update:model-value="toggleGroup">{{ levelTitle }}</Checkbox>
        </div>
        <div v-if="!folded" ref="listEl" class="mn-feat__list" :style="{ height: `${rows.length * ROW_PX}px` }" data-testid="map-feat-list">
          <div class="mn-feat__win" :style="{ transform: `translateY(${range.start * ROW_PX}px)` }">
            <template v-for="r in slice" :key="r.key">
              <!-- 作者分组 / 场景物件组 -->
              <div v-if="r.kind === 'group'" class="mn-feat__row mn-feat__grp mn-feat__v" :class="{ 'is-open': r.open }" :style="{ '--ind': r.ind }" :data-testid="`map-feat-group-${r.name}`">
                <button class="mn-feat__fold" type="button" :aria-expanded="r.open" :aria-label="r.open ? `收起${r.name}` : `展开${r.name}`" @click="toggleGroupOpen(r.key)"><Icon :name="r.open ? 'caret-down' : 'caret-right'" :size="12" /></button>
                <Checkbox class="mn-feat__check" :model-value="r.tri === 'on'" :indeterminate="r.tri === 'mixed'" :label="`${r.name}整组显示`" :data-testid="`map-feat-group-check-${r.name}`" @update:model-value="onGroupCheck(r)" />
                <button class="mn-feat__lbl" type="button" :title="r.name" @click="toggleGroupOpen(r.key)"><Icon :name="r.scene ? 'cube' : 'folder'" :size="14" class="mn-feat__glyph" /><span class="mn-feat__name">{{ r.name }}</span><small v-if="r.exclusive" class="mn-feat__note" data-testid="map-feat-exclusive-note">这组一次只显示一个</small></button>
              </div>
              <!-- 场景物件：图块一类 -->
              <div v-else-if="r.kind === 'tiles'" class="mn-feat__row mn-feat__v" :class="{ 'is-open': r.open }" :style="{ '--ind': r.ind }" data-testid="map-feat-tiles">
                <button class="mn-feat__fold" type="button" :aria-expanded="r.open" :aria-label="r.open ? '收起图块' : '展开图块'" @click="toggleOpen(tilesKey)"><Icon :name="r.open ? 'caret-down' : 'caret-right'" :size="12" /></button>
                <Checkbox class="mn-feat__check" :model-value="r.on" label="图块" data-testid="map-feat-tiles-check" @update:model-value="onTilesCheck" />
                <button class="mn-feat__lbl" type="button" title="图块" @click="toggleOpen(tilesKey)"><Icon name="image" :size="14" class="mn-feat__glyph" /><span class="mn-feat__name">图块<template v-if="r.missing">（{{ r.missing }} 张贴图读不到）</template></span></button>
                <IssuePopover v-if="r.missing" title="图块" :issues="[{ text: `有 ${map.sceneMissing.tiles} 个图块的 ${r.missing} 张贴图读不到，画成虚线框，其余照常显示。读不到的贴图：${map.sceneMissing.srcs.join('、') || '（没有写路径）'}` }]" test-id="map-feat-tiles-issue" :size="13" />
                <span class="mn-feat__count">{{ r.count }}</span>
              </div>
              <button v-else-if="r.kind === 'tile'" class="mn-feat__item mn-feat__v" :class="{ 'is-sel': map.selected?.kind === 'tile' && map.selected.id === r.id }" type="button" :style="{ '--ind': r.ind }" :data-testid="`map-feat-tile-${r.id}`" @click="pickTile(r.id)"><Icon name="image" :size="14" class="mn-feat__ico" /><span class="mn-feat__name" :title="r.name">{{ r.name }}</span></button>
              <!-- 图层行 -->
              <div v-else-if="r.kind === 'layer'" class="mn-feat__row mn-feat__v" :class="{ 'is-blocked': r.row.blocked, 'is-open': r.open }" :style="{ '--ind': r.ind }" :data-testid="`map-feat-row-${r.row.id}`">
                <button class="mn-feat__fold" type="button" :aria-expanded="r.open" :aria-label="r.open ? `收起${r.row.name}` : `展开${r.row.name}`" :data-testid="`map-feat-fold-${r.row.id}`" @click="toggleOpen(r.row.id)"><Icon :name="r.open ? 'caret-down' : 'caret-right'" :size="12" /></button>
                <IssuePopover v-if="layerIssues(r.row).length" :title="r.row.name" :issues="layerIssues(r.row)" :test-id="`map-feat-issue-${r.row.id}`" :size="13" />
                <input v-if="r.exclusive" class="mn-feat__radio" type="radio" :checked="r.tri === 'on' && !r.row.blocked" :disabled="r.row.blocked" :aria-label="`只显示${r.row.name}`" :data-testid="`map-feat-check-${r.row.id}`" @click.prevent="onLayerCheck(r)" />
                <Checkbox v-else class="mn-feat__check" :model-value="r.tri === 'on' && !r.row.blocked" :indeterminate="r.tri === 'mixed'" :disabled="r.row.blocked" :label="r.row.name" :data-testid="`map-feat-check-${r.row.id}`" @update:model-value="onLayerCheck(r)" />
                <button class="mn-feat__lbl" type="button" :title="r.row.name" :data-testid="`map-feat-label-${r.row.id}`" @click="toggleOpen(r.row.id)">
                  <Icon v-if="r.row.geom" :name="GEOM_ICON[r.row.geom]" :size="14" class="mn-feat__glyph" :style="{ color: r.row.color }" /><i v-else class="mn-feat__glyph" aria-hidden="true" /><span class="mn-feat__name">{{ r.row.name }}</span>
                </button>
                <span v-if="r.row.blocked" class="mn-feat__count">暂不画</span>
                <span v-else-if="r.row.count !== null" class="mn-feat__count">{{ r.row.count }}</span>
                <DropdownMenuRoot>
                  <DropdownMenuTrigger class="mn-iconbtn mn-feat__more-btn" :aria-label="`${r.row.name}：更多操作`" :data-testid="`map-feat-menu-${r.row.id}`"><Icon name="dots-three" :size="14" /></DropdownMenuTrigger>
                  <DropdownMenuPortal>
                    <DropdownMenuContent class="trpg-dropdown" align="end" :side-offset="4" :collision-padding="8">
                      <DropdownMenuItem class="trpg-dropdown__item" :data-testid="`map-feat-settings-${r.row.id}`" @select="openSettings(r.row.id)"><span class="trpg-dropdown__label">图层设置…</span></DropdownMenuItem>
                      <DropdownMenuItem v-if="layerOf(r.row.id)" class="trpg-dropdown__item" :data-testid="`map-feat-table-${r.row.id}`" @select="openTable(layerOf(r.row.id)!)"><span class="trpg-dropdown__label">查看数据表…</span></DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenuPortal>
                </DropdownMenuRoot>
              </div>
              <!-- 分类行 -->
              <div v-else-if="r.kind === 'cat'" class="mn-feat__cat mn-feat__v" :class="{ 'is-open': r.open }" :style="{ '--ind': r.ind }" :data-testid="`map-feat-cat-${r.key}`">
                <button class="mn-feat__fold" type="button" :aria-expanded="r.open" :aria-label="r.open ? `收起${r.cat.name}` : `展开${r.cat.name}`" @click="toggleOpen(catHiddenKey(r.layerId, r.cat.id))"><Icon :name="r.open ? 'caret-down' : 'caret-right'" :size="12" /></button>
                <Checkbox class="mn-feat__check" :model-value="r.on" :label="r.cat.name" @update:model-value="onCatCheck(r, $event)" />
                <button class="mn-feat__lbl" type="button" :title="r.cat.name" @click="toggleOpen(catHiddenKey(r.layerId, r.cat.id))">
                  <PointIconImg v-if="r.cat.icon" :icon="r.cat.icon" :color="r.color" :size="14" class="mn-feat__ico" /><i v-else class="mn-feat__dot" :style="{ background: r.color }" aria-hidden="true" /><span class="mn-feat__name">{{ r.cat.name }}</span>
                </button>
                <span class="mn-feat__count">{{ r.cat.count }}</span>
              </div>
              <!-- 要素行 -->
              <button v-else-if="r.kind === 'item'" class="mn-feat__item mn-feat__v" :class="{ 'is-sel': selKey === r.item.key, 'mn-feat__item--deep': r.depth === 3 }" :style="{ '--ind': r.ind }" type="button" :data-feat-key="r.item.key" :data-testid="`map-feat-item-${r.item.key}`" @click="pick(r.item.key, r.layerId)" @mouseenter="hoverIn(r.item.key)" @mouseleave="hoverOut(r.item.key)" @focus="hoverIn(r.item.key)" @blur="hoverOut(r.item.key)">
                <PointIconImg v-if="r.item.icon" :icon="r.item.icon" :color="r.item.color ?? colors.get(r.layerId)" :size="14" class="mn-feat__ico" /><i v-else class="mn-feat__dot" :style="{ background: r.item.color ?? colors.get(r.layerId) }" aria-hidden="true" /><span class="mn-feat__name" :title="r.item.name">{{ r.item.name }}</span>
              </button>
              <p v-else class="mn-feat__empty mn-feat__v" :data-testid="`map-feat-empty-${r.key}`">{{ r.text }}</p>
            </template>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>
