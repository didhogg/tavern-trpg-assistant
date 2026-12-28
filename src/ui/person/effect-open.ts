// 打开效果表单（效果页的编辑 / 状态栏的看来源共用）。
import { markRaw } from 'vue'
import { useModalStore } from '../../stores/modal'
import EffectPage from './EffectPage.vue'

export function openEffectEditor(title: string, props: Record<string, unknown>): void {
  useModalStore().open({ key: `person-effect:${String(props.effectId ?? props.kind ?? 'new')}`, title, component: markRaw(EffectPage), props, variant: 'dialog', width: 640, height: 680 })
}
