// 笔记库（UNIT 7，执行文档 P8-U7_笔记关联 §1）：存放处 C = map.journal[]（官方 JournalEntry 形状）+ map.folders[] 里 type = JournalEntry 的文件夹。
// 只有纯函数：读成视图、改一条、删一条、挂接反查。写进存档前新建的条目由 store 交结算小窗官方类洗（toObject 形状）。
// 正文：页 flags["trpg-assistant"].entries（5etools 正文数组）；FVTT 导入的网页文字原样留在 text.content，读的时候转成同一种（note-body.ts），界面只拿得到正文数组。
import { MAP_FLAG } from './data'
import type { MapLayer } from './layers'
import { readRefImages, type RefImage } from './ref-images'
import { mapLinks, dropLinks } from './note-tags'
import { bodyEnvOf, isImportedPage, pageEntries, type BodyEnv } from './note-body'
import { inlineOf } from './note-doc'
import { pillText } from './note-pill'
import { isSecret, visibleEntries, type Sight } from './note-visibility'

type Row = Record<string, unknown>
const object = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : [])
const str = (v: unknown): string => (typeof v === 'string' ? v : '')
const flagsOf = (o: Row): Row => { const f = object(o.flags) ? o.flags[MAP_FLAG] : null; return object(f) ? f : {} }
const withFlags = (o: Row, patch: Row): Row => {
  const next: Row = { ...flagsOf(o) }
  for (const [k, v] of Object.entries(patch)) { if (v === undefined) delete next[k]; else next[k] = v }
  return { ...o, flags: { ...(object(o.flags) ? o.flags : {}), [MAP_FLAG]: next } }
}

export const NOTE_FOLDER_TYPE = 'JournalEntry'

export interface NotePage {
  id: string; name: string; type: string
  /** 正文（5etools 正文数组；导入的日志是转好的）。null = 没有正文的页（图片页、读不懂的页）。 */
  entries: unknown[] | null
  /** 导入来的、还没在这里改过：存档里只有原来的网页文字，第一次真改才写进正文数组。 */
  imported: boolean
  /** 图片页的图（本机资产编号或网址）。 */
  src: string | null
  /** 这一页现在读到的内容和存档里的原文完全一样（限知过滤没去掉任何东西 = 可以安全地单独改这一页；有去掉的就不能拿过滤后的内容覆盖原文）。 */
  exact: boolean
  /** 限知看不到这一页（这一页或整篇设了秘密）。 */
  secret: boolean
  /** 读得懂：有我们的正文 / 导入的 HTML / 图片文件；都没有 = 整页没读懂，原样保留（树里标 [!]）。 */
  readable: boolean
}
export interface Note {
  id: string; name: string; folder: string | null; sort: number
  /** 用户自己放在最外层的：放到地点上以后，在「我的文件夹」里也还在。 */
  top: boolean
  tags: string[]; pinned: boolean; group: string | null
  /** 限知看不到这一篇：设了秘密。 */
  secret: boolean
  /** 来源角标（UNIT 3 导入时写的出处）。 */
  source: string
  /** 来源笔记从哪个要素来（UNIT 3 的 origin：JSON [图层, 要素]；手写 = null）。 */
  origin: string | null
  /** 来源笔记已经归进过来源文件夹（之后用户挪走不再自动挪回）。 */
  filed: boolean
  /** 没挂到任何地方时，笔记自己的参考图（ref-images.ts）。 */
  images: RefImage[]
  pages: NotePage[]
  /** 第一页带的网页链接（UNIT 3 导入；7b 带上 tavern-map 抓过的正文 text）。 */
  links: { title: string; url: string; text?: string }[]
  /** 搜索用的纯文字（标题 + 所有页正文里的字）。 */
  text: string
}
export interface NoteFolder { id: string; name: string; parent: string | null; sort: number }

