// 东西被删了以后（驾驶员 2026-12-25 定）：关联两头都断开，笔记挂接去掉；要求「上面的笔记也删」时，只删没放在别处的；表没了，笔记里放着它的那一块、别的表指着它的列一起去掉。
//   纯函数：收删之前、删之后的地图块。每条删除路径都走这里，不各写各的。
//   认「没了」只看两份存档：之前还在、之后不在。以前就已经不在的那些行原样留着；换文件没对上的不是删除，不走这里。
//   交回 patch 就能只把动过的几处还回去（撤销）；整份快照撤销的地方用不着它。
import { presentRef } from './content/legacy-objects'
import { MAP_FLAG } from './data'
import { noteRefs } from './journal'
import { readNoteLinks } from './note-links'
import { dropBlocks, tableBlocksIn } from './note-table'
import { aliveIn, countRels, cutRels, putBackRows, undoRel, type RelPatch } from './rel-edit'
import { refKey, wholeOf, type HolderRef, type TargetRef } from './refs'
import { DELETED, parseEditKey, tableRefsOf, useKeyOf } from './sources/records'
import type { SourceUse } from './sources/types'
import { sourceLayerId } from './content/views'
import { useShowsEditItem } from './content/source-split'
import { putRawFeature, rawFeature } from './content/write'

type Row = Record<string, unknown>
const isObject = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : [])
const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b)
/** 来源记录照存档原样读：有一格读不懂也不跳过，删除不能漏。 */
const sourcesOf = (map: Row): Array<{ id: string; uses: SourceUse[]; edits: Record<string, Row> }> => list(map.sources).flatMap((s) => (isObject(s) && typeof s.id === 'string' ? [{ id: s.id, uses: list(s.uses).filter(isObject) as unknown as SourceUse[], edits: Object.fromEntries(Object.entries(isObject(s.edits) ? s.edits : {}).filter((x): x is [string, Row] => isObject(x[1]))) }] : []))
export type Dead = (r: TargetRef) => boolean

/** 一篇笔记动了什么；after = null 是整篇删了。at = 原来排第几。 */
interface NoteSlot { id: string; at: number; before: Row; after: Row | null }
export interface CutPatch { rel: RelPatch['rel']; cells: RelPatch['cells']; links: { before: unknown; after: unknown } | null; notes: NoteSlot[] }

/** 之前还在、之后没了的（人物、物品不归地图管，由调用方给 also）。 */
export function deadBetween(before: Row, next: Row, also: readonly TargetRef[] = []): Dead {
  const was = aliveIn(before), now = aliveIn(next), said = new Set(also.map(refKey)), people = new Set(also.flatMap((r) => (r.kind === 'actor' ? [r.actor] : []))), memo = new Map<string, boolean>()
  return (asked) => {
    const r = presentRef(before, asked), k = refKey(r), hit = memo.get(k)
    if (hit !== undefined) return hit
    const v = said.has(k) || (r.kind === 'item' && people.has(r.actor)) || ((r.kind === 'scene' || r.kind === 'embedded' || r.kind === 'feature') && was(r) && !now(r))
    memo.set(k, v)
    return v
  }
}

