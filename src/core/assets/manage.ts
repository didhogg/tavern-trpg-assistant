// 整理我的素材（A06 多选、批量、分类管理，设计 §11.1）。全是对 assetCards / assetCategories 的小事务；
//   每个动作都交回「改之前的样子」（Undo），界面 6 秒内可撤销，撤销 = 原样放回，不重算别的。
//   规矩：批量改用途 = 加上 / 去掉用途及其设置，素材本身和文件不动；删分类 = 里面的素材移到上一级（主分类 → 未分类），默认分类只能隐藏、不能删。
import type { TrpgDatabase } from '../db'
import { TrpgError } from '../errors'
import { formatOf, type FormatId } from './registry/formats'
import { acceptCheck, defaultSettings, useDef, type UseId } from './registry/uses'
import { normalizeCard, type AssetCard, type AssetCategory } from './records'
import type { CategoryNode } from './registry/categories'

export interface Undo { cards: AssetCard[]; /** 改之前的分类行；absent = 改之前没有这一行（撤销时删掉）。 */ categories: Array<AssetCategory | { id: string; absent: true }> }
export interface Skipped { id: string; name: string; why: string }
export interface BatchResult { changed: number; skipped: Skipped[]; undo: Undo }

const plain = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T
const labelOf = (id: FormatId): string => formatOf(id).label

export class AssetManager {
  constructor(private readonly db: TrpgDatabase, private readonly now: () => number = Date.now, private readonly newId: () => string = () => crypto.randomUUID()) {}

  /** 批量改用途：加上某用途（带分类）/ 去掉某些用途。不合格式的卡跳过并写原因。 */
  async changeUses(ids: readonly string[], change: { add?: { use: UseId; category: string | null }; remove?: readonly string[] }): Promise<BatchResult> {
    const skipped: Skipped[] = []
    const before: AssetCard[] = []
    let changed = 0
    await this.db.transaction('rw', this.db.assetCards, async () => {
      for (const id of ids) {
        const cur = await this.db.assetCards.get(id)
        if (!cur) { skipped.push({ id, name: '', why: '这个素材已经不在了' }); continue }
        let uses = cur.uses.filter((u) => !change.remove?.includes(u.use))
        const add = change.add
        if (add) {
          const ck = acceptCheck(add.use, cur.format as FormatId, labelOf)
          if (!ck.ok) { skipped.push({ id, name: cur.name, why: ck.why }); if (uses.length === cur.uses.length) continue }
          else if (uses.some((u) => u.use === add.use)) uses = uses.map((u) => (u.use === add.use ? { ...u, category: add.category } : u))
          else uses = [...uses, { use: add.use, category: add.category, settings: defaultSettings(add.use) }]
        }
        if (JSON.stringify(uses) === JSON.stringify(cur.uses)) continue
        before.push(cur)
        await this.db.assetCards.put(normalizeCard(plain({ ...cur, uses, updatedAt: this.now() })))
        changed++
      }
    })
    return { changed, skipped, undo: { cards: before, categories: [] } }
  }

  /** 批量移到某用途的某个分类（null = 未分类）；没有这个用途的卡跳过。 */
  async moveToCategory(ids: readonly string[], use: string, category: string | null): Promise<BatchResult> {
    const skipped: Skipped[] = []
    const before: AssetCard[] = []
    await this.db.transaction('rw', this.db.assetCards, async () => {
      for (const id of ids) {
        const cur = await this.db.assetCards.get(id)
        if (!cur) continue
        if (!cur.uses.some((u) => u.use === use)) { skipped.push({ id, name: cur.name, why: `没有「${useDef(use)?.label ?? use}」这个用途` }); continue }
        if (cur.uses.find((u) => u.use === use)?.category === category) continue
        before.push(cur)
        await this.db.assetCards.put(normalizeCard(plain({ ...cur, uses: cur.uses.map((u) => (u.use === use ? { ...u, category } : u)), updatedAt: this.now() })))
      }
    })
    return { changed: before.length, skipped, undo: { cards: before, categories: [] } }
  }

  /** 撤销：卡片和分类行原样放回。 */
  async undo(u: Undo): Promise<void> {
    await this.db.transaction('rw', [this.db.assetCards, this.db.assetCategories], async () => {
      for (const c of u.cards) await this.db.assetCards.put(normalizeCard(plain(c)))
      for (const r of u.categories) { if ('absent' in r) await this.db.assetCategories.delete(r.id); else await this.db.assetCategories.put(plain(r)) }
    })
  }

