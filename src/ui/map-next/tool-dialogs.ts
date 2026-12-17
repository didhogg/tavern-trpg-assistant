// 工具总设置弹窗（走唯一 ModalHost；宽 / 中窄居中 min(460px, 100% - 32px)，极窄由 ModalHost 自己全宽）。
import { markRaw } from 'vue'
import { useModalStore } from '../../stores/modal'
import ToolSettingsDialog from './ToolSettingsDialog.vue'

export const openToolSettings = (): void => useModalStore().open({ key: 'map-tool-settings', title: '工具总设置', component: markRaw(ToolSettingsDialog), variant: 'dialog', width: 460, height: 480 })
