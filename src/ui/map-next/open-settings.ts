// 打开 D08「地图设置」（设计 D08，2A）：树行 ⋯ → 地图设置…、层级行 / 「N 份」、[!] 小窗、空白图卡、底图缺失卡都走这一个入口。
//   level = 定位到这一层（文件与数据页签滚到该层、基本与层级页签高亮该层）；tab 默认「基本与层级」，从层级行 / 份数进来时默认「文件与数据」。
import { markRaw } from 'vue'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import MapSettingsPage from './MapSettingsPage.vue'

export type SettingsTab = 'basic' | 'files' | 'notes' | 'related'
export interface SettingsIntent { scene: string; level?: string | null; tab?: SettingsTab }

export function openSettings(intent: SettingsIntent): void {
  const name = useMapStore().scenes.find((s) => s._id === intent.scene)?.name ?? ''
  useModalStore().open({ key: 'map-settings', title: name ? `地图设置 · ${name}` : '地图设置', component: markRaw(MapSettingsPage), props: { ...intent }, variant: 'dialog', width: 720, height: 700 })
}
