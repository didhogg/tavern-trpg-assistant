// 地点自己写的字里提到谁（P8-rendering 支线 2）。纯函数，不认网站。
//   [[目标|显示]]：百科的通行写法（wiki-text.ts）。
//   网址：某个参数的值是同一张表的编号，还要同一种网址写法的整批核对过——九成以上的编号找得到，并且过半的标题就是目标的名字；找不到的那几条照旧是普通网址。
import { isObject } from '../../saves/state'
import { plainName } from '../sources/match-records'
import { WIKI } from '../wiki-text'

type Doc = Record<string, unknown>
/** 这些格里写着的词条目标（说明一类的文字格，不看名字、编号）。 */
export function wikiTargets(p: Doc): string[] {
  const out = new Set<string>()
  for (const [k, v] of Object.entries(p)) if (typeof v === 'string' && !k.startsWith('_') && v.includes('[[')) for (const m of v.matchAll(WIKI)) out.add(m[1]!.trim())
  return [...out]
}
/** 链接名：这个地点在百科上叫什么（连到哪一页）。只看说的就是页面的那几列，整格是网址的不算。读取器单独记了页面名的（_page）只认它。 */
export const linkedNames = (p: Doc): string[] => (typeof p._page === 'string' ? [p._page] : Object.entries(p).flatMap(([k, v]) => (/^(link|article|page|wiki|wiki_?page|link_?page)$/i.test(k) && typeof v === 'string' && v.trim() && !/^https?:/i.test(v.trim()) ? [v.trim()] : [])))

interface Row { id: string; name: string; value: Doc }
const MARKDOWN = /\[([^\]\n]*)\]\((https?:\/\/(?:[^\s()]|\([^\s()]*\))+)\)/gi
const ANCHOR = /<a\b[^>]*?\bhref\s*=\s*["'](https?:\/\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi
const BRACKET = /(?<!\[)\[(https?:\/\/[^\s\]]+)\s+([^\]\n]+)\]/gi
const linksIn = (p: Doc): Array<{ title: string; url: string }> => {
  const out: Array<{ title: string; url: string }> = []
  const walk = (v: unknown, depth: number): void => {
    if (typeof v === 'string') {
      if (/^https?:\/\/\S+$/i.test(v.trim())) { out.push({ title: '', url: v.trim() }); return }
      if (!v.includes('http')) return
      // 说明里写着的链接：[字](网址)、<a href="网址">字</a>、[网址 字]
      for (const m of v.matchAll(MARKDOWN)) out.push({ title: m[1]!, url: m[2]! })
      for (const m of v.matchAll(ANCHOR)) out.push({ title: m[2]!.replace(/<[^>]*>/g, ''), url: m[1]!.replace(/&amp;/g, '&') })
      for (const m of v.matchAll(BRACKET)) out.push({ title: m[2]!, url: m[1]! })
      return
    }
    if (depth > 3) return
    if (Array.isArray(v)) { for (const x of v) walk(x, depth + 1); return }
    if (!isObject(v)) return
    const url = [v.url, v.href].find((x): x is string => typeof x === 'string' && /^https?:\/\//i.test(x.trim())), title = [v.title, v.label, v.name, v.text].find((x): x is string => typeof x === 'string')
    if (url) out.push({ title: title ?? '', url: url.trim() }); else for (const x of Object.values(v)) walk(x, depth + 1)
  }
  for (const [k, v] of Object.entries(p)) if (!k.startsWith('_')) walk(v, 0)
  return out
}
/** 核对过的网址写法：这张表里哪个网址指着哪一行（下标）。指向表外、对不上的 = null。 */
export function urlTargets(rows: readonly Row[]): (url: string) => number | null {
  const { at, forms } = urlForms(rows)
  return (url) => {
    let u: URL
    try { u = new URL(url) } catch { return null } // 不是合法网址：照普通文字
    for (const [k, value] of u.searchParams) { const to = forms.has(`${u.origin}${u.pathname}\n${k}`) ? at.get(value) : undefined; if (to !== undefined) return to }
    return null
  }
}
function urlForms(rows: readonly Row[]): { at: Map<string, number>; forms: Map<string, Array<{ from: number; value: string }>> } {
  // 编号按次序起的那种行，写着「编号」的按它对（网址参数里写的是它）
  const at = new Map(rows.map((r, i) => [r.id.startsWith('#') && r.value.编号 !== undefined ? String(r.value.编号) : r.id, i])), found = new Map<string, Array<{ from: number; title: string; value: string }>>()
  rows.forEach((r, from) => {
    for (const l of linksIn(r.value)) {
      let u: URL
      try { u = new URL(l.url) } catch { continue } // 不是合法网址：照普通文字
      for (const [k, value] of u.searchParams) { const form = `${u.origin}${u.pathname}\n${k}`, list = found.get(form); if (list) list.push({ from, title: l.title, value }); else found.set(form, [{ from, title: l.title, value }]) }
    }
  })
  const forms = new Map<string, Array<{ from: number; value: string }>>()
  for (const [form, list] of found) {
    const good = list.filter((x) => at.has(x.value))
    if (good.length * 10 < list.length * 9) continue
    // 指着自己的（记录自带的网页地址）不参加投票
    const voting = list.filter((x) => at.get(x.value) !== x.from), right = voting.filter((x) => plainName(x.title) && plainName(x.title) === plainName(rows[at.get(x.value)!]?.name ?? '')).length
    if (right * 2 <= voting.length) continue
    forms.set(form, good)
  }
  return { at, forms }
}
/** 同一张表里谁链接到谁（下标）。 */
export function urlLinks(rows: readonly Row[]): Array<{ from: number; to: number }> {
  const { at, forms } = urlForms(rows), out = new Map<string, { from: number; to: number }>()
  for (const list of forms.values()) for (const x of list) { const to = at.get(x.value)!; if (to !== x.from) out.set(`${x.from}/${to}`, { from: x.from, to }) }
  return [...out.values()]
}
