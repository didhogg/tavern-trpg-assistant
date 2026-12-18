// 地图树（P8-1；指向 ① = Scene.flags["trpg-assistant"].parent）：只做计算，界面只显示这里交出的结果。
// 孤儿（上级编号指向不存在的图）当顶层显示，不改数据；成环的数据（旧档 / 手改）也当顶层显示，不死循环。
import { parentOf, type SceneData } from './data'

export interface MapTreeNode { scene: SceneData; depth: number; children: MapTreeNode[] }

/** 树的通用节点（地图树、导入预览树共用这一份组织逻辑）：编号、上级编号、名字。 */
export interface TreeItem { id: string; parent: string | null; name: string; /** 手动顺序（官方 Scene.sort）；按名称排时不看。 */ sort?: number }

/** 同级怎么排：手动 = 先看 sort 再看名字（sort 全相同 = 先按名字排好当起点）；按名称 = 只看名字。 */
export type SortMode = 'manual' | 'name'
const byName = (a: string, b: string): number => a.localeCompare(b, 'zh-Hans-CN')
export const siblingCmp = (mode: SortMode) => (a: { name: string; sort?: number }, b: { name: string; sort?: number }): number => (mode === 'name' ? byName(a.name, b.name) : (a.sort ?? 0) - (b.sort ?? 0) || byName(a.name, b.name))

/** 每一项实际挂在谁下面（孤儿、成环 → null）。 */
export function effectiveParentsOf(items: readonly TreeItem[]): Map<string, string | null> {
  const ids = new Set(items.map((s) => s.id))
  const raw = new Map(items.map((s) => [s.id, s.parent]))
  const out = new Map<string, string | null>()
  for (const s of items) {
    let p = raw.get(s.id) ?? null
    if (p && (!ids.has(p) || p === s.id)) p = null
    // 顺着往上走，回到自己 = 成环
    if (p) { const seen = new Set([s.id]); let cur: string | null = p; while (cur) { if (seen.has(cur)) { p = null; break } seen.add(cur); const next: string | null = raw.get(cur) ?? null; cur = next && ids.has(next) ? next : null } }
    out.set(s.id, p)
  }
  return out
}

/** 建树：同一层按名字排（中文按拼音序，localeCompare）；order = 'manual' 时按手动顺序。 */
export interface TreeNode<T> { item: T; depth: number; children: TreeNode<T>[] }
export function treeOf<T extends TreeItem>(items: readonly T[], order: SortMode = 'name'): TreeNode<T>[] {
  const parents = effectiveParentsOf(items)
  const kids = new Map<string | null, T[]>()
  for (const s of items) { const p = parents.get(s.id) ?? null; if (!kids.has(p)) kids.set(p, []); kids.get(p)!.push(s) }
  const cmp = siblingCmp(order)
  const sort = (list: T[]) => [...list].sort(cmp)
  const walk = (p: string | null, depth: number): TreeNode<T>[] => sort(kids.get(p) ?? []).map((item) => ({ item, depth, children: walk(item.id, depth + 1) }))
  return walk(null, 0)
}

const itemOf = (s: SceneData): TreeItem & { scene: SceneData } => ({ id: s._id, parent: parentOf(s), name: s.name, ...(typeof s.sort === 'number' ? { sort: s.sort } : {}), scene: s })

/** 每张图实际挂在谁下面（孤儿、成环 → null）。 */
export const effectiveParents = (scenes: readonly SceneData[]): Map<string, string | null> => effectiveParentsOf(scenes.map(itemOf))

/** 建树：同一层默认按名字排（中文按拼音序，localeCompare）；order = 'manual' 按手动顺序（官方 Scene.sort，P8-4）。 */
export function buildTree(scenes: readonly SceneData[], order: SortMode = 'name'): MapTreeNode[] {
  const conv = (n: TreeNode<{ scene: SceneData }>): MapTreeNode => ({ scene: n.item.scene, depth: n.depth, children: n.children.map(conv) })
  return treeOf(scenes.map(itemOf), order).map(conv)
}

/** 某张图的全部下级（不含自己）。 */
export function descendantsOf(scenes: readonly SceneData[], id: string): Set<string> {
  const parents = effectiveParents(scenes)
  const out = new Set<string>()
  let grew = true
  while (grew) { grew = false; for (const [child, p] of parents) if (p && (p === id || out.has(p)) && !out.has(child)) { out.add(child); grew = true } }
  return out
}

