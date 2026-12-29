// 一本书的正文按目录切成笔记（纯函数）：书目列的、区块指着的小节各一篇；有正文又有小节 = 带下级的一篇；只有小节 = 文件夹。
//   每篇编号只由「哪套资料、哪本书、哪一节」算出来，同一节永远是同一篇；标题同名的很多，不按标题算。
import { authorMapKey } from '../../library/map-identity'
import { headingText, readerToc, type TocNode } from '../../library/reader-content'

type Row = Record<string, unknown>
const object = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)

export interface BookInput { set: string; prop: string; corpus: string; name: string; data: unknown[]; contents?: unknown }
export interface CutFolder { id: string; name: string; parent: string | null; sort: number; /** 这个文件夹是哪一篇的下级（那一篇放在里面）。 */ head?: string }
export interface CutNote { id: string; page: string; name: string; folder: string; sort: number; entries: unknown[] }
export interface BookCut {
  /** 书的那个文件夹（放在「我的文件夹」最外层）。 */
  top: string
  folders: CutFolder[]
  notes: CutNote[]
  /** 正文里的小节编号 → 装着它的那一篇（图钉照它挂）。 */
  noteOf: Map<string, string>
  /** 库里的地图编号 → 正文里直接装着那张图的那一篇（整张图的说明）。 */
  mapNote: Map<string, string>
  /** 书目写了、正文里没有的。 */
  missing: string[]
}

/** 资料库引用里写这个代替图编号 = 只导笔记（图已经在战役里了）。 */
export const NOTES_ONLY = '@notes'
/** 和图一起导入的一本书。 */
export interface BookImport {
  cut: BookCut
  set: string; prop: string; corpus: string
  /** 整本导 = 每一节都进；只挑了几张图 = 只进那几张图的图钉指着的。 */
  full: boolean
  /** 记"这本书导过哪些节"的那份原件在这批输入里的文件名。 */
  file: string
}

const DIGITS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'
/** 固定的 16 位编号：两路 FNV-1a。 */
export function stableId(text: string): string {
  let a = 0x811c9dc5, b = 0x01000193 ^ text.length
  for (let i = 0; i < text.length; i++) { const c = text.charCodeAt(i); a = Math.imul(a ^ c, 0x01000193) >>> 0; b = Math.imul(b ^ c, 0x85ebca6b) >>> 0; b = (b ^ (b >>> 13)) >>> 0 }
  let out = ''
  for (let n of [a, b]) for (let i = 0; i < 8; i++) { out += DIGITS[n % 62]; n = Math.floor(n / 62) + (i + 1) * 7 }
  return out
}

/** 战役里哪一篇装着某本书编号是 id 的那一块：以它为题的那篇；没有就在这本书的文件夹里找正文带着它的那篇。 */
export function bookNoteOf(notes: ReadonlyArray<{ id: string; folder?: string | null; pages: ReadonlyArray<{ entries?: unknown }> }>, folders: ReadonlyArray<{ id: string; parent?: string | null }>, set: string, prop: string, corpus: string, id: string): string | null {
  const own = stableId(`${set}|${prop}|${corpus}|n|id:${id}`)
  if (notes.some((n) => n.id === own)) return own
  // 书里的块编号只在一本书里唯一
  const inside = new Set([stableId(`${set}|${prop}|${corpus}|f|`)])
  for (let grew = true; grew;) { grew = false; for (const f of folders) if (f.parent && inside.has(f.parent) && !inside.has(f.id)) { inside.add(f.id); grew = true } }
  const mark = `"id":${JSON.stringify(id)}`
  return notes.find((n) => n.folder && inside.has(n.folder) && n.pages.some((p) => JSON.stringify(p.entries ?? null).includes(mark)))?.id ?? null
}

const SECTIONS = new Set(['section', 'entries', undefined])
/** 区块指着的小节编号（图片自带的 mapRegions）。 */
export function areasOf(data: unknown): Set<string> {
  const out = new Set<string>()
  const walk = (v: unknown): void => {
    if (Array.isArray(v)) { for (const x of v) walk(x); return }
    if (!object(v)) return
    if (Array.isArray(v.mapRegions)) for (const r of v.mapRegions) if (object(r) && typeof r.area === 'string') out.add(r.area)
    for (const x of Object.values(v)) walk(x)
  }
  walk(data)
  return out
}
const plainName = (s: unknown): string => headingText(String(s ?? '')).replace(/\|/g, '｜').replace(/\{/g, '｛').replace(/\}/g, '｝').trim()

