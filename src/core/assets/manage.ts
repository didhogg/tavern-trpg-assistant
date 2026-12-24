// 整理我的素材（A06 多选、批量、分类管理，设计 §11.1）。全是对 assetCards / assetCategories 的小事务；
//   每个动作都交回「改之前的样子」（Undo），界面 6 秒内可撤销，撤销 = 原样放回，不重算别的。
//   规矩：批量改用途 = 加上 / 去掉用途及其设置，素材本身和文件不动；删分类 = 里面直接放着的素材移到上一级（顶层 → 未分类）、子分类上移一级；默认分类也能删（只记「已隐藏」），可恢复。
import type { TrpgDatabase } from '../db'
import { TrpgError } from '../errors'
import { formatOf, type FormatId } from './registry/formats'
import { acceptCheck, defaultSettings, useDef, type UseId } from './registry/uses'
import { normalizeCard, type AssetCard, type AssetCategory } from './records'
import { descendantsOf, type CategoryNode } from './registry/categories'
import { BuiltinDiffStore, type DiffUndo } from './builtin/diffs'

export interface Undo { cards: AssetCard[]; /** 内置图标的差别（改之前的样子）。 */ builtin?: DiffUndo; /** 改之前的分类行；absent = 改之前没有这一行（撤销时删掉）。 */ categories: Array<AssetCategory | { id: string; absent: true }> }
export interface Skipped { id: string; name: string; why: string }
export interface BatchResult { changed: number; skipped: Skipped[]; undo: Undo }

const plain = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T
const labelOf = (id: FormatId): string => formatOf(id).label
/** 内置图标虚拟卡（builtin:<包>:<名>）：不在 assetCards 里，改动记进差别。 */
export const isBuiltinCardId = (id: string): boolean => id.startsWith('builtin:')

export class AssetManager {
  readonly diffs: BuiltinDiffStore
  constructor(private readonly db: TrpgDatabase, private readonly now: () => number = Date.now, private readonly newId: () => string = () => crypto.randomUUID(), diffs?: BuiltinDiffStore, /** 一张卡要整张删了：撤销时间里先保着它的文件、从最近用过里拿掉（和单张删除同一套）。 */ private readonly gone?: (card: AssetCard) => Promise<void>) { this.diffs = diffs ?? new BuiltinDiffStore(db) }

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

  /** 批量移到某用途的某个分类（null = 未分类）；没有这个用途的卡跳过。内置图标（虚拟卡）记进差别，不建卡。 */
  async moveToCategory(ids: readonly string[], use: string, category: string | null): Promise<BatchResult> {
    const skipped: Skipped[] = []
    const before: AssetCard[] = []
    const builtinIds = ids.filter(isBuiltinCardId)
    let builtin: DiffUndo | undefined
    if (builtinIds.length) {
      if (use === 'icon') builtin = await this.diffs.move(builtinIds, category)
      else for (const id of builtinIds) skipped.push({ id, name: '', why: `内置图标只能用作地图图标` })
    }
    await this.db.transaction('rw', this.db.assetCards, async () => {
      for (const id of ids.filter((x) => !isBuiltinCardId(x))) {
        const cur = await this.db.assetCards.get(id)
        if (!cur) continue
        if (!cur.uses.some((u) => u.use === use)) { skipped.push({ id, name: cur.name, why: `没有「${useDef(use)?.label ?? use}」这个用途` }); continue }
        if (cur.uses.find((u) => u.use === use)?.category === category) continue
        before.push(cur)
        await this.db.assetCards.put(normalizeCard(plain({ ...cur, uses: cur.uses.map((u) => (u.use === use ? { ...u, category } : u)), updatedAt: this.now() })))
      }
    })
    return { changed: before.length + builtinIds.length - skipped.filter((x) => isBuiltinCardId(x.id)).length, skipped, undo: { cards: before, categories: [], ...(builtin ? { builtin } : {}) } }
  }

  /** 撤销：卡片和分类行原样放回。 */
  async undo(u: Undo): Promise<void> {
    await this.db.transaction('rw', [this.db.assetCards, this.db.assetCategories], async () => {
      for (const c of u.cards) await this.db.assetCards.put(normalizeCard(plain(c)))
      for (const r of u.categories) { if ('absent' in r) await this.db.assetCategories.delete(r.id); else await this.db.assetCategories.put(plain(r)) }
    })
    if (u.builtin) await this.diffs.undo(u.builtin)
  }

