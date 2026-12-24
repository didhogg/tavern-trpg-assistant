// 网页文字切成顶层的块（导入的日志用）：不依赖浏览器 DOM，自己按标签配对，读不懂的括号、没配上的标签一律留着，不丢字。
//   认网页文字只有一处：note-body.ts 打开时转成 5etools 正文；这里只管切。

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'])

// ───── 切顶层 ─────
export interface Piece { html: string; kind: 'el' | 'text' | 'raw'; name?: string; attrs?: string; inner?: string }
const TAG = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>/y
/** 一段 HTML 切成顶层的块：元素（带它的整段）、文字、注释 / 游离的标签（raw）。读不懂的括号 / 没配上的标签一律并进原样块，不丢字。 */
export function splitTopLevel(html: string): Piece[] {
  const out: Piece[] = []
  let i = 0
  // 块与块之间的空白（换行、缩进）并进后面那一块的整段里，原文写回时不丢；最后剩下的并进最后一块
  let gap = ''
  const push = (p: Piece): void => {
    if (p.kind === 'text' && !p.html.trim()) { gap += p.html; return }
    if (gap) { p.html = gap + p.html; gap = '' }
    out.push(p)
  }
  while (i < html.length) {
    if (html[i] !== '<') { const j = html.indexOf('<', i); const end = j < 0 ? html.length : j; push({ html: html.slice(i, end), kind: 'text' }); i = end; continue }
    if (html.startsWith('<!--', i)) { const j = html.indexOf('-->', i + 4); const end = j < 0 ? html.length : j + 3; push({ html: html.slice(i, end), kind: 'raw' }); i = end; continue }
    TAG.lastIndex = i
    const m = TAG.exec(html)
    if (!m) { push({ html: html.slice(i, i + 1), kind: 'text' }); i++; continue } // 单独一个 <：当文字
    const [all, close, nameRaw, attrs] = m as unknown as [string, string, string, string]
    const name = nameRaw.toLowerCase()
    if (close) { push({ html: all, kind: 'raw' }); i += all.length; continue } // 游离的结束标签
    if (VOID.has(name) || attrs.trim().endsWith('/')) { push({ html: all, kind: 'el', name, attrs, inner: '' }); i += all.length; continue }
    // 配对：同名标签计深度（其余标签不管，容忍写得不规范的 HTML）
    let depth = 1, endAt = -1, innerEnd = -1
    const k = i + all.length
    const re = new RegExp(`<(/?)${name}(?=[\\s>/])((?:"[^"]*"|'[^']*'|[^>"'])*)>`, 'gi')
    re.lastIndex = k
    for (let t = re.exec(html); t; t = re.exec(html)) {
      if (t[1]) depth--; else if (!t[2]!.trim().endsWith('/')) depth++
      if (depth === 0) { innerEnd = t.index; endAt = t.index + t[0].length; break }
    }
    if (endAt < 0) { push({ html: html.slice(i), kind: 'raw' }); break } // 没闭合：剩下整段原样
    push({ html: html.slice(i, endAt), kind: 'el', name, attrs, inner: html.slice(k, innerEnd) })
    i = endAt
  }
  if (gap && out.length) out[out.length - 1]!.html += gap
  return out
}
