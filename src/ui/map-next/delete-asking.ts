// 删地点、图块、图钉、物品（稿 §6 J）：上面有只放在这里的笔记才弹窗问要不要一起删（默认不删）；没有就直接删。关联自动断开。
import { markRaw } from 'vue'
import type { TargetRef } from '../../core/map/refs'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import LossConfirm from './LossConfirm.vue'

/** 交回弹没弹窗：没弹 = 已经删了（run 跑过了）。 */
export async function deleteAsking(refs: readonly TargetRef[], title: string, run: (withNotes: boolean) => unknown): Promise<boolean> {
  const map = useMapStore(), loss = await map.deletionLoss({ refs })
  if (!loss.notes.some((n) => !n.elsewhere)) { await run(false); return false }
  useModalStore().open({ key: 'delete-asking', title, component: markRaw(LossConfirm), props: { what: { refs }, yes: '删除', run }, variant: 'dialog', width: 440, height: 300 })
  return true
}
