<script setup lang="ts">
// 左栏「要素」（设计 D17 + M4 第 1、5、6 条）：[勾选▾]，[搜筛图层…][全显][全隐]，经典 [☑] 列表。
//   勾选只存本机（按图），不写存档，只读窗也能勾；有什么真实数据默认就勾选什么。1B 不画 [按图层▾]、[gear]、样式抽屉、分类半选（P8-5）。
//   上组「VTT 战术要素」= 队伍位置 + 网格（地图自带的对象）；下组 = 本图当前层级的数据图层。网格行与 T4「网格显示」是同一个本机开关。
import { computed, reactive, ref } from 'vue'
import { gridOf, scaleShort } from '../../core/map/grid'
import { useMapStore } from '../../stores/map'
import Checkbox from '../kit/Checkbox.vue'
import Icon from '../kit/Icon.vue'
import IssuePopover from '../kit/IssuePopover.vue'
import MoreMenu, { type MenuItem } from '../kit/MoreMenu.vue'
import { withShown } from '../../core/map/visibility'
import { GEOM_GLYPH, OBJECT_KEYS, matchRows, rowOf, triOf, type FeatureRow } from './feature-model'
import { clearGridChoice } from './local-prefs'
import { NO_FEATURE_LAYERS, TOOL_RO_GRID } from './texts'
import { useTreeIssues } from './tree-issues'
import { useMapTools } from './tools'
import { colorMap } from './vector'

const map = useMapStore()
const tools = useMapTools()
const issues = useTreeIssues()
const query = ref('')
const closed = reactive(new Set<string>())

const scene = computed(() => map.current)
const hidden = computed(() => map.hiddenKeys)
const colors = computed(() => colorMap(map.sceneLayers))
const rows = computed<FeatureRow[]>(() => (map.base ? map.sceneLayers.map((l) => rowOf(l, colors.value.get(l.id) ?? '', map.base!)) : []))
const shownRows = computed(() => matchRows(rows.value, query.value))
const grid = computed(() => { const g = gridOf(scene.value); return g && g.type !== 0 && g.calibrated ? g : null })
const hasParty = computed(() => !!map.partyMarker)
const hasVtt = computed(() => hasParty.value || !!grid.value)
const hasGis = computed(() => rows.value.length > 0)
const gridLabel = computed(() => { const s = scaleShort(grid.value); return s ? `网格 · ${s}` : '网格' })
const levelTitle = computed(() => {
  const lv = map.level
  if (!lv) return '数据图层'
  const i = map.levels.findIndex((l) => l._id === lv._id)
  return map.levels.length > 1 ? `第 ${i + 1} 层 · ${lv.name}` : lv.name
})
const searching = computed(() => !!query.value.trim())
/** 搜索时只看筛出来的图层，上组（队伍位置 / 网格）按名字筛。 */
const showParty = computed(() => hasParty.value && (!searching.value || '队伍位置'.includes(query.value.trim())))
const showGrid = computed(() => !!grid.value && (!searching.value || gridLabel.value.includes(query.value.trim())))
const gridOn = computed(() => tools.gridShown)

const layerKeys = computed(() => shownRows.value.filter((r) => !r.blocked).map((r) => r.id))
const lowerState = computed(() => triOf(layerKeys.value, hidden.value))
const upperKeys = computed(() => [...(showParty.value ? [OBJECT_KEYS.party] : []), ...(showGrid.value ? [OBJECT_KEYS.grid] : [])])
const upperHidden = computed(() => new Set([...(hidden.value.has(OBJECT_KEYS.party) ? [OBJECT_KEYS.party] : []), ...(gridOn.value ? [] : [OBJECT_KEYS.grid])]))
const upperState = computed(() => triOf(upperKeys.value, upperHidden.value))

function setKeys(keys: string[], show: boolean): void {
  const layerPart = keys.filter((k) => k !== OBJECT_KEYS.grid)
  if (layerPart.length) map.setHidden(withShown(hidden.value, layerPart, show))
  if (keys.includes(OBJECT_KEYS.grid)) tools.setGridShown(show)
}
const toggleOne = (key: string, show: boolean): void => setKeys([key], show)
/** 组头框：全显 → 全藏；全藏或部分 → 全显（和经典复选框一致）。 */
const toggleGroup = (keys: string[], state: 'on' | 'off' | 'mixed'): void => setKeys(keys, state !== 'on')
/** 全显 / 全隐：有搜索词时只作用于筛出来的行。 */
const all = (show: boolean): void => setKeys([...upperKeys.value, ...layerKeys.value], show)

const menu = computed<MenuItem[]>(() => [
  ...(hasVtt.value && hasGis.value ? [{ key: 'vtt', label: '仅勾 VTT 战术要素' }, { key: 'gis', label: '仅勾 GIS 地理要素' }] : []),
  { key: 'reset', label: '恢复默认勾选', sep: hasVtt.value && hasGis.value },
  { key: 'open', label: '全部展开', sep: true }, { key: 'close', label: '全部收起' },
])
function onMenu(k: string): void {
  const lay = rows.value.filter((r) => !r.blocked).map((r) => r.id)
  if (k === 'vtt') { map.setHidden(withShown(withShown(hidden.value, lay, false), [OBJECT_KEYS.party], true)); tools.setGridShown(true) }
  else if (k === 'gis') { map.setHidden(withShown(withShown(hidden.value, lay, true), [OBJECT_KEYS.party], false)); tools.setGridShown(false) }
  else if (k === 'reset') { map.resetHidden(); if (scene.value) clearGridChoice(scene.value._id) }
  else if (k === 'open') closed.clear()
  else if (k === 'close') { closed.add('upper'); closed.add('lower') }
}
const gridMenu = computed<MenuItem[]>(() => [{ key: 'calibrate', label: '校准网格…', disabled: map.readOnly || !tools.availability('grid').ok, reason: map.readOnly ? TOOL_RO_GRID : tools.availability('grid').reason }])
const toggleFold = (g: string): void => { if (closed.has(g)) closed.delete(g); else closed.add(g) }
function rowIssues(r: FeatureRow) {
  const s = scene.value, lv = map.level
  if (!s || !lv) return []
  const bad = map.mismatchLevels.get(s._id)?.get(lv._id) ?? []
  return bad.some((b) => b.layer === r.id) ? issues.levelIssues(s._id, lv._id, lv.name) : []
}
</script>

