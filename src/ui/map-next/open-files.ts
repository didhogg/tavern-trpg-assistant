// 文件放在哪里的几个入口（设计 P8-4 B1）：放到哪选择页、只从这一层移除确认窗、删除确认窗、换成别的文件窗。都是栈内入页（< 返回回到原来那一行）。
import { markRaw } from 'vue'
import type { Place, PutMode } from '../../core/map/file-ops'
import type { ReplaceDraft } from '../../stores/map-files'
import { useModalStore } from '../../stores/modal'
import PlacePage, { type PlaceChoice } from './PlacePage.vue'
import DeleteFileDialog from './DeleteFileDialog.vue'
import RemoveFileDialog from './RemoveFileDialog.vue'
import ReplaceDialog from './ReplaceDialog.vue'

export type { PlaceChoice }
/** 放到哪：live = 移到 / 同时放到（这一行文件在哪、做什么）；导入预览不给 live，给 plan。 */
export const openPlace = (props: { fileName: string; kind: 'data' | 'image'; live?: { mode: PutMode; key: string; at: Place }; plan?: import('../../core/map/content/plan').PlanView; onPick: (c: PlaceChoice) => Promise<void> | void }): void =>
  useModalStore().open({ key: 'map-place', title: props.live ? (props.live.mode === 'move' ? '移到其他位置' : '同时放到其他位置') : '放到哪', component: markRaw(PlacePage), props, variant: 'dialog', width: 520, height: 700 })
export const openRemoveFile = (props: { entryKey: string; name: string; at: Place }): void =>
  useModalStore().open({ key: 'confirm:map-remove-file', title: `${props.at.level ? '只从这一层移除' : '只从这张图移除'} · ${props.name}`, component: markRaw(RemoveFileDialog), props, variant: 'dialog', width: 460, height: 320 })
export const openDeleteFile = (props: { entryKey: string; name: string; role: 'data' | 'base' | 'player' | 'version'; at: Place; count: number | null }): void =>
  useModalStore().open({ key: 'confirm:map-delete-file', title: `删除 · ${props.name}`, component: markRaw(DeleteFileDialog), props, variant: 'dialog', width: 460, height: 360 })
export const openReplace = (draft: ReplaceDraft, others: number, whereText: string): void =>
  useModalStore().open({ key: 'map-replace-file', title: draft.kind === 'data' ? `换文件：你的修改怎么接过去 · ${draft.oldName} → ${draft.newName}` : `换文件 · ${draft.oldName} → ${draft.newName}`, component: markRaw(ReplaceDialog), props: { draft, others, whereText }, variant: 'dialog', width: 540, height: 640 })
