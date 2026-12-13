// 笔记库（UNIT 7，执行文档 P8-U7_笔记关联 §1）：存放处 C = map.journal[]（官方 JournalEntry 形状）+ map.folders[] 里 type = JournalEntry 的文件夹。
// 只有纯函数：读成视图、改一条、删一条、挂接反查。写进存档前新建的条目由 store 交结算小窗官方类洗（toObject 形状）。
// 正文：我们写的 = 页 flags["trpg-assistant"].entries（5etools 正文数组）；FVTT 导入的 HTML 原样在 text.content，不改。
import { MAP_FLAG } from './data'
import type { MapLayer } from './layers'
import { readRefImages, type RefImage } from './ref-images'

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
  /** 我们写的 5etools 正文（null = 不是我们写的页）。 */
  entries: unknown[] | null
  /** FVTT 导入的 HTML 正文（原样）。 */
  html: string | null
  /** 图片页的图（本机资产编号或网址）。 */
  src: string | null
}
export interface Note {
  id: string; name: string; folder: string | null; sort: number
  tags: string[]; pinned: boolean; group: string | null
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

/** 正文里所有的字（深层的字符串，含表格、列表、小标题）。 */
export function entriesText(v: unknown): string {
  if (typeof v === 'string') return v
  if (Array.isArray(v)) return v.map(entriesText).filter(Boolean).join('\n')
  if (object(v)) return Object.entries(v).filter(([k]) => !['type', 'style', 'id', 'source', 'page', 'href', 'tag'].includes(k)).map(([, x]) => entriesText(x)).filter(Boolean).join('\n')
  return ''
}
const htmlText = (html: string): string => html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim()

function pageOf(p: unknown, i: number): NotePage | null {
  if (!object(p)) return null
  const f = flagsOf(p)
  const entries = Array.isArray(f.entries) ? f.entries : null
  const text = object(p.text) ? p.text : null
  const html = text && typeof text.content === 'string' && text.content ? text.content : null
  return { id: str(p._id) || `#${i}`, name: str(p.name), type: str(p.type) || 'text', entries, html, src: str(p.src) || null }
}

/** 存档 journal[] → 笔记视图（读不懂的跳过，不改存档）。 */
export function readNotes(journal: unknown): Note[] {
  const out: Note[] = []
  for (const j of list(journal)) {
    if (!object(j) || typeof j._id !== 'string' || !j._id) continue
    const f = flagsOf(j)
    const pages = list(j.pages).map(pageOf).filter((p): p is NotePage => !!p)
      .map((p, i) => ({ p, i, sort: Number((list(j.pages)[i] as Row | undefined)?.sort) || 0 })).sort((a, b) => a.sort - b.sort || a.i - b.i).map((x) => x.p)
    const first = list(j.pages)[0]
    const links = new Map<string, { title: string; text?: string }>()
    if (object(first)) for (const l of list(flagsOf(first).links)) if (object(l) && typeof l.url === 'string' && /^https?:\/\//i.test(l.url)) links.set(l.url, { title: str(l.title) || l.url, ...(str(l.text) ? { text: str(l.text) } : {}) })
    const name = str(j.name)
    const text = [name, ...pages.map((p) => (p.entries ? entriesText(p.entries) : p.html ? htmlText(p.html) : ''))].filter(Boolean).join('\n')
    out.push({
      id: j._id, name, folder: str(j.folder) || null, sort: Number(j.sort) || 0,
      tags: list(f.tags).filter((t): t is string => typeof t === 'string' && !!t.trim()),
      pinned: f.pinned === true, group: str(f.group) || null, source: str(f.source),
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
export function newNoteData(id: string, pageId: string, name: string, opts: { folder?: string | null; entries?: unknown[]; flags?: Row } = {}): Row {
  return {
    _id: id, name, folder: opts.folder ?? null,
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
/** 手改过的标记（UNIT 3 重导来源时不盖手改）。 */
const edited = (j: Row): Row => withFlags(j, { edited: true })

export const renameNote = (journal: unknown, id: string, name: string): unknown[] => patchNote(journal, id, (j) => edited({ ...j, name }))
export const moveNote = (journal: unknown, id: string, folder: string | null): unknown[] => patchNote(journal, id, (j) => ({ ...j, folder }))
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
/** 换一页的 5etools 正文。 */
export const setPageEntries = (journal: unknown, id: string, pageId: string, entries: unknown[]): unknown[] =>
  patchPage(journal, id, pageId, (p) => withFlags(p, { entries }))
/** 删笔记：从目录拿掉，同时从所有要素的 note 和地图的 journal（②）上摘掉（挂接不留坏指向）。 */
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
  const scenes = list(raw.scenes).map((s) => (object(s) && s.journal === id ? { ...s, journal: null, journalEntryPage: null } : s))
  return { ...raw, journal, layers, scenes }
}

/** 删文件夹：里面的笔记和子文件夹移到它的上一级（官方删文件夹不删内容的做法），挂接不断。 */
export function deleteNoteFolderIn(raw: Row, id: string): Row {
  const folders = list(raw.folders)
  const me = folders.find((f) => object(f) && f._id === id && f.type === NOTE_FOLDER_TYPE) as Row | undefined
  if (!me) throw new Error('文件夹不存在')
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
/** 通用规则（FVTT / 地图包）：「来源 · 地图名」一层。 */
export const defaultSourceFolder: SourceFolderRule = (o) => [`来源 · ${o.sceneName || o.note.source || '未知地图'}`]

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
