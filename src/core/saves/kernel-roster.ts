// P6 B1：存档里的人物名单（加人、彻底删除、个人调整）与撤销 / 改动记录。
// 和 kernel.ts 的 apply 同一套规矩：比对修订号、短事务写、每次写一条撤销记录（改前的整个人物；加人记 null）。
// 列表信息（分类、标签、置顶、回收站、排序）放在人物已有的 adjustments 里（驾驶员 2026-11-15 定），存档结构不变。
import type { TrpgDatabase } from '../db'
import { applyMapOpsToStored, revertMapOpsOnStored } from '../action-map/map-commit'
import type { KernelMapOp } from '../action-map/types'
import type { BaseLookup } from '../map/overlay'
import { TrpgError } from '../errors'
import type { Workspace } from '../../schemas/campaign'
import { kernelCombatSchema, type KernelActor, type KernelCampaign, type KernelChange } from '../../schemas/kernel'
import type { KernelActorCompact } from './kernel-types'
import { clone, isObject, jsonDiff } from './state'
import { actorIdOf, applyActorChanges, applyCombatChange, isCombatChange, type KernelRefMapper } from './split'

export interface RosterContext {
  db: TrpgDatabase
  now: () => number
  limit: () => Promise<number>
  parse: (raw: unknown) => KernelCampaign | null
}

/** 撤销后每个受影响的人物现在的样子（null = 存档里已经没有他），交给结算小窗按存档退回。 */
export interface RestoredActor { id: string; actor: KernelActor | null }

async function write<T>(ctx: RosterContext, ownerKey: string, expectedRevision: number,
  change: (kernel: KernelCampaign) => { actors: KernelActor[]; before: Record<string, unknown>; extra?: T; bases?: Record<string, Record<string, unknown>> }): Promise<{ workspace: Workspace; kernel: KernelCampaign; extra?: T }> {
  const limit = await ctx.limit()
  return ctx.db.transaction('rw', ctx.db.workspaces, async () => {
    const ws = await ctx.db.workspaces.get(ownerKey)
    if (!ws) throw new TrpgError('E_NO_WORKSPACE', '还没有当前战役')
    const kernel = ctx.parse(ws.data.kernel)
    if (!kernel) throw new TrpgError('E_NO_KERNEL', '这个战役还没有绑定结算内核')
    if (kernel.revision !== expectedRevision) throw new TrpgError('E_REVISION_CONFLICT', '存档已被其他窗口修改，请重新读取')
    const { actors, before, extra, bases } = change(kernel)
    const next: KernelCampaign = {
      // bases（B′ 完整人物数据）只增不减：撤销加人后留着无害，读档只取存档里还有的人
      ...kernel, actors, bases: bases ? { ...kernel.bases, ...bases } : kernel.bases, revision: kernel.revision + 1,
      undo: [...kernel.undo, { at: ctx.now(), revision: kernel.revision, actorIds: Object.keys(before), before }].slice(-limit),
    }
    const workspace: Workspace = { ...ws, data: { ...ws.data, kernel: next }, updatedAt: ctx.now() }
    await ctx.db.workspaces.put(workspace)
    return { workspace, kernel: next, extra }
  })
}

/** 加人：建卡、从模板加入、复制之后调用；撤销 = 把他从存档拿掉。 */
export function addActors(ctx: RosterContext, ownerKey: string, compacts: KernelActorCompact[], expectedRevision: number, adjustments: Record<string, unknown> = {}) {
  return write(ctx, ownerKey, expectedRevision, (kernel) => {
    const taken = new Set(kernel.actors.map((a) => a.id))
    const before: Record<string, unknown> = {}
    const bases: Record<string, Record<string, unknown>> = {}
    const added = compacts.map(({ base, ...c }) => {
      if (taken.has(c.id)) throw new TrpgError('E_ACTOR_EXISTS', `存档里已经有这个人物：${c.id}`)
      before[c.id] = null
      if (base) bases[c.id] = clone(base)
      return { ...clone(c), off: clone(c.off ?? []), adjustments: clone(adjustments), dice: [], legacy: false } as KernelActor
    })
    return { actors: [...kernel.actors, ...added], before, bases }
  })
}

