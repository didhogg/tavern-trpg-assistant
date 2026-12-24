// 笔记树的整理（P8-5E R2，设计 E02 / E02.2 / E02.3）：位置调整、拆成独立笔记、并入其他笔记、复制。纯函数：入参是地图块（raw），交回新的地图块；一次提交。
//   位置 = 官方 JournalEntry.sort / Folder.sort / JournalEntryPage.sort：同一个文件夹里按 sort 排，调整后把这一组整组重新编号（间隔 100），不碰别的组。
//   搬页、拆分、并入、复制都保留实际有效的访问限制（篇、页、导入原文件里的无权 / 有限都折成明确的秘密标记，不因为换了位置变公开）。
//   页搬走留下的指向（指定页挂接、主笔记槽、图钉、正文链接）一起改号，沿用 movePageIn；并入前先算影响，会让别处看到更多内容就不写。
import { MAP_FLAG } from './data'
import { canMoveFolder, NOTE_FOLDER_TYPE, readNoteFolders, withTop } from './journal'
import { movePageIn } from './note-move'
import { mapLinks } from './note-tags'
import { entryAccess, pageAccess } from './note-visibility'
import { readNoteLinks } from './note-links'

type Row = Record<string, unknown>
const isObject = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const list = (v: unknown): Row[] => (Array.isArray(v) ? v.filter(isObject) : [])
const flagsOf = (o: Row): Row => (isObject(o.flags) && isObject(o.flags[MAP_FLAG]) ? o.flags[MAP_FLAG] as Row : {})
const withFlag = (o: Row, patch: Row): Row => ({ ...o, flags: { ...(isObject(o.flags) ? o.flags : {}), [MAP_FLAG]: { ...flagsOf(o), ...patch } } })
const str = (v: unknown): string => (typeof v === 'string' ? v : '')
const byName = (a: Row, b: Row): number => str(a.name).localeCompare(str(b.name), 'zh')
const sortOf = (o: Row): number => (typeof o.sort === 'number' && Number.isFinite(o.sort) ? o.sort : 0)

/** 把一组兄弟按 order 重新编号（间隔 100）；只改 sort 变了的行。 */
function renumber<T extends Row>(rows: readonly T[], order: readonly string[], idOf: (r: T) => string): T[] {
  const at = new Map(order.map((id, i) => [id, (i + 1) * 100]))
  return rows.map((r) => (at.has(idOf(r)) && sortOf(r) !== at.get(idOf(r)) ? { ...r, sort: at.get(idOf(r)) } : r))
}

/** 一个文件夹（null = 最外层）里现在的笔记顺序（按 sort，同值按名字）。 */
export function noteOrderIn(raw: Row, folder: string | null): string[] {
  const folders = new Set(readNoteFolders(raw.folders).map((f) => f.id))
  const f = folder && folders.has(folder) ? folder : null
  return list(raw.journal).filter((n) => ((str(n.folder) && folders.has(str(n.folder)) ? str(n.folder) : null) === f)).sort((a, b) => sortOf(a) - sortOf(b) || byName(a, b)).map((n) => str(n._id))
}
export function folderOrderIn(raw: Row, parent: string | null): string[] {
  const all = readNoteFolders(raw.folders)
  const ids = new Set(all.map((f) => f.id))
  return all.filter((f) => ((f.parent && ids.has(f.parent) ? f.parent : null) === parent)).sort((a, b) => a.sort - b.sort || a.name.localeCompare(b.name, 'zh')).map((f) => f.id)
}

