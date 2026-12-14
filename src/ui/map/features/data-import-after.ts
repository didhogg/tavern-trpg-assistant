// 数据导入页提交后的收尾（P8-F B4 / B5，从 MapDataImportPage 拆出）：照 QGIS 工程设开局显示和镜片、工程原件进资产库；找瓦片包建图后放进去的层。
import type { useMapStore } from '../../../stores/map'
import type { DataAnalysis } from '../../../core/map/data-import'
import type { LayerDraft } from '../../../core/map/feature-import'
import { qgisView } from '../../../core/map/qgis-import'

type MapStore = ReturnType<typeof useMapStore>

/** importPackage 建图后放进去的那几层（按写进去的顺序，最后 n 层）。 */
export const layerIdsOn = (map: MapStore, sceneId: string, n: number): string[] => map.allLayers.filter((l) => l.scene === sceneId).slice(-n).map((l) => l.id)

/** 有 QGIS 工程：照工程设开局显示和镜片；新建的图把工程原件存进资产库。 */
export async function afterGisImport(map: MapStore, r: DataAnalysis | null, isNew: boolean, sceneId: string, drafts: LayerDraft[], ids: string[]): Promise<void> {
  if (r?.kind !== 'gis' || !r.qgis) return
  const visible = new Map(r.tables.flatMap((t) => (t.hint?.source && t.hint.visible !== undefined ? [[t.hint.source.key, t.hint.visible] as const] : [])))
  const v = qgisView(drafts, ids, visible, r.qgis.exclusive)
  map.setSceneView(sceneId, v.hidden, v.lenses)
  if (isNew) await map.setSceneSource(sceneId, r.qgis.file, /\.qgz$/i.test(r.qgis.file.name) ? 'application/x-qgis-project-zip' : 'application/x-qgis-project')
}
