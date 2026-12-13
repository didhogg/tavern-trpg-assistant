<script setup lang="ts">
// 地图树的一行（递归）：点名字切图；[⋯] 菜单照设计稿 §8.1.1（精简聚焦日常编辑 + 直达地图管理，BUG-5：「更换底图」并进「地图设置与底图…」）。
// UNIT 3（驾驶员 12-12）：这张图有数据和底图格式对不上 → 行尾感叹号（悬停看原因）。
// P8-L1：行名保持清爽，只在有真实差异时给极轻提示——相对书架有改动 = 细圆点 ●；书架有更新版本 = 可点小字 [有新版]（直达切换版本页）；缺地图原始版本 = [!]。
import { computed } from 'vue'
import { useMapStore } from '../../stores/map'
import { isBlank, levelsOf } from '../../core/map/data'
import type { MapTreeNode } from '../../core/map/tree'
import Icon from '../kit/Icon.vue'
import MoreMenu from '../kit/MoreMenu.vue'
import { confirmDelete, openImport } from './actions'
import { openMapEdit } from './scene-edit/actions'
import { openDataImport } from './features/actions'
import { exportPage, openManage, updatePage } from './library/actions'

const props = defineProps<{ node: MapTreeNode; collapsed: Set<string> }>()
const emit = defineEmits<{ toggle: [id: string] }>()
const map = useMapStore()
const s = computed(() => props.node.scene)
const open = computed(() => !props.collapsed.has(s.value._id))
const meta = computed(() => {
  if (isBlank(s.value)) return '（空白）'
  const n = levelsOf(s.value).length
  return n > 1 ? `· ${n} 层` : ''
})
/** 数据和底图对不上的原因（没有 = null）。 */
const bad = computed(() => map.mismatchScenes.get(s.value._id) ?? null)
const off = computed(() => (map.readOnly ? { disabled: true, reason: '另一个窗口在改' } : {}))
const mark = computed(() => map.sceneMark(s.value._id))
const dotTip = computed(() => `相对书架 v${mark.value.seq ?? '?'} 有 ${mark.value.changes} 处改动`)
const newer = computed(() => map.newerShown(s.value._id))
const items = computed(() => [
  { key: 'edit', label: '地图编辑' },
  { key: 'data', label: '要素数据（导入 / 管理）…', ...off.value },
  { key: 'child', label: '新建子地图…', ...off.value },
  { key: 'move', label: '移至其他地图集…', ...off.value },
  { key: 'export', label: '导出…' },
  { key: 'manage', label: '版本与存到书架…', sep: true },
  { key: 'delete', label: '从本战役移出…', danger: true, sep: true, ...off.value },
])
function onMenu(key: string): void {
  const id = s.value._id
  if (key === 'edit') openMapEdit(id)
  else if (key === 'data') openDataImport(id, { manage: true })
  else if (key === 'child') openImport({ parent: id, title: `新建「${s.value.name}」的子地图` })
  else if (key === 'move' || key === 'manage') openManage({ view: 'campaign', expand: id, move: key === 'move' })
  else if (key === 'export') exportPage({ side: 'campaign', scene: id }, true)
  else if (key === 'delete') void confirmDelete(id)
}
</script>

<template>
  <div class="map-row" role="treeitem" :aria-expanded="node.children.length ? open : undefined" :data-current="map.current?._id === s._id" :data-scene="s._id" :style="{ paddingLeft: `${node.depth * 14}px` }">
    <button class="map-row__twist" type="button" :aria-hidden="!node.children.length" :aria-label="open ? '收起下级' : '展开下级'" :tabindex="node.children.length ? 0 : -1" @click="emit('toggle', s._id)">
      <Icon :name="open ? 'caret-down' : 'caret-right'" :size="14" />
    </button>
    <button class="map-row__name" type="button" :aria-current="map.current?._id === s._id ? 'page' : undefined" @click="map.open(s._id)">
      <span class="map-row__label" :title="s.name">{{ s.name }}</span><span v-if="meta" class="map-row__meta">{{ meta }}</span>
      <span v-if="mark.kind === 'changed'" class="map-row__dot" role="img" :aria-label="dotTip" :title="dotTip" data-testid="map-row-changed" />
    </button>
    <button v-if="newer" class="map-row__newer" type="button" :title="`书架上已有新版 v${newer.seq}`" data-testid="map-row-newer" @click="updatePage(mark.map!, newer.id)">有新版</button>
    <span v-if="bad" class="map-row__bad" role="img" :aria-label="`数据和底图对不上：${bad}`" :title="`数据和底图对不上：${bad}`" data-testid="map-row-bad"><Icon name="warning" :size="14" /></span>
    <MoreMenu :label="s.name" :items="items" testid="map-row-more" @select="onMenu" />
  </div>
  <template v-if="open">
    <MapTreeRow v-for="c in node.children" :key="c.scene._id" :node="c" :collapsed="collapsed" @toggle="emit('toggle', $event)" />
  </template>
</template>
