// 背包分组表的折叠状态（大类、细分类两层、容器展开）：收起 / 展开 / 筛选命中自动展开。
import { flatRows, type DocGroup, type DocSubGroup } from './rows'

export interface FoldState { groups: Set<string>; subs: Set<string>; boxes: Set<string> }
export const subFoldKey = (groupKey: string, subKey: string): string => `${groupKey}::${subKey}`
export const isGroupFolded = (st: FoldState, key: string): boolean => st.groups.has(key)
export const isSubFolded = (st: FoldState, key: string): boolean => st.subs.has(key)
export const visibleSubgroups = (g: DocGroup, st: FoldState): DocSubGroup[] => (g.subgroups ?? []).filter((s) => !st.subs.has(subFoldKey(g.key, s.key)))

/** 全部展开（true）/ 全部收起（false，两层一起）。 */
export function foldAll(groups: DocGroup[], v: boolean): FoldState {
  if (v) return { groups: new Set(), subs: new Set(), boxes: new Set() }
  const subs = new Set<string>()
  for (const g of groups) for (const s of g.subgroups ?? []) subs.add(subFoldKey(g.key, s.key))
  return { groups: new Set(groups.map((g) => g.key)), subs, boxes: new Set() }
}
/** 点一次箭头：切换一个大类 / 一个细分类 / 一个容器。 */
export function toggleFold(st: FoldState, kind: keyof FoldState, key: string): FoldState {
  const next = new Set(st[kind])
  if (next.has(key)) next.delete(key)
  else next.add(key)
  return { ...st, [kind]: next }
}
/** 筛选 / 搜索命中：把还露着的大类、细分类和带内容的容器都展开（留着它们的外壳）。 */
export function revealMatches(groups: DocGroup[], st: FoldState): FoldState {
  const groupKeys = new Set(groups.map((g) => g.key))
  const subKeys = new Set<string>()
  const boxKeys = new Set<string>()
  for (const g of groups) {
    for (const s of g.subgroups ?? []) subKeys.add(subFoldKey(g.key, s.key))
    for (const r of flatRows(g.rows)) if (r.children.length) boxKeys.add(r.id)
  }
  return {
    groups: new Set([...st.groups].filter((k) => !groupKeys.has(k))),
    subs: new Set([...st.subs].filter((k) => !subKeys.has(k))),
    boxes: new Set([...st.boxes].filter((k) => !boxKeys.has(k))),
  }
}