/** 把一篇笔记放到 folder（null = 最外层）里 before 那篇的前面（before = null = 放最后）。同一个文件夹里调序和换文件夹是同一个动作。 */
export function placeNote(raw: Row, id: string, to: { folder: string | null; before: string | null }): Row {
  const journal = list(raw.journal)
  if (!journal.some((n) => n._id === id)) throw new Error('笔记不存在')
  if (to.folder && !readNoteFolders(raw.folders).some((f) => f.id === to.folder)) throw new Error('文件夹不存在')
  if (to.before === id) return raw
  const sibs = noteOrderIn(raw, to.folder).filter((x) => x !== id)
  const at = to.before ? sibs.indexOf(to.before) : -1
  if (to.before && at < 0) throw new Error('目标位置已经变了，请重试')
  const order = at < 0 ? [...sibs, id] : [...sibs.slice(0, at), id, ...sibs.slice(at)]
  const moved = journal.map((n) => (n._id === id ? withTop({ ...n, folder: to.folder }) : n))
  return { ...raw, journal: renumber(moved, order, (n) => str(n._id)) }
}
/** 文件夹放到 parent 下、before 前面；不能挪到自己或自己的下级里。 */
export function placeFolder(raw: Row, id: string, to: { parent: string | null; before: string | null }): Row {
  const folders = readNoteFolders(raw.folders)
  if (!folders.some((f) => f.id === id)) throw new Error('文件夹不存在')
  if (to.parent && !folders.some((f) => f.id === to.parent)) throw new Error('上级文件夹不存在')
  if (!canMoveFolder(folders, id, to.parent)) throw new Error('不能挪到自己或自己的下级里')
  const sibs = folderOrderIn(raw, to.parent).filter((x) => x !== id)
  const at = to.before ? sibs.indexOf(to.before) : -1
  if (to.before && at < 0) throw new Error('目标位置已经变了，请重试')
  const order = at < 0 ? [...sibs, id] : [...sibs.slice(0, at), id, ...sibs.slice(at)]
  const moved = list(raw.folders).map((f) => (f._id === id && f.type === NOTE_FOLDER_TYPE ? { ...f, folder: to.parent } : f))
  return { ...raw, folders: renumber(moved, order, (f) => str(f._id)) }
}
/** 一篇笔记里页的顺序（按 sort，同值按原先后）。 */
export const pageOrderIn = (note: Row): string[] => list(note.pages).map((p, i) => ({ id: str(p._id), s: sortOf(p), i })).sort((a, b) => a.s - b.s || a.i - b.i).map((x) => x.id)
/** 页在本篇里调到 before 页前面（null = 最后）；页编号不变，指向它的东西不用改。 */
export function placePage(raw: Row, noteId: string, pageId: string, before: string | null): Row {
  const note = list(raw.journal).find((n) => n._id === noteId)
  if (!note) throw new Error('笔记不存在')
  if (!list(note.pages).some((p) => p._id === pageId)) throw new Error('这一页不存在')
  if (before === pageId) return raw
  const sibs = pageOrderIn(note).filter((x) => x !== pageId)
  const at = before ? sibs.indexOf(before) : -1
  if (before && at < 0) throw new Error('目标位置已经变了，请重试')
  const order = at < 0 ? [...sibs, pageId] : [...sibs.slice(0, at), pageId, ...sibs.slice(at)]
  return { ...raw, journal: list(raw.journal).map((n) => (n === note ? withFlag({ ...n, pages: renumber(list(n.pages), order, (p) => str(p._id)) }, { edited: true }) : n)) }
}

/** 一页实际有效的访问限制折成明确的秘密标记（来源未明 / 无权 / 有限 / 页秘密 / 篇秘密 → 秘密页）；公开页原样。复制、拆分、并入共用。 */
export function carryPageAccess(entry: Row, page: Row): Row {
  return pageAccess(entry, page) === 'public' ? page : withFlag(page, { secret: true })
}

// ───── 拆成独立笔记 / 并入其他笔记 / 复制 ─────
/** 把一页拆成一篇独立的新笔记（放在原篇同一个文件夹，名字用页名）：指向这一页的挂接、图钉、正文链接跟着页走（仍指向这一页，只是它现在在新笔记里）。只有一页的笔记不用拆。 */
export function splitPageIn(raw: Row, o: { note: string; page: string; newNote: string; newId: () => string }): { raw: Row; note: string } {
  const src = list(raw.journal).find((n) => n._id === o.note)
  if (!src) throw new Error('笔记不存在')
  const pg = list(src.pages).find((p) => p._id === o.page)
  if (!pg) throw new Error('这一页不存在')
  if (list(src.pages).length <= 1) throw new Error('这篇笔记只有一页，不用拆')
  const fresh: Row = { _id: o.newNote, name: str(pg.name) || '新笔记', folder: src.folder ?? null, sort: sortOf(src) + 1, pages: [], flags: { [MAP_FLAG]: { manual: true, ...(pageAccess(src, pg) === 'public' ? {} : { secret: true }) } } } // 页本身受限：新笔记名字就是页名，连名字一起不给限知看
  const r = movePageIn({ ...raw, journal: [...list(raw.journal), fresh] }, { from: o.note, page: o.page, to: o.newNote, newId: o.newId })
  return { raw: r.raw, note: o.newNote }
}

