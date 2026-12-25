// 点一行弹出它的卡片；卡片上的「来自 …›」「整张表 ›」回到那张表、停在这一行（稿 §10.4）。都走现有的弹窗栈，‹ 退回上一个。
import { markRaw } from 'vue'
import { useModalStore } from '../../../stores/modal'
import DataTablePage from '../DataTablePage.vue'
import RowCard from './RowCard.vue'
import type { RowRef } from './model'

export const openRow = (ref: RowRef, name: string): void =>
  useModalStore().push({ key: `row:${ref.layer}/${ref.feature}`, title: name, component: markRaw(RowCard), props: { row: ref }, variant: 'dialog', width: 460, height: 520 })
export const openTableAt = (ref: RowRef, name: string): void =>
  useModalStore().push({ key: `table-at:${ref.layer}/${ref.feature}`, title: name, component: markRaw(DataTablePage), props: { layer: ref.layer, name, focus: ref.feature }, variant: 'dialog', width: 760, height: 720 })
