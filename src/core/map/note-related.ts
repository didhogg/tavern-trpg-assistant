// 【相关】的计算与过滤（P8-5E E3，规划 §3、设计 E08）：对象 / 笔记「和谁有关、为什么」。从持久事实派生，不存盘，不重复写进双方存档。
//   收集：自己的手动关联、挂接笔记（整篇 / 指定页）里明确的引用（只展开一层）、别处正文提到自己、别人手动关联到自己；
//   分清原因：手动 / 正文提及 / 被提及 / 被关联分开，出现“哥布林 × 5”不等于地图上放了五只；
//   先过滤再合并：不可见的来源（秘密页、限知看不到的对象）连同它的依据、计数一起不进来；两条依据一条保密，只显示另一条；
//   按稳定目标去重，保留全部可见原因和返回位置。分组来自登记表，不手动分类。
import { noteKey, pageKey, type Connection, type NoteIndex } from './note-index'
import { parseKey, type KeyInfo } from './refs'

export type RelReason = 'manual' | 'mention' | 'mentioned' | 'linked'
export const REL_REASON_LABEL: Record<RelReason, string> = { manual: '手动关联', mention: '笔记里提到', mentioned: '被提到', linked: '被关联' }
/** 分组登记表（以后加种类 = 这里加一行；具体资料分类由【库】自己细分）。 */
export interface RelGroupDef { id: string; label: string; kinds: readonly string[] }
export const REL_GROUPS: readonly RelGroupDef[] = [
  { id: 'place', label: '地点', kinds: ['scene', 'feature', 'embedded'] },
  { id: 'person', label: '人物', kinds: ['actor'] },
  { id: 'item', label: '物品', kinds: ['item'] },
  { id: 'entry', label: '资料', kinds: ['entry'] },
  { id: 'note', label: '笔记', kinds: ['note', 'page'] },
  { id: 'lost', label: '失联', kinds: ['ext'] },
]
export interface RelSource { reason: RelReason; /** 依据来自哪篇笔记的哪一页（正文提及 / 被提及）。 */ at?: { note: string; page: string }; /** 经由哪个挂接的笔记找到的。 */ via?: { note: string; page?: string } }
export interface RelItem { target: string; info: KeyInfo; group: string; sources: RelSource[] }

export interface RelCtx {
  index: NoteIndex
  /** 某篇笔记的某页现在视角看不看得到（篇和页的可见性都过了）。 */
  pageVisible: (note: string, page: string) => boolean
  /** 一个来源持有者（要素 / 地图 / 人物…）现在看不看得到。 */
  holderVisible: (key: string) => boolean
  /** 目标自己看不看得到（限知下被隐藏的要素连存在性也不返回）。 */
  targetVisible: (key: string) => boolean
}
const groupOf = (info: KeyInfo): string => REL_GROUPS.find((g) => g.kinds.includes(info.kind))?.id ?? 'lost'

/** 一个持有者（refKey）的【相关】：手动、挂接笔记里的引用、被提到、被关联，合并去重后按组交回。 */
export function relatedOf(holder: string, ctx: RelCtx): RelItem[] {
  const out = new Map<string, RelItem>()
  const add = (target: string, source: RelSource): void => {
    if (target === holder) return
    const info = parseKey(target)
    if (!info || info.kind === 'note' && !source.at && source.reason !== 'mention') return // 挂接笔记在「笔记」节里，不在相关里重复
    if (!ctx.targetVisible(target)) return
    const e = out.get(target) ?? { target, info, group: groupOf(info), sources: [] }
    if (!e.sources.some((s) => s.reason === source.reason && s.at?.note === source.at?.note && s.at?.page === source.at?.page && s.via?.note === source.via?.note && s.via?.page === source.via?.page)) e.sources.push(source)
    out.set(target, e)
  }
  const seenOut = ctx.index.links.get(holder) ?? []
  for (const c of seenOut) {
    if (c.reason === 'manual') add(c.target, { reason: 'manual' })
    if (c.reason !== 'attach') continue
    const n = parseKey(c.target)
    if (!n || n.kind !== 'note') continue
    // 直接挂接的整篇 / 指定页：只展开一层明确的引用；引用另一篇笔记只到那篇
    const pages = n.page ? [pageKey(n.note, n.page)] : ctx.index.pagesOf(n.note)
    for (const pk of pages) {
      const p = parseKey(pk)
      if (!p || p.kind !== 'page' || !ctx.pageVisible(p.note, p.page)) continue
      for (const m of ctx.index.links.get(pk) ?? []) if (m.reason === 'mention') add(m.target, { reason: 'mention', at: { note: p.note, page: p.page }, via: { note: n.note, ...(n.page ? { page: n.page } : {}) } })
    }
  }
  for (const c of ctx.index.incoming(holder)) {
    const s = parseKey(c.source)
    if (!s) continue
    if (s.kind === 'page') { if (c.reason === 'mention' && ctx.pageVisible(s.note, s.page)) add(noteKey(s.note, s.page), { reason: 'mentioned', at: { note: s.note, page: s.page } }) }
    else if (c.reason === 'manual' && ctx.holderVisible(c.source)) add(c.source, { reason: 'linked' })
  }
  return [...out.values()].map((i) => ({ ...i, info: i.info }))
}
/** 按分组登记表分组（空组不出现；失联放最后）。 */
export function groupRelated(items: readonly RelItem[]): Array<{ group: RelGroupDef; items: RelItem[] }> {
  return REL_GROUPS.map((group) => ({ group, items: items.filter((i) => i.group === group.id) })).filter((g) => g.items.length)
}
export type { Connection }

/** 一篇笔记自己的【相关】（弹窗目录最后一项虚拟页，设计 E08.5）：这篇正文（可见页）链接 / 提到的对象，按登记分组，每条带出处页；「挂在」不在这里（在元信息行）。 */
export function relatedOfNote(note: string, pageIds: readonly string[], ctx: RelCtx): RelItem[] {
  const out = new Map<string, RelItem>()
  for (const pid of pageIds) {
    if (!ctx.pageVisible(note, pid)) continue
    for (const c of ctx.index.links.get(pageKey(note, pid)) ?? []) {
      if (c.reason !== 'mention' || c.target === noteKey(note) || c.target.startsWith(`["note","${note}"`)) continue
      const info = parseKey(c.target)
      if (!info || !ctx.targetVisible(c.target)) continue
      const e = out.get(c.target) ?? { target: c.target, info, group: groupOf(info), sources: [] }
      if (!e.sources.some((s) => s.at?.page === pid)) e.sources.push({ reason: 'mention', at: { note, page: pid } })
      out.set(c.target, e)
    }
  }
  return [...out.values()]
}