// ───── 上面的笔记 ─────
/** 哪篇（哪一页）挂在谁上面；整篇 = 没有 page。 */
interface Hold { note: string; page: string | null; holder: HolderRef }
function holdsOf(map: Row): Hold[] {
  const out: Hold[] = [], add = (holder: HolderRef, v: unknown, page: unknown = null): void => { for (const note of noteRefs(v)) out.push({ note, page: typeof page === 'string' && page ? page : null, holder }) }
  for (const s of list(map.scenes)) if (isObject(s)) {
    add({ kind: 'scene', scene: String(s._id) }, s.journal, s.journalEntryPage)
    for (const p of list(s.notes)) if (isObject(p)) add({ kind: 'embedded', scene: String(s._id), field: 'notes', id: String(p._id) }, p.entryId, p.pageId)
  }
  for (const l of list(map.layers)) if (isObject(l) && isObject(l.data)) for (const f of list(l.data.features)) if (isObject(f) && isObject(f.properties)) add({ kind: 'feature', layer: String(l.id), feature: String(f.id) }, f.properties.note)
  for (const s of sourcesOf(map)) for (const [k, e] of Object.entries(s.edits)) {
    const at = !e[DELETED] && isObject(e.properties) && noteRefs(e.properties.note).length ? parseEditKey(k) : null
    if (at) for (const u of s.uses) if ((u.as === 'data' || u.as === 'table') && useShowsEditItem(u, at.item)) add({ kind: 'feature', layer: sourceLayerId(s.id, useKeyOf(u), at.item), feature: at.id }, (e.properties as Row).note)
  }
  for (const l of readNoteLinks(map.noteLinks)) out.push({ note: l.note, page: l.page ?? null, holder: l.holder })
  return out
}
export interface HeldNote { note: string; page: string | null; name: string; /** 还放在别处：不会跟着删。 */ elsewhere: boolean }
/** 挂在这几样上面的笔记，一篇一行（挂了整篇的不再逐页列）。 */
export function notesOn(map: Row, dead: Dead): HeldNote[] {
  const holds = holdsOf(map), alive = aliveIn(map), byNote = new Map<string, Hold[]>(), mine: Hold[] = []
  for (const h of holds) {
    const bucket = byNote.get(h.note)
    if (bucket) bucket.push(h); else byNote.set(h.note, [h])
    if (dead(h.holder)) mine.push(h)
  }
  const whole = new Set(mine.filter((h) => !h.page).map((h) => h.note)), journal = new Map(list(map.journal).flatMap((j) => (isObject(j) ? [[String(j._id), j] as const] : []))), out = new Map<string, HeldNote>()
  for (const { note, page } of mine) {
    const j = journal.get(note), one = page && !whole.has(note) ? page : null, k = `${note}/${one ?? ''}`
    if (!j || out.has(k)) continue
    const p = one ? list(j.pages).find((x) => isObject(x) && x._id === one) as Row | undefined : undefined
    if (one && !p) continue
    out.set(k, { note, page: one, name: String(p?.name || j.name || ''), elsewhere: (byNote.get(note) ?? []).some((h) => (!one || !h.page || h.page === one) && !dead(h.holder) && alive(h.holder)) })
  }
  return [...out.values()]
}

