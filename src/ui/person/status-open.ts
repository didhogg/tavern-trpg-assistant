// 打开唯一的「添加状态与效果」窗口（页头 ＋、效果页 ＋ 添加、以后的棋子共用）。
import { markRaw } from 'vue'
import { useModalStore } from '../../stores/modal'
import StatusEffectPicker from './StatusEffectPicker.vue'

export function openStatusPicker(actorId: string): void {
  useModalStore().open({ key: `status-picker:${actorId}`, title: '添加状态与效果', component: markRaw(StatusEffectPicker), props: { actorId }, variant: 'dialog', width: 960, height: 720 })
}