<template>
  <div class="mn-feat" data-testid="map-feat">
    <div class="mn-feat__bar">
      <MoreMenu label="快速勾选" text="勾选" :items="menu" testid="map-feat-menu" @select="onMenu" />
    </div>
    <div class="mn-left__find">
      <label class="mn-search mn-search--tree"><Icon name="magnifying-glass" :size="14" /><input v-model="query" type="text" placeholder="搜筛图层…" aria-label="搜筛图层" data-testid="map-feat-search" autocomplete="off" /><button v-if="query" class="mn-iconbtn" type="button" aria-label="清除搜索" @click="query = ''"><Icon name="x" :size="12" /></button></label>
      <button class="mn-ghost mn-small" type="button" data-testid="map-feat-all" @click="all(true)">全显</button>
      <button class="mn-ghost mn-small" type="button" data-testid="map-feat-none" @click="all(false)">全隐</button>
    </div>
    <div class="mn-left__scroll">
      <p v-if="!hasVtt && !hasGis" class="mn-left__none" data-testid="map-feat-none-text">{{ NO_FEATURE_LAYERS }}</p>
      <p v-else-if="searching && !shownRows.length && !showParty && !showGrid" class="mn-left__none" data-testid="map-feat-nomatch">没有找到匹配图层</p>
      <template v-else>
        <section v-if="showParty || showGrid" class="mn-feat__group" data-testid="map-feat-vtt">
          <div class="mn-feat__head">
            <button class="mn-feat__fold" type="button" :aria-expanded="!closed.has('upper')" :aria-label="closed.has('upper') ? '展开 VTT 战术要素' : '收起 VTT 战术要素'" @click="toggleFold('upper')"><Icon :name="closed.has('upper') ? 'caret-right' : 'caret-down'" :size="12" /></button>
            <Checkbox :model-value="upperState === 'on'" :indeterminate="upperState === 'mixed'" label="VTT 战术要素整组显示" data-testid="map-feat-vtt-check" @update:model-value="toggleGroup(upperKeys, upperState)">VTT 战术要素</Checkbox>
          </div>
          <template v-if="!closed.has('upper')">
            <div v-if="showParty" class="mn-feat__row" data-testid="map-feat-row-party">
              <Checkbox :model-value="!hidden.has(OBJECT_KEYS.party)" label="队伍位置" @update:model-value="toggleOne(OBJECT_KEYS.party, $event)"><Icon name="map-pin" :size="14" /><span class="mn-feat__name">队伍位置</span></Checkbox>
            </div>
            <div v-if="showGrid" class="mn-feat__row" data-testid="map-feat-row-grid">
              <Checkbox :model-value="gridOn" label="网格" @update:model-value="toggleOne(OBJECT_KEYS.grid, $event)"><Icon name="grid-four" :size="14" /><span class="mn-feat__name">{{ gridLabel }}</span></Checkbox>
              <MoreMenu label="网格行菜单" :items="gridMenu" testid="map-feat-grid-menu" @select="tools.select('grid')" />
            </div>
          </template>
        </section>
        <section v-if="hasGis" class="mn-feat__group" data-testid="map-feat-gis">
          <div class="mn-feat__head">
            <button class="mn-feat__fold" type="button" :aria-expanded="!closed.has('lower')" :aria-label="closed.has('lower') ? `展开${levelTitle}` : `收起${levelTitle}`" @click="toggleFold('lower')"><Icon :name="closed.has('lower') ? 'caret-right' : 'caret-down'" :size="12" /></button>
            <Checkbox :model-value="lowerState === 'on'" :indeterminate="lowerState === 'mixed'" :label="`${levelTitle}整组显示`" data-testid="map-feat-gis-check" @update:model-value="toggleGroup(layerKeys, lowerState)">{{ levelTitle }}</Checkbox>
          </div>
          <template v-if="!closed.has('lower')">
            <div v-for="r in shownRows" :key="r.id" class="mn-feat__row" :class="{ 'is-off': hidden.has(r.id) && !r.blocked, 'is-blocked': r.blocked }" :data-testid="`map-feat-row-${r.id}`">
              <IssuePopover v-if="rowIssues(r).length" :title="r.name" :issues="rowIssues(r)" :test-id="`map-feat-issue-${r.id}`" :size="13" />
              <Checkbox :model-value="!hidden.has(r.id) && !r.blocked" :disabled="r.blocked" :label="r.name" :data-testid="`map-feat-check-${r.id}`" @update:model-value="toggleOne(r.id, $event)">
                <i class="mn-feat__glyph" :style="{ color: r.color }" aria-hidden="true">{{ r.geom ? GEOM_GLYPH[r.geom] : '·' }}</i><span class="mn-feat__name" :title="r.name">{{ r.name }}</span>
              </Checkbox>
              <span v-if="r.blocked" class="mn-feat__count">暂不画</span>
              <span v-else-if="r.count !== null" class="mn-feat__count">{{ r.count }}</span>
            </div>
          </template>
        </section>
      </template>
    </div>
  </div>
</template>
