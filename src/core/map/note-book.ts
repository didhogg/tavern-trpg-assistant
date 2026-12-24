// 好几页的日志拆成一个普通文件夹（稿 §9.1，单元 2 指令 §2.2）：第一次整理它时用。纯函数，一次提交，撤销由调用方整段还原。
//   第一篇沿用这本日志原来的编号，其余每页一条新日志：别处写着「这本日志、没说哪一页」的（图钉、链接，还有没转过的导入原文里的 @UUID[JournalEntry.…]），不用改就指着第一篇。
//   页编号不变，只换所在的日志编号：指着某一页的跟着那一页走。整本放在一个东西上的，换成依次放着每一篇。
//   作者写在日志上的来源、权限、别的模块的标记，每一篇都带着；用户加在整本上的参考图只留在第一篇，不复制成几十份。
import { MAP_FLAG } from './data'
import { newFolderData, noteRefs, pageIdsOf, stabilizePages } from './journal'
import { readNoteLinks, type NoteLink } from './note-links'
import { mapLinks } from './note-tags'
import { pageOrderIn } from './note-order'
import { entryAccess, pageAccess } from './note-visibility'

type Row = Record<string, unknown>
const isObject = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : [])
const str = (v: unknown): string => (typeof v === 'string' ? v : '')
const flagsOf = (o: Row): Row => (isObject(o.flags) && isObject(o.flags[MAP_FLAG]) ? o.flags[MAP_FLAG] as Row : {})
const withMine = (o: Row, mine: Row): Row => ({ ...o, flags: { ...(isObject(o.flags) ? o.flags : {}), [MAP_FLAG]: mine } })
const drop = (o: Row, ...keys: string[]): Row => Object.fromEntries(Object.entries(o).filter(([k]) => !keys.includes(k)))

/** 有好几页的才是「一本」。 */
export const isBook = (note: unknown): boolean => isObject(note) && list(note.pages).filter(isObject).length > 1

export interface BookPlan {
  note: string
  /** 拆之前的原样：写的时候核对没变过。 */
  was: Row
  folder: Row
  /** 每一篇（还没洗过），照页的先后。 */
  entries: Array<{ page: string; data: Row }>
  /** 给没有编号的页补的编号。 */
  fresh: string[]
}
/** 拆开后的文件夹和每一篇长什么样；写之前各自交官方类洗一遍。 */
export function planBook(raw: Row, note: string, newId: () => string): BookPlan {
  const was = list(raw.journal).find((n) => isObject(n) && n._id === note) as Row | undefined
  if (!was) throw new Error('笔记不存在')
  if (!isBook(was)) throw new Error('这篇只有一页，不用拆')
  const fresh: string[] = [], id = (): string => { const x = newId(); fresh.push(x); return x }
  const book = stabilizePages([was], note, pageIdsOf(was), id).journal[0] as Row
  const mine = flagsOf(book), open = entryAccess(book) === 'public', rawPages = isObject(mine.ownershipRaw) && isObject(mine.ownershipRaw.pages) ? mine.ownershipRaw.pages : {}
  const byId = new Map(list(book.pages).filter(isObject).map((p) => [str(p._id), p]))
  const entries = pageOrderIn(book).map((page, i) => {
    const p = byId.get(page)!, own = flagsOf(p)
    // 篇看得到、这一页看不到：名字原来也看不到，变成一篇以后整篇算秘密
    const secret = mine.secret === true || own.secret === true || (open && pageAccess(book, p) !== 'public')
    const flags: Row = {
      ...drop(mine, 'top', 'secret', ...(i ? ['images'] : [])), edited: true, ...(secret ? { secret: true } : {}),
      ...(isObject(mine.ownershipRaw) ? { ownershipRaw: { ...mine.ownershipRaw, pages: page in rawPages ? { [page]: rawPages[page] } : {} } } : {}),
    }
    return { page, data: withMine({ ...book, _id: i ? newId() : note, name: str(p.name).trim() || `${str(book.name)} 第 ${i + 1} 页`, sort: (i + 1) * 100, pages: ['secret' in own ? withMine(p, drop(own, 'secret')) : p] }, flags) }
  })
  return { note, was, folder: newFolderData(newId(), str(book.name) || '没有名字的日志', str(book.folder) || null, Number(book.sort) || 0), entries, fresh }
}

/** 整篇放着这一本的那一格 → 依次放着每一篇。 */
const spread = (v: unknown, note: string, all: readonly string[]): string[] | null => { const r = noteRefs(v); return r.includes(note) ? [...new Set(r.flatMap((x) => (x === note ? all : [x])))] : null }

