// 打开效果表单（效果页的新建和编辑、添加窗口里的「新建效果」、状态栏的看来源共用）。
import { markRaw } from 'vue'
import { useModalStore } from '../../stores/modal'
import EffectPage from './EffectPage.vue'

export function openEffectEditor(title: string, props: Record<string, unknown>): void {
  useModalStore().open({ key: `person-effect:${String(props.effectId ?? 'new')}`, title, component: markRaw(EffectPage), props, variant: 'dialog', width: 640, height: 680 })
}
/** 给指定的人新建。closeAll = 从添加窗口里换页过来：加上以后整个窗口关掉（取消还是回列表）。 */
export function openNewEffect(actorId: string, name = '', closeAll = false): void {
  openEffectEditor('新建效果', { actorId, initialName: name, closeAll })
}
