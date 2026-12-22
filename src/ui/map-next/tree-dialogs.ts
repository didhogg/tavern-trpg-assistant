// 左栏树 [⋯] 菜单打开的三个小弹窗（都走唯一 ModalHost；取消 / ✕ / Esc / 遮罩 = 0 写入）。
import { markRaw } from 'vue'
import { useModalStore } from '../../stores/modal'
import EditAtlasDialog from './EditAtlasDialog.vue'
import MoveAtlasDialog from './MoveAtlasDialog.vue'
import MergeVersionDialog from './MergeVersionDialog.vue'
import MoveParentDialog from './MoveParentDialog.vue'
import LevelOpDialog from './LevelOpDialog.vue'
import PlaceAtDialog from './PlaceAtDialog.vue'
import PlayerFromLevelDialog from './PlayerFromLevelDialog.vue'
import DeleteMapsDialog from './DeleteMapsDialog.vue'
import type { BaseDocs, Doc } from '../../core/map/overlay'
import SaveToShelfPage from './SaveToShelfPage.vue'
import NewAtlasDialog from './NewAtlasDialog.vue'

export const openEditAtlas = (atlas: string, shelf = false): void => useModalStore().open({ key: 'map-edit-atlas', title: '编辑地图集', component: markRaw(EditAtlasDialog), props: { atlas, shelf }, variant: 'dialog', width: 440, height: 420 })
export const openMoveParent = (scene: string, shelf = false): void => useModalStore().open({ key: 'map-move-parent', title: '改上级', component: markRaw(MoveParentDialog), props: { scene, shelf }, variant: 'dialog', width: 440, height: 520 })
export const openMoveAtlas = (scene: string, shelf = false, target?: string): void => useModalStore().open({ key: 'map-move-atlas', title: '移至其他集', component: markRaw(MoveAtlasDialog), props: { scene, shelf, ...(target ? { target } : {}) }, variant: 'dialog', width: 440, height: 500 })
/** 楼层三件事的确认窗（P8-4 A5）：搬到其他地图 / 拆成独立地图 / 并入其他地图作为一层；三个窗长一个样。 */
const LEVELOP_TITLE = { move: '搬到其他地图', split: '拆成独立地图', merge: '并入其他地图作为一层' } as const
export const openLevelOp = (mode: 'move' | 'split' | 'merge', scene: string, level?: string, target?: string): void => useModalStore().open({ key: 'map-levelop', title: LEVELOP_TITLE[mode], component: markRaw(LevelOpDialog), props: { mode, scene, ...(level ? { level } : {}), ...(target ? { target } : {}) }, variant: 'dialog', width: 500, height: 680 })
/** 移到指定位置…（P8-4 A3）：同一上级下的全部同级（含被搜索隐藏的），选「放在最前」或「放在 X 之后」。 */
export const openPlaceAt = (kind: 'scene' | 'atlas', id: string, shelf = false): void => useModalStore().open({ key: 'map-place-at', title: '移到指定位置', component: markRaw(PlaceAtDialog), props: { kind, id, shelf }, variant: 'dialog', width: 440, height: 500 })
export const openMergeVersion = (scene: string, from: string, into: string): void => useModalStore().open({ key: 'map-merge-version', title: '合并为版本', component: markRaw(MergeVersionDialog), props: { scene, from, into }, variant: 'dialog', width: 460, height: 330 })
export const openPlayerFromLevel = (scene: string, level: string, version?: string): void => useModalStore().open({ key: 'map-player-from', title: '设玩家底图', component: markRaw(PlayerFromLevelDialog), props: { scene, level, ...(version ? { version } : {}) }, variant: 'dialog', width: 480, height: 460 })

export type DeleteKind = 'campaign-map' | 'campaign-atlas' | 'shelf-map' | 'shelf-atlas'
const DELETE_TITLE: Record<DeleteKind, string> = { 'campaign-map': '删除地图', 'campaign-atlas': '删除地图集', 'shelf-map': '删除地图库地图', 'shelf-atlas': '删除地图库地图集' }
/** 删除确认（D13 / D14，双键）：只开放已过 S1–S3 隔离验证的这四种。 */
export const openDelete = (kind: DeleteKind, id: string, name: string): void => useModalStore().open({ key: `map-delete-${kind}`, title: `${DELETE_TITLE[kind]} · ${name}`, component: markRaw(DeleteMapsDialog), props: { kind, id }, variant: 'dialog', width: 460, height: 460 })

/** 存到地图库（D12）：单张 / 多张 / 整集同一页；整集给 atlasName，新建的书架地图集默认同名。 */
export interface ShelfImportExtra { /** 地图包里的文件夹（分组跟着存）。 */ folders?: Doc[]; originals?: Record<string, string>; stage?: { images: ReadonlyMap<string, Uint8Array> }; fresh?: string[]; draftAtlases?: string[] }
export const openSaveToShelf = (scenes: string[], title: string, atlasName?: string, fromImport = false, source?: (id: string) => BaseDocs | null, extra: ShelfImportExtra = {}): void => useModalStore().open({ key: 'map-save-shelf', title: `存到地图库 · ${title}`, component: markRaw(SaveToShelfPage), props: { scenes, ...(atlasName ? { atlasName } : {}), ...(fromImport ? { fromImport } : {}), ...(source ? { source } : {}), ...(extra.originals && Object.keys(extra.originals).length ? { originals: extra.originals } : {}), ...(extra.stage ? { stage: extra.stage } : {}), ...(extra.folders ? { folders: extra.folders } : {}), ...(extra.fresh?.length ? { fresh: extra.fresh } : {}), ...(extra.draftAtlases?.length ? { draftAtlases: extra.draftAtlases } : {}) }, variant: 'dialog', width: 560, height: 640 })

export const openNewAtlas = (shelf = false): void => useModalStore().open({ key: 'map-new-atlas', title: '新建地图集', component: markRaw(NewAtlasDialog), props: { shelf }, variant: 'dialog', width: 440, height: 420 })
