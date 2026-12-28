// 职业与出身 / 等级与经验 / 特征三个弹窗的统一入口：右上角带撤销 / 重做（ModalHistory），只管这次进入之后的操作、最多 10 步。
// 进入 = 弹窗从没有到打开的那一下；已有弹窗时再打开 = 在弹窗里翻页，不算重新进入（撤销记录接着用）。
import { markRaw } from 'vue'
import { useModalStore, type ModalPage } from '../../stores/modal'
import { usePersonStore } from '../../stores/person'
import ModalHistory from './ModalHistory.vue'

export function openUnit(page: ModalPage): void {
  const modal = useModalStore()
  if (!modal.visible) usePersonStore().beginSession()
  modal.open({ ...page, header: markRaw(ModalHistory), inheritHeader: true })
}