export function cutBook(book: BookInput): BookCut {
  const areas = areasOf(book.data), toc = readerToc(book.data, book.contents as Parameters<typeof readerToc>[1])
  const key = (kind: string, at: string): string => stableId(`${book.set}|${book.prop}|${book.corpus}|${kind}|${at}`)
  const top = key('f', '')
  const out: BookCut = { top, folders: [{ id: top, name: plainName(book.name) || book.corpus, parent: null, sort: 0 }], notes: [], noteOf: new Map(), mapNote: new Map(), missing: toc.missing.map((m) => m.name) }
  const usedKeys = new Set<string>()

  toc.chapters.forEach((chapter, ix) => {
    // 哪些块单独成篇
    const cut = new Set<unknown>()
    const listed = (n: TocNode): boolean => n.kids.some((k) => k.listed || listed(k))
    const bare = !listed(chapter)
    const pick = (n: TocNode, level: number): void => {
      for (const k of n.kids) {
        const id = (k.block as Row | null)?.id, section = SECTIONS.has((k.block as Row | null)?.type as string | undefined)
        if (k.listed || (section && typeof id === 'string' && areas.has(id)) || (bare && section && !k.boxed && level <= 2)) cut.add(k.block)
        pick(k, level + 1)
      }
    }
    pick(chapter, 1)

    interface Made { lines: unknown[] }
    const build = (block: unknown, at: string, folder: string, sort: number): Made => {
      const b: Row = object(block) ? block : {}
      // 作者编号在同一本里也可能重复（第三方），重了就退回按位置认
      let mine = typeof b.id === 'string' ? `id:${b.id}` : `at:${at}`
      if (usedKeys.has(mine)) mine = `at:${at}`
      usedKeys.add(mine)
      const note = key('n', mine), box = key('f', mine), name = plainName(b.name) || (at.includes('.') ? '没有名字的小节' : chapter.name)
      const kidLines = new Set<unknown>(), ids: string[] = typeof b.id === 'string' ? [b.id] : []
      let kids = 0
      const take = (x: unknown, path: string): unknown[] => {
        const made = build(x, path, box, ++kids * 100)
        for (const l of made.lines) kidLines.add(l)
        return made.lines
      }
      const carry = (v: unknown, path: string): unknown => {
        if (Array.isArray(v)) return v.flatMap((x, i) => (cut.has(x) ? take(x, `${path}.${i}`) : [carry(x, `${path}.${i}`)]))
        if (!object(v)) return v
        if (typeof v.id === 'string') ids.push(v.id)
        const map = v.type === 'image' ? authorMapKey(v) : null
        if (map && !out.mapNote.has(map)) out.mapNote.set(map, note)
        return Object.fromEntries(Object.entries(v).map(([k, x]) => {
          if (!cut.has(x)) return [k, carry(x, `${path}.${k}`)]
          const lines = take(x, `${path}.${k}`)
          return [k, lines.length === 1 ? lines[0] : { type: 'entries', entries: lines }]
        }))
      }
      // 章、小节：里面的块就是正文；书目点名的别的块（提示框、数据卡）整块留着，名字挪到笔记名上
      let entries: unknown[]
      if (SECTIONS.has(b.type as string | undefined) || (!at.includes('.') && Array.isArray(b.entries))) entries = carry(b.entries ?? [], at) as unknown[]
      else { const { name: _n, ...rest } = b; void _n; entries = [carry(rest, at)] }
      const own = entries.some((e) => !kidLines.has(e)), targeted = typeof b.id === 'string' && areas.has(b.id)
      if (kids && !own && !targeted) {
        out.folders.push({ id: box, name, parent: folder, sort })
        for (const id of ids) out.noteOf.set(id, note)
        return { lines: [name, ...entries] }
      }
      if (kids) out.folders.push({ id: box, name, parent: folder, sort, head: note })
      out.notes.push({ id: note, page: key('p', mine), name, folder: kids ? box : folder, sort: kids ? 0 : sort, entries })
      for (const id of ids) out.noteOf.set(id, note)
      return { lines: [`{@link ${name}|trpg:note/${note}}`] }
    }
    build(chapter.block, String(ix), top, (ix + 1) * 100)
  })
  // 指着只当文件夹的那一节（没有那一篇）的编号不留
  const made = new Set(out.notes.map((n) => n.id))
  for (const [id, n] of out.noteOf) if (!made.has(n)) out.noteOf.delete(id)
  for (const [id, n] of out.mapNote) if (!made.has(n)) out.mapNote.delete(id)
  return out
}