  // ───────── 分类（任意层嵌套；设计 §R6）─────────
  private row(n: CategoryNode, use: string, patch: Partial<AssetCategory> = {}): AssetCategory {
    return { id: n.id, use, parent: n.parent, name: n.name, order: n.order, ...(n.hidden ? { hidden: true } : {}), ...(n.ruleId ? { ruleId: n.ruleId } : {}), ...patch }
  }
  private async snap(ids: readonly string[]): Promise<Undo['categories']> {
    const out: Undo['categories'] = []
    for (const id of ids) { const r = await this.db.assetCategories.get(id); out.push(r ?? { id, absent: true }) }
    return out
  }
  /** 名字规矩：必填、去首尾空格、≤60 字、同一层不重名（不分大小写，隐藏的不算）。 */
  private checkName(name: string, parent: string | null, nodes: readonly CategoryNode[], self?: string): string {
    const n = name.trim()
    if (!n) throw new TrpgError('E_BAD_NAME', '分类要有名字')
    if ([...n].length > 60) throw new TrpgError('E_BAD_NAME', '分类名最多 60 个字')
    if (nodes.some((x) => x.id !== self && !x.hidden && x.parent === parent && x.name.toLowerCase() === n.toLowerCase())) throw new TrpgError('E_BAD_NAME', `这一层已经有「${n}」了`)
    return n
  }
  /** 把一层同级按给定顺序重新编号：只写顺序真的变了的行（默认分类第一次被动到才落一行）。 */
  private async renumber(use: string, order: readonly CategoryNode[], overrides: Readonly<Record<string, Partial<AssetCategory>>> = {}): Promise<void> {
    for (const [k, n] of order.entries()) {
      const patch = overrides[n.id] ?? {}
      if (n.order !== k + 1 || Object.keys(patch).length) await this.db.assetCategories.put(this.row(n, use, { order: k + 1, ...patch }))
    }
  }

  /** 新建分类：顶层，或挂在任意一个已有分类下（不限层数）。 */
  async createCategory(use: string, parent: string | null, name: string, nodes: readonly CategoryNode[]): Promise<{ id: string; undo: Undo }> {
    if (parent && !nodes.some((x) => x.id === parent)) throw new TrpgError('E_BAD_NAME', '上级分类已经不在了')
    const n = this.checkName(name, parent, nodes)
    const id = this.newId()
    const order = Math.max(0, ...nodes.filter((x) => x.parent === parent).map((x) => x.order)) + 1
    const undo: Undo = { cards: [], categories: [{ id, absent: true }] }
    await this.db.assetCategories.put({ id, use, parent, name: n, order })
    return { id, undo }
  }

  async renameCategory(use: string, node: CategoryNode, name: string, nodes: readonly CategoryNode[]): Promise<Undo> {
    const n = this.checkName(name, node.parent, nodes, node.id)
    const undo: Undo = { cards: [], categories: await this.snap([node.id]) }
    await this.db.assetCategories.put(this.row(node, use, { name: n }))
    return undo
  }

  /** 恢复原名：默认分类改过名的，名字回到登记表里的样子（别的改动不动）。 */
  async restoreName(use: string, node: CategoryNode, nodes: readonly CategoryNode[]): Promise<Undo> {
    if (!node.def) throw new TrpgError('E_BAD_NAME', '只有默认分类能恢复原名')
    const n = this.checkName(node.def.name, node.parent, nodes, node.id)
    const undo: Undo = { cards: [], categories: await this.snap([node.id]) }
    await this.db.assetCategories.put(this.row(node, use, { name: n }))
    return undo
  }

  /** 同一层里上移 / 下移一位。 */
  async moveCategory(use: string, node: CategoryNode, dir: -1 | 1, nodes: readonly CategoryNode[]): Promise<Undo | null> {
    const sibs = nodes.filter((x) => x.parent === node.parent && !x.hidden).sort((a, b) => a.order - b.order)
    const i = sibs.findIndex((x) => x.id === node.id)
    if (i < 0 || !sibs[i + dir]) return null
    const undo: Undo = { cards: [], categories: await this.snap(sibs.map((x) => x.id)) }
    const next = sibs.filter((x) => x.id !== node.id)
    next.splice(i + dir, 0, node)
    await this.db.transaction('rw', this.db.assetCategories, async () => { await this.renumber(use, next) })
    return undo
  }

