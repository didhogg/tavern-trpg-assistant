// 背包选择模式：点细分类行上的全选框 = 这一小组全勾上，再点一次全取消。
export function toggleSelected(current: ReadonlySet<string>, ids: string[]): Set<string> {
  const next = new Set(current)
  const all = ids.length > 0 && ids.every((id) => next.has(id))
  for (const id of ids) { if (all) next.delete(id); else next.add(id) }
  return next
}
/** 换搜索 / 筛选后只留看得见的（看不见的自动取消勾选）。 */
export function pruneSelection(current: ReadonlySet<string>, visible: ReadonlySet<string>): Set<string> {
  return new Set([...current].filter((id) => visible.has(id)))
}
