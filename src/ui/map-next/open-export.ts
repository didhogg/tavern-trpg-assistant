// 统一导出页入口（设计 §5.4 M6）：scope = 导出本战役的图还是地图库里的图；picks = 预先勾好的图（带下级）。
import { markRaw } from 'vue'
import { useModalStore } from '../../stores/modal'
import ExportMapsPage from './ExportMapsPage.vue'

export const openExportMaps = (scope: 'campaign' | 'shelf', picks: string[], title = '导出地图'): void => useModalStore().open({ key: 'map-export', title, component: markRaw(ExportMapsPage), props: { scope, picks }, variant: 'dialog', width: 560, height: 680 })
