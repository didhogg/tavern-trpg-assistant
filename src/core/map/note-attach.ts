// 把一篇笔记（整篇或指定页）挂到一个持有者上 / 解除（P8-5E E1，规划 §1.2）：纯函数，输入原样地图块，交回新地图块，由调用方一次提交。
//   一条关系只有一个写入位置：
//     要素（含来源对象）整篇   → 原生槽 properties.note（来源对象走来源修改，content/write.setFeatureProps）
//     地图整篇 / 一页          → Scene.journal（+ journalEntryPage），主槽被另一篇占着或要挂多页时才用扩展
//     其余（指定页、人物、物品、条目、图块…、地图的追加笔记） → map.noteLinks[]
//   换范围是一次明确的替换：旧位置同次清掉，不会两处都有，也不会解除后旧关系复活。
//   用到临时页号（#序号）时，在同一次提交里先给原页补真编号、更新旧指向（journal.stabilizePages）。
import { legacyHasNote, legacyRefsOf, presentRef } from './content/legacy-objects'
import { setFeatureProps } from './content/write'
import { parseSourceLayerId } from './content/views'
import { editKey } from './sources/records'
import { noteRefs, pageIdsOf, stabilizePages } from './journal'
import { readNoteLinks, setScope } from './note-links'
import { pageOrderIn } from './note-order'
import { refKey, type HolderRef } from './refs'

type Row = Record<string, unknown>
const isObject = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const list = (v: unknown): Row[] => (Array.isArray(v) ? v.filter(isObject) as Row[] : [])

export interface AttachDeps {
  newId: () => string
  /** 要素（含来源对象）原生槽里现在挂着的笔记编号：来源对象的值在内容读取里，不在原样地图块里，所以由调用方读。 */
  nativeNotes: (holder: Extract<HolderRef, { kind: 'feature' }>) => string[]
  /** 调用方当时看到的这篇笔记各页编号（含 #序号）：补号前用它核对原页没变。不给 = 现在的。 */
  expectPages?: readonly string[]
}
export type Scope = 'whole' | readonly string[] | null
/** 一个东西上的一篇：整篇（page = null）或其中一页。 */
export interface HeldRow { note: string; page: string | null }
const sameRows = (a: readonly HeldRow[], b: readonly HeldRow[]): boolean => a.length === b.length && a.every((x, i) => x.note === b[i]!.note && x.page === b[i]!.page)

/** 要素原生那格现在写着哪几篇：先看交进来的地图块（同一次提交里前一步刚改过的也认），块里没有再问调用方。 */
function nativeNow(block: Row, h: Extract<HolderRef, { kind: 'feature' }>, deps: AttachDeps): string[] {
  const src = parseSourceLayerId(h.layer)
  if (src) {
    const s = list(block.sources).find((x) => x.id === src.source), e = s && isObject(s.edits) ? s.edits[editKey(src.item, h.feature)] : null, p = isObject(e) && isObject(e.properties) ? e.properties : null
    if (p && 'note' in p) return noteRefs(p.note)
    if (p && '-=note' in p) return []
  } else {
    const l = list(block.layers).find((x) => x.id === h.layer), f = l && isObject(l.data) ? list(l.data.features).find((x) => String(x.id) === h.feature) : null
    if (f) return noteRefs(isObject(f.properties) ? f.properties.note : null)
  }
  return deps.nativeNotes(h)
}

/** 旧数据层那一件的键和它现在的场景对象是同一个持有者。 */
const ownerOf = (block: Row, holder: HolderRef): HolderRef => presentRef(block, holder) as HolderRef

