// 笔记树拖放的纯判断（P8-5E R2，设计 E02.1 / E02.3）：落点三分区（上 25% 前 / 中 50% 里 / 下 25% 后）+ 能不能放 + 放下去做什么。界面只画指示线、提示和幽灵胶囊。
//   小动作（同级调序、换文件夹、页在本篇内调序、文件夹改上级）松手即写；大动作（页搬到别的笔记、页拆成独立笔记、并入其他笔记作为页）只打开确认窗，不直接写。
//   手动顺序下才有精确插入；按名称排列或搜索时不画横线（提示说明为什么），「放进去」照常。
import { canMoveFolder, type NoteFolder } from './journal'

export type Zone = 'before' | 'into' | 'after'
export type DragSrc = { kind: 'note'; id: string } | { kind: 'page'; note: string; id: string } | { kind: 'folder'; id: string }
/** 被指着的那一行：文件夹 / 笔记 / 页；folder = 这一行所在的文件夹（笔记和文件夹行的上级；页行 = 它所属笔记的文件夹）。 */
export type DropRow = { kind: 'folder'; id: string; folder: string | null } | { kind: 'note'; id: string; folder: string | null } | { kind: 'page'; id: string; note: string; folder: string | null }
export type DropPlan =
  | { ok: true; op: 'place-note'; folder: string | null; before: string | null; hint: string }
  | { ok: true; op: 'place-folder'; parent: string | null; before: string | null; hint: string }
  | { ok: true; op: 'place-page'; note: string; before: string | null; hint: string }
  | { ok: true; op: 'move-page'; note: string; page: string; to: string; big: true; hint: string }
  | { ok: true; op: 'split-page'; note: string; page: string; folder: string | null; big: true; hint: string }
  | { ok: true; op: 'merge-note'; from: string; to: string; big: true; hint: string }
  | { ok: false; why: string; soft?: boolean }

export const WHY_NAME_ORDER = '按名称排列中，只能放进文件夹或并入笔记'
export const WHY_SEARCHING = '搜索时不能调整顺序，清空搜索后再拖'
export const WHY_SELF = '就是它自己'
export const WHY_HERE = '已经在这个位置'

export interface DropCtx {
  order: 'manual' | 'name'
  searching: boolean
  folders: readonly NoteFolder[]
  /** 某个文件夹（null = 最外层）里现在的笔记顺序（和界面显示一致：置顶在前）。 */
  notesIn: (folder: string | null) => readonly string[]
  /** 某个上级下现在的文件夹顺序。 */
  foldersIn: (parent: string | null) => readonly string[]
  /** 某篇笔记现在的页顺序。 */
  pagesOf: (note: string) => readonly string[]
  /** 这一篇是不是只有一页（只有一页的页拆不出来）。 */
  pageCount: (note: string) => number
  name: (kind: 'note' | 'folder' | 'page', id: string, note?: string) => string
}

/** 兄弟里的位置：zone = before → 放在 target 前；after → 放在 target 后面一个的前面（没有后一个 = 最后）。 */
function slot(sibs: readonly string[], target: string, zone: 'before' | 'after', mine: string): { before: string | null; same: boolean } | null {
  const rest = sibs.filter((x) => x !== mine)
  const at = rest.indexOf(target)
  if (at < 0) return null
  const idx = zone === 'before' ? at : at + 1
  const before = rest[idx] ?? null
  const curAt = sibs.indexOf(mine)
  const same = curAt >= 0 && (sibs[curAt + 1] ?? null) === before
  return { before, same }
}

