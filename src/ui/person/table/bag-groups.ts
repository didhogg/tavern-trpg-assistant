// 背包的分组视图（第 4 批）：按细分类（大类里嵌细分类一层）、按容器（随身 + 最外层容器各一组），
// 以及给工具条用的五种分组选项。行还是走 rows.ts 的官方显示数据。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方物品数据没有类型声明 */
import { docGroups, inventoryTree, type DocGroup, type DocSubGroup, type ListControls } from './rows'
import { itemSubtypeLabel, itemSubtypeKey, itemSystem, isContainer } from './bag-rules'

export const BAG_GROUPING_KEYS = { type: 'type', subtype: 'subtype', container: 'container', custom: 'custom' } as const

/** 工具条的四种分组：按类型、按容器、不分组、自定义分组。细分类是「按类型」里的一层，用菜单底下的「显示细分类」开关。 */
export function bagGroupingOptions(lc: ListControls | null): Array<{ key: string; label: string }> {
  const flat = lc?.grouping.find((o) => o.key !== 'type')
  return [
    { key: 'type', label: '按类型分组' },
    { key: 'container', label: '按容器' },
    { key: flat?.key ?? 'contents', label: '不分组' },
    { key: 'custom', label: '自定义分组' },
  ]
}

/** 按类型的大类（跟原来的「按类型」完全同一份）。 */
export const inventoryTypeGroups = (s: any): DocGroup[] => docGroups(s, 'inventory', 'type')

/** 把大类里的行按细分类嵌一层：容器这一类不加；没有细分类的归「其他」排最后；只有一种也照样写这一层。 */
export function subtypeOfGroups(groups: DocGroup[]): DocGroup[] {
  return groups.map((g) => {
    if (!g.type || g.type === 'container' || !g.rows.length) return g
    const order: string[] = []
    const byKey = new Map<string, DocSubGroup>()
    for (const r of g.rows) {
      const raw = String(itemSystem(r.item).type?.value ?? '').trim()
      const key = raw ? itemSubtypeKey(r.item) : `${g.type}:__other__`
      let sub = byKey.get(key)
      if (!sub) {
        sub = { key, label: raw ? itemSubtypeLabel(r.item) : '其他', rows: [], ...(raw ? {} : { other: true }) }
        byKey.set(key, sub)
        if (raw) order.push(key)
      }
      sub.rows.push(r)
    }
    const otherKey = `${g.type}:__other__`
    if (byKey.has(otherKey)) order.push(otherKey)
    const subgroups = order.map((k) => byKey.get(k)!)
    if (subgroups.every((s) => s.other)) return g // 整类都没有细分类：不写一条孤零零的「其他」
    return { ...g, subgroups, rows: subgroups.flatMap((s) => s.rows) }
  })
}
/** 按细分类的外层大类（由按类型同一份拆出来）。 */
export const inventorySubtypeGroups = (s: any): DocGroup[] => subtypeOfGroups(inventoryTypeGroups(s))

/** 按容器：先「随身」，再每个最外层容器一组；套在里面的缩进；容器已经不在的东西回随身；每件只出现一次。 */
export function inventoryContainerGroups(s: any): DocGroup[] {
  const tree = inventoryTree(s)
  if (!tree.inventoryIds.size) return []
  const mk = (key: string, label: string, rows: DocGroup['rows'], columnsFromTree = false): DocGroup => ({ key, label, type: null, slot: null, pips: [], usesSlots: false, rows, dataset: {}, ...(columnsFromTree ? { columnsFromTree: true } : {}) })
  const carried = tree.roots.filter((id) => !isContainer(tree.row(id).item)).map(tree.row)
  const containers = tree.roots.filter((id) => isContainer(tree.row(id).item)).map((id) => {
    const row = tree.row(id)
    return mk(`container:${id}`, row.name, [row], true)
  })
  return [mk('carried', '随身', carried), ...containers]
}

/** 单件物品有没有细分类（给分组以外的地方判断用）。 */
export const hasSubtype = (item: any): boolean => String(itemSystem(item).type?.value ?? '').trim() !== ''
