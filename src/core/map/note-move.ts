// 搬页（P8-5E E3，规划 §1.4「搬页、拆分、并入」）：把一篇笔记的一页搬到另一篇里，所有指向这一页的东西按「原笔记编号 + 原页编号 → 新笔记编号 + 新页编号」一起改号，
//   不按页号或名称猜：指定页挂接（map.noteLinks 的行）、地图的主笔记槽和地图笔记标记、各页正文里的 trpg:note 链接（按结构遍历，不改整份 JSON 文本）。
//   整篇挂接留在原篇（不跟着页走）；目标篇上的整篇挂接从此包含这一页（确认窗要说明）。跨篇页编号撞了分配新页编号。
//   原页实际有效的访问受限（篇受限、页受限、来源未明）时，搬走的页带着「秘密」标记，不会因为搬进公开篇就自动公开。搬走最后一页：原篇留一页空白页。纯函数，一次提交。
import { MAP_FLAG } from './data'
import { pageAccess } from './note-visibility'
import { mapLinks } from './note-tags'
import { bodyEnvOf, pageEntries } from './note-body'

type Row = Record<string, unknown>
const isObject = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : [])
const flagsOf = (o: Row): Row => (isObject(o.flags) && isObject(o.flags[MAP_FLAG]) ? o.flags[MAP_FLAG] as Row : {})
const withFlag = (o: Row, patch: Row): Row => ({ ...o, flags: { ...(isObject(o.flags) ? o.flags : {}), [MAP_FLAG]: { ...flagsOf(o), ...patch } } })

export interface MoveResult { raw: Row; /** 新页编号（目标篇里）。 */ page: string; /** 原来指向这一页的指定页挂接 / 主槽 / 图钉 / 正文链接各改了几处（确认窗和提示条用）。 */ moved: { links: number; scenes: number; text: number } }

/** 搬之前列出影响（确认窗用）：指向这一页的指定页挂接、地图主槽 / 图钉、别处正文里的链接各几处；目标篇上有几处整篇挂接会包含这一页。 */
export function moveImpact(raw: Row, from: string, page: string, to: string): { links: number; scenes: number; text: number; intoWhole: number } {
  const links = list(raw.noteLinks).filter((l) => isObject(l) && l.note === from && l.page === page).length
  let scenes = 0
  for (const s of list(raw.scenes)) if (isObject(s)) { if (s.journal === from && s.journalEntryPage === page) scenes++; scenes += list(s.notes).filter((p) => isObject(p) && p.entryId === from && p.pageId === page).length }
  let text = 0
  const env = bodyEnvOf(raw)
  for (const n of list(raw.journal)) if (isObject(n)) for (const p of list(n.pages)) if (isObject(p)) mapLinks(pageEntries(p, env), (t) => { if ((t.kind === 'note' || t.kind === 'heading') && t.note === from && t.page === page) text++; return undefined })
  const intoWhole = list(raw.noteLinks).filter((l) => isObject(l) && l.note === to && !l.page).length + list(raw.scenes).filter((s) => isObject(s) && s.journal === to && !s.journalEntryPage).length
  return { links, scenes, text, intoWhole }
}

export function movePageIn(raw: Row, o: { from: string; page: string; to: string; newId: () => string; blankName?: string }): MoveResult {
  if (o.from === o.to) throw new Error('已经在这一篇里了')
  const journal = list(raw.journal).filter(isObject) as Row[]
  const src = journal.find((n) => n._id === o.from), dst = journal.find((n) => n._id === o.to)
  if (!src || !dst) throw new Error('笔记不存在')
  const pages = list(src.pages).filter(isObject) as Row[]
  const mine = pages.find((p) => p._id === o.page)
  if (!mine) throw new Error('这一页不存在')
  const taken = new Set(list(dst.pages).filter(isObject).map((p) => String((p as Row)._id ?? '')))
  let id = o.page
  while (taken.has(id)) id = o.newId()
  // 实际有效的访问限制：篇、页（含导入原文件里页自己的无权 / 有限）取更严者；搬走后写成明确的秘密标记，不因搬进公开篇而公开
  const restricted = pageAccess(src, mine) !== 'public'
  const sort = Math.max(0, ...list(dst.pages).map((p) => (isObject(p) ? Number(p.sort) || 0 : 0))) + 100
  const moved: Row = { ...(restricted ? withFlag(mine, { secret: true }) : mine), _id: id, sort }
  const left = pages.filter((p) => p !== mine)
  const keep = left.length ? left : [{ _id: o.newId(), name: o.blankName ?? '空白页', type: 'text', sort: 0, flags: { [MAP_FLAG]: { entries: [''] } } }]
  const count = { links: 0, scenes: 0, text: 0 }
  const repoint = (v: unknown): unknown => mapLinks(v, (t) => { if ((t.kind === 'note' || t.kind === 'heading') && t.note === o.from && t.page === o.page) { count.text++; return { ...t, note: o.to, page: id } } return undefined })
  const nextJournal = journal.map((n) => {
    const base = n === src ? { ...n, pages: keep } : n === dst ? { ...n, pages: [...list(n.pages), moved] } : n
    const ps = list(base.pages).map((p) => {
      if (!isObject(p)) return p
      const f = flagsOf(p)
      if (f.entries === undefined) return p
      const e = repoint(f.entries)
      return e === f.entries ? p : withFlag(p, { entries: e })
    })
    const changed = ps.some((p, i) => p !== list(base.pages)[i])
    return n === src || n === dst || changed ? withFlag({ ...base, pages: ps }, { edited: true }) : n
  })
  const scenes = list(raw.scenes).map((s) => {
    if (!isObject(s)) return s
    let out: Row = s
    if (s.journal === o.from && s.journalEntryPage === o.page) { out = { ...out, journal: o.to, journalEntryPage: id }; count.scenes++ }
    if (Array.isArray(s.notes) && s.notes.some((p) => isObject(p) && p.entryId === o.from && p.pageId === o.page)) {
      out = { ...out, notes: s.notes.map((p) => (isObject(p) && p.entryId === o.from && p.pageId === o.page ? (count.scenes++, { ...p, entryId: o.to, pageId: id }) : p)) }
    }
    return out
  })
  const noteLinks = Array.isArray(raw.noteLinks) ? raw.noteLinks.map((l) => (isObject(l) && l.note === o.from && l.page === o.page ? (count.links++, { ...l, note: o.to, page: id }) : l)) : raw.noteLinks
  return { raw: { ...raw, journal: nextJournal, scenes, ...(noteLinks !== undefined ? { noteLinks } : {}) }, page: id, moved: count }
}