/** 彻底删除（回收站里清掉）；撤销 = 放回名单末尾。进回收站只是改 adjustments，不走这里。 */
export function purgeActors(ctx: RosterContext, ownerKey: string, ids: string[], expectedRevision: number) {
  return write(ctx, ownerKey, expectedRevision, (kernel) => {
    const before: Record<string, unknown> = {}
    for (const a of kernel.actors) if (ids.includes(a.id)) before[a.id] = clone(a)
    return { actors: kernel.actors.filter((a) => !ids.includes(a.id)), before }
  })
}

/** 改个人调整（分类、标签、置顶、回收站、排序…）：patch 里的值为 null 表示删掉这个键。 */
export function setAdjustments(ctx: RosterContext, ownerKey: string, ids: string[], patch: Record<string, unknown>, expectedRevision: number) {
  return write(ctx, ownerKey, expectedRevision, (kernel) => {
    const before: Record<string, unknown> = {}
    const actors = kernel.actors.map((a) => {
      if (!ids.includes(a.id)) return a
      before[a.id] = clone(a)
      const adjustments = { ...clone(a.adjustments) }
      for (const [k, v] of Object.entries(patch)) { if (v === null) delete adjustments[k]; else adjustments[k] = clone(v) }
      return { ...clone(a), adjustments }
    })
    return { actors, before }
  })
}

/**
 * 改取下安排（P6）：取下安排 + 按新安排重新拆好的人物段一起写，一条撤销；版本对不上就不写（期间别处改过）。
 * 只换引用 / 选择 / 状态 / 取下安排，个人调整、骰点不动。
 */
export function setOff(ctx: RosterContext, ownerKey: string, compact: KernelActorCompact, off: KernelActor['off'], expectedRevision: number) {
  return write(ctx, ownerKey, expectedRevision, (kernel) => {
    const index = kernel.actors.findIndex((a) => a.id === compact.id)
    if (index < 0) throw new TrpgError('E_NOT_FOUND', `存档里没有这个人物：${compact.id}`)
    const old = kernel.actors[index]
    const actors = [...kernel.actors]
    // 完整数据跟着一起换（有取下时它是没取下的基准，runtime.compact）；旧式只有引用的人没有它
    actors[index] = { ...clone(old), refs: clone(compact.refs), choices: clone(compact.choices), state: clone(compact.state), ...(compact.doc ? { doc: clone(compact.doc) } : {}), off: clone(off) }
    return { actors, before: { [old.id]: clone(old) } }
  })
}

/** 整个换掉一个人（P6-R：作者建卡器升级 / 调整完成后）：人物段换成新拆好的（含完整数据），个人调整、骰点不动；一条撤销。 */
export function replaceActor(ctx: RosterContext, ownerKey: string, compact: KernelActorCompact, expectedRevision: number) {
  return write(ctx, ownerKey, expectedRevision, (kernel) => {
    const index = kernel.actors.findIndex((a) => a.id === compact.id)
    if (index < 0) throw new TrpgError('E_NOT_FOUND', `存档里没有这个人物：${compact.id}`)
    const old = kernel.actors[index]
    const actors = [...kernel.actors]
    actors[index] = { ...clone(old), ...clone(compact), adjustments: clone(old.adjustments), dice: clone(old.dice) }
    return { actors, before: { [old.id]: clone(old) } }
  })
}

export interface MapCommitInput {
  ops: readonly KernelMapOp[]
  baseLookup?: BaseLookup
}