// ───── 断开 ─────
/** 来源里的对象删了只是打个记号，它自己格子里写着的关联、笔记还在：一起去掉，免得以后还原冒出半条。交回动过的那几格。 */
function emptyDeleted(map: Row, dead: Dead): { map: Row; cells: RelPatch['cells'] } {
  let out = map
  const cells: RelPatch['cells'] = []
  for (const s of sourcesOf(map)) for (const [k, e] of Object.entries(s.edits)) {
    const at = e[DELETED] && isObject(e.properties) && ('note' in e.properties || 'relatedPlaces' in e.properties) ? parseEditKey(k) : null
    const holder = at && s.uses.filter((u) => useShowsEditItem(u, at.item)).map((u): HolderRef => ({ kind: 'feature', layer: sourceLayerId(s.id, useKeyOf(u), at.item), feature: at.id })).find(dead)
    if (!at || holder?.kind !== 'feature') continue
    const { note: _n, relatedPlaces: _r, ...props } = e.properties as Row, { properties: _p, ...rest } = e as Row, before = rawFeature(out, holder.layer, at.id)
    out = putRawFeature(out, holder.layer, at.id, { ...before, $edit: { ...rest, ...(Object.keys(props).length ? { properties: props } : {}) } })
    cells.push({ holder, raw: { before, after: rawFeature(out, holder.layer, at.id) }, fields: {} })
  }
  return { map: out, cells }
}
/** next 里把 dead 说的这几样断干净。before = 删之前那份（东西自己格子里挂着的笔记只有它还有）。withNotes = 上面的笔记也删。 */
export function cutDead(before: Row, next: Row, dead: Dead, opts: { withNotes?: boolean } = {}): { map: Row; patch: CutPatch | null } {
  const own = emptyDeleted(next, dead), r = cutRels(own.map, dead), rows = list(r.map.noteLinks), left = rows.filter((x) => { const h = readNoteLinks([x])[0]; return !h || !dead(wholeOf(h.holder)) })
  let map = left.length < rows.length ? { ...r.map, noteLinks: left } : r.map
  const notes: NoteSlot[] = []
  if (opts.withNotes) {
    const go = new Map<string, Set<string> | null>()
    for (const n of notesOn(before, dead)) if (!n.elsewhere) go.set(n.note, n.page ? (go.get(n.note) ?? new Set()).add(n.page) : null)
    const journal = list(map.journal).flatMap((j, at): unknown[] => {
      const id = isObject(j) ? String(j._id) : ''
      if (!go.has(id)) return [j]
      const pages = go.get(id), stay = pages ? list((j as Row).pages).filter((p) => !(isObject(p) && pages.has(String(p._id)))) : [], after = stay.length ? { ...(j as Row), pages: stay } : null
      notes.push({ id, at, before: j as Row, after })
      return after ? [after] : []
    })
    if (notes.length) map = { ...map, journal }
  }
  const patch: CutPatch = { rel: r.rel, cells: [...own.cells, ...r.cells], links: left.length < rows.length ? { before: next.noteLinks, after: left } : null, notes }
  return { map, patch: patch.rel || patch.cells.length || patch.links || patch.notes.length ? patch : null }
}
/** 还回去（撤销）/ 再断一次（重做）：只动这一次动过的几处，期间别处的改动留着。 */
export function swapCut(map: Row, p: CutPatch, dir: 'before' | 'after'): Row {
  const turn = <T extends { before: unknown; after: unknown }>(s: T): T => (dir === 'before' ? s : { ...s, before: s.after, after: s.before })
  let out = undoRel(map, { rel: p.rel && turn(p.rel), cells: p.cells.map((c) => ({ ...c, raw: turn(c.raw), fields: Object.fromEntries(Object.entries(c.fields).map(([k, s]) => [k, turn(s)])) })) })
  if (p.links) out = { ...out, noteLinks: putBackRows(out.noteLinks, turn(p.links).after, turn(p.links).before) ?? [] }
  if (!p.notes.length) return out
  const journal = [...list(out.journal)]
  for (const s of p.notes) {
    const { before: to, after: from } = turn(s as { before: Row | null; after: Row | null }), i = journal.findIndex((j) => isObject(j) && j._id === s.id)
    if (i < 0) { if (to) journal.splice(Math.min(s.at, journal.length), 0, to) }
    else if (!to) journal.splice(i, 1)
    else if (same(journal[i], from)) journal[i] = to
    else { // 期间又改过这一本：只补回（拿掉）这几页，别的照现在的
      const had = new Set(list(from?.pages).map((x) => String((x as Row)._id))), want = new Set(list(to.pages).map((x) => String((x as Row)._id))), now = journal[i] as Row, pages = list(now.pages).filter((x) => !had.has(String((x as Row)._id)) || want.has(String((x as Row)._id)))
      journal[i] = { ...now, pages: [...pages, ...list(to.pages).filter((x) => !had.has(String((x as Row)._id)) && !pages.some((y) => (y as Row)._id === (x as Row)._id))] }
    }
  }
  return { ...out, journal }
}

