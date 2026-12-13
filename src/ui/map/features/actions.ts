// 要素层的操作入口（UNIT 3）：打开数据导入 / 管理页、导出一层、删一层。计算都在 stores/map.ts 与 core/map/*，这里只接线。
import { markRaw } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useModalStore } from '../../../stores/modal'
import { useToastStore } from '../../../stores/toast'
import { askConfirm } from '../../kit/confirm'
import { downloadBytes } from '../../download'
import MapDataImportPage from './MapDataImportPage.vue'
import FeatureStylePage from './FeatureStylePage.vue'
import { useMapShell } from '../shell'

/** 数据导入页：into = 放进这张图（不给 = 新建地图）；files = 已经选好的文件（从导入弹窗转过来）；manage = 先看这张图现有的数据。push = 在当前弹窗里换页。 */
export function openDataImport(into: string | null, opts: { owner?:'library'|'branch'|'shelf'; policy?:'merge'|'new'; newAtlas?:string; files?: File[]; manage?: boolean; atlas?: string | null; parent?: string | null; push?: boolean } = {}): void {
  const map = useMapStore()
  const s = into ? map.scenes.find((x) => x._id === into) : null
  const title = s ? (opts.manage ? `${s.name} · 要素数据` : `给「${s.name}」导入数据`) : '导入地图数据'
  const page = { key: `map-data:${into ?? 'new'}`, title, component: markRaw(MapDataImportPage), props: { into, owner:opts.owner,policy:opts.policy,newAtlas:opts.newAtlas,files: opts.files ?? null, atlas: opts.atlas ?? null, parent: opts.parent ?? null }, variant: 'dialog' as const, width: 620, height: 720 }
  if (opts.push) useModalStore().push(page); else useModalStore().open(page)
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