/** 撤销最近一次写入：恢复受影响人物（加人的撤销 = 拿掉，删人的撤销 = 放回）、战役战斗及联合写入的地图对象；任一冲突整步拒绝。 */
export async function undoLast(
  ctx: RosterContext, ownerKey: string, expectedRevision: number, baseLookup?: BaseLookup,
): Promise<{ workspace: Workspace; kernel: KernelCampaign; restored: RestoredActor[]; mapRestored: boolean } | null> {
  return ctx.db.transaction('rw', ctx.db.workspaces, async () => {
    const ws = await ctx.db.workspaces.get(ownerKey)
    if (!ws) throw new TrpgError('E_NO_WORKSPACE', '还没有当前战役')
    const kernel = ctx.parse(ws.data.kernel)
    if (!kernel) throw new TrpgError('E_NO_KERNEL', '这个战役还没有绑定结算内核')
    if (kernel.revision !== expectedRevision) throw new TrpgError('E_REVISION_CONFLICT', '存档已被其他窗口修改，请重新读取')
    const last = kernel.undo.at(-1)
    if (!last) return null
    let nextMap = ws.data.map
    let mapRestored = false
    if (last.mapBefore?.items.length) {
      nextMap = revertMapOpsOnStored(ws.data.map, last.mapBefore, baseLookup)
      mapRestored = true
    }
    let actors = kernel.actors.map(clone)
    for (const id of last.actorIds) {
      const saved = last.before[id]
      const index = actors.findIndex((a) => a.id === id)
      if (saved === null) { actors = actors.filter((a) => a.id !== id); continue }
      if (isObject(saved) && 'refs' in saved && 'state' in saved) {
        if (index >= 0) actors[index] = clone(saved) as unknown as KernelActor
        else actors.push(clone(saved) as unknown as KernelActor)
      } else if (index >= 0) {
        actors[index] = { ...actors[index], state: (saved as KernelActor['state']) ?? actors[index].state }
      }
    }
    const combat = last.combatBefore ? kernelCombatSchema.parse(last.combatBefore) : kernel.combat
    const next: KernelCampaign = { ...kernel, actors, combat, revision: kernel.revision + 1, undo: kernel.undo.slice(0, -1) }
    const workspace: Workspace = { ...ws, data: { ...ws.data, kernel: next, ...(mapRestored ? { map: nextMap } : {}) }, updatedAt: ctx.now() }
    await ctx.db.workspaces.put(workspace)
    const restored = last.actorIds.map((id) => ({ id, actor: actors.find((a) => a.id === id) ?? null }))
    return { workspace, kernel: next, restored, mapRestored }
  })
}

/** 改动记录的一行：哪次写入、谁、加了 / 删了 / 改了哪些字段（旧 → 新）。字段名是数据路径，显示名由界面查。 */
export interface HistoryRow {
  revision: number
  at: number
  combat: boolean
  actors: Array<{ id: string; name: string; kind: 'added' | 'removed' | 'changed'; fields: Array<{ path: string; from: unknown; to: unknown }> }>
}

function flatten(diff: Record<string, unknown>, from: unknown, to: unknown, prefix: string, out: HistoryRow['actors'][number]['fields']): void {
  for (const [key, value] of Object.entries(diff)) {
    const removed = key.startsWith('-=')
    const k = removed ? key.slice(2) : key
    const path = prefix ? `${prefix}.${k}` : k
    const a = isObject(from) ? (from as Record<string, unknown>)[k] : undefined
    const b = removed ? undefined : isObject(to) ? (to as Record<string, unknown>)[k] : undefined
    if (!removed && isObject(value) && isObject(a) && isObject(b)) flatten(value as Record<string, unknown>, a, b, path, out)
    else out.push({ path, from: clone(a), to: clone(b) })
  }
}

/** 完整人物数据（P6-R doc）摆成和差别同样的形状：人物本身 / 物品按编号 / 效果按编号，改动记录照旧按字段比。 */
function docView(doc: Record<string, unknown>): KernelActor['state'] {
  const { items, effects, _stats, ...actor } = doc as Record<string, unknown> & { items?: Array<Record<string, unknown>>; effects?: Array<Record<string, unknown>> }
  const byId = (rows: Array<Record<string, unknown>> = []) => Object.fromEntries(rows.map((r) => { const { _stats: _s, ...rest } = r; return [String(r._id), rest] }))
  return { actor, items: byId(items), effects: byId(effects), itemAdded: [], itemRemoved: [], effectAdded: [], effectRemoved: [] }
}

