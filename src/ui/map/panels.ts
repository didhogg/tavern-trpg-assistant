// 地图页左栏的标签登记表（P8-1）：界面按这张表画标签，不写死。P8-2 加「图层」，P8-5 加「笔记」。
import type { Component } from 'vue'
import MapTreePanel from './MapTreePanel.vue'

export interface MapSidePanel { id: string; label: string; component: Component }

export const MAP_LEFT_PANELS: readonly MapSidePanel[] = [
  { id: 'maps', label: '地图', component: MapTreePanel },
]