/** 挂上 / 换范围 / 解除。原来就在这个东西上的，换了范围还在原来的位置；新挂的在最后。 */
export function setHolderScope(block: Row, given: HolderRef, note: string, scope: Scope, deps: AttachDeps): Row {
  const holder = ownerOf(block, given)
  const was = rowsOf(block, holder, holder.kind === 'feature' ? nativeNow(block, holder, deps) : []), next = writeScope(block, holder, note, scope, deps)
  const i = was.findIndex((r) => r.note === note)
  if (i < 0 || scope === null) return next
  const now = rowsOf(next, holder, holder.kind === 'feature' ? nativeNow(next, holder, deps) : []), rest = was.filter((r) => r.note !== note), at = was.slice(0, i).filter((r) => r.note !== note).length
  const want = [...rest.slice(0, at), ...now.filter((r) => r.note === note), ...rest.slice(at)]
  return sameRows(now, want) ? next : writeRows(next, holder, want)
}
function writeScope(block: Row, holder: HolderRef, note: string, scope: Scope, deps: AttachDeps): Row {
  const target = list(block.journal).find((n) => n._id === note)
  if (scope !== null && !target) throw new Error('笔记不存在')
  let journal: unknown[] = Array.isArray(block.journal) ? block.journal : []
  let pages: readonly string[] | null = scope === 'whole' || scope === null ? null : scope
  // 指定页里有临时页号：同一次提交里补真编号
  if (pages?.some((p) => p.startsWith('#'))) {
    const r = stabilizePages(journal, note, deps.expectPages ?? pageIdsOf(target), deps.newId)
    journal = r.journal
    pages = pages.map((p) => r.map[p] ?? p)
  }
  if (pages) {
    const have = new Set(pageIdsOf((journal as Row[]).find((n) => n._id === note)))
    const missing = pages.filter((p) => !have.has(p))
    if (missing.length) throw new Error('指定的页已经不在这篇笔记里了')
    scope = pages.length ? pages : null // 补号之后用真编号
  }
  let next: Row = { ...block, journal }
  const wholeNative = scope === 'whole'
  let links = readNoteLinks(block.noteLinks)
  const moveLinks = (s: Scope): void => { links = setScope(links, holder, note, s === null ? null : s === 'whole' ? 'whole' : s) }

  switch (holder.kind) {
    case 'feature': {
      const now = nativeNow(next, holder, deps)
      const has = now.includes(note)
      // 这个东西上的几篇排过先后、整组记在扩展里：新挂的接在最后，不回到原生那格（那格总排在最前）
      const inGroup = links.some((l) => l.note !== note && !l.page && refKey(l.holder) === refKey(holder))
      if (wholeNative && inGroup && !has) moveLinks('whole')
      else if (wholeNative) { if (!has) next = setFeatureProps(next, holder.layer, [holder.feature], { note: [...now, note] }); moveLinks(null) }
      else { if (has) { const rest = now.filter((x) => x !== note); next = setFeatureProps(next, holder.layer, [holder.feature], { note: rest.length ? rest : undefined }) }; moveLinks(scope) }
      break
    }
    case 'scene': {
      const scenes = list(next.scenes)
      const s = scenes.find((x) => x._id === holder.scene)
      if (!s) throw new Error('这张地图已经不在了')
      const main = typeof s.journal === 'string' && s.journal ? s.journal : null
      const single = pages && pages.length === 1 ? pages[0]! : null
      const wantNative = (wholeNative || single) && (main === null || main === note)
      const patch = (j: string | null, p: string | null): Row[] => scenes.map((x) => (x === s ? { ...x, journal: j, journalEntryPage: p } : x))
      if (wantNative) { next = { ...next, scenes: patch(note, wholeNative ? null : single) }; moveLinks(null) }
      else {
        if (main === note) next = { ...next, scenes: patch(null, null) }
        moveLinks(scope)
      }
      break
    }
    default: moveLinks(scope)
  }
  return links.length || Array.isArray(block.noteLinks) ? { ...next, noteLinks: links } : next
}

