<script setup lang="ts">
// 左栏底部「▸ 已在本分支删除 (N)」（设计稿 §8.1.3）：删掉底本里本来有的图 / 要素 / 笔记只在本分支记一条删除标记，这里逐条 [还原]。
// 只在本战役空间、且确实有删除标记时出现；默认收起，展开的记进本机界面态 collapsed 表（键 removed:类，在表里 = 展开）。
import { computed } from 'vue'
import { useMapStore } from '../../../stores/map'
import Icon from '../../kit/Icon.vue'
import { reportError } from '../actions'
import type { RemovedEntry } from '../../../stores/map-marks'

const props = defineProps<{ group: RemovedEntry['group'] }>()
const map = useMapStore()
const rows = computed(() => (map.space === 'campaign' ? map.removedIn(props.group) : []))
const key = computed(() => `removed:${props.group}`)
const open = computed(() => !!map.ui?.collapsed.includes(key.value))
function toggle(): void {
  const u = map.ui
  if (!u) return
  u.collapsed = open.value ? u.collapsed.filter((x) => x !== key.value) : [...u.collapsed, key.value]
}
function restore(e: RemovedEntry): void {
  try { if (e.key) map.restoreBase(e.map, e.key); else map.restoreScene(e.map) } catch (err) { reportError(err, '还原没成功') }
}
</script>

<template>
  <div v-if="rows.length" class="map-removed" data-testid="map-removed">
    <button class="map-removed__toggle" type="button" :aria-expanded="open" data-testid="map-removed-toggle" @click="toggle"><Icon :name="open ? 'caret-down' : 'caret-right'" :size="14" />已在本分支删除 ({{ rows.length }})</button>
    <template v-if="open">
      <div v-for="r in rows" :key="`${r.map}:${r.key}`" class="map-removed__row" data-testid="map-removed-row">
        <span class="map-removed__name">{{ r.label }}</span>
        <span v-if="r.seq !== undefined" class="map-removed__ver">底本 v{{ r.seq }}</span>
        <button class="map-link" type="button" :disabled="map.readOnly" data-testid="map-removed-restore" @click="restore(r)">还原</button>
      </div>
    </template>
  </div>
</template>
