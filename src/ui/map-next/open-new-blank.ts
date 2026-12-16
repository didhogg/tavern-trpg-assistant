// 打开 D09「添加地图」工作台（标题从 1A 起永远写「添加地图」；1A 只渲染已实装的「新建空白图」内容）：空战役起手卡、顶栏 [＋]、左栏 [＋] 都走这一个入口（设计 D09 入口路由收敛表）。
import { markRaw } from 'vue'
import { useModalStore } from '../../stores/modal'
import NewBlankPage from './NewBlankPage.vue'

export function openNewBlank(prefill: { atlas?: string | null; parent?: string | null } = {}): void {
  useModalStore().open({ key: 'map-new-blank', title: '添加地图', component: markRaw(NewBlankPage), props: prefill, variant: 'dialog', width: 440, height: 400 })
}
