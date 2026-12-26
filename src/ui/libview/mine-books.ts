// 我的库里一个包能整本导进地图的几本：冒险都算，规则书要带地图。查过的记着，菜单读它。
import { shallowReactive } from 'vue'
import type { Services } from '../../core/services'
import type { PackPair } from '../../library/custom-lang'
import { rowsOfCorpus } from '../../library/map-view'
import { useLibViewStore } from '../../stores/libview'
import { useMapStore } from '../../stores/map'
import { codeSetOf, sideOf } from './mine'
import { importBlocker } from './map-actions'
import type { openBookImport } from './map-import-entry'

type Books = Parameters<typeof openBookImport>[0]
const found = shallowReactive(new Map<string, Books>())
const keyOf = (pair: PackPair, codeSet: string): string => `${codeSet}:${sideOf(pair, codeSet).docIdLocal}`

export async function lookForMine(s: Services, pairs: readonly PackPair[], codeSet: string): Promise<void> {
  const lib = useLibViewStore(), map = useMapStore()
  for (const pair of pairs) {
    const pack = sideOf(pair, codeSet), set = lib.brewSetId(codeSetOf(pair, pack))
    if (!set) continue
    try {
      const all = await s.backend.library.service.brewCorpora(set), sources = new Set(pack.sources.map((x) => x.toLowerCase())), books: Array<Books[number]> = []
      for (const prop of ['adventure', 'book'] as const) for (const b of (all[prop] ?? []).filter((x) => sources.has(x.source.toLowerCase()))) {
        if (prop === 'book') { const dir = await map.libraryCorpusMaps(set, 'book', b.id); if (dir.state !== 'ok' || !rowsOfCorpus(dir).length) continue }
        books.push({ set, prop, corpus: b.id, name: b.name })
      }
      found.set(keyOf(pair, codeSet), books)
    } catch (e) { console.warn('[trpg-assistant] 没查到这个包里有没有冒险', e) }
  }
}
export const booksOfMine = (pair: PackPair, codeSet: string): Books => found.get(keyOf(pair, codeSet)) ?? []
export const toMapItem = (books: Books): Array<{ key: string; label: string; disabled?: boolean; reason?: string }> => {
  const why = importBlocker()
  return books.length ? [{ key: 'to-map', label: '导入到地图', ...(why ? { disabled: true, reason: why } : {}) }] : []
}
