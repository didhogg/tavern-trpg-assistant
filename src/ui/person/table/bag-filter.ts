// 背包筛选（第 4 批）：和「加物品」同一套写法——大类 / 细分类 / 稀有度下拉（只列背包里真有的），
// 魔法 / 需同调 / 已装备 / 未鉴定三态；动作 / 附赠动作 / 反应沿用官方筛选。同一项任选其一，不同项同时满足。
// 未鉴定的隐藏字段（稀有度、魔法、需同调）不参与筛选命中，也不撑出稀有度下拉。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方物品数据没有类型声明 */
import { rarityInfo, type PickOption, type TriState } from '../item-pick-filter'
import { isUnidentified, itemIsEquipped, itemIsMagical, itemKind, itemNeedsAttune, itemRarityRaw, itemSubtypeKey, itemSubtypeLabel, itemSystem } from './bag-rules'
import { inventoryTree, MANUAL_SORT, type DocGroup, type DocRow } from './rows'

export interface BagFilters {
  kind: string
  subtype: string
  rarity: string
  magic: TriState
  attune: TriState
  equipped: TriState
  unidentified: TriState
}
export const DEFAULT_BAG_FILTERS: BagFilters = { kind: '', subtype: '', rarity: '', magic: 'any', attune: 'any', equipped: 'any', unidentified: 'any' }

export function bagFilterActiveCount(f: BagFilters): number {
  return Number(f.kind !== '') + Number(f.subtype !== '') + Number(f.rarity !== '') + Number(f.magic !== 'any') + Number(f.attune !== 'any') + Number(f.equipped !== 'any') + Number(f.unidentified !== 'any')
}
export function cycleTriState(now: TriState): TriState {
  return now === 'any' ? 'include' : now === 'include' ? 'exclude' : 'any'
}
export function cycleFilterKey(list: string[], key: string): string[] {
  const rest = list.filter((f) => f !== key && f !== `!${key}`)
  if (!list.includes(key) && !list.includes(`!${key}`)) return [...rest, key]
  return list.includes(key) ? [...rest, `!${key}`] : rest
}

/** 细分类筛选的键与显示名：没有细分类的归「其他」（与分组同一规则）。 */
export const subtypeFilterKey = (item: any): string => String(itemSystem(item).type?.value ?? '').trim() ? itemSubtypeKey(item) : `${itemKind(item)}:__other__`
export const subtypeFilterLabel = (item: any): string => String(itemSystem(item).type?.value ?? '').trim() ? itemSubtypeLabel(item) : '其他'

/** 一件物品过不过背包筛选（所有已选条件都要满足）。 */
export function bagItemPasses(item: any, f: BagFilters, rarityNames: Record<string, string>): boolean {
  if (f.kind && itemKind(item) !== f.kind) return false
  if (f.subtype && subtypeFilterKey(item) !== f.subtype) return false
  const hidden = isUnidentified(item)
  if (f.rarity) {
    if (hidden) return false
    const raw = itemRarityRaw(item)
    if (!raw || rarityInfo(raw, rarityNames).key !== f.rarity) return false
  }
  const magic = !hidden && itemIsMagical(item)
  if (f.magic === 'include' && !magic) return false
  if (f.magic === 'exclude' && magic) return false
  const attune = !hidden && itemNeedsAttune(item)
  if (f.attune === 'include' && !attune) return false
  if (f.attune === 'exclude' && attune) return false
  const equipped = itemIsEquipped(item)
  if (f.equipped === 'include' && !equipped) return false
  if (f.equipped === 'exclude' && equipped) return false
  if (f.unidentified === 'include' && !hidden) return false
  if (f.unidentified === 'exclude' && hidden) return false
  return true
}

/** 背包里的全部物品（含容器里的，每件一次）。 */
export function bagFilterItems(sheet: any): any[] {
  const tree = inventoryTree(sheet)
  const raw = new Map<string, any>(((sheet.items ?? []) as any[]).map((i) => [String(i.id), i]))
  return tree.ordered.map((id) => raw.get(id)).filter(Boolean)
}

