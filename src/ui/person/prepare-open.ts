// 打开「准备法术」悬浮窗（法术页施法卡上的「已准备 x / y」）。itemId = 这个施法职业（或子职业）的物品编号。
import { markRaw } from 'vue'
import { useModalStore } from '../../stores/modal'
import PreparePage from './PreparePage.vue'

export function openPrepare(itemId: string, label: string): void {
  useModalStore().open({ key: `person-prepare:${itemId}`, title: `准备法术 · ${label}`, component: markRaw(PreparePage), props: { itemId, label }, variant: 'dialog', width: 640, height: 720 })
}
