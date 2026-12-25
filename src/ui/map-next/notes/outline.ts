// 笔记的目录（稿 §5.4.16）：从正文文档现算，不存。层级照标题的级别，当前在哪、点了去哪都按正文里的位置。
import type { Node as PMNode } from '@tiptap/pm/model'

export interface Head { /** 正文里的位置。 */ pos: number; /** 作者写的层级（1 起）。 */ level: number; name: string; /** 设了秘密的标题、在秘密块里的标题。 */ secret: boolean }

const BOXES: ReadonlySet<string> = new Set(['secretBlock', 'secretInner'])
const secretSelf = (n: PMNode): boolean => BOXES.has(n.type.name) || typeof n.attrs.cover === 'number' || n.marks.some((m) => m.type.name === 'secret')

/** name = 屏幕上这个标题写的字（药丸的名字也算）。 */
export function headsOf(doc: PMNode, name: (pos: number, node: PMNode) => string): Head[] {
  const out: Head[] = []
  const walk = (node: PMNode, start: number, hidden: boolean): void => {
    node.forEach((child, offset) => {
      const pos = start + offset, secret = hidden || secretSelf(child)
      if (child.type.name !== 'heading') { if (!child.isTextblock) walk(child, pos + 1, secret); return }
      let inner = false
      child.descendants((x) => { if (secretSelf(x) || x.type.name === 'hiddenText') inner = true; return true })
      const text = name(pos, child).trim()
      if (text) out.push({ pos, level: Number(child.attrs.depth) || (Number(child.attrs.level) === 1 ? 1 : 2), name: text, secret: secret || inner })
    })
  }
  walk(doc, 0, false)
  return out
}

export interface TocItem extends Head { key: string; /** 树里第几层（0 起）：上面没有更大的标题就顶格。 */ depth: number; kids: boolean }
/** 标题排成树；同名的按出现先后分开记。 */
export function tocItems(heads: readonly Head[]): TocItem[] {
  const stack: number[] = [], seen = new Map<string, number>()
  const out = heads.map((h): TocItem => {
    while (stack.length && stack.at(-1)! >= h.level) stack.pop()
    const depth = stack.length, id = `${depth}:${h.name}`, n = seen.get(id) ?? 0
    stack.push(h.level); seen.set(id, n + 1)
    return { ...h, key: `${id}#${n}`, depth, kids: false }
  })
  out.forEach((x, i) => { x.kids = (out[i + 1]?.depth ?? 0) > x.depth })
  return out
}
