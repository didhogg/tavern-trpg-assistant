// 挑来的一样东西，写进正文是什么（稿 §5.4.7、§5.4.8、§5.5.7）：名字、卡片、整张、表里的一行。只算不写，不碰界面。
//   只用正文现有的写法：资料、人物、地图上的东西 = 链接；书和冒险的章节 = 作者自己的 {@book 显示字|书|章|小节}。
import { fieldOf } from '../../../core/map/note-card'
import { linkPill, pillTarget } from '../../../core/map/note-doc'
import { extOf } from '../../../core/map/note-mentions'
import { tagsOf } from '../../../core/map/note-pill'
import { linkTag, parseTarget, safeLabel, targetString, type TrpgTarget } from '../../../core/map/note-tags'
import { parseExt } from '../../../core/map/lineage'
import { parseKey } from '../../../core/map/refs'
import { QUICKREF } from '../../../library/reader-content'
import type { ListCells } from '../../../library/runtime/frame/sort-commands'
import type { SystemNotesSpec } from '../../../rules/system-modules'
import type { Picked } from '../../../stores/pick'

type Row = Record<string, unknown>
export type Look = 'name' | 'card' | 'full' | 'table'
export interface Pill { raw: string; text: string | null }
const BOOKS: ReadonlySet<string> = new Set(['book', 'adventure'])
const isBook = (prop: string): boolean => BOOKS.has(prop) || prop === 'document'

/** 为什么写不进正文；null = 能写。 */
export function noRef(key: string): string | null {
  const i = parseKey(key)
  if (!i || i.kind === 'note' || i.kind === 'page') return null
  if (i.kind === 'ext') return '不在这个战役里'
  if (i.kind !== 'entry') return null
  if (i.part && !i.part.startsWith('sec:')) return '正文里先连到它那一章'
  return i.prop !== 'document' ? null : i.hash === QUICKREF ? '勾右边目录里的一节' : '这一本没有能写进正文的写法'
}
/** 整本书、一章、一节。 */
export function isBookKey(key: string): boolean { const i = parseKey(key); return i?.kind === 'entry' && isBook(i.prop) }
/** 放不放得成卡片、整张：书和章节、笔记里的一个标题不行。 */
export const canCard = (p: Picked): boolean => (p.to.kind === 'note' ? !p.to.heading : p.to.kind === 'entry' ? !p.to.part && !isBook(p.to.prop) : !['spot', 'quick', 'url', 'asset', 'ext'].includes(p.to.kind))
/** 能不能列成表里的一行：只有资料条目。 */
export const canRow = (p: Picked): boolean => p.to.kind === 'entry' && !p.to.part && !isBook(p.to.prop)

/** 书里的一处：第几章、哪一节、同名的第几个。 */
export interface BookSpot { chapter: number; section?: string; index?: number }
export const bookTag = (prop: string, label: string, id: string, at: BookSpot | null): string =>
  `{@${prop} ${[label, id, ...(at ? [String(at.chapter), ...(at.section ? [at.section, ...(at.index ? [String(at.index)] : [])] : [])] : [])].map(safeLabel).join('|')}}`

/** 规则速查的一节，作者的写法：标题|书（空着）|第几章|同名第几个|显示的字；后面用不着的格子不写。 */
export function quickTag(section: string, chapter: number, index: number, label: string): string {
  const cells = [section, '', String(chapter), index ? String(index) : '', label === section ? '' : label].map(safeLabel)
  while (!cells.at(-1)) cells.pop()
  return `{@quickref ${cells.join('|')}}`
}

