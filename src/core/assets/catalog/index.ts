// 素材目录（返修 §0.3-2）：素材页、选择器、添加页、批量移动共用的「列某节点的子项 / 查某节点及后代」。
//   服务只管结果和写入；展开 / 焦点 / 滚动归界面。范围两种：我的素材（本地过滤；内置图标作为虚拟卡并入「地图图标」）、资料库（按书分批读，专供「从资料库导入」）。
//   这套临时查询不存成表；分类树 = 登记表（体系 + 通用）+ assetCategories 里用户的改动（registry/categories.ts）。
import type { AssetCard } from '../records'
import type { AssetStore } from '../card-store'
import { activeUses } from '../registry/uses'
import { canonicalCategoryId, categoryNodes, type CategoryNode, type SubCategory, type SystemAssets } from '../registry/categories'
import { BUILTIN_USES, builtinPack, type BuiltinOverlay } from './builtin'
import type { RecentEntry } from '../recent'
import { viewItems, pageOfItems } from './views'
import { cardItem } from './mine'
import { libraryChildren, libraryQuery, libraryRoleFor, type LibraryDeps } from './library'
import { mineChildren, mineQuery, type MineData } from './mine'
import type { CatalogFilter, CatalogItem, CatalogNode, ChildrenResult, QueryPage, QueryResult } from './types'

/** 树 / 上段张数的条件（范围固定是我的素材，scope 给不给都行）。 */
export type TreeFilter = Omit<CatalogFilter, 'view' | 'q' | 'scope'> & { scope?: 'mine' }
export interface QuickCounts { all: number; recent: number; campaign: number; unreachable: number; own: number }

export * from './types'
export { parseNode, nodeId, parentOf } from './path'
export type { LibraryDeps, LibraryImages } from './library'
export { inNode } from './mine'
export { libraryRoleFor }
export { BUILTIN_USES, builtinCardId, type BuiltinDiff, type BuiltinOverlay } from './builtin'
export { RECENT_DAYS } from './views'

/** 动态子分类的提供方（登记里写名字，这里接上读资料的实现；没有资料返回空表）。 */
export type DynamicProvider = (ctx: { codeSet: string | null; system: SystemAssets }) => Promise<SubCategory[]>

export interface CatalogDeps {
  store: AssetStore
  systems: readonly SystemAssets[]
  dynamic?: Readonly<Record<string, DynamicProvider>>
  library?: LibraryDeps | null
  /** 本机找不到文件的卡（素材页灰显）。 */
  missing?: (cards: readonly AssetCard[]) => Promise<Set<string>>
  /** 用户对内置图标的改动差别（B2 报批通过后接上；没有 = 内置图标原样）。 */
  builtinOverlay?: BuiltinOverlay
  /** 直接使用过的记录（最近用过）。 */
  recent?: (use?: string) => Promise<RecentEntry[]>
  now?: () => number
}

export class AssetCatalog {
  constructor(private readonly deps: CatalogDeps) {}

  /** 已登记体系（界面「有多个体系时可切换」）。 */
  systems(): Array<{ id: string; label: string }> { return this.deps.systems.map((s) => ({ id: s.family, label: s.label })) }

  /** 用哪个体系：给了就用它；没给 = 只有一个就用它，多个时由界面选（没选 = 只有通用默认 + 自建）。 */
  resolveSystem(id?: string): SystemAssets | null {
    if (id) return this.deps.systems.find((s) => s.family === id) ?? null
    return this.deps.systems.length === 1 ? this.deps.systems[0]! : null
  }

  private async dynamicFor(system: SystemAssets | null, codeSet: string | null): Promise<Record<string, SubCategory[]>> {
    const out: Record<string, SubCategory[]> = {}
    if (!system) return out
    const names = new Set(Object.values(system.categories).flatMap((defs) => defs.flatMap((d) => (d.dynamic ? [d.dynamic] : []))))
    for (const n of names) {
      const provider = this.deps.dynamic?.[n]
      out[n] = provider ? await provider({ codeSet, system }).catch((e: unknown) => { console.warn('[trpg-assets] 子分类没读出来（按没有处理）', n, e); return [] }) : []
    }
    return out
  }

  /** 一个用途现在看得见的分类树（默认 + 自建，含旧分类和隐藏的）。 */
  async categoryNodes(use: string, o: { system?: string; codeSet?: string | null; cards?: readonly AssetCard[] } = {}): Promise<CategoryNode[]> {
    const system = this.resolveSystem(o.system)
    const codeSet = o.codeSet === undefined ? (await this.deps.library?.defaultCodeSet().catch(() => null)) ?? null : o.codeSet
    const cards = o.cards ?? await this.deps.store.byUse(use)
    const used = new Set(cards.flatMap((c) => c.uses.filter((u) => u.use === use && u.category).map((u) => u.category!)))
    return categoryNodes({ use, system, allSystems: this.deps.systems, dynamic: await this.dynamicFor(system, codeSet), rows: await this.deps.store.categoriesOf(use), used })
  }

  /** 旧编号 → 现在的编号。 */
  canon(id: string | null): string | null { return canonicalCategoryId(id, this.deps.systems) }