/** 扩展挂接按持有者分好组（同一份数组只分一次）：几千篇笔记逐个东西问也不用每次从头扫。 */
const grouped = new WeakMap<object, Map<string, ReturnType<typeof readNoteLinks>>>()
function linksOf(v: unknown): Map<string, ReturnType<typeof readNoteLinks>> {
  if (!Array.isArray(v)) return new Map()
  let m = grouped.get(v)
  if (!m) { m = new Map(); for (const l of readNoteLinks(v)) { const k = refKey(l.holder), a = m.get(k); if (a) a.push(l); else m.set(k, [l]) } grouped.set(v, m) }
  return m
}
/** 一个东西上的几篇，一行一篇，照存着的先后；整篇放着的不再另列它的页。 */
function rowsOf(block: Row, holder: HolderRef, native: readonly string[]): HeldRow[] {
  const all: HeldRow[] = native.map((note) => ({ note, page: null }))
  if (holder.kind === 'scene') {
    const s = list(block.scenes).find((x) => x._id === holder.scene)
    if (s && typeof s.journal === 'string' && s.journal) all.push({ note: s.journal, page: typeof s.journalEntryPage === 'string' && s.journalEntryPage ? s.journalEntryPage : null })
  }
  for (const h of [holder, ...legacyRefsOf(block.sources, holder)]) for (const l of linksOf(block.noteLinks).get(refKey(h)) ?? []) all.push({ note: l.note, page: l.page ?? null })
  const whole = new Set(all.filter((r) => r.page === null).map((r) => r.note)), seen = new Set<string>()
  return all.flatMap((r) => { const row = whole.has(r.note) ? { note: r.note, page: null } : r, k = `${row.note}|${row.page ?? ''}`; if (seen.has(k)) return []; seen.add(k); return [row] })
}
export const heldRows = (block: Row, given: HolderRef, nativeNotes: AttachDeps['nativeNotes']): HeldRow[] => {
  const holder = ownerOf(block, given)
  return rowsOf(block, holder, holder.kind === 'feature' ? nativeNotes(holder) : legacyRefsOf(block.sources, holder).flatMap((old) => nativeNotes(old)))
}
/** 一个持有者现在挂着哪些笔记（原生槽 + 扩展合并读取）：整篇 / 指定页。 */
export function heldBy(block: Row, holder: HolderRef, nativeNotes: AttachDeps['nativeNotes']): Array<{ note: string; scope: 'whole' | string[] }> {
  const out = new Map<string, 'whole' | string[]>()
  for (const r of heldRows(block, holder, nativeNotes)) out.set(r.note, r.page === null ? 'whole' : [...((out.get(r.note) as string[] | undefined) ?? []), r.page])
  return [...out].map(([note, scope]) => ({ note, scope }))
}

/** 照这个先后写回。地图：第一篇就是主笔记。要素：整篇的写原生那格；中间夹着指定页、后面又有整篇的，整组写进扩展，原生那格清空。 */
function writeRows(block: Row, holder: HolderRef, rows: readonly HeldRow[]): Row {
  let next = block, links = rows
  if (holder.kind === 'feature') {
    const k = rows.findIndex((r) => r.page !== null), lead = k < 0 ? rows.length : k, mixed = rows.slice(lead).some((r) => r.page === null), native = mixed ? [] : rows.slice(0, lead)
    links = mixed ? rows : rows.slice(lead)
    next = setFeatureProps(next, holder.layer, [holder.feature], { note: native.length ? native.map((r) => r.note) : undefined })
  } else if (holder.kind === 'scene') {
    next = { ...next, scenes: list(next.scenes).map((s) => (s._id === holder.scene ? { ...s, journal: rows[0]?.note ?? null, journalEntryPage: rows[0]?.page ?? null } : s)) }
    links = rows.slice(1)
  }
  // 这件东西在旧数据层那一件上直接写着的笔记，一起清掉（现在的先后都记在 noteLinks）
  for (const old of legacyRefsOf(next.sources, holder)) if (legacyHasNote(next.sources, old)) next = setFeatureProps(next, old.layer, [old.feature], { note: undefined })
  const hk = refKey(holder), all = [...readNoteLinks(next.noteLinks).filter((l) => refKey(presentRef(next, l.holder) as HolderRef) !== hk), ...links.map((r) => ({ holder, note: r.note, ...(r.page ? { page: r.page } : {}) }))]
  return all.length || Array.isArray(next.noteLinks) ? { ...next, noteLinks: all } : next
}
/**
 * 同一个东西上的几篇排先后。order = 看得见的那几篇的新先后；没写到的（限知下看不见的）留在原来的位置。
 * 整本放着的日志，order 里写它的页就当成一篇篇排；排完还挨在一起、先后也没变的，仍旧记成整本。
 */
