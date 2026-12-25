// 左栏【笔记】里的先后、换文件夹、复制。纯函数：入参是地图块（raw），交回新的地图块；一次提交。
//   位置 = 官方 JournalEntry.sort / Folder.sort / JournalEntryPage.sort：同一层里按 sort 排，调整后把这一层整组重新编号（间隔 100），不碰别的层。
//   文件夹和好几页的日志在左栏里都是「文件夹」，排在一起；单篇的另排。
import { MAP_FLAG } from './data'
import { canMoveFolder, NOTE_FOLDER_TYPE, readNoteFolders, withTop } from './journal'
import { headBoxes } from './note-kids'
import { mapLinks } from './note-tags'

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

/** 好几页的日志：左栏里是一个文件夹，和文件夹排在一起，不和单篇排。 */
const isBookRow = (n: Row): boolean => list(n.pages).length > 1
/** 一个文件夹（null = 最外层）里现在的单篇笔记顺序（按 sort，同值按名字）；好几页的日志不在里面。 */
export function noteOrderIn(raw: Row, folder: string | null): string[] {
  const folders = new Set(readNoteFolders(raw.folders).map((f) => f.id)), boxes = headBoxes(raw)
  const f = folder && folders.has(folder) ? folder : null
  // 带下级的一篇按装它的那个文件夹算：放在哪、排第几
  return list(raw.journal).filter((n) => !isBookRow(n)).map((n) => { const box = boxes.get(str(n._id)), at = box ?? n; return { n, home: str(at.folder) && folders.has(str(at.folder)) ? str(at.folder) : null, sort: sortOf(at) } })
    .filter((x) => x.home === f).sort((a, b) => a.sort - b.sort || byName(a.n, b.n)).map((x) => str(x.n._id))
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
  const boxes = headBoxes(raw), own = boxes.get(id)
  if (own && to.folder && !canMoveFolder(readNoteFolders(raw.folders), str(own._id), to.folder)) throw new Error('不能放进自己的下级里')
  const moved = journal.map((n) => (n._id === id && !own ? withTop({ ...n, folder: to.folder }) : n))
  // 名次按整层算（带下级的占一个名次，写在它的文件夹上）
  const next: Row = { ...raw, journal: renumber(moved, order, (n) => (boxes.has(str(n._id)) ? '' : str(n._id))) }
  if (!boxes.size) return next
  const rank = new Map(order.flatMap((x, i) => { const box = boxes.get(x); return box ? [[str(box._id), (i + 1) * 100] as const] : [] }))
  const folders = list(raw.folders).map((f) => {
    const s = rank.get(str(f._id)), here = !!own && str(f._id) === str(own._id)
    return (s === undefined || sortOf(f) === s) && !(here && (str(f.folder) || null) !== to.folder) ? f : { ...f, ...(s === undefined ? {} : { sort: s }), ...(here ? { folder: to.folder } : {}) }
  })
  return { ...next, folders }
}
/** 左栏里的一个「文件夹」：真文件夹，或一本好几页的日志。 */
/** note = 带下级的一篇（id = 笔记编号）：写之前换成装它下级的那个文件夹。 */
export interface BoxRef { kind: 'folder' | 'book' | 'note'; id: string }
/** 一层里的文件夹和好几页的日志，照左栏的先后。 */
export function boxOrderIn(raw: Row, parent: string | null): BoxRef[] {
  const all = readNoteFolders(raw.folders), ids = new Set(all.map((f) => f.id)), home = (v: unknown): string | null => (str(v) && ids.has(str(v)) ? str(v) : null), heads = new Set([...headBoxes(raw).values()].map((f) => str(f._id)))
  return [
    ...all.filter((f) => !heads.has(f.id) && home(f.parent) === parent).map((f) => ({ box: { kind: 'folder' as const, id: f.id }, name: f.name, sort: f.sort })),
    ...list(raw.journal).filter((n) => isBookRow(n) && home(n.folder) === parent).map((n) => ({ box: { kind: 'book' as const, id: str(n._id) }, name: str(n.name), sort: sortOf(n) })),
  ].sort((a, b) => a.sort - b.sort || a.name.localeCompare(b.name, 'zh')).map((x) => x.box)
}
/** 文件夹或好几页的日志放到 parent 下、before 前面（null = 最后）；整层一起重新编号。 */
export function placeBox(raw: Row, box: BoxRef, to: { parent: string | null; before: BoxRef | null }): Row {
  const folders = readNoteFolders(raw.folders), is = (a: BoxRef, b: BoxRef): boolean => a.kind === b.kind && a.id === b.id
  if (!(box.kind === 'folder' ? folders.some((f) => f.id === box.id) : list(raw.journal).some((n) => n._id === box.id))) throw new Error('文件夹不存在')
  if (to.parent && !folders.some((f) => f.id === to.parent)) throw new Error('上级文件夹不存在')
  if (box.kind === 'folder' && !canMoveFolder(folders, box.id, to.parent)) throw new Error('不能放进自己里面')
  if (to.before && is(to.before, box)) return raw
  const sibs = boxOrderIn(raw, to.parent).filter((x) => !is(x, box)), at = to.before ? sibs.findIndex((x) => is(x, to.before!)) : sibs.length
  if (at < 0) throw new Error('目标位置已经变了，请重试')
  const order = [...sibs.slice(0, at), box, ...sibs.slice(at)], ranks = (kind: BoxRef['kind']): Map<string, number> => new Map(order.flatMap((x, i) => (x.kind === kind ? [[x.id, (i + 1) * 100] as const] : [])))
  const set = (rows: Row[], rank: Map<string, number>, mine: (r: Row) => boolean): Row[] => rows.map((r) => { const s = mine(r) ? rank.get(str(r._id)) : undefined; return s === undefined || sortOf(r) === s ? r : { ...r, sort: s } })
  const moved = box.kind === 'book' ? list(raw.journal).map((n) => (n._id === box.id && (str(n.folder) || null) !== to.parent ? withTop({ ...n, folder: to.parent }) : n)) : list(raw.journal)
  const boxes = box.kind === 'folder' ? list(raw.folders).map((f) => (f._id === box.id && f.type === NOTE_FOLDER_TYPE && (str(f.folder) || null) !== to.parent ? { ...f, folder: to.parent } : f)) : list(raw.folders)
  return { ...raw, ...(raw.folders === undefined && !boxes.length ? {} : { folders: set(boxes, ranks('folder'), (f) => f.type === NOTE_FOLDER_TYPE) }), journal: set(moved, ranks('book'), isBookRow) }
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

/** 复制一篇成独立一份：新笔记和页都有新身份；副本内部指向本篇其他页的链接改指副本，指向别处的不变；别的原样，设了秘密的副本也是秘密。 */
export function duplicateNoteIn(raw: Row, o: { note: string; newNote: string; newId: () => string; suffix?: string }): { raw: Row; pages: Map<string, string> } {
  const src = list(raw.journal).find((n) => n._id === o.note)
  if (!src) throw new Error('笔记不存在')
  const ids = new Map<string, string>()
  for (const p of list(src.pages)) ids.set(str(p._id), o.newId())
  const repoint = (v: unknown): unknown => mapLinks(v, (t) => ((t.kind === 'note' || t.kind === 'heading') && t.note === o.note ? { ...t, note: o.newNote, ...(t.page && ids.has(t.page) ? { page: ids.get(t.page)! } : {}) } : undefined))
  const pages = list(src.pages).map((p) => {
    const c = structuredClone(p)
    const f = flagsOf(c)
    return { ...c, _id: ids.get(str(p._id)), ...(f.entries !== undefined ? { flags: { ...(isObject(c.flags) ? c.flags : {}), [MAP_FLAG]: { ...f, entries: repoint(f.entries) } } } : {}) }
  })
  const copy: Row = {
    ...structuredClone(src), _id: o.newNote, name: `${str(src.name)}${o.suffix ?? '（副本）'}`, sort: sortOf(src) + 1, pages,
    flags: { ...(isObject(src.flags) ? structuredClone(src.flags) : {}), [MAP_FLAG]: { ...flagsOf(src), manual: true, edited: true, pinned: undefined } },
  }
  return { raw: { ...raw, journal: [...list(raw.journal), copy] }, pages: ids }
}
