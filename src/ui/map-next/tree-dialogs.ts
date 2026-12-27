// 地图菜单打开的小弹窗；移到…、删地图集在 space-moves.ts（都走唯一 ModalHost；取消 / ✕ / Esc / 遮罩 = 0 写入）。
import type { BlobSource } from '../../core/transfer/blobSource'
import { markRaw } from 'vue'
import { useModalStore } from '../../stores/modal'
import EditAtlasDialog from './EditAtlasDialog.vue'
import MergeVersionDialog from './MergeVersionDialog.vue'
import LevelOpDialog from './LevelOpDialog.vue'
import PlayerFromLevelDialog from './PlayerFromLevelDialog.vue'
import DeleteMapsDialog from './DeleteMapsDialog.vue'
import type { BaseDocs, Doc } from '../../core/map/overlay'
import SaveToShelfPage from './SaveToShelfPage.vue'

export const openEditAtlas = (atlas: string, shelf = false): void => useModalStore().open({ key: 'map-edit-atlas', title: '编辑简介', component: markRaw(EditAtlasDialog), props: { atlas, shelf }, variant: 'dialog', width: 440, height: 340 })
/** 楼层三件事的确认窗（P8-4 A5）：搬到其他地图 / 拆成独立地图 / 并入其他地图作为一层；三个窗长一个样。 */
const LEVELOP_TITLE = { move: '搬到其他地图', split: '拆成独立地图', merge: '并入其他地图作为一层' } as const
export const openLevelOp = (mode: 'move' | 'split' | 'merge', scene: string, level?: string, target?: string): void => useModalStore().open({ key: 'map-levelop', title: LEVELOP_TITLE[mode], component: markRaw(LevelOpDialog), props: { mode, scene, ...(level ? { level } : {}), ...(target ? { target } : {}) }, variant: 'dialog', width: 500, height: 680 })
export const openMergeVersion = (scene: string, from: string, into: string): void => useModalStore().open({ key: 'map-merge-version', title: '合并为版本', component: markRaw(MergeVersionDialog), props: { scene, from, into }, variant: 'dialog', width: 460, height: 330 })
export const openPlayerFromLevel = (scene: string, level: string, version?: string): void => useModalStore().open({ key: 'map-player-from', title: '设玩家底图', component: markRaw(PlayerFromLevelDialog), props: { scene, level, ...(version ? { version } : {}) }, variant: 'dialog', width: 480, height: 460 })

export type DeleteKind = 'campaign-map' | 'shelf-map'
const DELETE_TITLE: Record<DeleteKind, string> = { 'campaign-map': '删除地图', 'shelf-map': '删除地图库地图' }
/** 删除确认（D13 / D14，双键）：单张地图；删地图集在 space-moves.ts。 */
export const openDelete = (kind: DeleteKind, id: string, name: string): void => useModalStore().open({ key: `map-delete-${kind}`, title: `${DELETE_TITLE[kind]} · ${name}`, component: markRaw(DeleteMapsDialog), props: { kind, id }, variant: 'dialog', width: 460, height: 460 })

/** 存到地图库（D12）：单张 / 多张 / 整集同一页；整集给 atlasName，新建的书架地图集默认同名。 */
export interface ShelfImportExtra { /** 地图包里的文件夹（分组跟着存）。 */ folders?: Doc[]; originals?: Record<string, string>; stage?: { images: ReadonlyMap<string, BlobSource> }; fresh?: string[]; draftAtlases?: string[] }
export const openSaveToShelf = (scenes: string[], title: string, atlasName?: string, fromImport = false, source?: (id: string) => BaseDocs | null, extra: ShelfImportExtra = {}): void => useModalStore().open({ key: 'map-save-shelf', title: `存到地图库 · ${title}`, component: markRaw(SaveToShelfPage), props: { scenes, ...(atlasName ? { atlasName } : {}), ...(fromImport ? { fromImport } : {}), ...(source ? { source } : {}), ...(extra.originals && Object.keys(extra.originals).length ? { originals: extra.originals } : {}), ...(extra.stage ? { stage: extra.stage } : {}), ...(extra.folders ? { folders: extra.folders } : {}), ...(extra.fresh?.length ? { fresh: extra.fresh } : {}), ...(extra.draftAtlases?.length ? { draftAtlases: extra.draftAtlases } : {}) }, variant: 'dialog', width: 560, height: 640 })

