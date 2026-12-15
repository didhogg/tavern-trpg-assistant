// 要素层的操作入口（UNIT 3）：打开数据导入 / 管理页、导出一层、删一层。计算都在 stores/map.ts 与 core/map/*，这里只接线。
import { markRaw } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useModalStore } from '../../../stores/modal'
import { useToastStore } from '../../../stores/toast'
import { askConfirm } from '../../kit/confirm'
import { downloadBytes } from '../../download'
import { openImport, openSettings, reportError } from '../actions'
import MapSourceTablePage from '../settings/MapSourceTablePage.vue'
import FeatureBatchSettings from './FeatureBatchSettings.vue'
import FeatureStylePage from './FeatureStylePage.vue'
import { useMapShell } from '../shell'

/** 旧「数据导入 / 管理」入口（P8-F3 前端①）：导入统一走导入工作台；看这张图有哪些文件与数据 = 地图设置的「文件与数据」页。 */
export function openDataImport(into: string | null, opts: { owner?: 'library' | 'branch' | 'shelf'; files?: File[]; manage?: boolean; atlas?: string | null; parent?: string | null; push?: boolean } = {}): void {
  const map = useMapStore()
  const s = into ? map.scenes.find((x) => x._id === into) : null
  if (opts.manage && s) { openSettings(s._id, !!opts.push, 'files'); return }
  openImport({ into: s?._id ?? null, files: opts.files, atlas: opts.atlas, parent: opts.parent, push: opts.push, shelfOnly: opts.owner === 'shelf', title: s ? `给「${s.name}」导入` : '导入地图' })
}

/** 导出一层（GeoJSON 原样；经纬度的层就是经纬度）。 */
export function exportLayer(layerId: string): void {
  const map = useMapStore()
  const l = map.allLayers.find((x) => x.id === layerId)
  const data = map.layerExport(layerId)
  if (!l || !data) return
  downloadBytes(new TextEncoder().encode(JSON.stringify(data, null, 1)), `${l.name}.geojson`)
}

/** 移入回收站（不用确认：回收站里随时还原）。旧入口名 confirmDeleteLayer 留着给别处调用。 */
export function moveToBin(layerId: string): void {
  const map = useMapStore()
  const l = map.allLayers.find((x) => x.id === layerId)
  if (!l) return
  try { map.removeLayer(layerId); useToastStore().push('success', `「${l.name}」已移入回收站，要素栏底部可以还原`) } catch (e) { reportError(e, '移除没成功') }
}
export const confirmDeleteLayer = async (layerId: string): Promise<void> => moveToBin(layerId)

/** 回收站里彻底删除（驾驶员 12-15 批准）：先写清楚影响。 */
export async function purgeFromBin(layerId: string): Promise<void> {
  const map = useMapStore()
  const l = map.removedLayers.find((x) => x.id === layerId)
  if (!l) return
  const src = l.caps?.original === 'has'
  const ok = await askConfirm({
    title: '彻底删除', danger: true, confirmLabel: '彻底删除',
    message: `彻底删除「${l.name}」？删除后不能从回收站找回。`,
    sections: [{ title: '不受影响', tone: 'keep' as const, items: src ? ['原始文件（仍可在「文件与数据」下载）', '同一份文件里的其他图层', '用到同一份数据的其他地图', '挂在这一层要素上的笔记（笔记还在，只是挂的地方没了）'] : ['挂在这一层要素上的笔记（笔记还在，只是挂的地方没了）'] }],
  })
  if (!ok) return
  try { map.purgeLayer(layerId); useToastStore().push('success', `已彻底删除「${l.name}」`) } catch (e) { reportError(e, '彻底删除没成功') }
}

/** 下载一层所在文件的原始文件（.zip，只含原件、不含修改）。 */
export async function downloadOriginal(layerId: string): Promise<void> {
  const map = useMapStore()
  const l = map.allLayers.find((x) => x.id === layerId)
  if (!l || l.caps?.original !== 'has') return
  const p = l.origin?.source
  const name = (p ? map.mapSources.find((s) => s.id === p)?.name : l.source?.label) ?? l.name
  try { downloadBytes(await map.exportEntryOriginals([{ name, source: p ? { id: p } : null, refs: l.source }]), `${name}-原始文件.zip`) } catch (e) { reportError(e, '下载原始文件没成功') }
}

/** 一层的表格（翻页看原对象 + 本战役的修改）。 */
export function openLayerTable(layerId: string): void {
  const l = useMapStore().allLayers.find((x) => x.id === layerId)
  if (!l) return
  useModalStore().open({ key: `map-table:${layerId}`, title: `${l.name} · 表格`, component: markRaw(MapSourceTablePage), props: { layerId, total: l.count ?? null }, variant: 'dialog', width: 720, height: 720 })
}

/** 批量设置图层（设计 P03-B）。 */
export function openBatchSettings(): void {
  useModalStore().open({ key: 'map-batch-settings', title: '批量设置图层', component: markRaw(FeatureBatchSettings), variant: 'dialog', width: 600, height: 720 })
}

/** 打开某一层的批量清单（底部工作台，不经工具）。 */
export function openBatch(layerId: string): void {
  const m = useMapStore()
  const u = m.ui, s = m.current
  if (!u || !s) return
  u.batch[s._id] = layerId
  useMapShell().openWorkbench('feature-batch')
}

/** 图层设置（设计 P03-A：基本 / 外观样式 / 图层信息）。 */
export function openLayerStyle(layerId: string, tab: 'basic' | 'style' | 'info' = 'basic'): void {
  const l = useMapStore().allLayers.find((x) => x.id === layerId)
  if (!l) return
  useModalStore().open({ key: `map-layer-style:${layerId}`, title: `图层设置 · ${l.name}`, component: markRaw(FeatureStylePage), props: { layerId, tab }, variant: 'dialog', width: 560, height: 680 })
}
