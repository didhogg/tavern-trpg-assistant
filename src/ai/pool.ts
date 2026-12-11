import { refKey, refsOf, type KernelRefMapper } from '../core/saves/split'
import type { KernelRef } from '../schemas/kernel'
import type { AiSettings } from './settings'

/**
 * 存档池（P11-1 T2b，D6）：一个统一入口把每个人（回收站里的除外）身上的每一件东西过一遍，不分物品 / 法术 / 特性 / 效果：
 *
 *   有作者出处（官方 Plutonium 标记 → 本战役【库】条目，和存档拆引用同一个 refsOf）→ 资料块，多人共用同一块
 *   没有 / 对不上【库】/ 玩家改写过说明 → 自建块，用它自己存的说明
 *
 * 怪物人物整只按怪物条目算（作者属性块里已含它的动作），只有不带出处的东西另成自建块。
 */
export interface PoolEntry {
  ref: KernelRef
  key: string
  nodeId: string
  owners: string[]
  /** 每个持有者身上对应的那一件（人物身上的东西才有；整只怪物没有）：持有者等级等按这个找（P11-2 ④）。 */
  held: Array<{ actorId: string; itemId: string }>
}
export interface PoolOwn {
  nodeId: string
  actorId: string
  actorName: string
  kind: 'item' | 'effect'
  id: string
  name: string
  /** 存下的说明原文（官方 HTML）。 */
  html: string
}
export interface SavePool { entries: PoolEntry[]; own: PoolOwn[] }

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
const str = (v: unknown): string => (typeof v === 'string' ? v : '')

export const entryNodeId = (ref: Pick<KernelRef, 'set' | 'prop' | 'hash'>): string => `ref:${refKey(ref)}`
export const ownNodeId = (actorId: string, kind: 'item' | 'effect', id: string): string => `actor/${actorId}/own/${kind}:${id}`

const hashOf = (item: Record<string, unknown>): string | null => {
  const f = isObject(item.flags) && isObject(item.flags.plutonium) ? item.flags.plutonium : null
  return f && typeof f.hash === 'string' && f.hash ? f.hash : null
}
const rewritten = (item: Record<string, unknown>): boolean => isObject(item.flags) && isObject(item.flags['tavern-trpg']) && item.flags['tavern-trpg'].described === true

export function savePool(data: Record<string, unknown>, mapRef: KernelRefMapper): SavePool {
  const entries = new Map<string, PoolEntry>()
  const own: PoolOwn[] = []
  const kernel = isObject(data.kernel) ? data.kernel : {}
  const actors = Array.isArray(kernel.actors) ? kernel.actors.filter(isObject) : []
  for (const actor of actors) {
    if (typeof actor.id !== 'string' || !isObject(actor.doc)) continue
    if (isObject(actor.adjustments) && actor.adjustments.trashed === true) continue
    const actorId = actor.id
    const actorName = str(actor.name) || str(actor.doc.name) || actorId
    let refs: KernelRef[] = []
    try {
      refs = refsOf(actor.doc, mapRef, true)
    } catch (e) {
      console.warn(`[trpg-assistant] AI 存档池：「${actorName}」的作者出处对不上本战役【库】，身上的东西按自建说明送`, e)
    }
    const items = Array.isArray(actor.doc.items) ? actor.doc.items.filter(isObject) : []
    const wholeCreature = refs.length > 0 && refs.every((r) => !r.itemId)
    const linked = new Set<string>()
    for (const ref of refs) {
      if (ref.itemId) {
        const item = items.find((i) => i._id === ref.itemId)
        if (item && rewritten(item)) continue
        linked.add(ref.itemId)
      }
      const key = refKey(ref)
      let hit = entries.get(key)
      if (!hit) { hit = { ref, key, nodeId: entryNodeId(ref), owners: [], held: [] }; entries.set(key, hit) }
      if (!hit.owners.includes(actorId)) hit.owners.push(actorId)
      if (ref.itemId) hit.held.push({ actorId, itemId: ref.itemId })
    }
    for (const item of items) {
      const id = str(item._id)
      if (!id || linked.has(id)) continue
      if (wholeCreature && hashOf(item) && !rewritten(item)) continue
      const system = isObject(item.system) ? item.system : {}
      const description = isObject(system.description) ? str(system.description.value) : ''
      own.push({ nodeId: ownNodeId(actorId, 'item', id), actorId, actorName, kind: 'item', id, name: str(item.name) || id, html: description })
    }
    for (const effect of Array.isArray(actor.doc.effects) ? actor.doc.effects.filter(isObject) : []) {
      const id = str(effect._id)
      if (!id) continue
      own.push({ nodeId: ownNodeId(actorId, 'effect', id), actorId, actorName, kind: 'effect', id, name: str(effect.name) || id, html: str(effect.description) })
    }
  }
  return { entries: [...entries.values()], own }
}

/**
 * 手动模式「一键导入当前存档引用」：存档池里每一块当场点亮（成为手动白名单）。已经单独设过的照留。
 * mode = 本机偏好「点亮从没设过的块时默认设为」。
 */
export function importSaveRefs(settings: AiSettings, pool: SavePool, mode: 'constant' | 'mention' | 'names' = 'mention'): AiSettings {
  const overrides = { ...settings.overrides }
  for (const id of [...pool.entries.map((e) => e.nodeId), ...pool.own.map((o) => o.nodeId)]) {
    if (overrides[id]?.mode) continue
    overrides[id] = { ...overrides[id], mode, lastVisible: mode }
  }
  return { ...settings, overrides }
}