/** 并入前先算影响：目标篇上有整篇挂接的地方，并入后会多看到被并入的这些页（整篇引用扩大范围）；列出来，调用方据此先不写。 */
export function mergeImpact(raw: Row, from: string, to: string): { expands: Array<{ kind: 'noteLink' | 'scene' | 'native'; holder: string }> } {
  const expands: Array<{ kind: 'noteLink' | 'scene' | 'native'; holder: string }> = []
  for (const l of readNoteLinks(raw.noteLinks)) if (l.note === to && !l.page) expands.push({ kind: 'noteLink', holder: JSON.stringify(l.holder) })
  for (const s of list(raw.scenes)) if (s.journal === to && !s.journalEntryPage) expands.push({ kind: 'scene', holder: `scene:${str(s._id)}` })
  for (const l of list(raw.layers)) for (const f of list(isObject(l.data) ? l.data.features : [])) {
    const refs = isObject(f.properties) ? (Array.isArray(f.properties.note) ? f.properties.note : f.properties.note ? [f.properties.note] : []) : []
    if (refs.includes(to)) expands.push({ kind: 'native', holder: `${str(l.id)}/${str(f.id)}` })
  }
  void from
  return { expands }
}

/**
 * 把 from 的全部页并进 to 作为页（原页编号尽量保留，撞了换新）；指向 from 某一页的东西跟着改号；from 本身留一页空白后删掉。
 * 整篇挂在 from 上的持有者由调用方（store）改挂 to 的这几页，这里只交回「并过去的页编号」。
 */
export function mergeNotesIn(raw: Row, o: { from: string; to: string; newId: () => string }): { raw: Row; moved: string[] } {
  if (o.from === o.to) throw new Error('不能并入自己')
  let cur = raw
  const src = list(cur.journal).find((n) => n._id === o.from)
  if (!src) throw new Error('笔记不存在')
  const moved: string[] = []
  for (const id of pageOrderIn(src)) {
    const r = movePageIn(cur, { from: o.from, page: id, to: o.to, newId: o.newId })
    cur = r.raw
    moved.push(r.page)
  }
  return { raw: cur, moved }
}

/** 复制一篇成独立一份：新笔记和页都有新身份；副本内部指向本篇其他页的链接改指副本，指向别处的不变；实际有效的访问限制折成明确的秘密标记。 */
export function duplicateNoteIn(raw: Row, o: { note: string; newNote: string; newId: () => string; suffix?: string }): { raw: Row; pages: Map<string, string> } {
  const src = list(raw.journal).find((n) => n._id === o.note)
  if (!src) throw new Error('笔记不存在')
  const ids = new Map<string, string>()
  for (const p of list(src.pages)) ids.set(str(p._id), o.newId())
  const repoint = (v: unknown): unknown => mapLinks(v, (t) => ((t.kind === 'note' || t.kind === 'heading') && t.note === o.note ? { ...t, note: o.newNote, ...(t.page && ids.has(t.page) ? { page: ids.get(t.page)! } : {}) } : undefined))
  const entryOk = entryAccess(src) === 'public'
  const { ownershipRaw: _r, ...keep } = flagsOf(src)
  void _r
  const pages = list(src.pages).map((p) => {
    const c = carryPageAccess(src, structuredClone(p))
    const f = flagsOf(c)
    return { ...c, _id: ids.get(str(p._id)), ...(f.entries !== undefined ? { flags: { ...(isObject(c.flags) ? c.flags : {}), [MAP_FLAG]: { ...f, entries: repoint(f.entries) } } } : {}) }
  })
  const copy: Row = {
    ...structuredClone(src), _id: o.newNote, name: `${str(src.name)}${o.suffix ?? '（副本）'}`, sort: sortOf(src) + 1, pages,
    flags: { ...(isObject(src.flags) ? structuredClone(src.flags) : {}), [MAP_FLAG]: { ...keep, manual: true, edited: true, ...(entryOk ? {} : { secret: true }), pinned: undefined } },
  }
  delete (copy as { ownership?: unknown }).ownership
  return { raw: { ...raw, journal: [...list(raw.journal), copy] }, pages: ids }
}
/** 复制一页（放在本篇最后，新页编号）：页内容原样，实际有效的访问限制折成明确的秘密标记。 */
export function duplicatePageIn(raw: Row, o: { note: string; page: string; newId: () => string }): { raw: Row; page: string } {
  const note = list(raw.journal).find((n) => n._id === o.note)
  const pg = note ? list(note.pages).find((p) => p._id === o.page) : undefined
  if (!note || !pg) throw new Error('这一页不存在')
  const id = o.newId()
  const sort = Math.max(0, ...list(note.pages).map(sortOf)) + 100
  const copy = { ...carryPageAccess(note, structuredClone(pg)), _id: id, name: `${str(pg.name)}（副本）`, sort }
  return { raw: { ...raw, journal: list(raw.journal).map((n) => (n === note ? withFlag({ ...n, pages: [...list(n.pages), copy] }, { edited: true }) : n)) }, page: id }
}
