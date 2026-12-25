// 一批图放进本战役时的「笔记批次身份表」（P8-5E E1，规划 §4.1）：先在分组之前清点整批里所有笔记和笔记文件夹，
//   定好「旧编号 → 新编号」，再各图各自换号写副本。这样两张图共用的一篇只会落成一份；放入按地图集拆批也不会各起各的。
//   只在能证明「同一篇、同一快照」时合并：编号相同、笔记本身（除页以外）相同、同编号的页内容相同。
//   来源相同但内容不一样（书架上各自改过）= 各留各的独立副本并列进 conflicts，不静默合并也不静默丢。
//   每次独立放入新建一份表，不反写已放进去的副本。
import type { BaseDocs, Doc } from '../overlay'
import { isObject } from '../../saves/state'
import type { NotePreset } from './docs'

const idOf = (d: unknown): string => (isObject(d) ? String(d._id ?? d.id ?? '') : '')
const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b)
const pagesOf = (n: Doc): Doc[] => (Array.isArray(n.pages) ? n.pages.filter(isObject) as Doc[] : [])
const withoutPages = (n: Doc): Doc => { const { pages: _p, ...rest } = n; return rest }

export interface NotePlan {
  /** 每张图（按传入顺序）自己那份的旧 → 新编号。 */
  presets: NotePreset[]
  /** 编号相同但内容不一样、没有合并的笔记 / 文件夹编号（提示用户区别）。 */
  conflicts: string[]
}

/** 同编号的几份能不能合成一份。 */
function mergeable(copies: readonly Doc[], kind: 'note' | 'folder'): boolean {
  const [head, ...rest] = copies
  if (!head) return true
  if (kind === 'folder') return rest.every((c) => same(c, head))
  const pages = new Map<string, Doc>()
  for (const p of pagesOf(head)) pages.set(idOf(p), p)
  for (const c of rest) {
    if (!same(withoutPages(c), withoutPages(head))) return false
    for (const p of pagesOf(c)) { const have = pages.get(idOf(p)); if (have && !same(have, p)) return false; pages.set(idOf(p), p) }
  }
  return true
}

/** 清点整批，定新编号。items 的顺序就是 presets 的顺序。 */
export function planNotes(items: readonly BaseDocs[], newId: () => string): NotePlan {
  const conflicts = new Set<string>()
  const presets = items.map(() => ({ notes: new Map<string, string>(), folders: new Map<string, string>(), tables: new Map<string, string>() }))
  // 同一张图在一批里放了几份 = 几份各自独立的副本：内容相同不代表是「同一份」，各份之间不共用笔记。
  // 只有不同的图之间共用的笔记才合并；同一张图的第 k 份只和别的图的第 k 份合并（按「第几份」分开建表）。
  const seen = new Map<string, number>()
  const copyNo = items.map((d) => { const k = idOf(d.scene); const n = seen.get(k) ?? 0; seen.set(k, n + 1); return n })
  const run = (kind: 'note' | 'folder'): void => {
    const groups = new Map<string, Array<{ at: number; doc: Doc }>>()
    items.forEach((d, at) => { for (const doc of kind === 'note' ? d.notes : d.nfolders) { const k = idOf(doc); if (k) { const g = `${copyNo[at]}|${k}`; groups.set(g, [...(groups.get(g) ?? []), { at, doc }]) } } })
    for (const [gk, copies] of groups) {
      const old = gk.slice(gk.indexOf('|') + 1)
      // 笔记的文件夹没能合并时，笔记也各留各的（文件夹不同 = 不是同一份快照）
      const folderOk = kind === 'folder' || copies.every((c) => !c.doc.folder || folderMerged.get(`${copyNo[c.at]}|${String(c.doc.folder)}`) !== false)
      const ok = folderOk && mergeable(copies.map((c) => c.doc), kind)
      if (kind === 'folder') folderMerged.set(gk, ok)
      if (!ok) conflicts.add(old)
      const shared = ok ? newId() : null
      for (const c of copies) (kind === 'note' ? presets[c.at]!.notes : presets[c.at]!.folders).set(old, shared ?? newId())
    }
  }
  const folderMerged = new Map<string, boolean>()
  // 几张图都带着的同一张表（笔记里放着、列指着）：只落成一份
  const tables = new Map<string, number[]>()
  items.forEach((d, n) => { for (const s of d.sources) if (Array.isArray(s.uses) && s.uses.some((u) => isObject(u) && u.as === 'table')) { const k = `${copyNo[n]}|${idOf(s)}`; tables.set(k, [...(tables.get(k) ?? []), n]) } })
  for (const [k, at] of tables) if (at.length > 1) { const now = newId(); for (const n of at) presets[n]!.tables.set(k.slice(k.indexOf('|') + 1), now) }
  run('folder')
  run('note')
  return { presets: presets as NotePreset[], conflicts: [...conflicts] }
}