/** 不是给人看的格子：记法、编号、出处、去处。 */
const NOT_TEXT = new Set(['type', 'style', 'id', 'source', 'page', 'href', 'tag', 'prop', 'hash', 'ref', 'view', 'm', 'to', 'raw', 'colStyles', 'start', 'n'])
const lineText = (s: string): string => (s.includes('{@') ? inlineOf(s).map((n) => (n.type === 'text' ? n.text : n.type === 'hardBreak' ? '\n' : n.type === 'pill' ? pillText(String(n.attrs?.raw)) : '')).join('') : s)
const texts = new WeakMap<object, string>()
/** 正文里看得见的字（深层的字符串，含表格、列表、小标题；药丸取显示的字）。 */
export function entriesText(v: unknown): string {
  if (typeof v === 'string') return lineText(v)
  if (!v || typeof v !== 'object') return ''
  const hit = texts.get(v)
  if (hit !== undefined) return hit
  let out: string
  if (Array.isArray(v)) out = v.map(entriesText).filter(Boolean).join('\n')
  else if ((v as Row).type === 'trpgText') out = list((v as Row).runs).map((r) => (object(r) ? (typeof r.t === 'string' ? r.t : lineText(str(r.raw))) : '')).join('')
  else if ((v as Row).type === 'trpgHtml') out = str((v as Row).html).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
  else out = Object.entries(v).filter(([k]) => !NOT_TEXT.has(k)).map(([, x]) => entriesText(x)).filter(Boolean).join('\n')
  texts.set(v, out)
  return out
}

function pageOf(j: Row, p: unknown, i: number, env: BodyEnv): NotePage | null {
  if (!object(p)) return null
  const entries = pageEntries(p, env), text = object(p.text) ? p.text : null
  // 图片页、文件页的 text 是空的说明：不当正文
  const body = entries && (isImportedPage(p) || Array.isArray(flagsOf(p).entries) || (str(p.type) || 'text') === 'text') ? entries : null
  return { id: str(p._id) || `#${i}`, name: str(p.name), type: str(p.type) || 'text', entries: body, imported: isImportedPage(p), src: str(p.src) || null, exact: true, secret: isSecret(j, p), readable: !!(body || str(p.src) || (text && typeof text.content === 'string')) }
}

/**
 * 存档 journal[] → 笔记视图（读不懂的跳过，不改存档）。
 * sight = 'limited'：只给限知看得见的——受限 / 来源未明的篇整篇不出现（连存在性都不返回），受限页、秘密（整段的、几个字的）去掉，
 * 搜索文字、图片、网页链接都从过滤后的内容生成；原文不动。不给 = 全知。env = 导入的日志里的链接去哪（不给 = 只在这一批日志里找）。
 */
