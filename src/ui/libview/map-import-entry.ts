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

/** 【…】› 导入到地图：整本（图、图钉、笔记、墙灯一起），放进和书同名的地图集。 */
export function openBookImport(books: ReadonlyArray<{ set: string; prop: 'adventure' | 'book'; corpus: string; name: string }>): void {
  if (!books.length) return
  openAddMap({ tab: 'library', library: { picks: books.map((b) => ({ set: b.set, prop: b.prop, corpus: b.corpus, corpusName: b.name, maps: [], whole: true })), atlasName: books.length === 1 ? books[0]!.name : '资料库地图', from: 'library', whole: true } })
}
/** 书架上一行（一本书 / 一个包）里能整本导的几本。 */
export const booksOfRow = (r: { set: string; kind: string; id: string | null; name: string; corpora?: ReadonlyArray<{ prop: string; id: string; name: string }> }): Array<{ set: string; prop: 'adventure' | 'book'; corpus: string; name: string }> =>
  (r.corpora ?? (r.id ? [{ prop: r.kind, id: r.id, name: r.name }] : [])).flatMap((c) => (c.prop === 'adventure' || c.prop === 'book' ? [{ set: r.set, prop: c.prop as 'adventure' | 'book', corpus: c.id, name: c.name }] : []))

