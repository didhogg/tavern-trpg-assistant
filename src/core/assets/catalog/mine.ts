// 我的素材范围：本机全部卡片（我加的）+ 内置图标虚拟卡（只在地图图标用途下，见 builtin.ts），树 = 用途 → 分类（任意层）→ 子分类，另有「未定用途」。
//   点哪一层就是这一层和全部后代里的卡（去重）；一张多用途的卡在根只出现一次，在各自用途分支里各能找到。
//   数量 = 同一套过滤算出来的张数，所以树上的数字和右边「共 N 张」永远一致。
import { builtinPackLabel } from '../builtin/packs'
import { categoryPath, descendantsOf, type CategoryNode } from '../registry/categories'
import { activeUses, useDef, type UseId } from '../registry/uses'
import type { AssetCard } from '../records'
import { nodeId, parseNode } from './path'
import { DEFAULT_LIMIT, type CatalogFilter, type CatalogItem, type CatalogNode, type ChildrenResult, type QueryPage, type QueryResult } from './types'

export interface MineData {
  /** 我加的 + 内置虚拟卡。 */
  cards: readonly AssetCard[]
  /** 每个用途现在看得见的分类（含隐藏的，带 hidden）。 */
  nodes: Readonly<Record<string, readonly CategoryNode[]>>
  /** 旧编号 → 现在的编号。 */
  canon: (id: string | null) => string | null
  missing?: ReadonlySet<string>
  /** 内置图标的画面与英文标签（搜索用）。 */
  builtin?: { svgOf: (id: string) => string | null; tagsOf: (id: string) => readonly string[]; authorOf?: (id: string) => { name: string; url?: string; license: string } | null }
  /** 内部缓存：某分类 + 全部后代的编号集合。 */
  under?: Map<string, Set<string>>
}

const isBuiltin = (c: AssetCard): boolean => c.source.kind === 'builtin'
const catOf = (d: MineData, c: AssetCard, use: string): string | null | undefined => {
  const u = c.uses.find((x) => x.use === use)
  return u ? d.canon(u.category) : undefined
}
/** 这一层和它全部后代的分类编号。 */
function underOf(d: MineData, use: string, cat: string): Set<string> {
  d.under ??= new Map()
  const k = `${use}/${cat}`
  let s = d.under.get(k)
  if (!s) { s = new Set([cat, ...descendantsOf(d.nodes[use] ?? [], cat)]); d.under.set(k, s) }
  return s
}
/** 这张卡有没有至少一个现在启用的用途（没有 = 「未定用途」：含从没选过用途的，和用途已停用的旧卡，记录不改写）。 */
const hasActiveUse = (c: AssetCard): boolean => c.uses.some((u) => useDef(u.use)?.active)

/** 这张卡在这个节点（含全部后代）里吗。 */
export function inNode(d: MineData, c: AssetCard, id: string | null): boolean {
  const p = parseNode(id)
  if (p.unset) return !hasActiveUse(c)
  if (!p.use) return true
  const cat = catOf(d, c, p.use)
  if (cat === undefined) return false // 这张卡没有这个用途
  if (p.none) return cat === null
  if (!p.category) return true
  return cat !== null && underOf(d, p.use, p.category).has(cat)
}

const sourceText = (c: AssetCard): string => (c.source.kind === 'local' ? '本机文件' : c.source.kind === 'online' ? '在线网址' : c.source.kind === 'library' ? `资料库 · ${c.source.title ?? c.name}` : `内置 · ${builtinPackLabel(c.source.pack)}`)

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
    for (const n of (d.nodes[p.use] ?? []).filter((x) => !x.parent && (f.withHidden || !x.hidden))) nodes.push(catNode(d, p.use, n, nodeId.use(p.use), f))
    nodes.push({ id: nodeId.none(p.use), kind: 'uncategorized', label: '未分类', parent: nodeId.use(p.use), expandable: false, count: count(nodeId.none(p.use)), writable: true })
    return { nodes, errors: [] }
  }
  if (p.use && p.category) {
    for (const n of (d.nodes[p.use] ?? []).filter((x) => x.parent === p.category && (f.withHidden || !x.hidden))) nodes.push(catNode(d, p.use, n, id!, f))
  }
  return { nodes, errors: [] }
}

function catNode(d: MineData, use: string, n: CategoryNode, parent: string, f: CatalogFilter): CatalogNode {
  const nid = nodeId.category(use, n.id)
  const kids = (d.nodes[use] ?? []).some((x) => x.parent === n.id && (f.withHidden || !x.hidden))
  return { id: nid, kind: 'category', label: n.name, parent, expandable: kids, count: d.cards.filter((c) => inNode(d, c, nid)).length, writable: true, ...(n.hidden ? { hidden: true } : {}), ...(n.legacy ? { legacy: true } : {}), ...(n.fromDefault ? { fromDefault: true } : {}) }
}

