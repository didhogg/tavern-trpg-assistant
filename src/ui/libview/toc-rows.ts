// 书的目录树的行：阅读器和挑书页共用（和笔记目录同一种树）。
import { headingText, type TocNode } from '../../library/reader-content'
import type { TreeRow } from '../kit/tree/types'

export type TocRow = TreeRow & { node: TocNode; chapter: number }
export const chapterKey = (chapter: number): string => String(chapter)
export const tocKey = (chapter: number, node: TocNode): string => (node.nth < 0 ? chapterKey(chapter) : `${chapter}/${node.nth}/${node.key}`)
/** 打开章以后哪些接着开着：下面有作者列的；更细的收在箭头里。 */
export const opensByItself = (node: TocNode): boolean => node.kids.some((k) => k.listed || opensByItself(k))
export const flatToc = (node: TocNode): TocNode[] => node.kids.flatMap((k) => [k, ...flatToc(k)])

export function tocRows(chapters: ReadonlyArray<{ node: TocNode; chapter: number }>, o: {
  isOpen: (key: string) => boolean
  current?: string
  /** 给了 = 只留它认的行和它们的上级。 */
  only?: (chapter: number, node: TocNode) => boolean
}): TocRow[] {
  const out: TocRow[] = []
  const keep = (chapter: number, n: TocNode): boolean => !o.only || o.only(chapter, n) || n.kids.some((k) => keep(chapter, k))
  const add = (chapter: number, node: TocNode, path: string): void => {
    const key = tocKey(chapter, node), name = headingText(node.name), here = path ? `${path} › ${name}` : name
    const kids = node.kids.filter((k) => keep(chapter, k)), open = kids.length ? o.isOpen(key) : undefined
    out.push({ key, kind: 'head', depth: node.depth, name, path: here, node, chapter, ...(open === undefined ? {} : { open }) })
    // 正看到的那一节收在里面：竖杠落在收着它的那一行
    if (o.current === key || (!open && o.current && flatToc(node).some((k) => tocKey(chapter, k) === o.current))) out.at(-1)!.current = true
    if (open) for (const k of kids) add(chapter, k, here)
  }
  for (const c of chapters) add(c.chapter, c.node, '')
  return out
}