function targetOf(to: Picked['to']): TrpgTarget {
  switch (to.kind) {
    case 'note': return to.heading && to.page ? { kind: 'heading', note: to.note, page: to.page, heading: to.heading } : { kind: 'note', note: to.note, ...(to.page ? { page: to.page } : {}) }
    case 'actor': return { kind: 'person', person: to.actor }
    case 'item': return { kind: 'item', actor: to.actor, item: to.item }
    case 'scene': return to.level ? { kind: 'embedded', scene: to.scene, field: 'levels', id: to.level } : { kind: 'scene', scene: to.scene }
    case 'feature': return { kind: 'feature', layer: to.layer, feature: to.feature }
    case 'embedded': return { kind: 'embedded', scene: to.scene, field: to.field, id: to.id }
    case 'entry': return { kind: 'entry', set: to.set, prop: to.prop, hash: to.hash }
    default: throw new Error('这个写不进正文')
  }
}
/** 一颗名字。label = 显示的字，不给就写它的名字；at = 书里的哪一处（调用方先读好目录）。 */
export function pillOf(p: Picked, label?: string, at: BookSpot | null = null): Pill {
  const t = p.to, shown = label ?? (t.kind === 'note' && t.heading ? t.heading : p.name)
  if (t.kind === 'quick') return { raw: quickTag(t.section, t.chapter, t.index, shown), text: safeLabel(shown) === shown ? null : shown }
  if (t.kind === 'entry' && BOOKS.has(t.prop)) { const raw = bookTag(t.prop, shown, t.hash, at); return { raw, text: safeLabel(shown) === shown ? null : shown } }
  if (t.kind === 'entry') return { raw: linkTag(shown, targetOf(t)), text: safeLabel(shown) === shown ? null : shown }
  return linkPill(shown, targetString(targetOf(t))).attrs as unknown as Pill
}

/** 这颗名字、这张卡片指着的，该去哪儿换：和它同一种的那个界面；null = 没有这种界面（网址、文件、掷的）。 */
export type Seek = 'library' | 'actors' | 'map' | 'notes'
export function seekOf(raw: string): Seek | null {
  const to = pillTarget(raw), t = to ? parseTarget(to) : null
  if (!to) { const tag = tagsOf(raw)[0]?.tag; return tag && (BOOKS.has(tag) || tag === 'quickref') ? 'library' : null }
  if (!t) return null
  const away = extOf(t), kind = away ? parseExt(away)?.kind : t.kind
  switch (kind) {
    case 'entry': return 'library'
    case 'person': case 'actor': return 'actors'
    case 'note': case 'heading': return 'notes'
    case 'scene': case 'feature': case 'embedded': return 'map'
    default: return null
  }
}

// ───── 列成一张表 ─────
export interface RefRow { hash: string; pill: Pill; source: string; item: Row | null }
export interface Col { label: string; of: (r: RefRow) => string }
/** 这一类给哪几列（名字以外）：规则体系登记的；没登记用作者列表页那几列；两样都没有就是来源。“数量”也由登记说了算。 */
export function colsFor(prop: string, spec: SystemNotesSpec | null, list: ListCells | null): Col[] {
  const own = spec?.cardFields[prop] ?? [], nameAt = Math.max(0, list?.columns.findIndex((c) => c.sort === 'name') ?? 0)
  const author = (list?.columns ?? []).flatMap((c, i): Col[] => (i === nameAt || c.sort === 'source' ? [] : [{ label: (c.sort === 'concentration' ? c.title : null) || c.text || c.title || '', of: (r) => { const v = list!.cells[r.hash]?.[i] ?? ''; return c.sort === 'concentration' && v ? '需要' : v } }]))
  const mid = own.length ? own.map((f): Col => ({ label: f.label, of: (r) => fieldOf(r.item, f.field) })) : author.length ? author : [{ label: '来源', of: (r: RefRow) => r.source }]
  return [...mid, ...(spec?.countFor.includes(prop) ? [{ label: '数量', of: () => '1' }] : [])]
}
const NAME = /^(名字|名称|名)$/
/** 往已有的表里加几行时，每一列填什么：按表头的字对，对不上的空着；'name' = 这一格放名字。 */
export function fitCols(heads: readonly string[], cols: readonly Col[], rolls: boolean): Array<Col | 'name' | null> {
  const at = heads.findIndex((h) => NAME.test(h.trim())), name = at >= 0 ? at : rolls && heads.length > 1 ? 1 : 0, all = [...cols, { label: '来源', of: (r: RefRow) => r.source }]
  return heads.map((h, i) => (i === name ? 'name' : all.find((c) => c.label === h.trim()) ?? null))
}