/** 一张卡变成一格（和选择器的小卡同一份数据）。 */
export function cardItem(d: MineData, c: AssetCard, use: UseId | null): CatalogItem {
  const u = use ? c.uses.find((x) => x.use === use) : undefined
  const sub = use ? categoryPath(d.nodes[use] ?? [], u ? d.canon(u.category) : null) : c.uses.map((x) => useDef(x.use)?.label ?? x.use).join(' · ') || '未定用途'
  if (isBuiltin(c) && c.source.kind === 'builtin') {
    const svg = d.builtin?.svgOf(c.id) ?? ''
    return { key: c.id, name: c.name, sub, srcs: [], svg, input: { kind: 'builtin', pack: c.source.pack, id: c.source.id, name: c.name, svg }, card: c, badge: 'builtin' }
  }
  const src = c.file?.src ?? (c.source.kind === 'online' ? c.source.url : c.source.kind === 'library' ? c.source.candidates[0] ?? '' : '')
  return {
    key: `card:${c.id}`, name: c.name, sub, srcs: [src].filter(Boolean), ...(c.copy ? { copy: c.copy.src } : {}),
    input: { kind: 'card', id: c.id }, card: c, ...(d.missing?.has(c.id) ? { disabled: '本机找不到这个文件' } : {}),
    ...(c.source.kind === 'online' ? { badge: 'link' as const } : c.source.kind === 'library' ? { badge: 'library' as const } : {}),
    ...(use === 'token' && u ? { corner: `${u.settings.width ?? 1}×${u.settings.height ?? 1}` } : {}),
  }
}

/** 排序：默认「最近加的」；我加的永远严格排在内置前面（5600+ 内置图标不能把用户自己上传的埋在后面）。名称排序是纯按名字。 */
export function sortCards(list: readonly AssetCard[], sort: NonNullable<CatalogFilter['sort']>): AssetCard[] {
  const mineFirst = (c: AssetCard): number => (isBuiltin(c) ? 1 : 0)
  return [...list].sort((a, b) => {
    if (sort === 'name') return a.name.localeCompare(b.name, 'zh')
    if (mineFirst(a) !== mineFirst(b)) return mineFirst(a) - mineFirst(b)
    if (sort === 'used') return (b.usedAt ?? b.updatedAt) - (a.usedAt ?? a.updatedAt) || a.name.localeCompare(b.name, 'zh')
    return b.createdAt - a.createdAt || a.name.localeCompare(b.name, 'zh')
  })
}

/** 按来源 / 搜索 / 格式筛一遍（树节点之外的条件）。 */
export function filterCards(d: MineData, f: CatalogFilter, list: readonly AssetCard[]): AssetCard[] {
  let out = [...list]
  if (f.source === 'mine') out = out.filter((c) => !isBuiltin(c))
  else if (f.source === 'builtin') out = out.filter(isBuiltin)
  const q = (f.q ?? '').normalize('NFKC').trim().toLowerCase()
  if (q) out = out.filter((c) => `${c.name} ${sourceText(c)} ${isBuiltin(c) ? (d.builtin?.tagsOf(c.id) ?? []).join(' ') : ''}`.toLowerCase().includes(q))
  if (f.format && f.format !== 'all') out = out.filter((c) => c.format === f.format)
  return out
}

export function mineQuery(d: MineData, f: CatalogFilter, id: string | null, page: QueryPage = {}, pool?: { cards: readonly AssetCard[]; ordered?: boolean; extra?: readonly CatalogItem[] }): QueryResult {
  const node = id ?? (f.use === 'all' ? null : nodeId.use(f.use))
  const p = parseNode(node)
  const use = (p.use ?? (f.use === 'all' ? null : f.use)) as UseId | null
  const base = pool ? pool.cards : d.cards.filter((c) => inNode(d, c, node))
  const filtered = filterCards(d, f, base)
  const list = pool?.ordered ? filtered : sortCards(filtered, f.sort ?? 'added')
  const start = Number(page.cursor ?? 0) || 0
  const limit = page.limit ?? DEFAULT_LIMIT
  const extra = pool?.extra ?? []
  const q = (f.q ?? '').normalize('NFKC').trim().toLowerCase()
  const extraHit = q ? extra.filter((e) => `${e.name} ${e.sub ?? ''}`.toLowerCase().includes(q)) : extra
  const all = [...list.map((c) => ({ c })), ...extraHit.map((e) => ({ e }))]
  const slice = all.slice(start, start + limit)
  const items = slice.map((x) => ('c' in x ? cardItem(d, x.c, use) : x.e))
  const next = start + limit
  return { items, cursor: next < all.length ? String(next) : null, done: next >= all.length, total: all.length, errors: [] }
}