export function readNotes(journal: unknown, opts: { sight?: Sight; env?: BodyEnv } = {}): Note[] {
  const limited = opts.sight === 'limited', env = opts.env ?? bodyEnvOf({ journal })
  const out: Note[] = []
  // 限知：先算出「存在的篇 / 页」和「看得到的篇 / 页」，正文里指向存在却看不到的目标的链接整个去掉（不留名字、不留目标）
  const seen = new Map<string, Set<string>>(), have = new Map<string, Set<string>>()
  if (limited) {
    for (const j of list(journal)) {
      if (!object(j) || typeof j._id !== 'string' || !j._id) continue
      const all = new Set<string>(), ok = new Set<string>()
      list(j.pages).forEach((p, i) => { if (!object(p)) return; const id = str(p._id) || `#${i}`; all.add(id); if (!isSecret(j, p)) ok.add(id) })
      have.set(j._id, all)
      if (!isSecret(j)) seen.set(j._id, ok)
    }
  }
  const hidden = (note: string, page?: string): boolean => {
    const all = have.get(note)
    if (!all) return false // 篇不存在（已删 / 在别处）：没有可泄露的名字，照旧显示成「找不到了」
    const ok = seen.get(note)
    if (!ok) return true
    return page !== undefined && all.has(page) && !ok.has(page)
  }
  for (const j of list(journal)) {
    if (!object(j) || typeof j._id !== 'string' || !j._id) continue
    if (limited && isSecret(j)) continue
    const f = flagsOf(j)
    const rawPages = list(j.pages)
    const ordered = rawPages.map((p, i) => ({ p, i, sort: Number((p as Row | undefined)?.sort) || 0 })).sort((a, b) => a.sort - b.sort || a.i - b.i)
      .filter((x) => !limited || (object(x.p) && !isSecret(j, x.p)))
    const pages = ordered.map((x) => pageOf(j, x.p, x.i, env)).filter((p): p is NotePage => !!p)
      .map((p) => {
        if (!limited) return p
        const entries = p.entries ? dropLinks(visibleEntries(p.entries) as unknown[], (t) => (t.kind === 'note' || t.kind === 'heading') && hidden(t.note, t.page)) : null
        return { ...p, entries, exact: JSON.stringify(entries) === JSON.stringify(p.entries) }
      })
    const first = ordered[0]?.p
    const links = new Map<string, { title: string; text?: string }>()
    if (object(first)) for (const l of list(flagsOf(first).links)) if (object(l) && typeof l.url === 'string' && /^https?:\/\//i.test(l.url)) links.set(l.url, { title: str(l.title) || l.url, ...(str(l.text) ? { text: str(l.text) } : {}) })
    const name = str(j.name)
    const text = [name, ...pages.map((p) => (p.entries ? entriesText(p.entries) : ''))].filter(Boolean).join('\n')
    out.push({
      id: j._id, name, folder: str(j.folder) || null, sort: Number(j.sort) || 0, top: f.top === true,
      tags: list(f.tags).filter((t): t is string => typeof t === 'string' && !!t.trim()),
      pinned: f.pinned === true, secret: isSecret(j), group: str(f.group) || null, source: str(f.source),
      origin: str(f.origin) || null, filed: f.filed === true, images: readRefImages(f.images),
      pages, links: [...links].map(([url, l]) => ({ url, ...l })), text,
    })
  }
  return out
}

/** 存档 folders[] 里的笔记文件夹（官方 type = JournalEntry；场景文件夹 = 地图集，不在这里）。 */
export function readNoteFolders(folders: unknown): NoteFolder[] {
  const out: NoteFolder[] = []
  for (const f of list(folders)) {
    if (!object(f) || f.type !== NOTE_FOLDER_TYPE || typeof f._id !== 'string' || !f._id) continue
    out.push({ id: f._id, name: str(f.name), parent: str(f.folder) || null, sort: Number(f.sort) || 0 })
  }
  return out
}

/** 一条新笔记的原样数据（官方字段 + 插件 flags；写进存档前交官方 JournalEntry 类洗）。 */
export function newNoteData(id: string, pageId: string, name: string, opts: { folder?: string | null; entries?: unknown[]; flags?: Row; sort?: number } = {}): Row {
  return {
    _id: id, name, folder: opts.folder ?? null, ...(opts.sort !== undefined ? { sort: opts.sort } : {}),
    flags: { [MAP_FLAG]: { manual: true, ...(opts.flags ?? {}) } },
    pages: [{ _id: pageId, name, type: 'text', sort: 0, flags: { [MAP_FLAG]: { entries: opts.entries ?? [''] } } }],
  }
}
export function newFolderData(id: string, name: string, parent: string | null, sort: number): Row {
  return { _id: id, name, type: NOTE_FOLDER_TYPE, folder: parent, description: '', sorting: 'a', sort, color: null, flags: {} }
}

/** 改一条笔记（按编号；没找到抛错，不静默）。 */
export function patchNote(journal: unknown, id: string, fn: (entry: Row) => Row): unknown[] {
  let hit = false
  const next = list(journal).map((j) => { if (!object(j) || j._id !== id) return j; hit = true; return fn(j) })
  if (!hit) throw new Error('笔记不存在')
  return next
}
/** 在最外层 = 记上 top；在文件夹里 = 去掉。 */
export const withTop = (j: Row): Row => (str(j.folder) ? (flagsOf(j).top === undefined ? j : withFlags(j, { top: undefined })) : withFlags(j, { top: true }))
/** 手改过的标记（UNIT 3 重导来源时不盖手改）。 */
const edited = (j: Row): Row => withFlags(j, { edited: true })

export const renameNote = (journal: unknown, id: string, name: string): unknown[] => patchNote(journal, id, (j) => edited({ ...j, name }))
/** folder = null：用户自己放在最外层，记一个记号，以后放到地点上也还在「我的文件夹」里；放进文件夹时去掉。 */
export const moveNote = (journal: unknown, id: string, folder: string | null): unknown[] => patchNote(journal, id, (j) => withTop({ ...j, folder }))
export const setNoteFlags = (journal: unknown, id: string, patch: { tags?: string[]; pinned?: boolean; group?: string | null; images?: RefImage[] }): unknown[] =>
  patchNote(journal, id, (j) => withFlags(j, {
    ...(patch.images !== undefined ? { images: patch.images.length ? patch.images : undefined } : {}),
    ...(patch.tags !== undefined ? { tags: patch.tags.length ? [...new Set(patch.tags.map((t) => t.trim()).filter(Boolean))] : undefined } : {}),
    ...(patch.pinned !== undefined ? { pinned: patch.pinned || undefined } : {}),
    ...(patch.group !== undefined ? { group: patch.group?.trim() || undefined } : {}),
  }))

function patchPage(journal: unknown, id: string, pageId: string, fn: (p: Row) => Row): unknown[] {
  return patchNote(journal, id, (j) => {
    let hit = false
    const pages = list(j.pages).map((p, i) => { if (!object(p) || (str(p._id) || `#${i}`) !== pageId) return p; hit = true; return fn(p) })
    if (!hit) throw new Error('这一页不存在')
    return edited({ ...j, pages })
  })
}
/** 换一页的正文。导入的页第一次改也只写这一格，原来的网页文字（text.content）一个字不动，撤销就回到原样。 */
export const setPageEntries = (journal: unknown, id: string, pageId: string, entries: unknown[]): unknown[] =>
  patchPage(journal, id, pageId, (p) => withFlags(p, { entries }))
/** 导入的页改了又撤销到底：拿掉我们写的那一格，这一篇和改以前逐字相同。was = 改以前的样子；期间别的也动过（改名、别的页）就只拿掉这一格。 */
export const unsetPageEntries = (journal: unknown, id: string, pageId: string, was: Row): unknown[] =>
  patchNote(journal, id, (j) => {
    const old = list(was.pages).find((p, i) => object(p) && (str(p._id) || `#${i}`) === pageId) as Row | undefined
    const next = { ...j, pages: list(j.pages).map((p, i) => {
      if (!object(p) || (str(p._id) || `#${i}`) !== pageId) return p
      const { entries: _e, ...mine } = flagsOf(p), { [MAP_FLAG]: _m, ...others } = object(p.flags) ? p.flags : {}
      void _e; void _m
      const flags = Object.keys(mine).length ? { ...others, [MAP_FLAG]: mine } : others, page: Row = { ...p, flags }
      if (!Object.keys(flags).length && old && !('flags' in old)) delete page.flags
      return page
    }) }
    const { edited: _x, ...mine } = flagsOf(next as Row), bare = { ...next, flags: { ...(object((next as Row).flags) ? (next as Row).flags as Row : {}), [MAP_FLAG]: mine } }
    void _x
    return canonical(bare) === canonical(was) ? was : next
  })
/** 格子次序、空的 flags 不算数。 */
const canonical = (v: unknown): string => JSON.stringify(v, (k, x: unknown) => {
  if (!object(x)) return x
  const l = Object.entries(x).filter(([n, y]) => k !== 'flags' || n !== MAP_FLAG || !object(y) || Object.keys(y).length).sort(([a], [b]) => (a < b ? -1 : 1))
  return k === 'flags' && !l.length ? undefined : Object.fromEntries(l)
})
/** 来源记录里对原对象的修改（edits[…].properties.note）上摘掉这篇笔记（挂在来源对象上的整篇挂接记在这里）。 */
function dropFromSourceEdits(sources: unknown, id: string): unknown {
  if (!Array.isArray(sources)) return sources
  return sources.map((s) => {
    if (!object(s) || !object(s.edits)) return s
    let changed = false
    const edits = Object.fromEntries(Object.entries(s.edits).map(([k, e]) => {
      if (!object(e) || !object(e.properties) || !noteRefs(e.properties.note).includes(id)) return [k, e]
      changed = true
      const rest = noteRefs(e.properties.note).filter((x) => x !== id)
      const props: Row = { ...e.properties }
      if (rest.length) props.note = rest; else delete props.note
      return [k, { ...e, properties: props }]
    }))
    return changed ? { ...s, edits } : s
  })
}
/** 地图上的官方主笔记槽和地图笔记标记：指向这篇（或这篇的这一页）的一律摘掉，指定页丢了不跳第一页、不扩大成整篇。page 不给 = 整篇。 */
function dropFromScenes(scenes: unknown, id: string, page?: string): unknown {
  return list(scenes).map((s) => {
    if (!object(s)) return s
    let out: Row = s
    if (s.journal === id && (page === undefined || s.journalEntryPage === page)) out = { ...out, journal: null, journalEntryPage: null }
    if (Array.isArray(s.notes) && s.notes.some((p) => object(p) && p.entryId === id && (page === undefined || p.pageId === page))) {
      out = { ...out, notes: s.notes.map((p) => (object(p) && p.entryId === id && (page === undefined || p.pageId === page) ? { ...p, entryId: null, pageId: null } : p)) }
    }
    return out
  })
}
/** 删笔记：从目录拿掉，同时从所有要素的 note、来源对象的修改、地图的主笔记槽和笔记标记、扩展挂接（map.noteLinks）上摘掉（挂接不留坏指向）。正文里别处的链接保留成失效引用，不改写。 */
export function deleteNoteIn(raw: Row, id: string): Row {
  const journal = list(raw.journal).filter((j) => !object(j) || j._id !== id)
  const layers = list(raw.layers).map((l) => {
    if (!object(l) || !object(l.data) || !Array.isArray(l.data.features)) return l
    let changed = false
    const features = l.data.features.map((f: unknown) => {
      if (!object(f) || !object(f.properties)) return f
      const refs = noteRefs(f.properties.note)
      if (!refs.includes(id)) return f
      changed = true
      const rest = refs.filter((x) => x !== id)
      const props: Row = { ...f.properties }
      if (rest.length) props.note = rest; else delete props.note
      return { ...f, properties: props }
    })
    return changed ? { ...l, data: { ...l.data, features } } : l
  })
  const out: Row = { ...raw, journal, layers, scenes: dropFromScenes(raw.scenes, id) }
  if (Array.isArray(raw.sources)) out.sources = dropFromSourceEdits(raw.sources, id)
  if (Array.isArray(raw.noteLinks)) out.noteLinks = raw.noteLinks.filter((l) => !(object(l) && l.note === id))
  return out
}
/** 删一页：页从笔记里拿掉，指向这一页的指定页挂接、主笔记槽、笔记标记都摘掉（不跳到第一页，不自动扩大成整篇）；整篇挂接不受影响。最后一页不能删（交给「删笔记」）。 */
export function deletePageIn(raw: Row, id: string, pageId: string): Row {
  const note = list(raw.journal).find((j) => object(j) && j._id === id)
  if (!object(note)) throw new Error('笔记不存在')
  const pages = list(note.pages)
  if (!pages.some((p) => object(p) && p._id === pageId)) throw new Error('这一页不存在')
  if (pages.length <= 1) throw new Error('这是最后一页，要删就删整篇笔记')
  const out: Row = { ...raw, journal: list(raw.journal).map((j) => (j === note ? { ...j, pages: pages.filter((p) => !(object(p) && p._id === pageId)) } : j)), scenes: dropFromScenes(raw.scenes, id, pageId) }
  if (Array.isArray(raw.noteLinks)) out.noteLinks = raw.noteLinks.filter((l) => !(object(l) && l.note === id && l.page === pageId))
  return out
}

/** 删文件夹：里面的笔记和子文件夹移到它的上一级（官方删文件夹不删内容的做法），挂接不断。 */
/** 一个文件夹和它下面全部的文件夹（笔记文件夹）。 */
export function foldersInside(folders: readonly NoteFolder[], id: string): Set<string> {
  const out = new Set([id])
  for (let grew = true; grew;) { grew = false; for (const f of folders) if (f.parent && out.has(f.parent) && !out.has(f.id)) { out.add(f.id); grew = true } }
  return out
}
/** withContents = 子文件夹和里面的笔记一起删；不给 = 里面的移到上一级。 */
export function deleteNoteFolderIn(raw: Row, id: string, withContents = false): Row {
  const folders = list(raw.folders)
  const me = folders.find((f) => object(f) && f._id === id && f.type === NOTE_FOLDER_TYPE) as Row | undefined
  if (!me) throw new Error('文件夹不存在')
  if (withContents) {
    const gone = foldersInside(readNoteFolders(folders), id), notes = list(raw.journal).flatMap((j) => (object(j) && gone.has(str(j.folder)) ? [str(j._id)] : []))
    return notes.reduce(deleteNoteIn, { ...raw, folders: folders.filter((f) => !(object(f) && f.type === NOTE_FOLDER_TYPE && gone.has(str(f._id)))) })
  }
  const up = str(me.folder) || null
  return {
    ...raw,
    folders: folders.filter((f) => f !== me).map((f) => (object(f) && f.type === NOTE_FOLDER_TYPE && f.folder === id ? { ...f, folder: up } : f)),
    journal: list(raw.journal).map((j) => (object(j) && j.folder === id ? { ...j, folder: up } : j)),
  }
}
/** 文件夹能不能挪到 parent 下面（不能挪到自己或自己的下级里）。 */
export function canMoveFolder(folders: readonly NoteFolder[], id: string, parent: string | null): boolean {
  for (let p = parent; p; p = folders.find((f) => f.id === p)?.parent ?? null) if (p === id) return false
  return true
}

/** 要素属性里的笔记编号（单个 / 数组都认）。 */
export const noteRefs = (v: unknown): string[] => (Array.isArray(v) ? v : v ? [v] : []).filter((x): x is string => typeof x === 'string' && !!x)

/** 一条笔记挂在哪（反链，现算）：要素 ③ 和地图 ②。 */
export type NoteHolder = { kind: 'feature'; key: string; layer: MapLayer; featureId: string; scene: string } | { kind: 'scene'; scene: string }
export function noteHolders(layers: readonly MapLayer[], scenes: readonly { _id: string; journal?: unknown }[]): Map<string, NoteHolder[]> {
  const out = new Map<string, NoteHolder[]>()
  const add = (id: string, h: NoteHolder) => { const a = out.get(id); if (a) a.push(h); else out.set(id, [h]) }
  for (const l of layers) for (const f of l.features) for (const id of noteRefs(f.properties.note)) add(id, { kind: 'feature', key: `${l.id}/${f.id}`, layer: l, featureId: f.id, scene: l.scene })
  for (const s of scenes) if (typeof s.journal === 'string' && s.journal) add(s.journal, { kind: 'scene', scene: s._id })
  return out
}

/** 这几个字在一段字里的每一处。 */
export function hitRanges(text: string, query: string): Array<[number, number]> {
  const q = query.trim()
  return q ? [...text.matchAll(new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'giu'))].map((m) => [m.index, m.index + m[0].length]) : []
}
/** 正文里命中的那一句：前后各留十来个字，换行当空格；没有 = null。 */
export interface TextHit { before: string; hit: string; after: string; /** 在这段字里的位置。 */ index: number }
export function textHit(text: string, query: string, around = 12): TextHit | null {
  const q = query.trim(), m = q ? new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'iu').exec(text) : null
  if (!m) return null
  const index = m.index, hit = m[0]
  const flat = (s: string): string => s.replace(/\s+/g, ' '), head = [...flat(text.slice(0, index)).trimStart()], tail = [...flat(text.slice(index + hit.length)).trimEnd()]
  return { before: `${head.length > around ? '…' : ''}${head.slice(-around).join('')}`, hit, after: `${tail.slice(0, around).join('')}${tail.length > around ? '…' : ''}`, index }
}
/** 一页（整篇只有一页时就是这一篇）里：名字中了、以前打的标签中了，还是正文中了。 */
export function pageHit(n: Pick<Note, 'name' | 'tags'>, page: Pick<NotePage, 'name' | 'entries'> | null, query: string, book = false): { by: 'name' | 'tag' | 'text'; text?: TextHit } | null {
  const q = query.trim().toLowerCase()
  if (!q) return null
  if ((book ? page?.name ?? '' : n.name).toLowerCase().includes(q)) return { by: 'name' }
  if (n.tags.some((t) => t.toLowerCase().includes(q))) return { by: 'tag' }
  const text = page?.entries ? textHit(entriesText(page.entries), query) : null
  return text ? { by: 'text', text } : null
}

