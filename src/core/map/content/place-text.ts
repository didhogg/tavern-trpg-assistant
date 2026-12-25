// 地点自己写的字里提到谁（P8-rendering 支线 2）。纯函数，不认网站。
//   [[目标|显示]]：百科的通行写法；显示时去掉括号，原文不改。原文少写一个右括号的也认。
//   网址：某个参数的值是同一张表的编号，还要同一种网址写法的整批核对过——编号都找得到，并且过半的标题就是目标的名字。
import { isObject } from '../../saves/state'
import { plainName } from '../sources/match-records'

type Doc = Record<string, unknown>
const WIKI = /\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|([^\]]*))?\]\]?/g
/** 这些格里写着的词条目标（说明一类的文字格，不看名字、编号）。 */
export function wikiTargets(p: Doc): string[] {
  const out = new Set<string>()
  for (const [k, v] of Object.entries(p)) if (typeof v === 'string' && !k.startsWith('_') && v.includes('[[')) for (const m of v.matchAll(WIKI)) out.add(m[1]!.trim())
  return [...out]
}
/** 显示用：去掉括号，有显示字的用显示字。 */
export const plainWiki = (s: string): string => s.replace(WIKI, (_all, to: string, show?: string) => show?.trim() || to.trim())
/** 链接名：这个地点在百科上叫什么（连到哪一页）。只看说的就是页面的那几列，整格是网址的不算。读取器单独记了页面名的（_page）只认它。 */
export const linkedNames = (p: Doc): string[] => (typeof p._page === 'string' ? [p._page] : Object.entries(p).flatMap(([k, v]) => (/^(link|article|page|wiki|wiki_?page|link_?page)$/i.test(k) && typeof v === 'string' && v.trim() && !/^https?:/i.test(v.trim()) ? [v.trim()] : [])))

interface Row { id: string; name: string; value: Doc }
const linksIn = (p: Doc): Array<{ title: string; url: string }> => {
  const out: Array<{ title: string; url: string }> = []
  const walk = (v: unknown, depth: number): void => {
    if (typeof v === 'string') { if (/^https?:\/\//i.test(v.trim())) out.push({ title: '', url: v.trim() }); return }
    if (depth > 3) return
    if (Array.isArray(v)) { for (const x of v) walk(x, depth + 1); return }
    if (!isObject(v)) return
    const url = [v.url, v.href].find((x): x is string => typeof x === 'string' && /^https?:\/\//i.test(x.trim())), title = [v.title, v.label, v.name, v.text].find((x): x is string => typeof x === 'string')
    if (url) out.push({ title: title ?? '', url: url.trim() }); else for (const x of Object.values(v)) walk(x, depth + 1)
  }
  for (const [k, v] of Object.entries(p)) if (!k.startsWith('_')) walk(v, 0)
  return out
}
/** 同一张表里谁链接到谁（下标）。 */
export function urlLinks(rows: readonly Row[]): Array<{ from: number; to: number }> {
  const at = new Map(rows.map((r, i) => [r.id, i])), forms = new Map<string, Array<{ from: number; title: string; value: string }>>()
  rows.forEach((r, from) => {
    for (const l of linksIn(r.value)) {
      let u: URL
      try { u = new URL(l.url) } catch { continue } // 不是合法网址：照普通文字
      for (const [k, value] of u.searchParams) { const form = `${u.origin}${u.pathname}\n${k}`, list = forms.get(form); if (list) list.push({ from, title: l.title, value }); else forms.set(form, [{ from, title: l.title, value }]) }
    }
  })
  const out = new Map<string, { from: number; to: number }>()
  for (const list of forms.values()) {
    if (!list.every((x) => at.has(x.value))) continue
    const right = list.filter((x) => plainName(x.title) && plainName(x.title) === plainName(rows[at.get(x.value)!]!.name)).length
    if (right * 2 <= list.length) continue
    for (const x of list) { const to = at.get(x.value)!; if (to !== x.from) out.set(`${x.from}/${to}`, { from: x.from, to }) }
  }
  return [...out.values()]
}
