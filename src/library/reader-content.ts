// 书 / 冒险 / 文档的章节与小节解析（纯数据处理）：阅读器与 AI 可见性（P11-1 T2b 书的块）共用。原在 ui/libview，T2b 挪到【库】层。
import { splitInline, tagLabel } from './inline-text'

type Header = string | { header?: string; index?: number; depth?: number; id?: string }
export interface ReaderHeading { name: string; index: number; depth: number; /** 作者给这一节的编号。 */ id?: string }
interface ChapterMeta { name?: string; headers?: Header[] }
interface NamedBlock { id?: string; name?: string; type?: string; entries?: unknown[] }

/** 作者的 {@quickref} 只指得到这一本（utils.js 的 URL_TO_HASH_BUILDER 写死的）；它的章和节都没有编号，靠标题、第几章、同名的第几个认。 */
export const QUICKREF = 'bookref-quick'

export const headingText = (title: string): string => splitInline(title).map((part) => part.kind === 'text' ? part.text : tagLabel(part.content, part.tag)).join('').trim()
export const headingKey = (title: string): string => headingText(title).toLowerCase()

/** 带名字、算一个小节的块类型（阅读器目录与 AI 小节块同一份）。 */
const SECTION_TYPES = ['section', 'entries', 'inset', 'insetReadaloud', 'variant', 'variantInner']
const isSection = (item: NamedBlock): boolean => !!item.name && SECTION_TYPES.includes(item.type ?? 'entries')

function bodyHeaders(block: unknown, depth = 0): Header[] {
  if (Array.isArray(block)) return block.flatMap((child) => bodyHeaders(child, depth))
  if (!block || typeof block !== 'object') return []
  const item = block as NamedBlock
  const own = isSection(item)
  const children = bodyHeaders(item.entries, own ? depth + 1 : depth)
  return own ? [{ header: item.name, depth, ...(item.id ? { id: item.id } : {}) }, ...children] : children
}

export function readerChapters(data: unknown[], contents?: ChapterMeta[]) {
  return data.map((entry, i) => {
    const block = entry as NamedBlock | null
    const meta = contents?.[i]
    const counts = new Map<string, number>()
    const fromBody = bodyHeaders(block?.entries)
    const all = fromBody.length ? fromBody : meta?.headers ?? []
    const headings = all.flatMap((header): ReaderHeading[] => {
      const name = typeof header === 'string' ? header : header.header
      if (!name) return []
      const key = headingKey(name)
      const index = counts.get(key) ?? 0
      counts.set(key, index + 1)
      return [{ name, index: typeof header === 'string' ? index : header.index ?? index, depth: typeof header === 'string' ? 0 : header.depth ?? 0, ...(typeof header !== 'string' && header.id ? { id: header.id } : {}) }]
    })
    return { name: block?.name ?? meta?.name ?? `第 ${i + 1} 章`, ...(block?.id ? { id: block.id } : {}), entry, headings }
  })
}

/** 这一章里第 n 个标题下面的那一块；次序和目录（bodyHeaders）同一种走法。正文里没有带名字的小节 = null。 */
export function headingBlock(chapter: unknown, n: number): unknown {
  let left = n
  const walk = (x: unknown): unknown => {
    if (Array.isArray(x)) { for (const c of x) { const hit = walk(c); if (hit) return hit } return null }
    if (!x || typeof x !== 'object') return null
    if (isSection(x as NamedBlock) && left-- === 0) return x
    return walk((x as NamedBlock).entries)
  }
  return walk((chapter as NamedBlock | null)?.entries)
}
/** 按作者编号找一章、一节：heading = 这一章里的第几个标题；null = 就是这一章。找不到 = null。 */
export function findPart(chapters: ReturnType<typeof readerChapters>, id: string): { chapter: number; heading: number | null; name: string; within: string } | null {
  for (const [chapter, c] of chapters.entries()) {
    if (c.id === id) return { chapter, heading: null, name: headingText(c.name), within: '' }
    const heading = c.headings.findIndex((h) => h.id === id)
    if (heading >= 0) return { chapter, heading, name: headingText(c.headings[heading]!.name), within: headingText(c.name) }
  }
  return null
}

export interface ReaderSection {
  name: string
  /** headingKey + 第几个同名（和阅读器目录 / 正文标题的定位一致）。 */
  key: string
  index: number
  depth: number
  /** 这一小节自己的内容：去掉了带名字的下级小节（下级各自成块），拼起来正好是整章、不重复。 */
  block: NamedBlock
}

/**
 * 一章拆成「章首（第一个小节之前的内容 + 不属于任何小节的段落）」和各小节（P11-1 D9：书按章 / 小节送给 AI）。
 * 小节的顺序与编号和 readerChapters 的目录同一种走法（先序），所以同一个小节两边编号一致。
 */
export function readerSections(entry: unknown): { intro: unknown[]; sections: ReaderSection[] } {
  const counts = new Map<string, number>()
  const sections: ReaderSection[] = []
  const strip = (entries: unknown, depth: number): unknown[] => {
    if (!Array.isArray(entries)) return []
    const kept: unknown[] = []
    for (const child of entries) {
      if (child && typeof child === 'object' && !Array.isArray(child) && isSection(child as NamedBlock)) {
        const item = child as NamedBlock
        const key = headingKey(String(item.name))
        const index = counts.get(key) ?? 0
        counts.set(key, index + 1)
        const at = sections.length
        sections.push({ name: String(item.name), key, index, depth, block: item })
        sections[at] = { ...sections[at], block: { ...item, entries: strip(item.entries, depth + 1) } }
      } else if (child && typeof child === 'object' && !Array.isArray(child) && Array.isArray((child as NamedBlock).entries)) {
        // 没名字的外壳（如无名 entries）里也可能包着带名字的小节：目录（bodyHeaders）会列出它们，这里同样拆出去，外壳留在原处
        kept.push({ ...(child as NamedBlock), entries: strip((child as NamedBlock).entries, depth) })
      } else kept.push(child)
    }
    return kept
  }
  const block = entry as NamedBlock | null
  const intro = strip(block?.entries, 0)
  return { intro, sections }
}