/** 搜笔记（标题 + 正文，不分大小写；空 = 全部）。 */
export function matchNote(n: Note, query: string): boolean {
  const q = query.trim().toLowerCase()
  return !q || n.text.toLowerCase().includes(q)
}
/** 所有用过的标签（带次数，多的在前）。 */
export function noteTags(notes: readonly Note[]): { tag: string; n: number }[] {
  const c = new Map<string, number>()
  for (const n of notes) for (const t of n.tags) c.set(t, (c.get(t) ?? 0) + 1)
  return [...c].map(([tag, n]) => ({ tag, n })).sort((a, b) => b.n - a.n || a.tag.localeCompare(b.tag, 'zh'))
}
/** 实体详情里的排法：置顶在前，再按小分组（没分组的在最前），组内按名字。 */
export function arrangeHeld(notes: readonly Note[]): { group: string | null; notes: Note[] }[] {
  const sorted = [...notes].sort((a, b) => Number(b.pinned) - Number(a.pinned) || a.name.localeCompare(b.name, 'zh'))
  const groups = new Map<string | null, Note[]>()
  for (const n of sorted) { const g = groups.get(n.group); if (g) g.push(n); else groups.set(n.group, [n]) }
  return [...groups].sort(([a], [b]) => (a === null ? -1 : b === null ? 1 : a.localeCompare(b, 'zh'))).map(([group, notes]) => ({ group, notes }))
}