  /**
   * 放到指定位置（移到最前 / 最后 / 指定位置 / 改上级 / 拖动共用）：parent = 新上级（null = 顶层），before = 放在这个同级之前（不给 = 放最后）。
   * 不能放进自己或自己的后代里；新位置同层有重名的不写。
   */
  async placeCategory(use: string, node: CategoryNode, target: { parent: string | null; before?: string | null }, nodes: readonly CategoryNode[]): Promise<Undo | null> {
    if (target.parent === node.id || (target.parent && descendantsOf(nodes, node.id).includes(target.parent))) throw new TrpgError('E_BAD_NAME', '不能放进自己里面')
    if (target.parent && !nodes.some((x) => x.id === target.parent)) throw new TrpgError('E_BAD_NAME', '目标分类已经不在了')
    if (target.parent !== node.parent) this.checkName(node.name, target.parent, nodes, node.id)
    const sibs = nodes.filter((x) => x.parent === target.parent && !x.hidden && x.id !== node.id).sort((a, b) => a.order - b.order)
    const at = target.before ? sibs.findIndex((x) => x.id === target.before) : sibs.length
    if (target.before && at < 0) throw new TrpgError('E_BAD_NAME', '目标位置已经变了，请再试一次')
    const oldSibs = nodes.filter((x) => x.parent === node.parent && !x.hidden).sort((a, b) => a.order - b.order)
    if (target.parent === node.parent && oldSibs.findIndex((x) => x.id === node.id) === at) return null // 本来就在那里
    const next = [...sibs]
    next.splice(at, 0, { ...node, parent: target.parent })
    const touched = new Set([...next.map((x) => x.id), ...(target.parent === node.parent ? [] : oldSibs.map((x) => x.id))])
    const undo: Undo = { cards: [], categories: await this.snap([...touched]) }
    await this.db.transaction('rw', this.db.assetCategories, async () => {
      await this.renumber(use, next, { [node.id]: { parent: target.parent } })
      if (target.parent !== node.parent) await this.renumber(use, oldSibs.filter((x) => x.id !== node.id))
    })
    return undo
  }

  /**
   * 删分类（默认分类也能删）：里面直接放着的素材移到上一级（顶层 → 未分类），子分类上移一级（接在它原来的位置上），素材本身不删。
   * 用户自建的删掉那一行；默认分类只记「已隐藏」（assetCategories.hidden），不动登记表，可用 restoreDefaults 找回。
   */
  async deleteCategory(use: string, node: CategoryNode, nodes: readonly CategoryNode[], opts: { withContents?: true; /** 这个分类和下级里的内置图标（不在素材表里，由目录给）。 */ builtin?: readonly string[] } = {}): Promise<{ moved: number; promoted: number; undo: Undo }> {
    if (opts.withContents) return this.deleteWithContents(use, node, nodes, opts.builtin ?? [])
    const kids = nodes.filter((x) => x.parent === node.id).sort((a, b) => a.order - b.order)
    const sibs = nodes.filter((x) => x.parent === node.parent && !x.hidden).sort((a, b) => a.order - b.order)
    const undo: Undo = { cards: [], categories: await this.snap([node.id, ...kids.map((x) => x.id), ...sibs.map((x) => x.id)]) }
    await this.db.transaction('rw', [this.db.assetCards, this.db.assetCategories], async () => {
      for (const c of await this.db.assetCards.where('useKeys').equals(use).toArray()) {
        if (!c.uses.some((u) => u.use === use && u.category === node.id)) continue
        undo.cards.push(c)
        await this.db.assetCards.put(normalizeCard(plain({ ...c, uses: c.uses.map((u) => (u.use === use && u.category === node.id ? { ...u, category: node.parent } : u)), updatedAt: this.now() })))
      }
      const at = sibs.findIndex((x) => x.id === node.id)
      const next = [...sibs.slice(0, Math.max(at, 0)), ...kids.map((k) => ({ ...k, parent: node.parent })), ...sibs.slice(at + 1)]
      await this.renumber(use, next, Object.fromEntries(kids.map((k) => [k.id, { parent: node.parent }])))
      if (node.fromDefault) await this.db.assetCategories.put(this.row(node, use, { hidden: true }))
      else await this.db.assetCategories.delete(node.id)
    })
    return { moved: undo.cards.length, promoted: kids.length, undo }
  }

