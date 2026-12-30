// T4：给已有人物加条目。数据由 T1 作者统一导入器交来；创建走 dnd5e 官方拖放/成长流程。
// 普通物品：ActorSheet5e#_onDropSingleItem 返回 itemData，再按官方调用方 createEmbeddedDocuments。
// 有成长步骤：官方 AdvancementManager.forNewItem + 现有 applyManager（dnd5e 官方成长管理器）。
// 不在本文件手写物品编号、排序、来源字段或状态键。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方文档对象没有类型声明。 */
import type { ActorGetter, Operate } from './commands-items'
import { importEntry } from './importer'
import { applyManager, actorLevel, cleanItem, Manager, markStandardDragDrop } from './commands-level'
import { revokeGrants } from './import-grants'
import { assertOriginKept, originSnapshot } from './origin-guard'
import { markManualSpellData } from '../spell-source'

const g = globalThis as any

function flagsOf(item: any): string | null {
  const f = item?.flags?.plutonium
  return f?.propDroppable && f.source && f.hash ? `${f.propDroppable}|${f.source}|${f.hash}` : null
}

/** 官方「删带成长的条目」：把它带来的成长一步步退回再删；没有成长直接删。交回没退完的那一步（null = 删好了）。 */
export async function removeOfficially(a: any, itemId: string): Promise<any> {
  const item = a.items.get(itemId)
  if (!item) throw Error(`人物身上没有这件：${itemId}`)
  const manager = Manager().forDeletedItem(a, itemId, { automaticApplication: true })
  if (manager.steps.length) {
    const outcome = await applyManager(manager, undefined)
    return outcome.finished ? null : outcome.step
  }
  await item.delete()
  return null
}

/**
 * 删职业连它的子职业一起（驾驶员 12-05：删职业后子职业显示「对不上任何职业」）。官方删职业不会连带删子职业，
 * 所以先按官方拿掉子职业（退回它自己的成长），再拿掉职业。删除、更换、删除预览共用这一个入口。
 * 交回没走完的那一步（和 removeOfficially 一样），走完 = null。
 */
export async function removeWithSubclass(a: any, itemId: string): Promise<any> {
  const item = a.items.get(itemId)
  if (item?.type === 'class') {
    const sub = a.items.find((i: any) => i.type === 'subclass' && i.system?.classIdentifier === item.system?.identifier)
    if (sub) { const left = await removeOfficially(a, sub.id); if (left) return left }
  }
  return removeOfficially(a, itemId)
}

export function createAddCommands(operate: Operate, actor: ActorGetter) {
  return {
    /** 给已有人物加一组条目；兼职、子职业、专长、装备、法术、消耗品都走这里。 */
    addToActor: (actorId: string, rows: Array<{ prop: string; entry: any; refKey?: string; choices?: any[]; data?: any }>) => operate([], async () => {
      const a = actor(actorId)
      const sheet = a.sheet
      if (!sheet?._onDropSingleItem) throw Error(`人物 ${actorId} 没有官方人物表单实例`)
      const added: any[] = []
      for (const row of rows) {
        // 外层缓存层（cache.ts）通常已给好换算结果；没给才现场换算
        // 打上作者的“普通拖放”标记（作者自己的口子）：不然作者的拖放钩子会拦下这次创建、在看不见的小窗里弹“用导入器吗”，东西悄悄丢掉（11-24 真机）
        const data = markStandardDragDrop(cleanItem(row.data ? structuredClone(row.data) : await importEntry(row.prop, row.entry)))
        // 只给了名字和类型的新条目没有 system，官方放物品时直接读它
        data.system ??= {}
        // 直接从库里加的单条法术：打手动标记；职业 / 种族 / 专长等导入带出来的不在这里
        if (row.prop === 'spell') markManualSpellData(data)
        const before = new Set(a.items.map((item: any) => item.id))
        const manager = Manager().forNewItem(a, data, { automaticApplication: true })
        if (manager.steps.length) {
          const outcome = await applyManager(manager, row.choices, { strict: false })
          if (!outcome.finished) return { kernelStatus: 'pending', reason: 'add-step-not-complete', step: outcome.step, pending: { step: outcome.step } }
        } else {
          // 官方拖放会看“放在了哪一段”（法术按 event.target 找所在的环 / 施法方式）；给一个不在任何一段里的目标 = 放在表上空白处，走官方默认
          const returned = await sheet._onDropSingleItem({ target: g.document.createElement('div') }, data)
          if (returned === false || returned === undefined) continue
          const created = await a.createEmbeddedDocuments('Item', [returned], { keepId: true })
          added.push(...created.map((item: any) => item.toObject()))
        }
        for (const item of a.items) {
          if (!before.has(item.id) && flagsOf(item)) added.push(item.toObject())
        }
      }
      return { ...actorLevel(a), added }
    }, [actorId]),

    /**
     * 从人物身上拿掉一件条目（P6-R）：走 dnd5e 官方“删除带成长的条目”（AdvancementManager.forDeletedItem：把它带来的成长
     * 一步步退回，最后删掉它；职业 = 全部等级退回）；没有成长的直接删。和官方表上删条目一样，不手写要退回什么。
     */
    removeItem: (actorId: string, itemId: string) => operate([], async () => {
      const a = actor(actorId)
      const item = a.items.get(itemId)
      if (!item) throw Error(`人物身上没有这件：${itemId}`)
      // 删之前先记下作者导入记录要按哪个职业 / 子职业认（删完 item 就不在了）
      const itemType = item.type
      const classIdentifier = String(item.system?.identifier ?? '')
      const parentIdentifier = String(item.system?.classIdentifier ?? '')
      const subIdentifier = String(item.system?.identifier ?? '')
      const origin = originSnapshot(a)
      const step = await removeWithSubclass(a, itemId)
      if (step) return { kernelStatus: 'pending', reason: 'remove-step-not-complete', step, pending: { step } }
      // 官方成长收不到的作者导入记录：职业收回这个职业的全部等级；子职业只收回它自己那次（GrantRow.sub）
      if (itemType === 'class' && classIdentifier) await revokeGrants(a, classIdentifier, 0)
      else if (itemType === 'subclass' && parentIdentifier) await revokeGrants(a, parentIdentifier, 0, false, Infinity, subIdentifier)
      if (itemType === 'class' || itemType === 'subclass') assertOriginKept(a, origin, '删除这个职业')
      return { ...actorLevel(a), removed: itemId }
    }, [actorId]),
  }
}
