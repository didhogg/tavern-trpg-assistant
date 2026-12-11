import { readerChapters, readerSections } from '../library/reader-content'
import type { AiNode } from './tree'
import type { AiText } from './texts'

/**
 * 书 / 冒险 / 文档给 AI（P11-1 T2b，D9）：按章、按小节成块，和阅读器同一套拆法（library/reader-content.ts）。
 *
 *   book → 《书》 book/<库>:<类别>:<编号>
 *             → 第 N 章 …/<章序号>
 *                 → 章首 …/<章序号>/_intro（第一个小节前、不属于小节的内容）
 *                 → 各小节 …/<章序号>/<小节名>#<第几个同名>（只含自己的内容，下级小节各成一块：拼起来正好整章、不重复）
 *
 * 书只按你的勾选送（预设不管书）：送法挂在书 / 章 / 小节上，整本 / 整章设一次，下面全跟。
 * 「只给名字」的小节送达时按章合成目录大纲（T3）。
 */
export interface BookId { set: string; prop: string; id: string }
export interface BookBlock { nodeId: string; chapter: number; name: string; depth: number; entries: unknown[] }
export interface BookOutline extends BookId {
  nodeId: string
  name: string
  chapters: Array<{ nodeId: string; name: string; blocks: BookBlock[] }>
}

export const bookNodeId = (b: BookId): string => `book/${b.set}:${b.prop}:${b.id}`

/** 开关表里提到过的书（任何一层设过送法）。 */
export function booksInSettings(overrides: Record<string, unknown>): BookId[] {
  const seen = new Map<string, BookId>()
  for (const id of Object.keys(overrides)) {
    const m = /^book\/([^:/]+):([^:/]+):([^/]+)/.exec(id)
    if (m && !seen.has(m[0])) seen.set(m[0], { set: m[1], prop: m[2], id: m[3] })
  }
  return [...seen.values()]
}

/** 书的正文 → 章 / 小节块。data = 书的章节数组（作者 bookData / adventureData 的 data），contents = 作者目录。 */
export function bookOutline(book: BookId, name: string, data: unknown[], contents?: Parameters<typeof readerChapters>[1]): BookOutline {
  const nodeId = bookNodeId(book)
  const chapters = readerChapters(data, contents).map((ch, ci) => {
    const chId = `${nodeId}/${ci}`
    const { intro, sections } = readerSections(ch.entry)
    const blocks: BookBlock[] = []
    if (intro.length) blocks.push({ nodeId: `${chId}/_intro`, chapter: ci, name: ch.name, depth: 0, entries: intro })
    for (const s of sections) blocks.push({ nodeId: `${chId}/${encodeURIComponent(s.key)}#${s.index}`, chapter: ci, name: s.name, depth: s.depth + 1, entries: [s.block] })
    return { nodeId: chId, name: ch.name, blocks }
  })
  return { ...book, nodeId, name, chapters }
}

export function bookNodes(books: BookOutline[]): AiNode[] {
  if (!books.length) return []
  const nodes: AiNode[] = [{ id: 'book', label: '书籍与冒险', kind: 'group', parent: null }]
  for (const b of books) {
    nodes.push({ id: b.nodeId, label: b.name, kind: 'item', parent: 'book' })
    for (const ch of b.chapters) {
      nodes.push({ id: ch.nodeId, label: ch.name, kind: 'item', parent: b.nodeId })
      for (const blk of ch.blocks) {
        nodes.push({ id: blk.nodeId, label: blk.name, kind: 'block', parent: ch.nodeId, overrideChain: [blk.nodeId, ch.nodeId, b.nodeId], ruleChain: ['book'] })
      }
    }
  }
  return nodes
}

/** 一块的标题行：《书》› 章 › 小节。 */
export function bookTitle(book: BookOutline, blk: BookBlock): string {
  const ch = book.chapters[blk.chapter]
  return blk.nodeId.endsWith('/_intro') ? `【书·《${book.name}》› ${ch.name}】` : `【书·《${book.name}》› ${ch.name} › ${blk.name}】`
}

/** 一块的文字（作者 Markdown 默认渲染，小窗 aiEntries）。 */
export async function bookText(book: BookOutline, blk: BookBlock, render: (entries: unknown[]) => Promise<string>): Promise<AiText> {
  return { title: bookTitle(book, blk), text: await render(blk.entries) }
}

/** 「只给名字」：一章的目录大纲。 */
export function chapterOutline(book: BookOutline, chapter: number, names: string[]): string {
  const ch = book.chapters[chapter]
  return `《${book.name}》${ch.name}${names.length ? `（含：${names.join('、')}）` : ''}`
}