export interface BagFilterOptions { kinds: PickOption[]; subtypes: PickOption[]; rarities: PickOption[] }
/** 下拉选项：只列背包里真有的；细分类 / 稀有度跟着已选大类走；未鉴定的稀有度不算。 */
export function bagFilterOptions(sheet: any, f: BagFilters, rarityNames: Record<string, string>): BagFilterOptions {
  const items = bagFilterItems(sheet)
  const sections = ((sheet.view?.parts?.inventory?.sections ?? []) as any[])
  const labelOf = new Map<string, string>()
  const order: string[] = []
  for (const sec of sections) { const t = String(sec.groups?.type ?? ''); if (t && !labelOf.has(t)) { labelOf.set(t, String(sec.label ?? t)); order.push(t) } }
  const present = new Set(items.map((i) => itemKind(i)).filter(Boolean))
  const kinds: PickOption[] = order.filter((t) => present.has(t)).map((t) => ({ value: t, label: labelOf.get(t) ?? t, count: items.filter((i) => itemKind(i) === t).length }))
  for (const it of items) { const t = itemKind(it); if (t && !kinds.some((k) => k.value === t)) kinds.push({ value: t, label: t, count: items.filter((i) => itemKind(i) === t).length }) }
  const base = f.kind ? items.filter((i) => itemKind(i) === f.kind) : items
  const subs = new Map<string, PickOption>()
  for (const it of base) {
    const value = subtypeFilterKey(it)
    if (!value) continue
    const hit = subs.get(value)
    if (hit) hit.count = (hit.count ?? 0) + 1
    else subs.set(value, { value, label: subtypeFilterLabel(it), count: 1 })
  }
  const subtypes = [...subs.values()].sort((a, b) => (b.count ?? 0) - (a.count ?? 0) || a.label.localeCompare(b.label, 'zh'))
  const rars = new Map<string, { value: string; label: string; count: number; rank: number }>()
  for (const it of base) {
    if (isUnidentified(it)) continue
    const raw = itemRarityRaw(it)
    if (!raw) continue
    const info = rarityInfo(raw, rarityNames)
    const hit = rars.get(info.key)
    if (hit) hit.count++
    else rars.set(info.key, { value: info.key, label: info.label, count: 1, rank: info.rank })
  }
  const rarities = [...rars.values()].sort((a, b) => a.rank - b.rank || a.label.localeCompare(b.label, 'zh')).map(({ value, label, count }) => ({ value, label, count }))
  return { kinds, subtypes, rarities }
}

/** 背包的筛选 + 搜索 + 官方筛选 + 排序：容器里的命中保留容器外壳，其他不命中的行隐藏；细分类小组也一起过滤 / 排序。 */
export function refineBag(groups: DocGroup[], query: string, sort: string, passing: Set<string> | null, filters: BagFilters, rarityNames: Record<string, string>): DocGroup[] {
  const q = query.trim().toLowerCase()
  const active = bagFilterActiveCount(filters) > 0
  const pass = (r: DocRow): boolean => (!q || r.name.toLowerCase().includes(q)) && (!passing || passing.has(r.id)) && bagItemPasses(r.item, filters, rarityNames)
  const sortOf = (r: DocRow): number => Number(r.item?.sort ?? 0)
  const order = (rs: DocRow[]): DocRow[] => sort === 'a' ? [...rs].sort((x, y) => x.name.localeCompare(y.name, 'zh-Hans-CN'))
    : sort === MANUAL_SORT ? [...rs].sort((x, y) => sortOf(x) - sortOf(y)) : rs
  const walk = (r: DocRow): DocRow | null => {
    const children = order(r.children.map(walk).filter((x): x is DocRow => !!x))
    if (!pass(r) && !children.length) return null
    return { ...r, children }
  }
  const filterRows = (rs: DocRow[]): DocRow[] => order(rs.map(walk).filter((x): x is DocRow => !!x))
  return groups.map((g) => {
    if (g.subgroups?.length) {
      const subgroups = g.subgroups.map((s) => ({ ...s, rows: filterRows(s.rows) })).filter((s) => s.rows.length)
      return { ...g, subgroups, rows: subgroups.flatMap((s) => s.rows) }
    }
    return { ...g, rows: filterRows(g.rows) }
  }).filter((g) => g.rows.length || (!q && !passing && !active && (g.usesSlots || g.custom)))
}