/** 改动记录（新的在前）：按撤销记录里"改前的人物"和下一次的样子逐字段比出来，不另存一份记录。 */
export function history(kernel: KernelCampaign): HistoryRow[] {
  const state = new Map<string, KernelActor | null>(kernel.actors.map((a) => [a.id, a]))
  const rows: HistoryRow[] = []
  for (const entry of [...kernel.undo].reverse()) {
    const row: HistoryRow = { revision: entry.revision, at: entry.at, combat: !!entry.combatBefore, actors: [] }
    for (const id of entry.actorIds) {
      const after = state.get(id) ?? null
      const raw = entry.before[id]
      const before = raw === null ? null : isObject(raw) && 'refs' in raw ? raw as unknown as KernelActor : after ? { ...after, state: raw as KernelActor['state'] } : null
      const name = after?.name ?? before?.name ?? id
      if (!before) row.actors.push({ id, name, kind: 'added', fields: [] })
      else if (!after) row.actors.push({ id, name, kind: 'removed', fields: [] })
      else {
        const pick = (a: KernelActor) => ({ name: a.name, state: a.doc ? docView(a.doc) : a.state, adjustments: a.adjustments })
        const fields: HistoryRow['actors'][number]['fields'] = []
        flatten(jsonDiff(pick(before), pick(after)), pick(before), pick(after), '', fields)
        row.actors.push({ id, name, kind: 'changed', fields })
      }
      state.set(id, before)
    }
    rows.push(row)
  }
  return rows
}

/** 人物、战斗与（可选）地图最小对象补丁共用的单事务提交。 */
export function commitKernelChanges(
  ctx: Pick<RosterContext, 'db' | 'now' | 'parse'>, ownerKey: string, changes: KernelChange[], expectedRevision: number,
  compact: KernelActorCompact[], limit: number, mapper: KernelRefMapper | null = null, mapCommit?: MapCommitInput,
): Promise<{ workspace: Workspace; kernel: KernelCampaign }> {
  const compactById = new Map(compact.map(actor => [actor.id, actor]))
  return ctx.db.transaction('rw', ctx.db.workspaces, async () => {
    const ws = await ctx.db.workspaces.get(ownerKey)
    if (!ws) throw new TrpgError('E_NO_WORKSPACE', '还没有当前战役')
    const kernel = ctx.parse(ws.data.kernel)
    if (!kernel) throw new TrpgError('E_NO_KERNEL', '这个战役还没有绑定结算内核')
    if (kernel.revision !== expectedRevision) throw new TrpgError('E_REVISION_CONFLICT', '存档已被其他窗口修改，请重新预览')
    let nextMap = ws.data.map
    let mapUndo: { items: KernelMapOp[] } | undefined
    if (mapCommit?.ops.length) {
      const applied = applyMapOpsToStored(ws.data.map, mapCommit.ops, mapCommit.baseLookup)
      nextMap = applied.map
      if (applied.mapBefore.items.length) mapUndo = applied.mapBefore
    }
    const before: Record<string, unknown> = {}
    const nextActors = [...kernel.actors]
    let combat = clone(kernel.combat)
    let combatTouched = false
    for (const change of changes) {
      if (isCombatChange(change)) { combat = applyCombatChange(combat, change); combatTouched = true; continue }
      const actorId = actorIdOf(change)
      if (!actorId) continue
      const index = nextActors.findIndex((actor) => actor.id === actorId)
      if (index < 0) continue
      if (!(actorId in before)) before[actorId] = nextActors[index]
      const nextCompact = compactById.get(actorId)
      if (mapper === null && !nextCompact) throw new TrpgError('E_NO_COMPACTOR', `没有拿到人物 ${actorId} 的重建结果`)
      if (nextCompact) {
        const old = nextActors[index]
        nextActors[index] = {
          ...old, ...nextCompact,
          adjustments: old.adjustments, dice: old.dice, legacy: old.legacy, legacyState: old.legacyState,
        }
      } else if (mapper) {
        nextActors[index] = applyActorChanges(nextActors[index], [change], mapper)
      }
    }
    const next: KernelCampaign = {
      ...kernel,
      actors: nextActors,
      combat,
      revision: kernel.revision + 1,
      undo: [...kernel.undo, {
        at: ctx.now(), revision: kernel.revision, actorIds: Object.keys(before), before,
        ...(combatTouched ? { combatBefore: clone(kernel.combat) as unknown as Record<string, unknown> } : {}),
        ...(mapUndo ? { mapBefore: mapUndo } : {}),
      }].slice(-limit),
    }
    const workspace: Workspace = { ...ws, data: { ...ws.data, kernel: next, ...(mapUndo ? { map: nextMap } : {}) }, updatedAt: ctx.now() }
    await ctx.db.workspaces.put(workspace)
    return { workspace, kernel: next }
  })
}
