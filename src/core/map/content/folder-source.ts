// 一层的文件夹从哪来（规划 §4.1 第 ① 件）。次序：用户在图层设置里选的列 → 作者的分组 → 作者写的分类表 → 看数据里有没有像分类的一列。
//   按列分的（作者写了分类表的除外），每一类里再用同一个办法看一次，看得出就是子文件夹；都看不出 = 不分，不编。
import { GROUP_SEP, commonDepth, type FolderPlan } from '../folders'
import { guessCategoryColumn } from '../sources/readers/category-column'

type Doc = Record<string, unknown>
export interface FolderSource {
  /** 第一层按哪一列分；作者的分组没有列。 */
  column?: string
  plan: FolderPlan | null
  /** 第一层的文件夹（编号、名字），按出现的先后；作者有分类表的用作者那张，这里是空的。 */
  kinds: Array<{ id: string; name: string }>
  /** 不算用户选的，本来会怎么分（图层设置里给用户看）。 */
  auto?: string
}
const text = (v: unknown): string | null => (typeof v === 'string' && v.trim() ? v : typeof v === 'number' ? String(v) : null)

export function folderSource(o: { /** 原件里的属性（没叠用户的修改）。 */ own: readonly Doc[]; name?: string | undefined; /** 用户选的分类列；空串 = 明确不分；没选过 = undefined。 */ chosen?: string | undefined; groups: readonly (readonly string[])[] | null; /** 作者分类表用的那一列。 */ table?: string | undefined }): FolderSource {
  const guess = o.groups || o.table ? null : guessCategoryColumn(o.own, o.name)
  const auto = o.groups ? '作者设定：作者自己的分组' : o.table ? '作者设定：作者写的分类' : guess ? `自动选的：${guess}` : undefined
  const said = auto ? { auto } : {}
  if (o.groups && (o.chosen === undefined || o.chosen === o.table)) {
    const skip = commonDepth(o.groups), outer = o.groups[0]!.slice(0, skip)
    const names = [...new Set(o.groups.flatMap((g) => (g.length > skip ? [g[skip]!] : [])))]
    return { ...said, ...(o.table ? { column: o.table } : {}), plan: { skip }, kinds: names.map((name) => ({ id: [...outer, name].join(GROUP_SEP), name })) }
  }
  const column = o.chosen ?? o.table ?? guess ?? undefined
  if (!column || column === o.table) return { ...said, ...(column ? { column } : {}), plan: null, kinds: [] }
  const by = new Map<string, Doc[]>()
  for (const p of o.own) { const v = text(p[column]); if (v === null) continue; const rows = by.get(v); if (rows) rows.push(p); else by.set(v, [p]) }
  const under: Record<string, string> = {}
  for (const [v, rows] of by) { const c = guessCategoryColumn(rows, o.name); if (c && c !== column) under[v] = c }
  return { ...said, column, plan: Object.keys(under).length ? { under } : null, kinds: [...by.keys()].map((id) => ({ id, name: id })) }
}
