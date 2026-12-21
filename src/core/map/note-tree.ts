// 左栏「笔记」页签的树（P8-5E 设计 E02）：文件夹 → 笔记 → 页。纯函数：入参是视角过滤后的笔记和文件夹，只算行，不碰存档。
//   和地图树同一套行语法：缩进、折叠、搜索（命中的行和它的上级一起留着）、置顶在前、其余按名字；没挂在任何地方的可以单独筛出来。
import type { Note, NoteFolder } from './journal'

export type NoteRow =
  | { kind: 'folder'; key: string; id: string; name: string; depth: number; open: boolean; count: number }
  | { kind: 'note'; key: string; id: string; name: string; depth: number; open: boolean; expandable: boolean; pinned: boolean; pages: number; hit: boolean; attached: number }
  | { kind: 'page'; key: string; note: string; id: string; name: string; depth: number; hit: boolean }
export interface TreeOpts {
  /** 搜索字（空 = 不搜）。命中 = 笔记标题 / 正文 / 页名。 */
  query: string
  /** 只看没挂在任何地方的笔记。 */
  unattachedOnly: boolean
  /** 每篇笔记现在挂着几处（按视角过滤后的，来自索引）；没写 = 0。 */
  attached: ReadonlyMap<string, number>
  /** 收起的文件夹编号。 */
  closedFolders: ReadonlySet<string>
  /** 展开到页的笔记编号。 */
  openNotes: ReadonlySet<string>
}
const byName = (a: { name: string }, b: { name: string }): number => a.name.localeCompare(b.name, 'zh')

/** 文件夹 / 笔记 / 页 → 一列行。搜索或筛选时，文件夹自动展开到命中，不看收起状态。 */
export function noteRows(notes: readonly Note[], folders: readonly NoteFolder[], o: TreeOpts): NoteRow[] {
  const q = o.query.trim().toLowerCase()
  const searching = !!q || o.unattachedOnly
  const folderIds = new Set(folders.map((f) => f.id))
  const keep = (n: Note): boolean => (!o.unattachedOnly || !(o.attached.get(n.id) ?? 0)) && (!q || n.text.toLowerCase().includes(q) || n.pages.some((p) => p.name.toLowerCase().includes(q)))
  const kept = notes.filter(keep)
  // 文件夹里有没有留下的笔记（含下级）：搜索 / 筛选时没有的文件夹不列
  const childrenOf = (id: string | null): NoteFolder[] => folders.filter((f) => (f.parent && folderIds.has(f.parent) ? f.parent : null) === id).sort((a, b) => a.sort - b.sort || byName(a, b))
  const notesIn = (id: string | null): Note[] => kept.filter((n) => (n.folder && folderIds.has(n.folder) ? n.folder : null) === id).sort((a, b) => Number(b.pinned) - Number(a.pinned) || byName(a, b))
  const countIn = (id: string): number => notesIn(id).length + childrenOf(id).reduce((s, f) => s + countIn(f.id), 0)
  const out: NoteRow[] = []
  const walk = (parent: string | null, depth: number): void => {
    for (const f of childrenOf(parent)) {
      const count = countIn(f.id)
      if (searching && !count) continue
      const open = searching || !o.closedFolders.has(f.id)
      out.push({ kind: 'folder', key: `f:${f.id}`, id: f.id, name: f.name || '未命名文件夹', depth, open, count })
      if (open) walk(f.id, depth + 1)
    }
    for (const n of notesIn(parent)) {
      const open = (searching && !!q) || o.openNotes.has(n.id)
      const expandable = n.pages.length > 1
      const hit = !!q && n.name.toLowerCase().includes(q)
      out.push({ kind: 'note', key: `n:${n.id}`, id: n.id, name: n.name || '未命名笔记', depth, open: open && expandable, expandable, pinned: n.pinned, pages: n.pages.length, hit, attached: o.attached.get(n.id) ?? 0 })
      if (open && expandable) for (const p of n.pages) out.push({ kind: 'page', key: `p:${n.id}/${p.id}`, note: n.id, id: p.id, name: p.name || '未命名页', depth: depth + 1, hit: !!q && p.name.toLowerCase().includes(q) })
    }
  }
  walk(null, 0)
  return out
}