/** 一本好几页的日志 → 同名文件夹 + 一页一篇。folder、entries（页编号 → 那一篇）是洗过的官方文档。 */
export function openBookIn(raw: Row, plan: BookPlan, folder: Row, entries: ReadonlyMap<string, Row>): Row {
  const now = list(raw.journal).find((n) => isObject(n) && n._id === plan.note)
  if (now !== plan.was && JSON.stringify(now) !== JSON.stringify(plan.was)) throw new Error('这本日志刚刚变了，请再试一次')
  const old = plan.note, order = plan.entries.map((e) => e.page), noteOf = new Map(plan.entries.map((e) => [e.page, String(entries.get(e.page)!._id)])), all = order.map((p) => noteOf.get(p)!)
  // 没有编号的页：先补上，别处写着 #序号 的一起换掉
  const ids = [...plan.fresh], journal = plan.fresh.length ? stabilizePages(raw.journal, old, pageIdsOf(plan.was), () => ids.shift()!).journal : list(raw.journal)
  const follow = (v: unknown): unknown => mapLinks(v, (t) => { const to = (t.kind === 'note' || t.kind === 'heading') && t.note === old && t.page ? noteOf.get(t.page) : undefined; return to && to !== old ? { ...t, note: to } : undefined })
  const relink = (n: unknown): unknown => {
    if (!isObject(n)) return n
    let hit = false
    const pages = list(n.pages).map((p) => { const f = isObject(p) ? flagsOf(p) : {}, e = f.entries === undefined ? undefined : follow(f.entries); if (e === f.entries) return p; hit = true; return withMine(p as Row, { ...f, entries: e }) })
    return hit ? { ...n, pages } : n
  }
  const pieces = order.map((p) => ({ ...entries.get(p)!, folder: folder._id }))
  const next: Row = { ...raw, folders: [...list(raw.folders), folder], journal: journal.flatMap((n) => (isObject(n) && n._id === old ? pieces : [n])).map(relink) }

  // ───── 放在哪：主笔记放着整本的，第一篇还是主笔记，其余接在后面、排在这张图原有的几篇前面 ─────
  const extra: NoteLink[] = []
  next.scenes = list(raw.scenes).map((s) => {
    if (!isObject(s)) return s
    let out: Row = s
    if (s.journal === old) {
      if (str(s.journalEntryPage)) out = { ...out, journal: noteOf.get(str(s.journalEntryPage)) ?? old }
      else extra.push(...all.slice(1).map((note) => ({ holder: { kind: 'scene' as const, scene: str(s._id) }, note })))
    }
    if (list(s.notes).some((p) => isObject(p) && p.entryId === old && noteOf.has(str(p.pageId)))) out = { ...out, notes: list(s.notes).map((p) => (isObject(p) && p.entryId === old && noteOf.has(str(p.pageId)) ? { ...p, entryId: noteOf.get(str(p.pageId)) } : p)) }
    return out
  })
  if (Array.isArray(raw.noteLinks) || extra.length) next.noteLinks = readNoteLinks([...extra, ...list(raw.noteLinks).flatMap((l) => {
    if (!isObject(l) || l.note !== old) return [l]
    return l.page ? [{ ...l, note: noteOf.get(str(l.page)) ?? old }] : all.map((note) => ({ ...l, note }))
  })])
  if (Array.isArray(raw.layers)) next.layers = raw.layers.map((l: unknown) => {
    if (!isObject(l) || !isObject(l.data) || !Array.isArray(l.data.features)) return l
    let hit = false
    const features = l.data.features.map((f: unknown) => { const n = isObject(f) && isObject(f.properties) ? spread(f.properties.note, old, all) : null; if (!n) return f; hit = true; return { ...(f as Row), properties: { ...((f as Row).properties as Row), note: n } } })
    return hit ? { ...l, data: { ...l.data, features } } : l
  })
  if (Array.isArray(raw.sources)) next.sources = raw.sources.map((s: unknown) => {
    if (!isObject(s) || !isObject(s.edits)) return s
    let hit = false
    const edits = Object.fromEntries(Object.entries(s.edits).map(([k, e]) => { const n = isObject(e) && isObject(e.properties) ? spread(e.properties.note, old, all) : null; if (!n) return [k, e]; hit = true; return [k, { ...(e as Row), properties: { ...((e as Row).properties as Row), note: n } }] }))
    return hit ? { ...s, edits } : s
  })
  return next
}