export function planNoteDrop(ctx: DropCtx, src: DragSrc, row: DropRow, zone: Zone): DropPlan {
  const ordered = (): DropPlan | null => (ctx.searching ? { ok: false, why: WHY_SEARCHING, soft: true } : ctx.order !== 'manual' ? { ok: false, why: WHY_NAME_ORDER, soft: true } : null)
  if (src.kind === 'note') {
    if (row.kind === 'folder') return { ok: true, op: 'place-note', folder: row.id, before: null, hint: `放进文件夹「${ctx.name('folder', row.id)}」` }
    const target = row.kind === 'page' ? row.note : row.id
    if (target === src.id) return { ok: false, why: WHY_SELF, soft: true }
    if (row.kind === 'page' || zone === 'into') return { ok: true, op: 'merge-note', from: src.id, to: target, big: true, hint: `并入「${ctx.name('note', target)}」作为页` }
    const o = ordered(); if (o) return o
    const s = slot(ctx.notesIn(row.folder), target, zone, src.id)
    if (!s) return { ok: false, why: '目标位置不在这一层' }
    if (s.same && row.folder === folderOfNote(ctx, src.id)) return { ok: false, why: WHY_HERE, soft: true }
    return { ok: true, op: 'place-note', folder: row.folder, before: s.before, hint: zone === 'before' ? `放在「${ctx.name('note', target)}」前面` : `放在「${ctx.name('note', target)}」后面` }
  }
  if (src.kind === 'page') {
    if (row.kind === 'folder') return ctx.pageCount(src.note) <= 1 ? { ok: false, why: '这篇只有一页，不用拆' } : { ok: true, op: 'split-page', note: src.note, page: src.id, folder: row.id, big: true, hint: `拆成独立笔记，放进「${ctx.name('folder', row.id)}」` }
    const targetNote = row.kind === 'page' ? row.note : row.id
    if (targetNote !== src.note) return { ok: true, op: 'move-page', note: src.note, page: src.id, to: targetNote, big: true, hint: `搬到「${ctx.name('note', targetNote)}」` }
    if (row.kind === 'note') return { ok: false, why: '在同一篇里请拖到页的前后调顺序', soft: true }
    if (row.id === src.id) return { ok: false, why: WHY_SELF, soft: true }
    if (zone === 'into') return { ok: false, why: '在同一篇里请拖到页的前面或后面', soft: true }
    const o = ordered(); if (o) return o
    const s = slot(ctx.pagesOf(src.note), row.id, zone, src.id)
    if (!s) return { ok: false, why: '目标位置不在这一篇里' }
    if (s.same) return { ok: false, why: WHY_HERE, soft: true }
    return { ok: true, op: 'place-page', note: src.note, before: s.before, hint: zone === 'before' ? `放在「${ctx.name('page', row.id, src.note)}」前面` : `放在「${ctx.name('page', row.id, src.note)}」后面` }
  }
  // 文件夹
  if (row.kind !== 'folder') return { ok: false, why: '文件夹只能放在别的文件夹里或它们的前后' }
  if (row.id === src.id) return { ok: false, why: WHY_SELF, soft: true }
  if (zone === 'into') {
    if (!canMoveFolder(ctx.folders, src.id, row.id)) return { ok: false, why: '不能挪到自己或自己的下级里' }
    return { ok: true, op: 'place-folder', parent: row.id, before: null, hint: `放进「${ctx.name('folder', row.id)}」` }
  }
  const o = ordered(); if (o) return o
  if (!canMoveFolder(ctx.folders, src.id, row.folder)) return { ok: false, why: '不能挪到自己或自己的下级里' }
  const s = slot(ctx.foldersIn(row.folder), row.id, zone, src.id)
  if (!s) return { ok: false, why: '目标位置不在这一层' }
  return { ok: true, op: 'place-folder', parent: row.folder, before: s.before, hint: zone === 'before' ? `放在「${ctx.name('folder', row.id)}」前面` : `放在「${ctx.name('folder', row.id)}」后面` }
}
function folderOfNote(ctx: DropCtx, id: string): string | null {
  for (const f of [null, ...ctx.folders.map((x) => x.id)]) if (ctx.notesIn(f).includes(id)) return f
  return null
}
