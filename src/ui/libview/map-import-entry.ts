// 【库】里各处「导入到地图…」的统一入口（设计 D09 路由收敛表）：只算出要导哪些图（身份来自目录），然后进同一个「添加地图」工作台的页签④。
//   不自己导入、不另开导入弹窗；预选带着「从哪来」，取消 / 完成回原位由页签④按它处理。
import { rowsOfCorpus, type MapRow } from '../../library/map-view'
import { useMapStore } from '../../stores/map'
import { useToastStore } from '../../stores/toast'
import { openAddMap } from '../map-next/add-map'
import type { MapPick } from './map-actions'
import type { MapDetailTarget } from './open'

/** 一行（主图 + 并入的玩家版）→ 要导的图的身份。 */
export const mapsOfRow = (r: MapRow): string[] => [r.map.ref.map, ...r.players.map((p) => p.ref.map)]

/** 单张：详情页、阅读器浮层。 */
export async function openMapImport(t: Pick<MapDetailTarget, 'set' | 'prop' | 'corpus' | 'map' | 'name'>): Promise<void> {
  try {
    const dir = await useMapStore().libraryCorpusMaps(t.set, t.prop, t.corpus)
    if (dir.state !== 'ok') throw new Error('message' in dir ? dir.message : '这本资料的地图目录读不出来')
    const row = rowsOfCorpus(dir).find((r) => r.map.ref.map === t.map)
    const pick: MapPick = { set: t.set, prop: t.prop, corpus: t.corpus, corpusName: dir.head.name, maps: row ? mapsOfRow(row) : [t.map] }
    openAddMap({ tab: 'library', library: { picks: [pick], atlasName: dir.head.name, from: 'library' } })
  } catch (e) {
    console.error('[trpg-assistant] 打开导入失败', e)
    useToastStore().error(e instanceof Error ? e.message : '没能打开导入')
  }
}

/** 整包：包页头 ⋯ → 导入本包全部地图…（每一本各一份预选）。 */
export function openPackImport(rows: readonly MapRow[], packName: string): void {
  const byCorpus = new Map<string, MapPick>()
  for (const r of rows) {
    const ref = r.map.ref
    const k = `${ref.prop}:${ref.corpus}`
    const got = byCorpus.get(k) ?? { set: ref.set, prop: ref.prop, corpus: ref.corpus, corpusName: r.corpusName, maps: [] }
    got.maps.push(...mapsOfRow(r))
    byCorpus.set(k, got)
  }
  openAddMap({ tab: 'library', library: { picks: [...byCorpus.values()], atlasName: packName, from: 'library', fromPack: true } })
}