  private async mineData(f: CatalogFilter): Promise<MineData> {
    const mineCards = await this.deps.store.all()
    // 内置图标虚拟卡：只在「全部」和地图图标等内置服务的用途里出现；只看「我加的」时不用读
    const wantBuiltin = (f.use === 'all' || BUILTIN_USES.includes(f.use)) && f.source !== 'mine'
    const pack = wantBuiltin ? await builtinPack(this.deps.builtinOverlay).catch((e: unknown) => { console.warn('[trpg-assets] 内置图标没读出来（按没有处理）', e); return null }) : null
    let cards = mineCards
    const system = this.resolveSystem(f.system)
    const codeSet = f.codeSet ?? (await this.deps.library?.defaultCodeSet().catch(() => null)) ?? null
    const dynamic = await this.dynamicFor(system, codeSet)
    const nodes: Record<string, CategoryNode[]> = {}
    for (const u of activeUses()) {
      const used = new Set(cards.flatMap((c) => c.uses.filter((x) => x.use === u.id && x.category).map((x) => x.category!)))
      nodes[u.id] = categoryNodes({ use: u.id, system, allSystems: this.deps.systems, dynamic, rows: await this.deps.store.categoriesOf(u.id), used })
    }
    if (pack) {
      // 内置图标所在的分类被删（隐藏）/ 不在了：显示在最近的还在的上级里（没有 = 未分类）——不为几千个图标逐个改记录，恢复分类后自然回到原处
      const byId = new Map((nodes.icon ?? []).map((n) => [n.id, n]))
      const resolve = (c: string | null): string | null => { const seen = new Set<string>(); let cur = c; while (cur && !seen.has(cur)) { seen.add(cur); const n = byId.get(cur); if (!n) return null; if (!n.hidden) return cur; cur = n.parent } return null }
      cards = [...mineCards, ...pack.cards.map((c) => ({ ...c, uses: c.uses.map((u) => ({ ...u, category: resolve(this.canon(u.category)) })) }))]
    }
    return { cards, nodes, canon: (id) => this.canon(id), ...(this.deps.missing ? { missing: await this.deps.missing(mineCards) } : {}), ...(pack ? { builtin: { svgOf: pack.svgOf, tagsOf: pack.tagsOf, authorOf: pack.authorOf } } : {}) }
  }

  /** 列某节点的下一层（null = 根）。 */
  async children(f: CatalogFilter, id: string | null = null): Promise<ChildrenResult> {
    if (f.scope === 'mine') return mineChildren(await this.mineData(f), f, id)
    if (!this.deps.library) return { nodes: [], errors: [], note: '资料库还没准备好' }
    return libraryChildren(this.deps.library, f, id)
  }

  /** 查某节点及全部后代里符合条件的素材（null = 范围内全部）；分批，游标交回。f.view 不是 all 时查左栏上段的固定视图。 */
  async query(f: CatalogFilter, id: string | null = null, page: QueryPage = {}): Promise<QueryResult> {
    if (f.scope === 'mine') {
      const d = await this.mineData(f)
      if (f.view && f.view !== 'all') return pageOfItems(await viewItems(d, f, { recent: (u) => this.deps.recent?.(u) ?? Promise.resolve([]), now: this.deps.now ?? Date.now }), f, page)
      return mineQuery(d, f, id, page)
    }
    if (!this.deps.library) return { items: [], cursor: null, done: true, total: 0, errors: [], note: '资料库还没准备好' }
    return libraryQuery(this.deps.library, f, id, page)
  }

  /** 按编号取一张卡（我加的素材，或内置图标虚拟卡）+ 它的一格 + 单图作者（有才有）。找不到 = null。详情页用。 */
  async get(id: string): Promise<{ card: AssetCard; item: CatalogItem; author: { name: string; url?: string; license: string } | null } | null> {
    const d = await this.mineData({ scope: 'mine', use: id.startsWith('builtin:') ? 'icon' : 'all', source: id.startsWith('builtin:') ? 'builtin' : 'mine' })
    const card = d.cards.find((c) => c.id === id)
    if (!card) return null
    return { card, item: cardItem(d, card, null), author: d.builtin?.authorOf?.(id) ?? null }
  }

  /**
   * 左栏整棵分类树 + 上段四行张数（一次读出，数量全部来自同一份数据，不为每个节点各查一遍）。
   * nodes 是先序平铺（带 parent / expandable / count），界面按展开状态画；全部页签的第一层是各用途 + 未定用途。
   */
  async tree(f: TreeFilter): Promise<{ nodes: CatalogNode[]; quick: QuickCounts }> {
    const mf: CatalogFilter = { ...f, scope: 'mine' }
    const d = await this.mineData(mf)
    const nodes: CatalogNode[] = []
    const walk = (id: string | null): void => { for (const n of mineChildren(d, mf, id).nodes) { nodes.push(n); if (n.expandable) walk(n.id) } }
    walk(null)
    return { nodes, quick: await this.quickOf(d, mf) }
  }

  private async quickOf(d: MineData, f: CatalogFilter): Promise<QuickCounts> {
    const vd = { recent: (u?: string) => this.deps.recent?.(u) ?? Promise.resolve([]), now: this.deps.now ?? Date.now }
    const use = f.use === 'all' ? null : f.use
    return {
      all: use ? d.cards.filter((c) => c.uses.some((u) => u.use === use)).length : d.cards.length,
      recent: (await viewItems(d, { ...f, view: 'recent' }, vd)).length,
      campaign: f.campaign?.length ?? 0,
      own: f.own?.length ?? 0,
      unreachable: (await viewItems(d, { ...f, view: 'unreachable' }, vd)).length,
    }
  }

  /** 左栏上段四行的张数（读不到的在线素材为 0 时界面隐藏；本战役在用 = 调用方给的条数）。 */
  async quickCounts(f: TreeFilter): Promise<QuickCounts> {
    const mf: CatalogFilter = { ...f, scope: 'mine' }
    return this.quickOf(await this.mineData(mf), mf)
  }
}