/** 面包屑 ▾：某张图下面的全部子图，按树的显示顺序，depth 从 1 起（直接下级 = 1，给缩进）。 */
export function subtreeOf(scenes: readonly SceneData[], id: string, order: SortMode = 'name'): Array<{ scene: SceneData; depth: number }> {
  const find = (nodes: readonly MapTreeNode[]): MapTreeNode | null => { for (const n of nodes) { if (n.scene._id === id) return n; const hit = find(n.children); if (hit) return hit } return null }
  const node = find(buildTree(scenes, order))
  return node ? flattenTree(node.children).map((x) => ({ scene: x.scene, depth: x.depth - node.depth })) : []
}

/** 能不能把 id 挂到 parent 下（null = 顶层）：不能挂到自己和自己的下级下面。 */
export function canSetParent(scenes: readonly SceneData[], id: string, parent: string | null): boolean {
  if (parent === null) return true
  if (parent === id || !scenes.some((s) => s._id === parent)) return false
  return !descendantsOf(scenes, id).has(parent)
}

/** 面包屑：从顶层到这张图。 */
export function breadcrumbOf(scenes: readonly SceneData[], id: string): SceneData[] {
  const parents = effectiveParents(scenes)
  const byId = new Map(scenes.map((s) => [s._id, s]))
  const out: SceneData[] = []
  let cur: string | null = byId.has(id) ? id : null
  while (cur) { out.unshift(byId.get(cur)!); cur = parents.get(cur) ?? null }
  return out
}

/** 删一张图会影响什么（驾驶员 12-12 定：下级上移一级；队伍在被删图上 → 变「还没放」）。 */
export interface DeleteImpact { scene: SceneData; newParent: SceneData | null; movedUp: SceneData[]; clearsPositions: string[] }
export function deleteImpactOf(scenes: readonly SceneData[], positions: ReadonlyArray<{ who: string; scene: string }>, id: string): DeleteImpact | null {
  const scene = scenes.find((s) => s._id === id)
  if (!scene) return null
  const parents = effectiveParents(scenes)
  const up = parents.get(id) ?? null
  return {
    scene,
    newParent: up ? scenes.find((s) => s._id === up) ?? null : null,
    movedUp: scenes.filter((s) => parents.get(s._id) === id),
    clearsPositions: positions.filter((p) => p.scene === id).map((p) => p.who),
  }
}

/** 按名字搜地图（不分大小写，含有即中）；结果按树的顺序。 */
export function searchMaps(scenes: readonly SceneData[], text: string, mode: SortMode = 'name'): SceneData[] {
  const q = text.trim().toLowerCase()
  if (!q) return []
  const order: SceneData[] = []
  const walk = (nodes: MapTreeNode[]) => { for (const n of nodes) { order.push(n.scene); walk(n.children) } }
  walk(buildTree(scenes, mode))
  return order.filter((s) => s.name.toLowerCase().includes(q))
}

/** 树按显示顺序摊平（下拉选上级用；depth 给缩进）。 */
export function flattenTree(nodes: readonly MapTreeNode[]): Array<{ scene: SceneData; depth: number }> {
  const out: Array<{ scene: SceneData; depth: number }> = []
  const walk = (list: readonly MapTreeNode[]) => { for (const n of list) { out.push({ scene: n.scene, depth: n.depth }); walk(n.children) } }
  walk(nodes)
  return out
}

/** 「改上级」的候选：首项 = 集顶层，其后是同集的树（缩进用 depth）；每项带不能选的原因（空 = 能选）。菜单层和弹窗共用这一份，菜单才能提前判断「一个能选的都没有」。 */
export interface ParentChoice { id: string | null; name: string; depth: number; why: string }
export const PARENT_TOP_NAME = '放在集顶层（无上级）'
export function parentChoices(scenes: readonly SceneData[], id: string, mode: SortMode = 'name'): ParentChoice[] {
  const me = scenes.find((s) => s._id === id)
  const p = me ? parentOf(me) : null
  const now = p && scenes.some((s) => s._id === p) ? p : null
  const kids = descendantsOf(scenes, id)
  return [
    { id: null, name: PARENT_TOP_NAME, depth: 0, why: now === null ? '当前上级' : '' },
    ...flattenTree(buildTree(scenes, mode)).map(({ scene, depth }): ParentChoice => ({ id: scene._id, name: scene.name, depth, why: scene._id === id ? '当前地图' : kids.has(scene._id) ? '不能挂到子地图下，会形成循环' : scene._id === now ? '当前上级' : !canSetParent(scenes, id, scene._id) ? '不能选这张图' : '' })),
  ]
}
/** 一个能选的上级都没有（已在集顶层，且集里其余的图不是自己就是自己的子孙）。 */
export const noParentChoice = (scenes: readonly SceneData[], id: string): boolean => parentChoices(scenes, id).every((c) => !!c.why)
