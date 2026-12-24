// 限知下盖着的秘密（稿 §5.4.6，开发指令 §2.3）：打开时把正文文档里的秘密换成占位（只有第几块、大约多长，没有字），原来那几块留在内存里；存之前换回去，再走平时那条「没动过的照抄原文」，所以没露出来的一个字节都不变。
//   指令里写的是在存档的写法上盖和放回；改在编辑器文档上做，是因为几个字的秘密外面可能套着粗体、保底块、表格格子，在文档上它们都是同一种样子，不用一种一种拆。占位不会进存档：存之前一定换掉，setNotePage 还会再查一遍。
import type { DocNode } from './note-doc'
import { pillText } from './note-pill'

/** 一块秘密：整段的是一个块，几个字的是挨着的几个行内节点。 */
export type Unit = DocNode[]
const isBlockSecret = (n: DocNode): boolean => n.type === 'secretBlock' || n.type === 'secretInner' || (n.type === 'raw' && (n.attrs?.data as { type?: unknown; secret?: unknown } | null)?.type === 'trpgHtml' && (n.attrs!.data as { secret?: unknown }).secret === true)
export const hasSecret = (n: DocNode): boolean => !!n.marks?.some((m) => m.type === 'secret')
const lengthOf = (l: readonly DocNode[]): number => l.reduce((s, n) => s + (n.type === 'text' ? n.text?.length ?? 0 : n.type === 'pill' ? pillText(String(n.attrs?.raw), n.attrs?.text as string | null).length + 2 : 1), 0)
const blockHole = (n: number): DocNode => ({ type: 'hiddenBlock', attrs: { n } })
export const textHole = (n: number, unit: Unit): DocNode => ({ type: 'hiddenText', attrs: { n, len: Math.max(1, lengthOf(unit)) } })

/** 盖住全部秘密。units[n] = 第 n 块原来是什么（按正文从前往后数）。 */
export function coverDoc<T extends DocNode>(doc: T): { doc: T; units: Unit[] } {
  const units: Unit[] = []
  const walk = (n: DocNode): DocNode => {
    if (isBlockSecret(n)) { units.push([n]); return blockHole(units.length - 1) }
    if (!n.content) return n
    const out: DocNode[] = []
    for (let i = 0; i < n.content.length; i++) {
      const c = n.content[i]!
      if (!hasSecret(c)) { out.push(walk(c)); continue }
      const run: DocNode[] = [c]
      while (i + 1 < n.content.length && hasSecret(n.content[i + 1]!)) run.push(n.content[++i]!)
      units.push(run); out.push(textHole(units.length - 1, run))
    }
    return { ...n, content: out }
  }
  return { doc: walk(doc) as T, units }
}
/** 换回来。盖着的占位在编辑里删不掉；万一少了哪一块，接在最后面，不丢。open = 已经露出来的（它们现在就在正文里，由人改）。 */
export function uncoverDoc<T extends DocNode>(doc: T, units: readonly Unit[], open: ReadonlySet<number>): T {
  const back = new Set<number>()
  const walk = (n: DocNode): DocNode[] => {
    if (n.type === 'hiddenBlock' || n.type === 'hiddenText') { const i = Number(n.attrs?.n); if (back.has(i) || !units[i]) return []; back.add(i); return units[i]!.flatMap(walk) } // 露着的一块里可能裹进过另一块盖着的，一层层换
    return [n.content ? { ...n, content: n.content.flatMap(walk) } : n]
  }
  const out = walk(doc)[0]!, lost = units.flatMap((u, i) => (open.has(i) || back.has(i) ? [] : [u]))
  if (!lost.length) return out as T
  console.error(`[trpg-assistant] 有 ${lost.length} 块盖着的秘密不在正文里了，接在最后面放回去`)
  return { ...out, content: [...(out.content ?? []), ...lost.map((u) => (u[0]!.type === 'text' || u[0]!.type === 'pill' || hasSecret(u[0]!) ? { type: 'paragraph', content: u } : u[0]!))] } as T
}
/** 一块里有没有盖着的。 */
export const hasHole = (n: DocNode): boolean => n.type === 'hiddenBlock' || n.type === 'hiddenText' || !!n.content?.some(hasHole)
/** 正文里有没有占位（存进存档以前查）。 */
export const holds = (v: unknown): boolean => { const s = JSON.stringify(v) ?? ''; return s.includes('"trpgHidden"') || s.includes('{@trpgHidden ') }
