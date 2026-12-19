// 内置图标的用户改动差别（B2，驾驶员 12-19 批准）：meta 表一行 assets.builtinDiffs = { <虚拟卡编号>: BuiltinDiff }。
//   只记用户实际改过的：改名 / 挪分类 / 改用途设置 / 删除标记；不为几千个预置图标建卡、不重复存 SVG、不升级数据库版本。
//   差别是「素材库里怎么看」，和文件无关：已放到战役里的图标自带 SVG 文件，素材库里删了、改了都不影响它（AssetCenter.pick 的内置分支）。
//   资源包暂时读不到时差别照留（只在查询时套到存在的图标上）；没有差别的图标 = 原样。每次改动交回「改之前的样子」供 6 秒撤销。
import type { TrpgDatabase } from '../../db'
import type { BuiltinDiff } from '../catalog/builtin'

const KEY = 'assets.builtinDiffs'
export type DiffMap = Record<string, BuiltinDiff>
/** 撤销记录：编号 → 改之前的差别（null = 改之前没有差别）。 */
export type DiffUndo = Record<string, BuiltinDiff | null>

const clean = (d: BuiltinDiff): BuiltinDiff | null => {
  const out: BuiltinDiff = {}
  if (d.name) out.name = d.name
  if (d.category !== undefined) out.category = d.category
  if (d.settings && Object.keys(d.settings).length) out.settings = d.settings
  if (d.deleted) out.deleted = true
  return Object.keys(out).length ? out : null
}

export class BuiltinDiffStore {
  constructor(private readonly db: TrpgDatabase) {}

  private async read(): Promise<DiffMap> { return (await this.db.getMeta<DiffMap>(KEY)) ?? {} }
  async all(): Promise<Map<string, BuiltinDiff>> { return new Map(Object.entries(await this.read())) }
  /** 给素材目录用的 overlay。 */
  overlay = (): Promise<Map<string, BuiltinDiff>> => this.all()

  /** 一批图标各自改成什么（返回 null = 清掉这个图标的差别）。整批一个事务。 */
  async update(ids: readonly string[], fn: (cur: BuiltinDiff | undefined, id: string) => BuiltinDiff | null): Promise<DiffUndo> {
    const undo: DiffUndo = {}
    await this.db.transaction('rw', this.db.meta, async () => {
      const map = await this.read()
      for (const id of ids) {
        undo[id] = map[id] ?? null
        const next = fn(map[id], id)
        const c = next && clean(next)
        if (c) map[id] = c; else delete map[id]
      }
      await this.db.setMeta(KEY, map)
    })
    return undo
  }

  async rename(id: string, name: string): Promise<DiffUndo> { return this.update([id], (c) => ({ ...c, name })) }
  /** 移到某个分类（null = 未分类）。 */
  async move(ids: readonly string[], category: string | null): Promise<DiffUndo> { return this.update(ids, (c) => ({ ...c, category })) }
  async setSettings(id: string, patch: Record<string, unknown>): Promise<DiffUndo> { return this.update([id], (c) => ({ ...c, settings: { ...c?.settings, ...patch } })) }
  /** 删除（只在素材库里看不到；已用处不受影响）。 */
  async remove(ids: readonly string[]): Promise<DiffUndo> { return this.update(ids, (c) => ({ ...c, deleted: true })) }
  /** 恢复：找回已删除的 / 把改过的放回原处（可只恢复其中一样，也可只恢复指定的几个）。 */
  async restore(what: { deleted?: boolean; edits?: boolean }, ids?: readonly string[]): Promise<DiffUndo> {
    const map = await this.read()
    const target = ids ?? Object.keys(map)
    return this.update(target, (c) => {
      if (!c) return null
      const n: BuiltinDiff = { ...c }
      if (what.deleted) delete n.deleted
      if (what.edits) { delete n.name; delete n.category; delete n.settings }
      return n
    })
  }
  /** 「恢复内置图标」小窗要显示的：已删除几个、改过几个。 */
  async summary(): Promise<{ deleted: number; edited: number }> {
    const all = Object.values(await this.read())
    return { deleted: all.filter((d) => d.deleted).length, edited: all.filter((d) => d.name || d.category !== undefined || d.settings).length }
  }

  async undo(u: DiffUndo): Promise<void> {
    await this.db.transaction('rw', this.db.meta, async () => {
      const map = await this.read()
      for (const [id, prev] of Object.entries(u)) { if (prev) map[id] = prev; else delete map[id] }
      await this.db.setMeta(KEY, map)
    })
  }

  /** 素材包导入：只补本机没有差别的图标，已有的以本机为准；分类编号按导入时的对应表换。 */
  async merge(incoming: DiffMap, mapCategory: (id: string | null) => string | null): Promise<number> {
    let added = 0
    await this.db.transaction('rw', this.db.meta, async () => {
      const map = await this.read()
      for (const [id, d] of Object.entries(incoming)) {
        if (map[id]) continue
        const next = clean({ ...d, ...(d.category !== undefined ? { category: mapCategory(d.category) } : {}) })
        if (next) { map[id] = next; added++ }
      }
      await this.db.setMeta(KEY, map)
    })
    return added
  }
}
