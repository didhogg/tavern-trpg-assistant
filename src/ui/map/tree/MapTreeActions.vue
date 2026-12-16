<script setup lang="ts">
// 左栏「地图」标签栏右侧的 [＋]（设计 v6 D05；B3 换成统一「添加地图」页之前沿用现有三项）：新建空白地图 / 导入地图文件 / 从地图库书架选取，默认放进当前集。
import { computed } from 'vue'
import { useMapStore } from '../../../stores/map'
import MoreMenu from '../../kit/MoreMenu.vue'
import { openImport } from '../actions'
import { openManage } from '../library/actions'

const map = useMapStore()
const off = computed(() => (map.readOnly ? { disabled: true, reason: '另一个窗口在改' } : {}))
const items = computed(() => [
  { key: 'blank', label: '新建空白地图…', ...off.value },
  { key: 'file', label: '导入地图文件…', ...off.value },
  { key: 'shelf', label: '从地图库书架选取…', ...off.value },
])
function onAdd(key: string): void {
  if (key === 'shelf') openManage({ view: 'shelf' })
  else openImport({ atlas: map.atlasId, blank: key === 'blank', title: key === 'blank' ? '新建空白地图' : '导入地图' })
}
</script>

<template>
  <MoreMenu icon="plus" label="在当前集新建或导入地图" testid="map-new-top" :items="items" @select="onAdd" />
</template>
