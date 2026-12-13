// 右栏「地图编辑」（骨架 §7.3.3-B，驾驶员 12-14 定：合并原「查看地图详情」「关联…」「地图设置与底图…」）：和地点详情同一个右栏容器，
//   固定三个页签、[设置] 在第一位：[设置]（地图设置页原样）/ [笔记]（② 说明笔记）/ [关联]（同实体那一套子页签）。
import { markRaw } from 'vue'
import { useMapStore } from '../../../stores/map'
import { MAP_DETAIL_KINDS } from '../shell'
import SceneEditHead from './SceneEditHead.vue'
import SceneSettingsTab from './SceneSettingsTab.vue'
import SceneNoteTab from './SceneNoteTab.vue'
import SceneLinksTab from './SceneLinksTab.vue'

MAP_DETAIL_KINDS.push({
  kind: 'scene',
  icon: 'map-trifold',
  header: markRaw(SceneEditHead),
  resolve: (id) => { const s = useMapStore().scenes.find((x) => x._id === id); return s ? { name: s.name } : null },
  origin: (id) => ({ kind: 'scene', id }),
  tabs: [
    { id: 'settings', label: '设置', component: markRaw(SceneSettingsTab) },
    { id: 'notes', label: '笔记', component: markRaw(SceneNoteTab) },
    { id: 'links', label: '关联', component: markRaw(SceneLinksTab) },
  ],
})
