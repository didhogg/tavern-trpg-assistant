// 要素层的操作入口（UNIT 3）：打开数据导入 / 管理页、导出一层、删一层。计算都在 stores/map.ts 与 core/map/*，这里只接线。
import { markRaw } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useModalStore } from '../../../stores/modal'
import { useToastStore } from '../../../stores/toast'
import { askConfirm } from '../../kit/confirm'
import { downloadBytes } from '../../download'
import { openImport, openSettings } from '../actions'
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

/** 删一层（先确认）。 */
export async function confirmDeleteLayer(layerId: string): Promise<void> {
  const map = useMapStore()
  const l = map.allLayers.find((x) => x.id === layerId)
  if (!l) return
  const ok = await askConfirm({ title: '删除图层', message: `删除「${l.name}」这一层（${l.features.length} 个要素）？删了可以重新导入。`, confirmLabel: '删除', danger: true })
  if (!ok) return
  map.removeLayer(layerId)
  useToastStore().push('success', `已删除「${l.name}」`)
}

/** 打开某一层的批量清单（底部工作台，不经工具）。 */
export function openBatch(layerId: string): void {
  const m = useMapStore()
  const u = m.ui, s = m.current
  if (!u || !s) return
  u.batch[s._id] = layerId
  useMapShell().openWorkbench('feature-batch')
}

/** 一层的样式与透明度（弹窗）。 */
export function openLayerStyle(layerId: string): void {
  const l = useMapStore().allLayers.find((x) => x.id === layerId)
  if (!l) return
  useModalStore().open({ key: `map-layer-style:${layerId}`, title: `${l.name} · 样式与透明度`, component: markRaw(FeatureStylePage), props: { layerId }, variant: 'dialog', width: 420, height: 360 })
}
