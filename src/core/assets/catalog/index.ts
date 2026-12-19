// 素材目录（返修 §0.3-2）：素材页、选择器、添加页、批量移动共用的「列某节点的子项 / 查某节点及后代」。
//   服务只管结果和写入；展开 / 焦点 / 滚动归界面。范围三种：我的素材（本地过滤）、资料库（按书分批读）、内置（本地过滤）。
//   这套临时查询不存成表；分类树 = 登记表（体系 + 通用）+ assetCategories 里用户的改动（registry/categories.ts）。
import type { AssetCard } from '../records'
import type { AssetStore } from '../card-store'
import { activeUses } from '../registry/uses'
import { canonicalCategoryId, categoryNodes, type CategoryNode, type SubCategory, type SystemAssets } from '../registry/categories'
import { builtinChildren, builtinQuery } from './builtin'
import { libraryChildren, libraryQuery, type LibraryDeps } from './library'
import { mineChildren, mineQuery, type MineData } from './mine'
import type { CatalogFilter, ChildrenResult, QueryPage, QueryResult } from './types'

export * from './types'
export { parseNode, nodeId, parentOf } from './path'
export type { LibraryDeps, LibraryImages } from './library'
export { inNode } from './mine'

/** 动态子分类的提供方（登记里写名字，这里接上读资料的实现；没有资料返回空表）。 */
export type DynamicProvider = (ctx: { codeSet: string | null; system: SystemAssets }) => Promise<SubCategory[]>

export interface CatalogDeps {
  store: AssetStore
  systems: readonly SystemAssets[]
  dynamic?: Readonly<Record<string, DynamicProvider>>
  library?: LibraryDeps | null
  /** 本机找不到文件的卡（素材页灰显）。 */
  missing?: (cards: readonly AssetCard[]) => Promise<Set<string>>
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
    const cards = await this.deps.store.all()
    const system = this.resolveSystem(f.system)
    const codeSet = f.codeSet ?? (await this.deps.library?.defaultCodeSet().catch(() => null)) ?? null
    const dynamic = await this.dynamicFor(system, codeSet)
    const nodes: Record<string, CategoryNode[]> = {}
    for (const u of activeUses()) {
      const used = new Set(cards.flatMap((c) => c.uses.filter((x) => x.use === u.id && x.category).map((x) => x.category!)))
      nodes[u.id] = categoryNodes({ use: u.id, system, allSystems: this.deps.systems, dynamic, rows: await this.deps.store.categoriesOf(u.id), used })
    }
    return { cards, nodes, canon: (id) => this.canon(id), ...(this.deps.missing ? { missing: await this.deps.missing(cards) } : {}) }
  }

  /** 列某节点的下一层（null = 根）。 */
  async children(f: CatalogFilter, id: string | null = null): Promise<ChildrenResult> {
    if (f.scope === 'mine') return mineChildren(await this.mineData(f), f, id)
    if (f.scope === 'builtin') return builtinChildren(f, id)
    if (!this.deps.library) return { nodes: [], errors: [], note: '资料库还没准备好' }
    return libraryChildren(this.deps.library, f, id)
  }

  /** 查某节点及全部后代里符合条件的素材（null = 范围内全部）；分批，游标交回。 */
  async query(f: CatalogFilter, id: string | null = null, page: QueryPage = {}): Promise<QueryResult> {
    if (f.scope === 'mine') return mineQuery(await this.mineData(f), f, id, page)
    if (f.scope === 'builtin') return builtinQuery(f, id, page)
    if (!this.deps.library) return { items: [], cursor: null, done: true, total: 0, errors: [], note: '资料库还没准备好' }
    return libraryQuery(this.deps.library, f, id, page)
  }
}
