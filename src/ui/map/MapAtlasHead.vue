<script setup lang="ts">
// 左栏 [地图] 标签的头部（设计稿 §8.1.1）：`当前地图集 ▾`（下拉快捷切换本战役的地图集，最底部「打开地图管理…」）+ [+]（新建空白地图 / 导入地图文件 / 从地图库书架选取）。
//   原来会变脸的 [管理] 按钮去掉，地图管理只从顶栏 [地图管理]、面包屑地图集名、这里的下拉最底部进。
import { computed } from 'vue'
import { useMapStore } from '../../stores/map'
import MoreMenu from '../kit/MoreMenu.vue'
import { openImport } from './actions'
import { openManage } from './library/actions'

const map = useMapStore()
const title = computed(() => map.atlas?.name ?? (map.loose.length ? '未归类' : '还没有地图集'))
const atlasItems = computed(() => [
  ...map.atlasList.map((a) => ({ key: a._id, label: a._id === map.atlasId ? `${a.name}（当前）` : a.name, disabled: a._id === map.atlasId })),
  { key: '__manage', label: '打开地图管理…', sep: map.atlasList.length > 0 },
])
function onAtlas(key: string): void { if (key === '__manage') openManage({ view: 'campaign' }); else map.loadAtlas(key) }
const off = computed(() => map.readOnly)
const addItems = computed(() => [
  { key: 'blank', label: '新建空白地图…', disabled: off.value },
  { key: 'file', label: '导入地图文件…', disabled: off.value },
  { key: 'shelf', label: '从地图库书架选取…', disabled: off.value },
])
function onAdd(key: string): void {
  if (key === 'shelf') openManage({ view: 'shelf' })
  else openImport({ atlas: map.atlasId, blank: key === 'blank', title: key === 'blank' ? '新建空白地图' : '导入地图' })
}
</script>

<template>
  <div class="map-section-head map-atlas-head">
    <MoreMenu :text="title" label="切换本战役的地图集" :items="atlasItems" testid="map-atlas-switch" @select="onAtlas" />
    <MoreMenu icon="plus" label="在本集新建或导入地图" testid="map-new-top" :items="addItems" @select="onAdd" />
  </div>
</template>
