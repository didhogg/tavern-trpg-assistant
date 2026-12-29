// 背包容器（第 4 批）：自己 / 子孙 / 已删的统一检查，放东西的候选与当前位置，一次放多件。
// 拖动、⋯ 菜单里的“放到哪个容器”、容器里的 [＋ 放入现有物品] 都用这一份纯函数。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方物品数据没有类型声明 */
import type { SheetEdit } from '../../../rules/kernel/frame/commands-sheet'
import type { CurrencyStart } from '../currency-start'

export interface ContainerItemLike { id?: unknown; type?: unknown; name?: unknown; system?: any }

export type ContainerMoveReason = 'ok' | 'self' | 'descendant' | 'inside' | 'missing' | 'not-container'

export const isContainerItem = (item: any): boolean => String(item?.type ?? '') === 'container'

/** 物品自己记的父容器编号（system.container）；没有 / 空串 = null。 */
export function containerParentId(item: any): string | null {
  const raw = String(item?.system?.container ?? '').trim()
  return raw || null
}

const itemMap = (items: any[]): Map<string, any> => new Map((items ?? []).filter(Boolean).map((i) => [String(i.id), i]))

/** 沿着 system.container 往上走（带 visited 防指环）；返回遇到的父容器编号（近到远）。 */
function ancestorsOf(map: Map<string, any>, id: string): string[] {
  const out: string[] = []
  const seen = new Set<string>([id])
  let cur = containerParentId(map.get(id))
  while (cur && !seen.has(cur)) {
    const parent = map.get(cur)
    if (!parent) break
    seen.add(cur); out.push(cur)
    cur = containerParentId(parent)
  }
  return out
}

/**
 * 把 itemId 放进 containerId 行不行：
 * - missing：物品或容器已经不在（已删）；
 * - self：放进自己；
 * - descendant：containerId 在自己里面（把外层容器放进它的子孙，会成环）；
 * - inside：物品已经在 containerId 里面（选择页不列；菜单 / 拖动可当无事发生）；
 * - not-container：目标不是容器。
 */
export function checkContainerMove(items: any[], itemId: string, containerId: string): ContainerMoveReason {
  const map = itemMap(items)
  const item = map.get(String(itemId)), target = map.get(String(containerId))
  if (!item || !target) return 'missing'
  if (String(itemId) === String(containerId)) return 'self'
  if (!isContainerItem(target)) return 'not-container'
  if (ancestorsOf(map, String(containerId)).includes(String(itemId))) return 'descendant'
  if (ancestorsOf(map, String(itemId)).includes(String(containerId))) return 'inside'
  return 'ok'
}

/** 已经知道自己在上层容器里，但想知道它是第几层 / 路径用：从最外层到最近的父容器。 */
export function containerPath(items: any[], itemId: string): string[] {
  const map = itemMap(items)
  return ancestorsOf(map, String(itemId)).reverse()
}

/** 物品现在在哪：随身，或“次元袋 › 小皮袋”；容器已不在时回随身。 */
export function locationLabel(items: any[], itemId: string, nameOf?: (item: any) => string): string {
  const map = itemMap(items)
  const path = ancestorsOf(map, String(itemId)).reverse()
  if (!path.length) return '随身'
  const name = (id: string): string => {
    const it = map.get(id)!
    const raw = nameOf ? nameOf(it) : String(it.name ?? '')
    return raw.trim() || String(it.name ?? id)
  }
  return path.map(name).join(' › ')
}

/** 能装进容器的实物：官方只有实物带 system.container 这一格；法术、特性、职业没有。 */
export const isPhysicalItem = (item: any): boolean => !!item?.system && typeof item.system === 'object' && 'container' in item.system
/** [＋ 放入现有物品] 的候选：只列实物；不列自己、自己的祖先（装着自己的容器）、已经在里面的。 */
export function putCandidates(items: any[], containerId: string): any[] {
  const target = itemMap(items).get(String(containerId))
  if (!target) return []
  return (items ?? []).filter((it) => it && isPhysicalItem(it) && String(it.id) !== String(containerId) && checkContainerMove(items, String(it.id), String(containerId)) === 'ok')
}

/** ⋯ 菜单“放到哪个容器…”能选的目标容器：排除自己、在自己里面的容器、已删的（已在里面可留着，选了等于不动）。 */
export function placeableContainers(items: any[], itemIds: string[]): any[] {
  const ids = [...new Set(itemIds.map(String))]
  if (!ids.length) return []
  return (items ?? []).filter((it) => {
    if (!it || !isContainerItem(it)) return false
    const cid = String(it.id)
    return ids.every((id) => {
      const why = checkContainerMove(items, id, cid)
      return why === 'ok' || why === 'inside'
    })
  })
}

/** 放多件的编辑：每件一条 item edit，装进同一个 person.edit 调用里 = 一步撤销。 */
export function putEdits(ids: string[], containerId: string): SheetEdit[] {
  return ids.map((id) => ({ kind: 'item' as const, itemId: String(id), path: 'system.container', value: containerId }))
}

/** 一次放多件：只调一次 person.edit（一步撤销）。 */
export async function putInto(
  person: { edit: (label: string, edits: SheetEdit[]) => Promise<boolean> },
  ids: string[], containerId: string, containerName: string,
  names?: Record<string, string>,
): Promise<boolean> {
  const list = [...new Set(ids.map(String))].filter(Boolean)
  const edits = putEdits(list, containerId)
  if (!edits.length) return false
  const one = list.length === 1 && names?.[list[0]!]
  const what = one ? `把「${names![list[0]!]}」` : `把 ${list.length} 件`
  return person.edit(`${what}放进「${containerName}」`, edits)
}

/** 容器行展开后的钱币条：只列真有钱的币种（不换算，不算钱）。 */
export function containerCoinRows(item: any, keys: string[]): Array<{ key: string; value: number }> {
  const cur = item?.system?.currency ?? {}
  return keys.flatMap((key) => {
    const n = Number(cur[key] ?? 0)
    return Number.isFinite(n) && n > 0 ? [{ key, value: n }] : []
  })
}

/** [存入]：随身 → 这个容器；[取出]：这个容器 → 随身。都开第 3 批的转账页。 */
export const depositStart = (actorId: string, containerId: string): CurrencyStart => ({ tab: 'transfer', from: { actorId, containerId: null }, to: [{ actorId, containerId }] })
export const withdrawStart = (actorId: string, containerId: string): CurrencyStart => ({ tab: 'transfer', from: { actorId, containerId }, to: [{ actorId, containerId: null }] })
