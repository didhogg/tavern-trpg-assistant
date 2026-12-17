<script setup lang="ts">
// 左栏「要素」（设计 D17 + M4 第 1、5、6 条，12-17 驾驶员修正）：[勾选▾]，[搜筛图层…][全显][全隐]，经典 [☑] 列表。
//   只列本图当前层级的数据图层；勾选只存本机（按图），不写存档，只读窗也能勾。没有「VTT 战术要素」组：网格显隐在画布左下角比例胶囊里，队伍位置以后由 VTT 移动方式在右栏控制。
//   未勾选的行只是框空了，文字、图标、底色都不变。1B 不画 [按图层▾]、[gear]、样式抽屉、分类半选（P8-5）。
import { computed, ref } from 'vue'
import { useMapStore } from '../../stores/map'
import Checkbox from '../kit/Checkbox.vue'
import Icon from '../kit/Icon.vue'
import IssuePopover from '../kit/IssuePopover.vue'
import MoreMenu, { type MenuItem } from '../kit/MoreMenu.vue'
import { withShown } from '../../core/map/visibility'
import { GEOM_ICON, matchRows, rowOf, triOf, type FeatureRow } from './feature-model'
import { NO_FEATURE_LAYERS } from './texts'
import { useTreeIssues } from './tree-issues'
import { colorMap } from './vector'

const map = useMapStore()
const issues = useTreeIssues()
const query = ref('')
const folded = ref(false)

const hidden = computed(() => map.hiddenKeys)
const colors = computed(() => colorMap(map.sceneLayers))
const rows = computed<FeatureRow[]>(() => (map.base ? map.sceneLayers.map((l) => rowOf(l, colors.value.get(l.id) ?? '', map.base!)) : []))
const shownRows = computed(() => matchRows(rows.value, query.value))
const levelTitle = computed(() => {
  const lv = map.level
  if (!lv) return '数据图层'
  const i = map.levels.findIndex((l) => l._id === lv._id)
  return map.levels.length > 1 ? `第 ${i + 1} 层 · ${lv.name}` : lv.name
})
const searching = computed(() => !!query.value.trim())
/** 搜索时 [全显][全隐][组头框] 只作用于筛出来的图层；灰禁（暂不画）的不算。 */
const layerKeys = computed(() => shownRows.value.filter((r) => !r.blocked).map((r) => r.id))
const groupState = computed(() => triOf(layerKeys.value, hidden.value))

const setKeys = (keys: string[], show: boolean): void => { if (keys.length) map.setHidden(withShown(hidden.value, keys, show)) }
/** 组头框：全显 → 全藏；全藏或部分 → 全显（和经典复选框一致）。 */
const toggleGroup = (): void => setKeys(layerKeys.value, groupState.value !== 'on')

const menu = computed<MenuItem[]>(() => [
  { key: 'reset', label: '恢复默认勾选' },
  { key: 'open', label: '全部展开', sep: true }, { key: 'close', label: '全部收起' },
])
function onMenu(k: string): void {
  if (k === 'reset') map.resetHidden()
  else if (k === 'open') folded.value = false
  else if (k === 'close') folded.value = true
}
function rowIssues(r: FeatureRow) {
  const s = map.current, lv = map.level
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
      <button class="mn-ghost mn-small" type="button" data-testid="map-feat-all" @click="setKeys(layerKeys, true)">全显</button>
      <button class="mn-ghost mn-small" type="button" data-testid="map-feat-none" @click="setKeys(layerKeys, false)">全隐</button>
    </div>
    <div class="mn-left__scroll">
      <p v-if="!rows.length" class="mn-left__none" data-testid="map-feat-none-text">{{ NO_FEATURE_LAYERS }}</p>
      <p v-else-if="searching && !shownRows.length" class="mn-left__none" data-testid="map-feat-nomatch">没有找到匹配图层</p>
      <section v-else class="mn-feat__group" data-testid="map-feat-gis">
        <div class="mn-feat__head">
          <button class="mn-feat__fold" type="button" :aria-expanded="!folded" :aria-label="folded ? `展开${levelTitle}` : `收起${levelTitle}`" @click="folded = !folded"><Icon :name="folded ? 'caret-right' : 'caret-down'" :size="12" /></button>
          <Checkbox :model-value="groupState === 'on'" :indeterminate="groupState === 'mixed'" :label="`${levelTitle}整组显示`" data-testid="map-feat-gis-check" @update:model-value="toggleGroup">{{ levelTitle }}</Checkbox>
        </div>
        <template v-if="!folded">
          <div v-for="r in shownRows" :key="r.id" class="mn-feat__row" :class="{ 'is-blocked': r.blocked }" :data-testid="`map-feat-row-${r.id}`">
            <IssuePopover v-if="rowIssues(r).length" :title="r.name" :issues="rowIssues(r)" :test-id="`map-feat-issue-${r.id}`" :size="13" />
            <Checkbox :model-value="!hidden.has(r.id) && !r.blocked" :disabled="r.blocked" :label="r.name" :data-testid="`map-feat-check-${r.id}`" @update:model-value="setKeys([r.id], $event)">
              <Icon v-if="r.geom" :name="GEOM_ICON[r.geom]" :size="14" class="mn-feat__glyph" :style="{ color: r.color }" /><i v-else class="mn-feat__glyph" aria-hidden="true" /><span class="mn-feat__name" :title="r.name">{{ r.name }}</span>
            </Checkbox>
            <span v-if="r.blocked" class="mn-feat__count">暂不画</span>
            <span v-else-if="r.count !== null" class="mn-feat__count">{{ r.count }}</span>
          </div>
        </template>
      </section>
    </div>
  </div>
</template>
