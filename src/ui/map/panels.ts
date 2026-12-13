// 地图页左栏的标签登记表（P8-1；UNIT 2a 补加「标签右侧按钮」；UNIT 0 加「头部」和「搜索」）：界面按这张表画标签，不写死。UNIT 3 加「图层」，UNIT 7 加「笔记」。
// 外壳画：标签栏（+ 右侧按钮）→ 头部 → 搜索框（登记了 search 才有；搜索字按标签记在本机）→ 内容（收到 props.query）。
import { reactive, type Component } from 'vue'
import MapTreePanel from './MapTreePanel.vue'
import MapAtlasHead from './MapAtlasHead.vue'
import { openAtlasManager } from './actions'
import { registerPanelFixture } from './shell-fixture'

/** 标签激活时显示在标签栏右侧的按钮（例：[地图] 的 [管理]）。 */
export interface MapSideAction { label: string; testid: string; run: () => void }
export interface MapSidePanel {
  id: string
  label: string
  component: Component
  action?: MapSideAction
  /** 标签激活时标签栏右侧的一组按钮（组件；例：[笔记] 的 [＋][⋯]）。 */
  actions?: Component
  /** 搜索框上面的头部（例：[地图] 的「当前集名 + [＋]」）。 */
  head?: Component
  /** 搜索框提示字（不给 = 这个标签没有搜索框）。 */
  search?: string
  /** 内容底部的「▸ 已在本分支删除 (N)」列哪一类（P8-L1，设计稿 §8.1.3）；不给 = 不列。 */
  removed?: 'scene' | 'feature' | 'note'
}

export const MAP_LEFT_PANELS = reactive<MapSidePanel[]>([
  { id: 'maps', label: '地图', component: MapTreePanel, head: MapAtlasHead, search: '搜本集地图名…', removed: 'scene', action: { label: '管理', testid: 'map-atlas-manage', run: () => openAtlasManager() } },
])

if (__MAP_SHELL_FIXTURE__) registerPanelFixture(MAP_LEFT_PANELS)
