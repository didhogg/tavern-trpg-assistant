// 背包选择模式：点大类 / 细分类前的全选框（kit/GroupCheck 同一规则）：一个没勾 = 全勾上，勾了几个 = 这一组全取消。
export function toggleSelected(current: ReadonlySet<string>, ids: string[]): Set<string> {
  const next = new Set(current)
  const any = ids.some((id) => next.has(id))
  for (const id of ids) { if (any) next.delete(id); else next.add(id) }
  return next
}
/** 换搜索 / 筛选后只留看得见的（看不见的自动取消勾选）。 */
export function pruneSelection(current: ReadonlySet<string>, visible: ReadonlySet<string>): Set<string> {
  return new Set([...current].filter((id) => visible.has(id)))
}
