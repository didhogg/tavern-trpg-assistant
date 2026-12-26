// 哪本书：区域编号、插图路径只在一本书里唯一，认链接和关联前先认出处。全部现查，不往存档里加东西。
//   笔记的出处 = 整本导入时原件记录记下的「哪一节做成了哪一篇」；图的出处 = 图上记着的库地图身份。
import { parseEditKey } from './sources/records'

/** 一本书 = 哪套资料、哪种（书 / 冒险）、哪个编号。中文版和英文版是两本。 */
export interface Book { set: string; prop: string; corpus: string }
export const sameBook = (a: Book, b: Book): boolean => a.set === b.set && a.prop === b.prop && a.corpus.toLowerCase() === b.corpus.toLowerCase()

export function bookOfScene(scene: unknown): Book | null {
  const b = (scene as { flags?: { 'trpg-assistant'?: { libraryMap?: Partial<Book> } } } | undefined)?.flags?.['trpg-assistant']?.libraryMap
  return b?.set && b.prop && b.corpus ? { set: b.set, prop: b.prop, corpus: b.corpus } : null
}

interface Recorded { location?: { kind: string; pack?: string; ref?: string } | undefined; notes?: Record<string, string> | undefined }
/** 一条来源出自哪本书（资料库带来的才有）。 */
export function bookOfSource(s: Recorded): Book | null {
  if (s.location?.kind !== 'library' || !s.location.pack || !s.location.ref) return null
  const [prop, corpus] = s.location.ref.split('#')[0]!.split(':')
  return prop && corpus ? { set: s.location.pack, prop, corpus } : null
}
/** 笔记编号 → 出自哪本书。用户挪了文件夹、改了名照样认得。 */
export function noteBooks(sources: readonly Recorded[]): Map<string, Book> {
  const out = new Map<string, Book>()
  for (const s of sources) {
    const book = bookOfSource(s)
    if (book) for (const [key, note] of Object.entries(s.notes ?? {})) if (parseEditKey(key)?.item === 'journal') out.set(note, book)
  }
  return out
}

/**
 * 书里写的一处指向（区域编号、插图）有几个候选时取哪个。候选按先后排好（当前这张图的在前）。
 *   认得出出处：只在那本书里找。认不出（手打的）：只有一本书有它就用；几本撞号的，名字只对得上一本才用，否则不跳。
 */
export function pickOfBook<T extends { book: Book | null }>(all: readonly T[], from: Book | null, named: (x: T) => boolean): T | null {
  const mine = from ? all.filter((x) => x.book && sameBook(x.book, from)) : all
  const best = mine.find(named)
  const books = mine.reduce<Array<Book | null>>((out, x) => (out.some((b) => (b && x.book ? sameBook(b, x.book) : b === x.book)) ? out : [...out, x.book]), [])
  if (books.length <= 1) return best ?? mine[0] ?? null
  const hits = mine.filter(named)
  return hits.length && hits.every((x) => x.book && hits[0]!.book && sameBook(x.book, hits[0]!.book)) ? hits[0]! : null
}
