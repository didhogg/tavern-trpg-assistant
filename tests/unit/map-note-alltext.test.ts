// 正文里凡是 5etools 会画出来的字，笔记里都要画出来（不许收进看不见的格子）。三套资料的冒险和规则书全过。
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { docToEntries, entriesToDoc } from '../../src/core/map/note-doc'

const R = '/Users/xxx/DND- reference（DO NO DELETE！）/'
const SETS: Array<[string, string]> = [['中文', `${R}5etools-cn-main/data/`], ['英文', `${R}5etools-src-main/data/`], ['第三方', `${R}homebrew-master/`]]
/** 作者的正文里哪些格子是写给人看的字。 */
const DRAWN: ReadonlySet<string> = new Set(['name', 'entries', 'entry', 'items', 'rows', 'row', 'colLabels', 'colLabelRows', 'caption', 'title', 'footnotes', 'intro', 'outro', 'by', 'from', 'prerequisite', 'credit', 'images', 'blocks', 'tables', 'wrappeds', 'headerEntries', 'footerEntries'])
type Any = Record<string, unknown>
const object = (v: unknown): v is Any => !!v && typeof v === 'object' && !Array.isArray(v)
function words(v: unknown, out: string[], at: boolean): string[] {
  if (typeof v === 'string') { if (at && v.trim()) out.push(v) } else if (Array.isArray(v)) v.forEach((x) => words(x, out, at))
  // 整张数据卡、内嵌数据由卡片和作者的画法画；图片里的区块数据不是字
  else if (object(v) && v.type !== 'statblock' && v.type !== 'statblockInline') // 表自己的 name 是资料条目名，作者的正文画法只画 caption
    for (const [k, x] of Object.entries(v)) if (DRAWN.has(k) && !(k === 'name' && v.colLabels !== undefined)) words(x, out, true)
  return out
}
/** 笔记里画得出来的字：正文的字和药丸；卡片、要作者画的块整份算；壳上只有画出来的那几格。 */
function seen(n: unknown, out: string[]): string[] {
  if (!object(n)) return out
  const a = (object(n.attrs) ? n.attrs : {}) as Any, data = (object(a.data) ? a.data : {}) as Any
  if (typeof n.text === 'string') out.push(n.text)
  if (typeof a.raw === 'string') out.push(a.raw)
  if (n.type === 'shownText') out.push(String(a.text))
  if (n.type === 'image') out.push(String(data.title ?? ''), String(data.credit ?? ''))
  if (n.type === 'card' || n.type === 'raw' || n.type === 'dataTable') words(data, out, true)
  if (typeof a.caption === 'string') out.push(a.caption)
  if (object(a.cell) && object(a.cell.meta)) words({ entry: a.cell.meta.entry }, out, true)
  for (const c of Array.isArray(n.content) ? n.content : []) seen(c, out)
  return out
}
/** 只比字母、数字、汉字：标签记号、换行怎么切不算。 */
const bare = (s: string): string => s.replace(/\{@\w+ ?/g, '').replace(/[^\p{L}\p{N}]+/gu, '')

describe.runIf(existsSync(SETS[0]![1]))('资料正文里的字，笔记里都有', () => {
  it.each(SETS)('%s', (_set, root) => {
    const lost: string[] = []
    for (const kind of ['adventure', 'book']) for (const f of readdirSync(root + kind).filter((x) => x.endsWith('.json'))) {
      const j = JSON.parse(readFileSync(`${root}${kind}/${f}`, 'utf8')) as Any
      const bodies = (j.data && !j[`${kind}Data`] ? [j.data] : ((j[`${kind}Data`] ?? []) as Any[]).map((x) => x.data)) as unknown[]
      for (const body of bodies) {
        const entries = body as unknown[]
        const doc = entriesToDoc(entries), all = bare(seen(doc, []).join(''))
        for (const w of words(entries, [], true)) { const b = bare(w); if (b && !all.includes(b) && lost.length < 20) lost.push(`${f} ${w.slice(0, 80)}`) }
        expect(JSON.stringify(docToEntries(doc, entries)) === JSON.stringify(entries)).toBe(true)
      }
    }
    expect(lost).toEqual([])
  }, 120_000)
})
