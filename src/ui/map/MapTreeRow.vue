<script setup lang="ts">
// 地图树的一行（递归）：点名字切图；[☆/★] 星标；[⋯] 设置与楼层 / 新建子地图 / 删除（骨架 §7.3.1，P8-1 范围）。
import { computed } from 'vue'
import { useMapStore } from '../../stores/map'
import { isBlank, isStarred, levelsOf } from '../../core/map/data'
import type { MapTreeNode } from '../../core/map/tree'
import Icon from '../kit/Icon.vue'
import MoreMenu from '../kit/MoreMenu.vue'
import { confirmDelete, openImport, openSettings, reportError } from './actions'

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
const off = computed(() => (map.readOnly ? { disabled: true, reason: '另一个窗口在改' } : {}))
const items = computed(() => [
  { key: 'settings', label: '地图设置与楼层…', ...off.value },
  { key: 'child', label: '新建子地图…', ...off.value },
  { key: 'delete', label: '删除地图…', danger: true, ...off.value },
])
function onMenu(key: string): void {
  if (key === 'settings') openSettings(s.value._id)
  else if (key === 'child') openImport({ parent: s.value._id, title: `新建「${s.value.name}」的子地图` })
  else if (key === 'delete') void confirmDelete(s.value._id)
}
const star = () => void map.toggleStar(s.value._id).catch((e: unknown) => reportError(e, '星标没成功'))
</script>

<template>
  <div class="map-row" role="treeitem" :aria-expanded="node.children.length ? open : undefined" :data-current="map.current?._id === s._id" :data-scene="s._id" :style="{ paddingLeft: `${node.depth * 14}px` }">
    <button class="map-row__twist" type="button" :aria-hidden="!node.children.length" :aria-label="open ? '收起下级' : '展开下级'" :tabindex="node.children.length ? 0 : -1" @click="emit('toggle', s._id)">
      <Icon :name="open ? 'caret-down' : 'caret-right'" :size="14" />
    </button>
    <button class="map-row__name" type="button" :aria-current="map.current?._id === s._id ? 'page' : undefined" @click="map.open(s._id)">
      <span class="map-row__label">{{ s.name }}</span><span v-if="meta" class="map-row__meta">{{ meta }}</span>
    </button>
    <button class="map-row__star" type="button" :aria-pressed="isStarred(s)" :aria-label="isStarred(s) ? `取消星标 ${s.name}` : `星标 ${s.name}`" :disabled="map.readOnly" @click="star">
      <Icon :name="isStarred(s) ? 'star-fill' : 'star'" :size="16" />
    </button>
    <MoreMenu :label="s.name" :items="items" testid="map-row-more" @select="onMenu" />
  </div>
  <template v-if="open">
    <MapTreeRow v-for="c in node.children" :key="c.scene._id" :node="c" :collapsed="collapsed" @toggle="emit('toggle', $event)" />
  </template>
</template>
