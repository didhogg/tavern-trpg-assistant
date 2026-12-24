// 去各自的界面里挑（稿 §5.5.2）：开那一页，并让它和这次挑绑在一起——页关了等于取消，挑完、作废了页就关。
import { markRaw, type Component } from 'vue'
import { useModalStore, type ModalPage } from '../../stores/modal'
import { usePickStore, type PickJob } from '../../stores/pick'
import PickLibraryPage from '../libview/PickLibraryPage.vue'
import PickActorsPage from '../roster/PickActorsPage.vue'

let n = 0
export function openPick(job: PickJob, title: string, component: Component, size: Pick<ModalPage, 'width' | 'height'>, props: Record<string, unknown> = {}): void {
  const modal = useModalStore(), pick = usePickStore(), key = `pick:${++n}`
  pick.start(job, () => {
    // 它上面还开着的（看卡时点开的书）一起退掉
    while (modal.stack.some((p) => p.key === key)) { const was = modal.depth; modal.pop(); if (modal.depth === was) break }
  })
  modal.push({ key, title, component: markRaw(component), props: { ...props, pageKey: key }, variant: 'dialog', ...size, onLeave: () => pick.left(job) })
}
export const pickLibrary = (job: PickJob): void => openPick(job, '全库数据搜索', PickLibraryPage, { width: 920, height: 680 })
export const pickActors = (job: PickJob): void => openPick(job, '人物', PickActorsPage, { width: 520, height: 620 })
