/**
 * 送出前去掉累赘写法（P11-2 ③）：只去排版符号，文字一个不删、不改顺序。
 *
 *   表格：去掉对齐用的空格与 |---| 分隔行，每行写成「格 | 格」（表头照留，AI 靠它知道每列是什么）
 *   标题井号、引用号 >、加粗 / 斜体星号、分隔线（--- *** ___）、多余空行
 *
 * 不碰：列表的「- 」、骰子与数字、括号、圆圈（○ ●）——这些带意思。
 * 真机 12-11：一份 3.2 万 tok 的整篇约省 7.5%，其中表格对齐空格占一半多。
 */
const RULE = /^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/
const TABLE_SEP = /^\s*\|?(?:\s*:?-+:?\s*\|)+\s*:?-*:?\s*\|?\s*$/

export function compactText(text: string): string {
  const out: string[] = []
  for (const raw of text.split('\n')) {
    let line = raw.replace(/^(?:>\s?)+/, '')
    if (RULE.test(line) || TABLE_SEP.test(line)) continue
    line = line.replace(/^#{1,6}\s+/, '')
    const t = line.trim()
    if (t.startsWith('|') && t.endsWith('|') && t.length > 1) line = t.slice(1, -1).split('|').map((c) => c.trim()).join(' | ')
    line = line.replace(/\*{1,3}([^*\n]+?)\*{1,3}/g, '$1').replace(/\s+$/, '')
    if (!line.trim()) continue
    out.push(line)
  }
  return out.join('\n')
}
