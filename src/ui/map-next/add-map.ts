// 打开 D09「添加地图」工作台（设计 D09 入口路由收敛表）：所有入口只传意图、目标集 / 图 / 层，进同一个弹窗；弹窗标题永远写「添加地图」。
//   2A 起默认页签是「从文件导入」；树行「新建空白地图 / 新建子地图」直接进「新建空白图」。
import { markRaw } from 'vue'
import { useModalStore } from '../../stores/modal'
import AddMapPage from './AddMapPage.vue'
import type { AddIntent } from './import-flow'

export type { AddIntent }

export function openAddMap(intent: AddIntent = {}): void {
  useModalStore().open({ key: 'map-add', title: '添加地图', component: markRaw(AddMapPage), props: { intent }, variant: 'dialog', width: 560, height: 640 })
}
