// 素材的删除 / 改名 / 改用途设置（我加的素材和内置图标走同一个接口；设计 §R9 / §R10）。
//   我加的：删一行卡（文件不动，清理保护 15 秒，见 card-store.ts），改名 / 设置写回这张卡；
//   内置图标：只记差别（builtin/diffs.ts），素材库里看不到 / 改了名而已，已放到战役里的图标不受影响。
//   每个动作交回「撤销记录」，界面 6 秒内可撤销；一批里有我加的也有内置的，一次撤销全部放回。
import type { AssetCenter } from './center'
import { BuiltinDiffStore, type DiffUndo } from './builtin/diffs'
import { isBuiltinCardId } from './manage'
import type { AssetCard } from './records'

export interface OpsUndo { cards: AssetCard[]; builtin: DiffUndo }
export interface RemoveResult { removed: number; /** 其中内置图标几个（可在「恢复内置图标」找回）。 */ builtin: number; undo: OpsUndo }

export class AssetOps {
  constructor(private readonly deps: { center: AssetCenter; diffs: BuiltinDiffStore }) {}

  /** 删除（可以一批，我加的和内置混着也行）。 */
  async remove(ids: readonly string[]): Promise<RemoveResult> {
    const { center, diffs } = this.deps
    const builtinIds = ids.filter(isBuiltinCardId)
    const gone: AssetCard[] = []
    for (const id of ids.filter((x) => !isBuiltinCardId(x))) { const c = await center.store.remove(id); if (c) { gone.push(c); await center.recent.forgetCard(id) } }
    const builtin = builtinIds.length ? await diffs.remove(builtinIds) : {}
    return { removed: gone.length + builtinIds.length, builtin: builtinIds.length, undo: { cards: gone, builtin } }
  }

  async undo(u: OpsUndo): Promise<void> {
    for (const c of u.cards) await this.deps.center.store.restore(c)
    if (Object.keys(u.builtin).length) await this.deps.diffs.undo(u.builtin)
  }

  async rename(id: string, name: string): Promise<OpsUndo> {
    const n = name.trim()
    if (!n) throw new Error('名字不能空着')
    if (isBuiltinCardId(id)) return { cards: [], builtin: await this.deps.diffs.rename(id, n) }
    const before = await this.deps.center.store.get(id)
    await this.deps.center.store.update(id, (c) => ({ ...c, name: n }))
    return { cards: before ? [before] : [], builtin: {} }
  }

  /** 改某个用途的设置（跟随配色、取景、占格…）；只改这一个用途，别的用途不动；已用处不受影响。 */
  async setUseSettings(id: string, use: string, patch: Record<string, unknown>): Promise<OpsUndo> {
    if (isBuiltinCardId(id)) return { cards: [], builtin: await this.deps.diffs.setSettings(id, patch) }
    const before = await this.deps.center.store.get(id)
    await this.deps.center.store.update(id, (c) => ({ ...c, uses: c.uses.map((u) => (u.use === use ? { ...u, settings: { ...u.settings, ...patch } } : u)) }))
    return { cards: before ? [before] : [], builtin: {} }
  }

  /** 「恢复内置图标」：找回已删除的 / 把改过名、挪过位置的放回原处。 */
  restoreBuiltin(what: { deleted?: boolean; edits?: boolean }): Promise<DiffUndo> { return this.deps.diffs.restore(what) }
  undoBuiltin(u: DiffUndo): Promise<void> { return this.deps.diffs.undo(u) }
  builtinSummary(): Promise<{ deleted: number; edited: number }> { return this.deps.diffs.summary() }
}