// ───── 来源文件夹（驾驶员 12-13：地图包导入的来源笔记收进真文件夹，FVTT 官方 Folder；怎么分由登记的规则定，5etools 冒险由 5e 体系登记） ─────
/** 一条来源笔记的出处（规则拿它算文件夹路径）。 */
export interface NoteOrigin { note: Note; layer: MapLayer | null; featureId: string | null; sceneName: string }
/** 交回文件夹路径（从最外层起，一级一个名字）；不管 = null，交给下一条规则。 */
export type SourceFolderRule = (o: NoteOrigin) => string[] | null
/** 通用规则（FVTT / 地图包）：和地图同名的一层。 */
export const defaultSourceFolder: SourceFolderRule = (o) => [o.sceneName || o.note.source || '未知地图']

/** 还没归档的来源笔记 → 各自该进的文件夹路径（只看：有 origin、没进过文件夹、没归过档）。 */
export function sourceFolderPlan(notes: readonly Note[], layers: readonly MapLayer[], sceneName: (id: string) => string, rules: readonly SourceFolderRule[]): { id: string; path: string[] }[] {
  const out: { id: string; path: string[] }[] = []
  for (const n of notes) {
    if (!n.origin || n.filed || n.folder) continue
    let layerId: string | null = null
    let featureId: string | null = null
    // origin 是 UNIT 3 写的 JSON [图层, 要素]；别的写法认不出就只按来源名分
    const a = /^\["((?:[^"\\]|\\.)*)","((?:[^"\\]|\\.)*)"\]$/.exec(n.origin)
    if (a) { layerId = JSON.parse(`"${a[1]}"`) as string; featureId = JSON.parse(`"${a[2]}"`) as string }
    const layer = layers.find((l) => l.id === layerId) ?? null
    const o: NoteOrigin = { note: n, layer, featureId, sceneName: layer ? sceneName(layer.scene) : '' }
    const path = [...rules, defaultSourceFolder].map((r) => r(o)).find((p) => p && p.length) ?? []
    if (path.length) out.push({ id: n.id, path: path.map((x) => x.trim()).filter(Boolean) })
  }
  return out
}
/** 按名字一级级找已有的文件夹（找不到的那一级起交回剩下要建的名字）。 */
export function findFolderPath(folders: readonly NoteFolder[], path: readonly string[]): { parent: string | null; missing: string[] } {
  let parent: string | null = null
  for (let i = 0; i < path.length; i++) {
    const hit = folders.find((f) => f.parent === parent && f.name === path[i])
    if (!hit) return { parent, missing: path.slice(i) }
    parent = hit.id
  }
  return { parent, missing: [] }
}
/** 归档：放进文件夹并记上「归过」。 */
export const fileNote = (journal: unknown, id: string, folder: string): unknown[] => patchNote(journal, id, (j) => withFlags({ ...j, folder }, { filed: true }))