  /**
   * 子分类和里面的素材一起删（稿 §5.8.8）：只在这个用途里删。素材还用在别的用途里的，只去掉这一个用途，不整张删掉。
   * 内置的只记差别、默认分类只记「已隐藏」，都能找回；一次撤销全部放回。已经用在人物、地图上的图不受影响（文件不动）。
   */
  private async deleteWithContents(use: string, node: CategoryNode, nodes: readonly CategoryNode[], builtin: readonly string[]): Promise<{ moved: number; promoted: number; undo: Undo }> {
    const all = new Map(nodes.map((x) => [x.id, x])), gone = new Set([node.id])
    for (let grew = true; grew;) { grew = false; for (const x of nodes) if (x.parent && gone.has(x.parent) && !gone.has(x.id)) { gone.add(x.id); grew = true } }
    const undo: Undo = { cards: [], categories: await this.snap([...gone]) }, inside = (c: string | null | undefined): boolean => !!c && gone.has(c)
    const lost: AssetCard[] = (await this.db.assetCards.where('useKeys').equals(use).toArray()).filter((c) => c.uses.every((u) => u.use === use && inside(u.category)))
    for (const c of lost) await this.gone?.(c)
    await this.db.transaction('rw', [this.db.assetCards, this.db.assetCategories], async () => {
      for (const c of await this.db.assetCards.where('useKeys').equals(use).toArray()) {
        if (!c.uses.some((u) => u.use === use && inside(u.category))) continue
        undo.cards.push(c)
        const rest = c.uses.filter((u) => !(u.use === use && inside(u.category)))
        if (rest.length) await this.db.assetCards.put(normalizeCard(plain({ ...c, uses: rest, updatedAt: this.now() })))
        else await this.db.assetCards.delete(c.id)
      }
      for (const id of gone) { const x = all.get(id)!; if (x.fromDefault) await this.db.assetCategories.put(this.row(x, use, { hidden: true })); else await this.db.assetCategories.delete(id) }
    })
    const own = builtin.filter(isBuiltinCardId)
    if (own.length) undo.builtin = await this.diffs.remove(own)
    return { moved: undo.cards.length + own.length, promoted: 0, undo }
  }

  /** ⛔ 开发删除（设计 §R19.2）：旧界面「隐藏这个分类」用；新界面改成「删除分类」，前端重建时一并去掉。 */
  async setHidden(use: string, node: CategoryNode, hidden: boolean): Promise<Undo> {
    const undo: Undo = { cards: [], categories: await this.snap([node.id]) }
    await this.db.assetCategories.put(this.row(node, use, { hidden: hidden ? true : false }))
    return undo
  }

  /** 哪些默认分类被删过 / 改过名 / 挪过位置（「恢复默认分类…」小窗的清单）。 */
  restorable(nodes: readonly CategoryNode[]): Array<{ id: string; name: string; reasons: Array<'deleted' | 'renamed' | 'moved'>; nowName: string; nowParent: string | null }> {
    const out: ReturnType<AssetManager['restorable']> = []
    for (const n of nodes) {
      if (!n.def || n.legacy) continue
      const reasons: Array<'deleted' | 'renamed' | 'moved'> = []
      if (n.hidden) reasons.push('deleted')
      if (n.name !== n.def.name) reasons.push('renamed')
      if (n.parent !== n.def.parent || n.order !== n.def.order) reasons.push('moved')
      if (reasons.length) out.push({ id: n.id, name: n.def.name, reasons, nowName: n.name, nowParent: n.parent })
    }
    return out
  }

  /** 恢复所选默认分类：回到登记表里的名字、位置、显示状态（删掉那一行）；只恢复分类本身，素材不挪回去。 */
  async restoreDefaults(ids: readonly string[]): Promise<Undo> {
    const undo: Undo = { cards: [], categories: await this.snap(ids) }
    await this.db.transaction('rw', this.db.assetCategories, async () => { for (const id of ids) await this.db.assetCategories.delete(id) })
    return undo
  }
}
