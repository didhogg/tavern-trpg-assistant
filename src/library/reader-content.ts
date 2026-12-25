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

export interface TocNode {
  name: string
  /** 0 = 章。 */
  depth: number
  id?: string
  /** 作者书目里写了的（章算）。 */
  listed: boolean
  /** 标题在提示框、朗读框里（自己是框，或在框里面）。 */
  boxed: boolean
  /** 旧键：headingKey + 第几个同名（readerSections、AI 小节块的认法）。 */
  key: string
  /** 旧键里的第几个同名；书目点名的数据卡、列表项不是旧小节 = -1。 */
  index: number
  /** 这一章的第几个旧小节（和旧目录的次序一样）；章自己、数据卡、列表项 = null。 */
  at: number | null
  /** 画出来的正文里，同名标题的第几个（阅读器照它滚过去）；章 = -1。 */
  nth: number
  /** 这一节的正文块（章 = 整章）。 */
  block: unknown
  kids: TocNode[]
}
const BOXES = ['inset', 'insetReadaloud', 'variant', 'variantInner', 'variantSub']
/** 阅读器会画出标题的块（EntryBody 里那两类，加上数据卡）。 */
const TITLED = [...SECTION_TYPES, ...BOXES, 'item', 'itemSub', 'itemSpell', 'statblock', 'statblockInline']
const titleOf = (item: NamedBlock & { displayName?: string; data?: { name?: string }; statblockData?: { name?: string } }): string => {
  const type = item.type ?? 'entries'
  if (!TITLED.includes(type)) return ''
  return String((type.startsWith('statblock') ? item.displayName ?? item.statblockData?.name ?? item.data?.name ?? item.name : item.name) ?? '')
}

/**
 * 阅读器、挑书页的目录树（切笔记也用它）：层级照作者书目；作者没列的小节挂在正文里包着它的那一条下面（没有就挂章下）。
 * 书目只写了章名的章照正文自己的层级。missing = 书目写了、正文里找不到的。
 */
export function readerToc(data: unknown[], contents?: ChapterMeta[]): { chapters: TocNode[]; missing: Array<{ chapter: number; name: string }> } {
  const missing: Array<{ chapter: number; name: string }> = [], used = new Set<ChapterMeta>()
  const chapters = data.map((entry, i): TocNode => {
    const block = entry as NamedBlock | null
    const meta = contents?.length === data.length ? contents[i] : contents?.find((c) => !used.has(c) && !!c.name && headingKey(c.name) === headingKey(block?.name ?? ''))
    if (meta) used.add(meta)
    const name = block?.name ?? meta?.name ?? `第 ${i + 1} 章`
    const top: TocNode = { name, depth: 0, ...(block?.id ? { id: block.id } : {}), listed: true, boxed: false, key: headingKey(name), index: 0, at: null, nth: -1, block: entry, kids: [] }

    // 正文里画得出的标题，照先后；up = 包着它的那个旧小节
    const found: Array<{ node: TocNode; pos: number; up: number | null }> = [], counts = new Map<string, number>(), drawn = new Map<string, number>()
    let sections = 0
    const next = (map: Map<string, number>, key: string): number => { const n = map.get(key) ?? 0; map.set(key, n + 1); return n }
    const walk = (x: unknown, up: number | null, boxed: boolean, plain: boolean): void => {
      if (Array.isArray(x)) { for (const c of x) walk(c, up, boxed, plain); return }
      if (!x || typeof x !== 'object') return
      const item = x as NamedBlock & { items?: unknown; entry?: unknown; wrapped?: unknown; tables?: unknown }
      // 旧小节 = 只顺着 entries 走得到的那些（和 bodyHeaders 同一种走法）
      const old = plain && isSection(item), title = titleOf(item), inBox = boxed || BOXES.includes(item.type ?? '')
      let below = up
      if (title) {
        const key = headingKey(title), pos = found.length
        found.push({ pos, up, node: { name: title, depth: 0, ...(item.id ? { id: item.id } : {}), listed: false, boxed: inBox, key, index: old ? next(counts, key) : -1, at: old ? sections++ : null, nth: next(drawn, key), block: item, kids: [] } })
        if (old) below = pos
      }
      walk(item.entries, below, inBox, plain)
      for (const inner of [item.entry, item.items, item.wrapped, item.tables]) walk(inner, below, inBox, false)
    }
    walk(block?.entries, null, false, true)

    const posOf = new Map(found.map((f) => [f.node, f.pos]))
    // 作者列的：照书目的次序和 depth 排
    const stack: Array<{ node: TocNode; depth: number }> = []
    for (const header of meta?.headers ?? []) {
      const said = typeof header === 'string' ? header : header.header
      if (!said) continue
      const key = headingKey(said), free = found.filter((f) => !f.node.listed && f.node.key === key), old = free.filter((f) => f.node.at !== null)
      const hit = (typeof header !== 'string' && header.index !== undefined ? old.find((f) => f.node.index === header.index) : undefined) ?? old[0] ?? free[0]
      const depth = typeof header === 'string' ? 0 : header.depth ?? 0
      while (stack.length && stack.at(-1)!.depth >= depth) stack.pop()
      if (!hit) { missing.push({ chapter: i, name: said }); continue }
      hit.node.listed = true
      ;(stack.at(-1)?.node ?? top).kids.push(hit.node)
      stack.push({ node: hit.node, depth })
    }
    // 没列的旧小节：挂在包着它的那一条下面，和排好的兄弟照正文先后插
    for (const { node, pos, up } of found) {
      if (node.listed || node.at === null) continue
      const kids = (up === null ? top : found[up]!.node).kids, after = kids.findIndex((k) => posOf.get(k)! > pos)
      kids.splice(after < 0 ? kids.length : after, 0, node)
    }
    const deepen = (n: TocNode): void => { for (const k of n.kids) { k.depth = n.depth + 1; deepen(k) } }
    deepen(top)
    return top
  })
  return { chapters, missing }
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
