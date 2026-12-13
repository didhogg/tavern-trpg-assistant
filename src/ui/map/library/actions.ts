// 地图管理中心的打开入口（P8-L1 重构，设计稿 §8.2–§8.6）：全地图页只有一个「地图管理」单栏抽屉；
//   它里面的二级页一律在同一个弹窗里换页（左上角「< 地图管理」返回），不叠第二层弹窗。只接线，数据和判断都在 stores/map*.ts。
import { markRaw, type Component } from 'vue'
import { useModalStore } from '../../../stores/modal'
import MapManagePage from './MapManagePage.vue'
import MapPushBackPage from './MapPushBackPage.vue'
import MapBaselineUpdatePage from './MapBaselineUpdatePage.vue'
import MapMissingBasesPage from './MapMissingBasesPage.vue'
import MapBaseHoldersPage from './MapBaseHoldersPage.vue'
import MapBaseDeletePage from './MapBaseDeletePage.vue'
import MapHiddenBasesPage from './MapHiddenBasesPage.vue'
import MapBasePreviewPage from './MapBasePreviewPage.vue'
import MapCampaignTransferPage from './MapCampaignTransferPage.vue'
import MapExportPage from './MapExportPage.vue'
import MapLegacyMigrationPage from './MapLegacyMigrationPage.vue'
import { manageExpand, manageMove, manageView } from './manage-state'

export const MANAGE_KEY = 'map-manage'
/** 打开「地图管理」：view = 先看哪个视角；expand = 打开后展开哪一张图（本战役视角 = 场景编号，书架视角 = 图编号）。 */
export function openManage(opts: { view?: 'campaign' | 'shelf'; expand?: string; move?: boolean } = {}): void {
  const modal = useModalStore()
  if (opts.view) manageView.value = opts.view
  manageExpand.value = opts.expand ?? null
  manageMove.value = !!opts.move
  if (modal.visible && modal.stack[0]?.key === MANAGE_KEY) { while (modal.depth > 1) modal.pop(); return }
  modal.open({ key: MANAGE_KEY, title: '地图管理', component: markRaw(MapManagePage), variant: 'dialog', width: 760, height: 760 })
}
/** 在地图管理里换到一个二级页（地图管理没开着 = 先打开它，返回时回到地图管理）。 */
function sub(key: string, title: string, component: Component, props: Record<string, unknown> = {}, opts: { view?: 'campaign' | 'shelf'; width?: number } = {}): void {
  const modal = useModalStore()
  if (!(modal.visible && modal.stack[0]?.key === MANAGE_KEY)) openManage(opts.view ? { view: opts.view } : {})
  modal.push({ key, title, component: markRaw(component), props, variant: 'dialog', width: opts.width ?? 760, height: 760 })
}

/** 存到地图库书架（§8.3）：scene = 本战役的一张图；atlas = 整集存入；mode = 默认选中的存储方式。 */
export const pushPage = (target: { scene?: string; atlas?: string; mode?: 'new' | 'overwrite' | 'copy'; version?: string }) => sub(`map-push:${target.scene ?? target.atlas}`, '存到地图库书架', MapPushBackPage, target)
/** 切换版本（§8.4.1）。 */
export const updatePage = (map: string, to?: string) => sub(`map-update:${map}`, '切换版本', MapBaselineUpdatePage, { map, target: to ?? null })
/** 处理缺少的地图原始版本（§8.4.3）。 */
export const missingPage = () => sub('map-missing', '处理缺少的地图原始版本', MapMissingBasesPage)
/** 存档引用（§8.4.4）。 */
export const holdersPage = (map: string) => sub(`map-holders:${map}`, '存档引用', MapBaseHoldersPage, { map }, { view: 'shelf' })
/** 移除地图确认（§8.4.5）。 */
export const deletePage = (map: string) => sub(`map-delete:${map}`, '移除地图确认', MapBaseDeletePage, { map }, { view: 'shelf' })
/** 已隐藏的地图（§8.4.5）。 */
export const hiddenPage = () => sub('map-hidden', '已隐藏的地图', MapHiddenBasesPage, {}, { view: 'shelf' })
/** 预览底图（§8.4.6）。 */
export const previewPage = (map: string, version: string) => sub(`map-preview:${version}`, '预览底图', MapBasePreviewPage, { map, version }, { view: 'shelf' })
/** 导入与跨战役同步（§8.5.2）。 */
export const transferPage = (tab: 'file' | 'sync' = 'file', shelf = false) => sub('map-transfer', shelf ? '导入到书架' : '导入地图与跨战役同步', MapCampaignTransferPage, { tab, shelf }, { view: shelf ? 'shelf' : 'campaign' })
/** 统一地图导出（§8.5.3）：side = 战役侧 / 书架侧；scene = 从这张图导出（有子图 = 子树）；atlas = 导出整个地图集。左栏点开 = 独立窗（不经地图管理）。 */
export function exportPage(target: { side: 'campaign' | 'shelf'; scene?: string; atlas?: string }, standalone = false): void {
  const title = target.atlas ? '导出地图集' : '导出地图'
  if (standalone) { useModalStore().open({ key: `map-export:${target.scene ?? target.atlas}`, title, component: markRaw(MapExportPage), props: target, variant: 'dialog', width: 720, height: 760 }); return }
  sub(`map-export:${target.scene ?? target.atlas}`, title, MapExportPage, target, { view: target.side === 'shelf' ? 'shelf' : 'campaign' })
}
/** 批量存入书架预览（旧存档迁入，§8.6.3）。 */
export const migrationPage = () => sub('map-migrate', '一次全部存进书架', MapLegacyMigrationPage)
