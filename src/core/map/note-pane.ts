// 【笔记】那一页（稿 §5.1.5）里有哪几篇：一个东西上放着的，一篇一块；整本放着的日志，里面每一篇各一块。只算，不写。
import type { HeldRow } from './note-attach'
import { entriesText } from './journal'
import { unitKey } from './note-places'

interface Page { id: string; name: string; entries: unknown[] | null; secret?: boolean }
interface Note { id: string; name: string; secret?: boolean; pages: readonly Page[] }
export interface PaneNote { key: string; unit: HeldRow; name: string; /** 正文在哪一页。 */ page: string; /** gone = 笔记没了，或者那一篇没了；还列着，能拿掉。 */ gone?: true; secret?: true; /** 看得见的字，搜索用。 */ text: string }

/** all = 存档里有的，seen = 这个视角看得见的。存档里有、看不见的不列，连有没有都不说。 */
export function paneNotes(rows: readonly HeldRow[], all: ReadonlyMap<string, Note>, seen: ReadonlyMap<string, Note>): PaneNote[] {
  const out = new Map<string, PaneNote>(), put = (n: PaneNote): void => { if (!out.has(n.key)) out.set(n.key, n) }
  const lost = (unit: HeldRow, name: string): void => put({ key: unitKey(unit), unit, name, page: '', gone: true, text: '' })
  for (const r of rows) {
    const n = all.get(r.note), v = seen.get(r.note)
    if (!n) { lost(r, ''); continue }
    if (r.page !== null && !n.pages.some((p) => p.id === r.page)) { if (v) lost(r, n.name); continue }
    if (!v) continue
    const book = n.pages.length > 1
    for (const p of v.pages) if (r.page === null || p.id === r.page) {
      const unit = { note: r.note, page: book ? p.id : null }
      put({ key: unitKey(unit), unit, name: (book ? p.name : n.name) || '没有名字的笔记', page: p.id, text: p.entries ? entriesText(p.entries) : '', ...(n.secret || p.secret ? { secret: true as const } : {}) })
    }
  }
  return [...out.values()]
}
/** 图钉插着的那一篇；只写了哪一本、没写哪一篇的，是第一篇，whole = 那一本一共几篇。笔记没了 = gone。 */
export function pinnedNote(p: { note: string | null; page: string | null }, all: ReadonlyMap<string, Note>, seen: ReadonlyMap<string, Note>): { own: PaneNote; whole: number } {
  const none: PaneNote = { key: 'pin', unit: { note: p.note ?? '', page: p.page }, name: '', page: '', gone: true, text: '' }
  if (!p.note) return { own: none, whole: 0 }
  const l = paneNotes([{ note: p.note, page: p.page }], all, seen), n = seen.get(p.note)
  return { own: l[0] ?? none, whole: p.page === null && n && n.pages.length > 1 ? n.pages.length : 0 }
}
/** 底图里的图形没有自己的编号：从它这里插的图钉，就是还插在它中心的那几个（坐标取整后相等）；拖走了不算。 */
export const pinsAt = <P extends { x: number; y: number; gone: boolean }>(pins: readonly P[], at: { x: number; y: number }): P[] => pins.filter((p) => !p.gone && Math.round(p.x) === Math.round(at.x) && Math.round(p.y) === Math.round(at.y))
/** 搜标题和正文，不分大小写；空 = 全部。 */
export function paneHits(l: readonly PaneNote[], q: string): PaneNote[] {
  const k = q.trim().toLowerCase()
  return k ? l.filter((n) => !n.gone && (n.name.toLowerCase().includes(k) || n.text.toLowerCase().includes(k))) : [...l]
}
/** 挪一篇到第 to 个（按现在看得见的数）；交回写进存档的新先后，没变 = null。没了的不参加排。 */
export function paneMove(l: readonly PaneNote[], key: string, to: number): HeldRow[] | null {
  const live = l.filter((n) => !n.gone), i = live.findIndex((n) => n.key === key), at = Math.min(live.length - 1, Math.max(0, to))
  if (i < 0 || at === i) return null
  const next = live.filter((n) => n.key !== key); next.splice(at, 0, live[i]!)
  return next.map((n) => n.unit)
}
/** 空着的一篇：一块都没有，或者只有空字。 */
export const isBlankPage = (entries: readonly unknown[]): boolean => entries.every((e) => typeof e === 'string' && !e.trim())

/** 展开收起记在本机：按“视角 + 这一篇”，只记动过的。没动过的照默认：全知展开第一篇，限知一篇都不展开（误点不剧透）。 */
export type NoteFolds = Record<string, boolean>
export const foldKey = (limited: boolean, key: string): string => `${limited ? 'limited' : 'full'}|${key}`
export const noteOpen = (folds: NoteFolds, limited: boolean, key: string, first: boolean): boolean => folds[foldKey(limited, key)] ?? (first && !limited)