// ───── 稳定页编号（P8-5E E1，差额卡 5） ─────
/** 一篇笔记现在各页的编号（没有 _id 的页给临时的 #序号，只供显示和这一次对账）。 */
export const pageIdsOf = (note: unknown): string[] => (object(note) ? list(note.pages).map((p, i) => (object(p) ? str(p._id) || `#${i}` : `#${i}`)) : [])
/**
 * 首次需要稳定身份（引用、挂接、放图钉、搬页）的那次写入，在同一次提交里给没有 _id 的页补真编号，并把别处写着旧临时编号的 trpg:note 链接换过来。
 *   expect = 调用方当时看到的各页编号：和现在不一致 = 原页已经变了，拒绝（不覆盖）；同一篇里有重复的真编号 = 有歧义，拒绝（不批量改写）。
 *   没有缺编号的页 = 原样交回同一个数组（幂等）。只读、打开、取消、导出都不走这里。
 */
export function stabilizePages(journal: unknown, noteId: string, expect: readonly string[], newId: () => string): { journal: unknown[]; map: Record<string, string> } {
  const rows = list(journal)
  const note = rows.find((j) => object(j) && j._id === noteId)
  if (!object(note)) throw new Error('笔记不存在')
  const now = pageIdsOf(note)
  if (now.length !== expect.length || now.some((x, i) => x !== expect[i])) throw new Error('这篇笔记的页已经变了，请重新打开再试')
  const real = now.filter((x) => !x.startsWith('#'))
  if (new Set(real).size !== real.length) throw new Error('这篇笔记里有重复的页编号，不能自动补号')
  if (real.length === now.length) return { journal: rows, map: {} }
  const taken = new Set(real)
  const map: Record<string, string> = {}
  const pages = list(note.pages).map((p, i) => {
    if (!object(p) || str(p._id)) return p
    let id = newId()
    while (taken.has(id)) id = newId()
    taken.add(id)
    map[`#${i}`] = id
    return { ...p, _id: id }
  })
  const repoint = (v: unknown): unknown => mapLinks(v, (t) => ((t.kind === 'note' || t.kind === 'heading') && t.note === noteId && t.page && map[t.page] ? { ...t, page: map[t.page]! } : undefined))
  const next = rows.map((j) => {
    if (!object(j)) return j
    const self = j === note
    const pgs = self ? pages : list(j.pages)
    const fixed = pgs.map((p) => {
      if (!object(p)) return p
      const f = flagsOf(p)
      const entries = f.entries === undefined ? undefined : repoint(f.entries)
      return entries === f.entries ? p : withFlags(p, { entries })
    })
    const changed = self || fixed.some((p, i) => p !== pgs[i])
    return changed ? { ...j, pages: fixed } : j
  })
  return { journal: next, map }
}

