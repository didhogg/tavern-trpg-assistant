// 【关联 · 资料】向资料库问的几样，问过的记着：作者列表页那几列、书名、书和书里的一处叫什么、正文里的作者标签是哪一条。
//   资料库装、卸、换过（代数变了）全部重新问。界面只读结果，没回来以前是 undefined。
import { shallowReactive } from 'vue'
import { corpusMaps, type CorpusProp } from '../../../library/maps'
import { getSource } from '../../../library/sources'
import { rowsOfCorpus, type MapRow } from '../../../library/map-view'
import { findPart, readerChapters } from '../../../library/reader-content'
import type { ListCells } from '../../../library/runtime/frame/sort-commands'
import { refKey } from '../../../core/map/refs'
import { useAppStore } from '../../../stores/app'
import { useLibViewStore } from '../../../stores/libview'

export interface BookFact { name: string; source: string | null }
export interface PlaceFact { name: string; chapter?: string; map?: MapRow }
type Got<T> = T | 'pending' | 'failed'
const cells = shallowReactive(new Map<string, Got<ListCells | null>>()), names = shallowReactive(new Map<string, Got<string>>()), books = shallowReactive(new Map<string, Got<BookFact | null>>())
const places = shallowReactive(new Map<string, Got<PlaceFact | null>>()), tags = shallowReactive(new Map<string, Got<string | null>>()), ranks = shallowReactive(new Map<string, Got<Record<string, number> | null>>())
/** 整本打开的那几类：书、冒险、规则速查。 */
export const BOOKS: Readonly<Record<string, string>> = { adventure: '冒险', book: '书', document: '规则' }
export const isBook = (prop: string): boolean => Object.hasOwn(BOOKS, prop)

export function useRelLibrary() {
  const app = useAppStore(), lib = useLibViewStore(), library = () => app.svc().backend.library
  const codeOf = (set: string): string => getSource(set).codeSet
  /** 问一次就记着；在算行的途中被叫到，所以等这一轮算完再去问。 */
  function once<T>(map: Map<string, Got<T>>, key: string, what: string, ask: () => Promise<T>): Got<T> {
    const k = `${library().service.generation}|${key}`, hit = map.get(k)
    if (hit !== undefined) return hit
    queueMicrotask(() => {
      if (map.has(k)) return
      map.set(k, 'pending')
      ask().then((v) => map.set(k, v), (e: unknown) => { console.warn(`[trpg-assistant] 关联里的${what}没读出来`, key, e); map.set(k, 'failed') })
    })
    return 'pending'
  }
  const cellsOf = (set: string, prop: string): Got<ListCells | null> => once(cells, `${codeOf(set)}|${prop}`, '列', () => library().sorting.cells(codeOf(set), prop))
  const ranksOf = (codeSet: string, prop: string, col: string): Got<Record<string, number> | null> => once(ranks, `${codeSet}|${prop}|${col}`, '排序', () => library().sorting.ranks(codeSet, prop, col))
  const sourceName = (set: string, source: string): string => { const n = once(names, `${codeOf(set)}|${source}`, '书名', async () => (await (await library().service.frameOf(codeOf(set))).call('sourceNames', [source]))[source]?.full ?? source); return n === 'pending' || n === 'failed' ? source : n }
  /** 整本的叫什么；null = 没装。 */
  const bookOf = (set: string, prop: string, id: string): Got<BookFact | null> => once(books, `${set}|${prop}|${id}`, '书', async () => {
    if (prop === 'document') { const d = (await library().documents.list(getSource(set))).find((x) => x.id === id); return d ? { name: d.name, source: null } : null }
    const hit = (await library().links.corpusIndex(codeOf(set))).get(prop)?.get(id.toLowerCase())?.find((p) => (p.set ?? set) === set)
    return hit ? { name: hit.name ?? id, source: hit.source } : null
  })
  /** 书里的一处（sec:作者编号、map:编号、href:路径）；null = 这本书里没有它。 */
  const placeOf = (set: string, prop: string, id: string, part: string): Got<PlaceFact | null> => once(places, `${set}|${prop}|${id}|${part}`, '书里的一处', async () => {
    if (part.startsWith('sec:')) {
      const got = (prop === 'document' ? { documentData: await library().documents.get(getSource(set), id) } : await library().service.corpus(set, prop, id)) as Record<string, { data?: unknown[]; contents?: Parameters<typeof readerChapters>[1] } | undefined>, data = got[`${prop}Data`]?.data
      if (!Array.isArray(data)) throw new Error('这本书没有正文')
      const hit = findPart(readerChapters(data, got[prop]?.contents), part.slice(4))
      return hit ? { name: hit.name, ...(hit.within ? { chapter: hit.within } : {}) } : null
    }
    const got = await corpusMaps(library().service, set, prop as CorpusProp, id)
    if (got.state !== 'ok' && got.state !== 'no-maps') throw new Error(got.message)
    const key = part.startsWith('map:') ? part.slice(4) : part, row = rowsOfCorpus(got).find((r) => r.map.ref.map === key || r.players.some((p) => p.ref.map === key))
    return row ? { name: row.name, chapter: row.chapterName, map: row } : null
  })
  /** 作者标签（creature|goblin|MM）→ 关联里用的键；null = 不是条目，undefined = 还没认出来。 */
  function tagKey(tag: string): string | null | undefined {
    const c = lib.campaignLib
    if (!c) return undefined
    const i = tag.indexOf('|'), got = once(tags, `${c.codeSet}|${tag}`, '引用', async () => {
      const at = (await library().links.resolveTag(c.codeSet, tag.slice(0, i), tag.slice(i + 1)))?.located
      return at ? refKey({ kind: 'entry', set: at.set, prop: at.prop, hash: at.kind === 'entry' ? at.hash : at.id ?? at.hash }) : null
    })
    return got === 'pending' ? undefined : got === 'failed' ? null : got
  }
  /** 没读出来的再试一次。 */
  function retry(set: string, prop: string, hash: string, part?: string): void {
    const g = library().service.generation
    books.delete(`${g}|${set}|${prop}|${hash}`)
    if (part) places.delete(`${g}|${set}|${prop}|${hash}|${part}`)
  }
  return { cellsOf, ranksOf, sourceName, bookOf, placeOf, tagKey, retry, codeOf }
}
