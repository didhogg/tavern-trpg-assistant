// 正文里插了谁的引用、在哪一句（稿 §5.9.4）：只认真的引用（链接、地点、网址、作者自己的标签、卡片），不读字、不按名字猜。
//   键：东西 = refKey，笔记 = noteKey（网页链接不算提到），作者的标签先原样记成 tag:标签|内容，是不是条目由作者函数认（界面层）。
import { FORMAT_TAGS, splitInline } from '../../library/inline-text'
import { pillText } from './note-pill'
import { parseTarget, type TrpgTarget } from './note-tags'
import { refKey } from './refs'

type Row = Record<string, unknown>
const isObject = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)

export const pageKey = (note: string, page: string): string => JSON.stringify(['page', note, page])
export const noteKey = (note: string, page?: string): string => JSON.stringify(['note', note, page ?? null])

/** 不在这个战役里的：整个 ext 写法；在的 = null。 */
export function extOf(t: TrpgTarget): string | null {
  const v = t.kind === 'note' || t.kind === 'heading' ? t.note : t.kind === 'person' ? t.person : t.kind === 'item' ? t.actor : t.kind === 'feature' ? t.layer : t.kind === 'scene' ? t.scene : ''
  return v.startsWith('ext:') ? v : null
}
export function targetKey(t: TrpgTarget): string | null {
  const away = extOf(t)
  if (away) return away // 关联里那一条也是这个写法，才并得成一行
  switch (t.kind) {
    case 'note': case 'heading': return noteKey(t.note, t.page)
    case 'person': return refKey({ kind: 'actor', actor: t.person })
    case 'file': return null
    case 'feature': return t.feature ? refKey(t) : t.layer
    // 楼层是那张图的一处，不是图上的一件东西
    case 'embedded': return t.field === 'levels' ? refKey({ kind: 'scene', scene: t.scene, level: t.id }) : refKey(t)
    default: return refKey(t)
  }
}
const areaKeyOf = (k: string): string | null => { const i = k.indexOf('/'); return k.startsWith('ext:') ? k : k.startsWith('scene:') ? refKey({ kind: 'scene', scene: k.slice(6) }) : i > 0 ? refKey({ kind: 'feature', layer: k.slice(0, i), feature: k.slice(i + 1) }) : null }
/** 链接的去处 → 键；附件、网页不是「有关的东西」，没有键。 */
function linkKey(target: string): string | null {
  // 正文里的网址不算提到（粘一篇百科就多出几十条）；用户自己加的网址是另一条关联
  if (/^https?:\/\//i.test(target)) return null
  const t = parseTarget(target)
  return t ? targetKey(t) : null
}
/** 只管样子的、自己的记号：里面的字照看，本身不是引用。 */
const wraps = (tag: string): boolean => tag in FORMAT_TAGS || tag.startsWith('trpg')

interface Line { text: string; marks: Array<{ at: number; key: string }> }
function lineOf(s: string, into: Line): void {
  for (const x of splitInline(s)) {
    if (x.kind === 'text') { into.text += x.text; continue }
    if (wraps(x.tag)) { lineOf(x.content, into); continue }
    const bar = x.content.lastIndexOf('|'), key = x.tag === 'link' ? linkKey(x.content.slice(bar + 1).trim()) : x.tag === 'area' ? areaKeyOf(x.content.split('|')[1] ?? '') ?? (x.content.split('|')[1] ? `tag:area|${x.content}` : null) : `tag:${x.tag}|${x.content}`
    if (key) into.marks.push({ at: into.text.length, key })
    into.text += x.tag === 'link' && bar >= 0 ? x.content.slice(0, bar) : pillText(`{@${x.tag} ${x.content}}`) // 和药丸同一个取字
  }
}
/** 正文一段一段的字：引用换成它写着的字，记下它在第几个字。卡片自成一段。 */
function eachLine(v: unknown, fn: (l: Line) => void): void {
  if (typeof v === 'string') { if (v.includes('{@')) { const l: Line = { text: '', marks: [] }; lineOf(v, l); if (l.marks.length) fn(l) } return }
  // 书里的地图插图 = 提到那张地图（书写明的上下级就在这里）；认成哪张图由界面层现查
  if (isObject(v) && v.type === 'image' && v.imageType === 'map' && isObject(v.href) && typeof v.href.path === 'string') fn({ text: typeof v.title === 'string' ? v.title : '', marks: [{ at: 0, key: `tag:mapimg|${v.href.path}` }] })
  if (Array.isArray(v)) {
    // 保底块：一段字拆成好几截，合起来才是一句
    if (v.some((x) => isObject(x) && typeof x.t === 'string')) {
      const l: Line = { text: '', marks: [] }
      for (const x of v) if (isObject(x) && typeof x.t === 'string') { const key = typeof x.to === 'string' ? linkKey(x.to) : null; if (key) l.marks.push({ at: l.text.length, key }); lineOf(x.t, l) } else eachLine(x, fn)
      if (l.marks.length) fn(l)
      return
    }
    for (const x of v) eachLine(x, fn)
    return
  }
  if (!isObject(v)) return
  if (v.type === 'trpgCard' && typeof v.ref === 'string') { const key = linkKey(v.ref); if (key) fn({ text: typeof v.name === 'string' ? v.name : '', marks: [{ at: 0, key }] }) }
  for (const x of Object.values(v)) eachLine(x, fn)
}
const found = new WeakMap<object, string[]>()
/** 正文里提到的键（不重复，照出现的先后）。 */
export function mentionKeys(entries: unknown): string[] {
  const known = isObject(entries) || Array.isArray(entries) ? found.get(entries) : undefined
  if (known) return known
  const out = new Set<string>()
  eachLine(entries, (l) => { for (const m of l.marks) out.add(m.key) })
  const list = [...out]
  if (isObject(entries) || Array.isArray(entries)) found.set(entries, list)
  return list
}
/** 引用所在的那几句原话，按 。！？ 和换行断；引用写成它的显示字。 */
export function quotesIn(entries: unknown, is: string | ((key: string) => boolean)): string[] {
  const hit = typeof is === 'string' ? (k: string): boolean => k === is : is, out = new Set<string>()
  eachLine(entries, (l) => {
    for (const m of l.marks) {
      if (!hit(m.key)) continue
      let a = m.at, b = m.at
      while (a > 0 && !/[。！？!?\n]/.test(l.text[a - 1]!)) a--
      while (b < l.text.length && !/[。！？!?\n]/.test(l.text[b]!)) b++
      // 句末的标点和紧跟着的引号一起带上
      while (b < l.text.length && /[。！？!?”’」』）]/.test(l.text[b]!)) b++
      const q = l.text.slice(a, b).trim()
      if (q) out.add(q)
    }
  })
  return [...out]
}
