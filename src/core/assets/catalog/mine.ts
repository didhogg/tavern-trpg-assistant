// 我的素材范围：读本机全部卡片（一次读出，不扫存档 / 地图），树 = 用途 → 分类 → 子分类，另有「未定用途」。
//   点哪一层就是这一层和全部后代里的卡；一张多用途的卡在根只出现一次，在各自用途分支里各能找到。
import type { CategoryNode } from '../registry/categories'
import { activeUses, useDef, type UseId } from '../registry/uses'
import { categoryPath } from '../registry/categories'
import type { AssetCard } from '../records'
import { nodeId, parseNode } from './path'
import { DEFAULT_LIMIT, type CatalogFilter, type CatalogItem, type CatalogNode, type ChildrenResult, type QueryPage, type QueryResult } from './types'

export interface MineData {
  cards: readonly AssetCard[]
  /** 每个用途现在看得见的分类（含隐藏的，带 hidden）。 */
  nodes: Readonly<Record<string, readonly CategoryNode[]>>
  /** 旧编号 → 现在的编号。 */
  canon: (id: string | null) => string | null
  missing?: ReadonlySet<string>
}

const catOf = (d: MineData, c: AssetCard, use: string): string | null | undefined => {
  const u = c.uses.find((x) => x.use === use)
  return u ? d.canon(u.category) : undefined
}

/** 这张卡在这个节点（含后代）里吗。 */
export function inNode(d: MineData, c: AssetCard, id: string | null): boolean {
  const p = parseNode(id)
  if (p.unset) return !c.uses.length
  if (!p.use) return true
  const cat = catOf(d, c, p.use)
  if (cat === undefined) return false // 这张卡没有这个用途
  if (p.none) return cat === null
  if (!p.category) return true
  if (cat === p.category) return true
  const node = (d.nodes[p.use] ?? []).find((n) => n.id === p.category)
  return !!node && !node.parent && (d.nodes[p.use] ?? []).some((n) => n.id === cat && n.parent === p.category)
}

const sourceText = (c: AssetCard): string => (c.source.kind === 'local' ? '本机文件' : c.source.kind === 'online' ? '在线网址' : c.source.kind === 'library' ? `资料库 · ${c.source.title ?? c.name}` : '内置')

export function mineChildren(d: MineData, f: CatalogFilter, id: string | null): ChildrenResult {
  const p = parseNode(id)
  const nodes: CatalogNode[] = []
  const count = (nid: string): number => d.cards.filter((c) => inNode(d, c, nid)).length
  const useNode = (u: { id: string; label: string }): CatalogNode => ({ id: nodeId.use(u.id), kind: 'use', label: u.label, parent: null, expandable: true, count: count(nodeId.use(u.id)), writable: true })
  if (!p.use && !p.unset) {
    if (f.use === 'all') {
      for (const u of activeUses()) nodes.push(useNode(u))
      nodes.push({ id: nodeId.unset, kind: 'unset', label: '未定用途', parent: null, expandable: false, count: count(nodeId.unset), writable: false, note: '还没有决定用在哪里的素材' })
      return { nodes, errors: [] }
    }
    return mineChildren(d, f, nodeId.use(f.use))
  }
  if (p.use && !p.category && !p.none) {
    const all = (d.nodes[p.use] ?? []).filter((n) => !n.parent && (f.withHidden || !n.hidden))
    for (const n of all) nodes.push(catNode(d, p.use, n, nodeId.use(p.use)))
    nodes.push({ id: nodeId.none(p.use), kind: 'uncategorized', label: '未分类', parent: nodeId.use(p.use), expandable: false, count: count(nodeId.none(p.use)), writable: true })
    return { nodes, errors: [] }
  }
  if (p.use && p.category) {
    for (const n of (d.nodes[p.use] ?? []).filter((x) => x.parent === p.category && (f.withHidden || !x.hidden))) nodes.push(catNode(d, p.use, n, id!))
  }
  return { nodes, errors: [] }
}

function catNode(d: MineData, use: string, n: CategoryNode, parent: string): CatalogNode {
  const nid = nodeId.category(use, n.id)
  const kids = (d.nodes[use] ?? []).some((x) => x.parent === n.id)
  return { id: nid, kind: 'category', label: n.name, parent, expandable: kids, count: d.cards.filter((c) => inNode(d, c, nid)).length, writable: true, ...(n.hidden ? { hidden: true } : {}), ...(n.legacy ? { legacy: true } : {}), ...(n.fromDefault ? { fromDefault: true } : {}) }
}

export function mineQuery(d: MineData, f: CatalogFilter, id: string | null, page: QueryPage = {}): QueryResult {
  const node = id ?? (f.use === 'all' ? null : nodeId.use(f.use))
  let list = d.cards.filter((c) => inNode(d, c, node))
  const q = (f.q ?? '').normalize('NFKC').trim().toLowerCase()
  if (q) list = list.filter((c) => `${c.name} ${sourceText(c)}`.toLowerCase().includes(q))
  if (f.format && f.format !== 'all') list = list.filter((c) => c.format === f.format)
  const sort = f.sort ?? 'used'
  list = [...list].sort((a, b) => (sort === 'name' ? a.name.localeCompare(b.name, 'zh') : (sort === 'added' ? b.createdAt - a.createdAt : (b.usedAt ?? b.updatedAt) - (a.usedAt ?? a.updatedAt))))
  const start = Number(page.cursor ?? 0) || 0
  const limit = page.limit ?? DEFAULT_LIMIT
  const slice = list.slice(start, start + limit)
  const p = parseNode(node)
  const use = (p.use ?? (f.use === 'all' ? null : f.use)) as UseId | null
  const items = slice.map((c): CatalogItem => {
    const u = use ? c.uses.find((x) => x.use === use) : undefined
    const src = c.file?.src ?? (c.source.kind === 'online' ? c.source.url : c.source.kind === 'library' ? c.source.candidates[0] ?? '' : '')
    return {
      key: `card:${c.id}`, name: c.name,
      sub: use ? categoryPath(d.nodes[use] ?? [], u ? d.canon(u.category) : null) : c.uses.map((x) => useDef(x.use)?.label ?? x.use).join(' · ') || '未定用途',
      srcs: [src].filter(Boolean), ...(c.copy ? { copy: c.copy.src } : {}),
      input: { kind: 'card', id: c.id }, card: c, ...(d.missing?.has(c.id) ? { disabled: '本机找不到这个文件' } : {}),
      ...(c.source.kind === 'online' ? { badge: 'link' as const } : c.source.kind === 'library' ? { badge: 'library' as const } : {}),
      ...(use === 'token' && u ? { corner: `${u.settings.width ?? 1}×${u.settings.height ?? 1}` } : {}),
    }
  })
  const next = start + limit
  return { items, cursor: next < list.length ? String(next) : null, done: next >= list.length, total: list.length, errors: [] }
}