export function orderHeld(block: Row, given: HolderRef, order: readonly HeldRow[], deps: AttachDeps): Row {
  const holder = ownerOf(block, given)
  const key = (r: HeldRow): string => `${r.note}|${r.page ?? ''}`, split = new Set(order.filter((r) => r.page !== null).map((r) => r.note)), pages = (note: string): string[] => { const n = list(block.journal).find((x) => x._id === note); return n ? pageOrderIn(n) : [] }
  const now = rowsOf(block, holder, holder.kind === 'feature' ? nativeNow(block, holder, deps) : []), open = now.flatMap((r) => (r.page === null && split.has(r.note) ? pages(r.note).map((page) => ({ note: r.note, page })) : [r]))
  const have = new Set(open.map(key)), want = new Set(order.map(key))
  if (want.size !== order.length || order.some((r) => !have.has(key(r)))) throw new Error('这里的笔记刚刚变了，请再拖一次')
  const queue = [...order], rows = open.map((r) => (want.has(key(r)) ? queue.shift()! : r)), whole = new Set(now.filter((r) => r.page === null).map((r) => r.note)), out: HeldRow[] = []
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i]!, all = r.page !== null && whole.has(r.note) ? pages(r.note) : []
    if (all.length && sameRows(rows.slice(i, i + all.length), all.map((page) => ({ note: r.note, page })))) { out.push({ note: r.note, page: null }); i += all.length - 1 } else out.push(r)
  }
  return sameRows(out, now) ? block : writeRows(block, holder, out)
}

/** 一本整本放着的，摊开成一篇篇；只有一页的不动。 */
export function unitsOf(block: Row, rows: readonly HeldRow[]): HeldRow[] {
  return rows.flatMap((r) => { const n = r.page === null ? list(block.journal).find((x) => x._id === r.note) : undefined, l = n ? pageOrderIn(n) : []; return l.length > 1 ? l.map((page) => ({ note: r.note, page })) : [r] })
}
/**
 * 一篇（整篇 page = null，或好几页的日志里的一页）放到一个东西上（on），或从它上面拿下来；别的几篇和先后不动。
 * 整本放着的只拿掉其中一篇：换成其余几页，日志本身不变（稿 §9.1）。放上去的排在最后；before = 排在哪一篇前面。
 */
export function withUnit(block: Row, given: HolderRef, u: HeldRow, on: boolean, deps: AttachDeps, before: HeldRow | null = null): Row {
  const holder = ownerOf(block, given), note = list(block.journal).find((n) => n._id === u.note)
  if (on && !note) throw new Error('笔记不存在')
  if (on && holder.kind === 'scene' && !list(block.scenes).some((s) => s._id === holder.scene)) throw new Error('这张地图已经不在了')
  let next = block, unit = u
  if (u.page?.startsWith('#')) { const r = stabilizePages(block.journal, u.note, pageIdsOf(note), deps.newId); next = { ...block, journal: r.journal }; unit = { note: u.note, page: r.map[u.page] ?? u.page } }
  if (on && unit.page !== null && !pageIdsOf(list(next.journal).find((n) => n._id === u.note)).includes(unit.page)) throw new Error('这一篇已经不在这本日志里了')
  const same = (a: HeldRow, b: HeldRow): boolean => a.note === b.note && a.page === b.page
  const now = rowsOf(next, holder, holder.kind === 'feature' ? nativeNow(next, holder, deps) : []), whole = now.some((r) => r.note === unit.note && r.page === null)
  if (on ? whole || now.some((r) => same(r, unit)) : !whole && !now.some((r) => same(r, unit) || (unit.page === null && r.note === unit.note))) return next
  let rows: HeldRow[]
  if (on) {
    rows = [...now.filter((r) => unit.page !== null || r.note !== unit.note), unit]
    if (before) { const open = unitsOf(next, rows).filter((r) => !same(r, unit)), at = open.findIndex((r) => same(r, before)); if (at >= 0) rows = [...open.slice(0, at), unit, ...open.slice(at)] }
  } else rows = now.flatMap((r) => (r.note !== unit.note ? [r] : unit.page === null ? [] : unitsOf(next, [r]).filter((x) => !same(x, unit))))
  return writeRows(next, holder, rows)
}
