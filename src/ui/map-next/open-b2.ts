// 对齐位置页 / 数据表页 / 读取数值窗 / 确认小窗的入口（设计 P8-4 B2）：都是栈内入页。
import { markRaw } from 'vue'
import { useModalStore } from '../../stores/modal'
import AlignPage from './AlignPage.vue'
import ConfirmBox from './ConfirmBox.vue'
import DataTablePage from './DataTablePage.vue'
import RasterReadDialog from './RasterReadDialog.vue'

/** 对齐位置：从 [!] 小窗、画布轻条、D08 数据行菜单进。layer = 从哪份数据进来（「直接按底图位置」默认改它）。 */
export const openAlign = (scene: string, level: string, layer?: string, name?: string): void =>
  useModalStore().open({ key: 'map-align', title: `对齐位置${name ? ` · ${name}` : ''}`, component: markRaw(AlignPage), props: { scene, level, ...(layer ? { layer } : {}) }, variant: 'dialog', width: 600, height: 720 })
/** 数据表：一份数据的一页一页对象，可以直接改。 */
export const openDataTable = (layer: string, name: string, needsBuild = false, sourceId: string | null = null): void =>
  useModalStore().open({ key: 'map-data-table', title: `数据表 · ${name}`, component: markRaw(DataTablePage), props: { layer, name, needsBuild, sourceId }, variant: 'dialog', width: 760, height: 720 })
/** 读取数值（栅格文件）。 */
export const openRasterRead = (sourceId: string, name: string, needsBuild = false): void =>
  useModalStore().open({ key: 'map-raster-read', title: `读取数值 · ${name}`, component: markRaw(RasterReadDialog), props: { sourceId, name, needsBuild }, variant: 'dialog', width: 460, height: 460 })
/** 双键确认小窗（C6）：[确认动作（红）] [取消●]。 */
export const openConfirm = (props: { title: string; lines: string[]; yes: string; run: () => Promise<void> | void }): void =>
  useModalStore().open({ key: 'confirm:map-b2', title: props.title, component: markRaw(ConfirmBox), props, variant: 'dialog', width: 440, height: 300 })
