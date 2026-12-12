<script setup lang="ts">
// 地图树的一行（递归）：点名字切图；[⋯] 设置与楼层 / 更换底图 / 要素数据 / 新建子地图 / 删除（骨架 §7.3.1；星标 12-12 晚去掉）。
// UNIT 3（驾驶员 12-12）：这张图有数据和底图格式对不上 → 行尾感叹号（悬停看原因）；[⋯] 能随时换底图、导入 / 管理数据。
import { computed } from 'vue'
import { useMapStore } from '../../stores/map'
import { isBlank, levelsOf } from '../../core/map/data'
import type { MapTreeNode } from '../../core/map/tree'
import Icon from '../kit/Icon.vue'
import MoreMenu from '../kit/MoreMenu.vue'
import { confirmDelete, openImport, openSettings } from './actions'
import { openDataImport } from './features/actions'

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
const items = computed(() => [
  { key: 'settings', label: '地图设置与楼层…', ...off.value },
  { key: 'base', label: '更换底图…', ...off.value },
  { key: 'data', label: '要素数据（导入 / 管理）…', ...off.value },
  { key: 'child', label: '新建子地图…', ...off.value },
  { key: 'delete', label: '删除地图…', danger: true, ...off.value },
])
function onMenu(key: string): void {
  if (key === 'settings' || key === 'base') openSettings(s.value._id)
  else if (key === 'data') openDataImport(s.value._id, { manage: true })
  else if (key === 'child') openImport({ parent: s.value._id, title: `新建「${s.value.name}」的子地图` })
  else if (key === 'delete') void confirmDelete(s.value._id)
}
</script>

<template>
  <div class="map-row" role="treeitem" :aria-expanded="node.children.length ? open : undefined" :data-current="map.current?._id === s._id" :data-scene="s._id" :style="{ paddingLeft: `${node.depth * 14}px` }">
    <button class="map-row__twist" type="button" :aria-hidden="!node.children.length" :aria-label="open ? '收起下级' : '展开下级'" :tabindex="node.children.length ? 0 : -1" @click="emit('toggle', s._id)">
      <Icon :name="open ? 'caret-down' : 'caret-right'" :size="14" />
    </button>
    <button class="map-row__name" type="button" :aria-current="map.current?._id === s._id ? 'page' : undefined" @click="map.open(s._id)">
      <span class="map-row__label">{{ s.name }}</span><span v-if="meta" class="map-row__meta">{{ meta }}</span>
    </button>
    <span v-if="bad" class="map-row__bad" role="img" :aria-label="`数据和底图对不上：${bad}`" :title="`数据和底图对不上：${bad}`" data-testid="map-row-bad"><Icon name="warning" :size="14" /></span>
    <MoreMenu :label="s.name" :items="items" testid="map-row-more" @select="onMenu" />
  </div>
  <template v-if="open">
    <MapTreeRow v-for="c in node.children" :key="c.scene._id" :node="c" :collapsed="collapsed" @toggle="emit('toggle', $event)" />
  </template>
</template>