// ───── 表没了 ─────
/** 之前有、之后整条没了的来源。 */
const goneSources = (before: Row, next: Row): Set<string> => { const now = new Set(sourcesOf(next).map((s) => s.id)); return new Set(sourcesOf(before).map((s) => s.id).filter((id) => !now.has(id))) }
const entriesOf = (p: Row): unknown => (isObject(p.flags) && isObject(p.flags[MAP_FLAG]) ? (p.flags[MAP_FLAG] as Row).entries : undefined)
/** 笔记里放着这些表的那一块、别的表指着它们的列去掉；别的一个字不动。 */
function dropTables(map: Row, gone: ReadonlySet<string>): Row {
  if (!gone.size) return map
  let out = map
  if (list(map.journal).some((j) => isObject(j) && list(j.pages).some((p) => isObject(p) && tableBlocksIn(entriesOf(p)).some((b) => gone.has(b.source))))) {
    out = { ...out, journal: list(map.journal).map((j) => {
      if (!isObject(j)) return j
      const pages = list(j.pages).map((p) => { const e = isObject(p) ? entriesOf(p) : undefined, n = dropBlocks(e, gone); return n === e ? p : { ...(p as Row), flags: { ...((p as Row).flags as Row), [MAP_FLAG]: { ...(((p as Row).flags as Row)[MAP_FLAG] as Row), entries: n } } } })
      return pages.some((p, i) => p !== list(j.pages)[i]) ? { ...j, pages } : j
    }) }
  }
  const sources = list(map.sources).map((x) => {
    if (!isObject(x) || !isObject(x.view)) return x
    let view: Row | null = null
    for (const item of Object.keys(x.view)) {
      const refs = tableRefsOf(x as never, item), left = refs.filter((r) => !gone.has(r.to.source))
      if (left.length === refs.length) continue
      const { refs: _r, ...own } = x.view[item] as Row
      view ??= { ...x.view }
      if (left.length || Object.keys(own).length) view[item] = { ...own, ...(left.length ? { refs: left } : {}) }; else delete view[item]
    }
    return view ? { ...x, view } : x
  })
  return sources.some((s, i) => s !== list(map.sources)[i]) ? { ...out, sources } : out
}

/** 删图、删地图集、删文件、彻底删一层：做完以后收拾一遍。 */
export function settleGone(before: unknown, next: Row, opts: { withNotes?: boolean } = {}): Row {
  const was = isObject(before) ? before : {}
  return dropTables(cutDead(was, next, deadBetween(was, next), opts).map, goneSources(was, next))
}

// ───── 删之前会影响什么 ─────
export interface Loss {
  /** 断开几条关联。 */
  rels: number
  /** 上面的笔记；其中 elsewhere 的还放在别处，不会跟着删。 */
  notes: HeldNote[]
  /** 会跟着没有的来源（里面的表、地点由 store 数）。 */
  sources: string[]
  /** 跟着没有的来源里，有几份是模组包的其余资料。 */
  extras: number
  /** 哪几篇笔记里放着这些表。 */
  tableNotes: Array<{ note: string; name: string; page: string }>
}
/** 会断开、会删掉的东西的原样内容（预览给用户看过的，和确认时比对）：断开的行、写在自己格子里的、能删的笔记全文、还挂在哪。 */
export function lossFacts(before: Row, next: Row): unknown {
  const dead = deadBetween(before, next), p = cutDead(before, next, dead, { withNotes: true }).patch
  const off = (s: { before: unknown; after: unknown } | null | undefined): unknown[] => { const left = new Set(list(s?.after).map((x) => JSON.stringify(x))); return list(s?.before).filter((x) => !left.has(JSON.stringify(x))) }
  return [off(p?.rel), off(p?.links), (p?.cells ?? []).map((c) => [c.holder, Object.keys(c.fields).length ? c.fields : c.raw.before]), notesOn(before, dead), (p?.notes ?? []).map((n) => n.before)]
}
export function lossOf(before: unknown, next: unknown, also: readonly TargetRef[] = []): Loss {
  const was = isObject(before) ? before : {}, now = isObject(next) ? next : {}, dead = deadBetween(was, now, also), gone = goneSources(was, now)
  return {
    rels: countRels(was, dead), notes: notesOn(was, dead), sources: [...gone],
    extras: list(was.sources).filter((s) => isObject(s) && gone.has(String(s.id)) && list(s.uses).some((u) => isObject(u) && u.as === 'pack')).length,
    tableNotes: list(was.journal).flatMap((j) => (isObject(j) ? list(j.pages).flatMap((p) => (isObject(p) && tableBlocksIn(entriesOf(p)).some((b) => gone.has(b.source)) ? [{ note: String(j._id), name: String(p.name || j.name || ''), page: String(p._id) }] : [])) : [])),
  }
}
