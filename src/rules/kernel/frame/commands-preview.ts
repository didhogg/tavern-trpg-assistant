// 降级演练（驾驶员 11-25：降级前在右边先看会收回什么）：官方 forLevelChange 在小窗里真降一次，交回少了哪些物品、生命上限 / 总等级前后。
// 只算不存：主线拿到结果后马上按存档把这个人退回（people.levelPreview）。物品名标好来路交唯一显示出口。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方文档对象没有类型声明。 */
import type { ActorGetter, Operate } from './commands-items'
import { applyManager, Manager } from './commands-level'
import { removeWithSubclass } from './commands-add'
import { itemText } from './sheet-texts'
import { revokeGrants } from './import-grants'

export function createPreviewCommands(operate: Operate, actor: ActorGetter) {
  return {
    levelPreview: (actorId: string, classId: string, delta: number, entries: unknown[] = []) => operate([], async () => {
      const a = actor(actorId)
      const before = [...a.items].map((i: any) => ({ id: i.id, type: i.type, name: itemText(i, entries).name }))
      const hp = Number(a.system.attributes?.hp?.max ?? 0), level = Number(a.system.details?.level ?? 0)
      const cls = a.items.get(classId)
      const identifier = String(cls?.system?.identifier ?? ''), keep = Number(cls?.system?.levels ?? 0) + delta
      const outcome = await applyManager(Manager().forLevelChange(a, classId, delta, { automaticApplication: true }), undefined)
      if (!outcome.finished) return { kernelStatus: 'pending', reason: 'advancement-manager-not-complete' }
      // 和真降级同一步：作者导入那几级记下的也收回（import-grants.ts）
      if (delta < 0 && identifier) await revokeGrants(a, identifier, keep)
      const left = new Set([...a.items].map((i: any) => i.id))
      return {
        removed: before.filter((i) => !left.has(i.id)),
        hp: { from: hp, to: Number(a.system.attributes?.hp?.max ?? 0) },
        level: { from: level, to: Number(a.system.details?.level ?? 0) },
      }
    }, [actorId]),

    /**
     * 删除条目预览（职业 / 子职业 / 种族 / 背景）：官方真删一次，交回会少掉的物品、作者导入记录、生命 / 总等级和子职业；
     * 只算不存，主线随后按存档退回。和 removeItem 走同一个官方删除入口。
     */
    removePreview: (actorId: string, itemId: string, entries: unknown[] = []) => operate([], async () => {
      const a = actor(actorId)
      const item = a.items.get(itemId)
      if (!item) throw Error(`人物身上没有这件：${itemId}`)
      const itemName = itemText(item, entries).name
      const itemType = item.type
      const before = [...a.items].map((i: any) => ({ id: i.id, type: i.type, name: itemText(i, entries).name, system: i.system }))
      const hp = Number(a.system.attributes?.hp?.max ?? 0), level = Number(a.system.details?.level ?? 0)
      const identifier = String(item.system?.identifier ?? '')
      const subclassIdentifier = String(item.system?.classIdentifier ?? '')
      const grantIds = itemType === 'class' && identifier
        ? await revokeGrants(a, identifier, 0, true)
        : itemType === 'subclass' && subclassIdentifier
          ? await revokeGrants(a, subclassIdentifier, 0, true, Infinity, String(item.system?.identifier ?? ''))
          : []
      const step = await removeWithSubclass(a, itemId)
      if (step) return { kernelStatus: 'pending', reason: 'remove-step-not-complete', step }
      // 官方删职业时可能连子职业一起删；先按 classIdentifier 找出删前挂着、删后不在的那一件
      const leftIds = new Set([...a.items].map((i: any) => i.id))
      const subclassBefore = item.type === 'class' ? before.find((i) => i.type === 'subclass' && i.system?.classIdentifier === identifier) : undefined
      const subclassRemoved = subclassBefore && !leftIds.has(subclassBefore.id) ? { id: subclassBefore.id, name: subclassBefore.name } : null
      const removed = before.filter((i) => !leftIds.has(i.id) && i.id !== itemId).map(({ id, type, name }) => ({ id, type, name }))
      const grantSet = new Set(grantIds)
      const removedGrants = before.filter((i) => grantSet.has(i.id) && i.id !== itemId).map(({ id, type, name }) => ({ id, type, name }))
      return {
        item: { id: itemId, name: itemName, type: itemType },
        removed,
        removedGrants,
        hp: { from: hp, to: Number(a.system.attributes?.hp?.max ?? 0) },
        level: { from: level, to: Number(a.system.details?.level ?? 0) },
        subclassRemoved,
      }
    }, [actorId]),
  }
}