  // ───────── 分类 ─────────
  private row(n: CategoryNode, use: string, patch: Partial<AssetCategory> = {}): AssetCategory {
    return { id: n.id, use, parent: n.parent, name: n.name, order: n.order, ...(n.hidden ? { hidden: true } : {}), ...(n.ruleId ? { ruleId: n.ruleId } : {}), ...patch }
  }
  private async snap(ids: readonly string[]): Promise<Undo['categories']> {
    const out: Undo['categories'] = []
    for (const id of ids) { const r = await this.db.assetCategories.get(id); out.push(r ?? { id, absent: true }) }
    return out
  }

  /** 新建分类：主分类，或挂在某个主分类下的子分类（最多两层）。 */
  async createCategory(use: string, parent: string | null, name: string, nodes: readonly CategoryNode[]): Promise<{ id: string; undo: Undo }> {
    const n = name.trim()
    if (!n) throw new TrpgError('E_BAD_NAME', '分类要有名字')
    if (parent && nodes.find((x) => x.id === parent)?.parent) throw new TrpgError('E_BAD_NAME', '分类最多两层，不能在子分类下再建')
    if (nodes.some((x) => x.parent === parent && x.name === n)) throw new TrpgError('E_BAD_NAME', `这里已经有叫「${n}」的分类了`)
    const id = this.newId()
    const order = Math.max(0, ...nodes.filter((x) => x.parent === parent).map((x) => x.order)) + 1
    const undo: Undo = { cards: [], categories: [{ id, absent: true }] }
    await this.db.assetCategories.put({ id, use, parent, name: n, order })
    return { id, undo }
  }

  async renameCategory(use: string, node: CategoryNode, name: string, nodes: readonly CategoryNode[]): Promise<Undo> {
    const n = name.trim()
    if (!n) throw new TrpgError('E_BAD_NAME', '分类要有名字')
    if (nodes.some((x) => x.id !== node.id && x.parent === node.parent && x.name === n)) throw new TrpgError('E_BAD_NAME', `这里已经有叫「${n}」的分类了`)
    const undo: Undo = { cards: [], categories: await this.snap([node.id]) }
    await this.db.assetCategories.put(this.row(node, use, { name: n }))
    return undo
  }

  /** 同一层里上移 / 下移一位：整层按新位置重新编号（默认分类第一次被动过时才写一行盖掉默认）。 */
  async moveCategory(use: string, node: CategoryNode, dir: -1 | 1, nodes: readonly CategoryNode[]): Promise<Undo | null> {
    const sibs = nodes.filter((x) => x.parent === node.parent).sort((a, b) => a.order - b.order)
    const i = sibs.findIndex((x) => x.id === node.id)
    if (i < 0 || !sibs[i + dir]) return null
    const undo: Undo = { cards: [], categories: await this.snap(sibs.map((x) => x.id)) }
    const next = sibs.map((x) => x.id).filter((x) => x !== node.id)
    next.splice(i + dir, 0, node.id)
    await this.db.transaction('rw', this.db.assetCategories, async () => {
      for (const [k, id] of next.entries()) {
        const s = sibs.find((x) => x.id === id)!
        if (s.order !== k + 1) await this.db.assetCategories.put(this.row(s, use, { order: k + 1 }))
      }
    })
    return undo
  }

  async setHidden(use: string, node: CategoryNode, hidden: boolean): Promise<Undo> {
    const undo: Undo = { cards: [], categories: await this.snap([node.id]) }
    await this.db.assetCategories.put(this.row(node, use, { hidden: hidden ? true : false }))
    return undo
  }

  /** 删分类：里面（含子分类）的素材移到上一级（主分类 → 未分类）。默认分类不能删，只能隐藏。 */
  async deleteCategory(use: string, node: CategoryNode, nodes: readonly CategoryNode[]): Promise<{ moved: number; undo: Undo }> {
    if (node.fromDefault) throw new TrpgError('E_BAD_NAME', '默认分类不能删，可以隐藏')
    const doomed = [node.id, ...nodes.filter((x) => x.parent === node.id).map((x) => x.id)]
    const undo: Undo = { cards: [], categories: await this.snap(doomed) }
    await this.db.transaction('rw', [this.db.assetCards, this.db.assetCategories], async () => {
      for (const c of await this.db.assetCards.where('useKeys').equals(use).toArray()) {
        if (!c.uses.some((u) => u.use === use && u.category && doomed.includes(u.category))) continue
        undo.cards.push(c)
        await this.db.assetCards.put(normalizeCard(plain({ ...c, uses: c.uses.map((u) => (u.use === use && u.category && doomed.includes(u.category) ? { ...u, category: node.parent } : u)), updatedAt: this.now() })))
      }
      for (const id of doomed) await this.db.assetCategories.delete(id)
    })
    return { moved: undo.cards.length, undo }
  }
}
