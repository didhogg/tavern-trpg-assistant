// 地图页左栏的标签登记表（P8-1；UNIT 2a 补加「标签右侧按钮」）：界面按这张表画标签，不写死。UNIT 3 加「图层」，UNIT 7 加「笔记」。
import type { Component } from 'vue'
import MapTreePanel from './MapTreePanel.vue'
import { openAtlasManager } from './actions'

/** 标签激活时显示在标签栏右侧的按钮（例：[地图] 的 [管理]）。 */
export interface MapSideAction { label: string; testid: string; run: () => void }
export interface MapSidePanel { id: string; label: string; component: Component; action?: MapSideAction }

export const MAP_LEFT_PANELS: readonly MapSidePanel[] = [
  { id: 'maps', label: '地图', component: MapTreePanel, action: { label: '管理', testid: 'map-atlas-manage', run: () => openAtlasManager() } },
]
