// 打开头像与 Token 窗口：人物页的头像齿轮、拖图到头像、地图上点棋子头像。
import { markRaw } from 'vue'
import { useModalStore } from '../../../stores/modal'
import PortraitTokenStudio from './PortraitTokenStudio.vue'

export function openPortraitStudio(title: string, props: { scene?: string; id?: string; file?: File } = {}): void {
  useModalStore().open({ key: `portrait-studio:${props.id ?? 'person'}`, title: `${title} · ${props.id ? 'Token' : '头像与 Token'}`, component: markRaw(PortraitTokenStudio), props, variant: 'dialog', width: 560, height: 520 })
}