// ───── 页的增、改名（P8-5E E3 笔记弹窗用） ─────
/** 加一页（空白可写页）：放在最后，真页编号。重名不拦（页编号才是身份）。 */
export function addPageIn(journal: unknown, id: string, pageId: string, name: string, entries: unknown[] = ['']): unknown[] {
  return patchNote(journal, id, (j) => {
    const pages = list(j.pages)
    const sort = Math.max(0, ...pages.map((p) => (object(p) ? Number(p.sort) || 0 : 0))) + 100
    return edited({ ...j, pages: [...pages, { _id: pageId, name: name.trim() || '新页', type: 'text', sort, flags: { [MAP_FLAG]: { entries } } }] })
  })
}
/** 页改名（按页编号；用到临时 #序号的页要先补号）。 */
export const renamePageIn = (journal: unknown, id: string, pageId: string, name: string): unknown[] => patchPage(journal, id, pageId, (p) => ({ ...p, name }))

/** 整篇设为秘密、取消秘密。只有一页的，页上留着的记号一起去掉，不然取消不掉。 */
export const setNoteSecretIn = (journal: unknown, id: string, secret: boolean): unknown[] => patchNote(journal, id, (j) => {
  const next = withFlags(j, { secret: secret || undefined }), pages = list(next.pages)
  return secret || pages.length !== 1 || !object(pages[0]) || flagsOf(pages[0]).secret !== true ? next : { ...next, pages: [withFlags(pages[0], { secret: undefined })] }
})
/** 一页标 / 取消「秘密」（插件标记 flags.secret；限知看不到，全知照常；原文不动）。 */
export const setPageSecretIn = (journal: unknown, id: string, pageId: string, secret: boolean): unknown[] => patchPage(journal, id, pageId, (p) => withFlags(p, { secret: secret || undefined }))
