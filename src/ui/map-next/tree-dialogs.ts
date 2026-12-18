// 左栏树 [⋯] 菜单打开的三个小弹窗（都走唯一 ModalHost；取消 / ✕ / Esc / 遮罩 = 0 写入）。
import { markRaw } from 'vue'
import { useModalStore } from '../../stores/modal'
import EditAtlasDialog from './EditAtlasDialog.vue'
import MoveAtlasDialog from './MoveAtlasDialog.vue'
import MergeVersionDialog from './MergeVersionDialog.vue'
import MoveParentDialog from './MoveParentDialog.vue'
import PlayerFromLevelDialog from './PlayerFromLevelDialog.vue'
import DeleteMapsDialog from './DeleteMapsDialog.vue'
import type { BaseDocs } from '../../core/map/overlay'
import SaveToShelfPage from './SaveToShelfPage.vue'
import NewAtlasDialog from './NewAtlasDialog.vue'

export const openEditAtlas = (atlas: string, shelf = false): void => useModalStore().open({ key: 'map-edit-atlas', title: '编辑地图集', component: markRaw(EditAtlasDialog), props: { atlas, shelf }, variant: 'dialog', width: 440, height: 420 })
export const openMoveParent = (scene: string, shelf = false): void => useModalStore().open({ key: 'map-move-parent', title: '改上级', component: markRaw(MoveParentDialog), props: { scene, shelf }, variant: 'dialog', width: 440, height: 520 })
export const openMoveAtlas = (scene: string, shelf = false): void => useModalStore().open({ key: 'map-move-atlas', title: '移至其他集', component: markRaw(MoveAtlasDialog), props: { scene, shelf }, variant: 'dialog', width: 440, height: 440 })
export const openMergeVersion = (scene: string, from: string, into: string): void => useModalStore().open({ key: 'map-merge-version', title: '合并为版本', component: markRaw(MergeVersionDialog), props: { scene, from, into }, variant: 'dialog', width: 460, height: 330 })
export const openPlayerFromLevel = (scene: string, level: string, version?: string): void => useModalStore().open({ key: 'map-player-from', title: '设玩家底图', component: markRaw(PlayerFromLevelDialog), props: { scene, level, ...(version ? { version } : {}) }, variant: 'dialog', width: 480, height: 460 })

export type DeleteKind = 'campaign-map' | 'campaign-atlas' | 'shelf-map' | 'shelf-atlas'
const DELETE_TITLE: Record<DeleteKind, string> = { 'campaign-map': '删除地图', 'campaign-atlas': '删除地图集', 'shelf-map': '删除地图库地图', 'shelf-atlas': '删除地图库地图集' }
/** 删除确认（D13 / D14，双键）：只开放已过 S1–S3 隔离验证的这四种。 */
export const openDelete = (kind: DeleteKind, id: string, name: string): void => useModalStore().open({ key: `map-delete-${kind}`, title: `${DELETE_TITLE[kind]} · ${name}`, component: markRaw(DeleteMapsDialog), props: { kind, id }, variant: 'dialog', width: 460, height: 460 })

/** 存到地图库（D12）：单张 / 多张 / 整集同一页；整集给 atlasName，新建的书架地图集默认同名。 */
export const openSaveToShelf = (scenes: string[], title: string, atlasName?: string, fromImport = false, source?: (id: string) => BaseDocs | null): void => useModalStore().open({ key: 'map-save-shelf', title: `存到地图库 · ${title}`, component: markRaw(SaveToShelfPage), props: { scenes, ...(atlasName ? { atlasName } : {}), ...(fromImport ? { fromImport } : {}), ...(source ? { source } : {}) }, variant: 'dialog', width: 560, height: 640 })

export const openNewAtlas = (shelf = false): void => useModalStore().open({ key: 'map-new-atlas', title: '新建地图集', component: markRaw(NewAtlasDialog), props: { shelf }, variant: 'dialog', width: 440, height: 420 })
