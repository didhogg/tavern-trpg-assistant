// 内置范围（Phosphor 图标，只读）：树 = 用途 → 分组。内置图标是通用符号，默认只给地图图标用；别的用途要「兼容选图」才显式选用，不会默认混进头像 / 插图 / 棋子。
//   地图图标的分组 = 登记表里按关键词声明的分组（categories.ts ICON_GROUPS，不逐个图标登记）+ Phosphor 原有分类，两种同一层全部列出（驾驶员 12-19：不许把一部分收进「更多」）。
import { loadPhosphor, PHOSPHOR_PACK, searchBuiltin, type BuiltinIcon, type PhosphorCatalog } from '../builtin/phosphor'
import { ICON_GROUPS } from '../registry/categories'
import { activeUses, useDef } from '../registry/uses'
import { nodeId, parseNode } from './path'
import { DEFAULT_LIMIT, type CatalogFilter, type CatalogItem, type CatalogNode, type ChildrenResult, type QueryPage, type QueryResult } from './types'

/** 内置默认服务的用途（登记：加一个用途 = 这里加一行）。 */
export const BUILTIN_USES: readonly string[] = ['icon']

/** 图标是否属于某个分组：名字或英文标签里有这个关键词（整词，名字按 - 分词）。 */
export function matchesKeyword(icon: Pick<BuiltinIcon, 'name' | 'tags'>, kw: string): boolean {
  const n = icon.name
  return n === kw || n.startsWith(`${kw}-`) || n.includes(`-${kw}-`) || n.endsWith(`-${kw}`) || icon.tags.some((t) => t.toLowerCase() === kw)
}
const inGroup = (icon: BuiltinIcon, group: string): boolean => (ICON_GROUPS.find((g) => g.id === group)?.match ?? []).some((kw) => matchesKeyword(icon, kw))

const loaded = (): Promise<PhosphorCatalog> => loadPhosphor()

export async function builtinChildren(f: CatalogFilter, id: string | null): Promise<ChildrenResult> {
  const p = parseNode(id)
  const use = p.use ?? (f.use === 'all' ? null : f.use)
  if (!use) {
    return { nodes: activeUses().filter((u) => BUILTIN_USES.includes(u.id)).map((u): CatalogNode => ({ id: nodeId.use(u.id), kind: 'use', label: u.label, parent: null, expandable: true, count: null, writable: false })), errors: [] }
  }
  if (!BUILTIN_USES.includes(use) && !f.compat) {
    return { nodes: [], errors: [], note: `内置图标是通用符号，默认只用作地图图标。要给「${useDef(use)?.label ?? use}」用，请打开「从其他图片选」。` }
  }
  const cat = await loaded()
  if (!p.group && !p.nativeCategory) {
    // 同一层全部列出（不收进「更多」）：先是按地图用途声明的分组，再是 Phosphor 原有分类（完整保留，没被任何分组认到的图标也在这里找得到）
    const nodes: CatalogNode[] = ICON_GROUPS.map((g): CatalogNode => ({ id: nodeId.group(use, g.id), kind: 'group', label: g.name, parent: nodeId.use(use), expandable: false, count: cat.icons.filter((i) => inGroup(i, g.id)).length, writable: false }))
    for (const c of cat.categories) nodes.push({ id: nodeId.native(use, c.id), kind: 'group', label: c.label, parent: nodeId.use(use), expandable: false, count: c.count, writable: false })
    return { nodes, errors: [] }
  }
  return { nodes: [], errors: [] }
}

export async function builtinQuery(f: CatalogFilter, id: string | null, page: QueryPage = {}): Promise<QueryResult> {
  const p = parseNode(id)
  const use = p.use ?? (f.use === 'all' ? null : f.use)
  if (use && !BUILTIN_USES.includes(use) && !f.compat) return { items: [], cursor: null, done: true, total: 0, errors: [], note: '内置图标默认只用作地图图标' }
  const cat = await loaded()
  let pool: readonly BuiltinIcon[]
  if (p.group) pool = searchBuiltin(cat, f.q ?? '').filter((i) => inGroup(i, p.group!))
  else if (p.nativeCategory) pool = searchBuiltin(cat, f.q ?? '', p.nativeCategory)
  else pool = searchBuiltin(cat, f.q ?? '')
  const start = Number(page.cursor ?? 0) || 0
  const limit = page.limit ?? DEFAULT_LIMIT
  const items = pool.slice(start, start + limit).map((i): CatalogItem => {
    const svg = cat.svgOf(i.name)!
    return { key: `builtin:${i.name}`, name: i.name, sub: i.categories.map((c) => cat.categories.find((x) => x.id === c)?.label ?? c).join(' · '), srcs: [], svg, badge: 'builtin', input: { kind: 'builtin', pack: PHOSPHOR_PACK, id: i.name, name: i.name, svg } }
  })
  const next = start + limit
  return { items, cursor: next < pool.length ? String(next) : null, done: next >= pool.length, total: pool.length, errors: [] }
}
