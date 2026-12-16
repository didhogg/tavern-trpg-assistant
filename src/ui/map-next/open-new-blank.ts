// 打开 D09「新建空白地图」弹窗：空战役起手卡、顶栏 [＋]、左栏 [＋] 都走这一个入口（设计 D09 入口路由收敛表）。
import { markRaw } from 'vue'
import { useModalStore } from '../../stores/modal'
import NewBlankPage from './NewBlankPage.vue'

export function openNewBlank(prefill: { atlas?: string | null; parent?: string | null } = {}): void {
  useModalStore().open({ key: 'map-new-blank', title: '新建空白地图', component: markRaw(NewBlankPage), props: prefill, variant: 'dialog', width: 440, height: 400 })
}
