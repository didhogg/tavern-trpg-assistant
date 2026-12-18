// 左栏树 [⋯] 菜单打开的三个小弹窗（都走唯一 ModalHost；取消 / ✕ / Esc / 遮罩 = 0 写入）。
import { markRaw } from 'vue'
import { useModalStore } from '../../stores/modal'
import EditAtlasDialog from './EditAtlasDialog.vue'
import MoveAtlasDialog from './MoveAtlasDialog.vue'
import MergeVersionDialog from './MergeVersionDialog.vue'
import MoveParentDialog from './MoveParentDialog.vue'
import PlayerFromLevelDialog from './PlayerFromLevelDialog.vue'

export const openEditAtlas = (atlas: string, shelf = false): void => useModalStore().open({ key: 'map-edit-atlas', title: '编辑地图集', component: markRaw(EditAtlasDialog), props: { atlas, shelf }, variant: 'dialog', width: 440, height: 420 })
export const openMoveParent = (scene: string, shelf = false): void => useModalStore().open({ key: 'map-move-parent', title: '改上级', component: markRaw(MoveParentDialog), props: { scene, shelf }, variant: 'dialog', width: 440, height: 520 })
export const openMoveAtlas = (scene: string, shelf = false): void => useModalStore().open({ key: 'map-move-atlas', title: '移至其他集', component: markRaw(MoveAtlasDialog), props: { scene, shelf }, variant: 'dialog', width: 440, height: 440 })
export const openMergeVersion = (scene: string, from: string, into: string): void => useModalStore().open({ key: 'map-merge-version', title: '合并为版本', component: markRaw(MergeVersionDialog), props: { scene, from, into }, variant: 'dialog', width: 460, height: 330 })
export const openPlayerFromLevel = (scene: string, level: string, version?: string): void => useModalStore().open({ key: 'map-player-from', title: '设玩家底图', component: markRaw(PlayerFromLevelDialog), props: { scene, level, ...(version ? { version } : {}) }, variant: 'dialog', width: 480, height: 460 })
