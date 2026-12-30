/* eslint-disable @typescript-eslint/no-explicit-any -- 法术物品原样字段 */
// 从库里加法术时的归属：官方字段 system.sourceItem = class:<职业标识>，只在作者没写来源的新法术上写；
// 和作者导入一起交给小窗在同一次变更里写（一条撤销）。
export interface SpellSourceItem { id?: string; _id?: string; type?: string; system?: { sourceItem?: unknown; linkedActivity?: unknown } | null; flags?: Record<string, any> | null }
export interface SourceItemUpdate { _id: string; 'system.sourceItem': string }

/** 这次导入新加进来的法术，作者没自己写 sourceItem 的，补上归属；新建 / 已有的别的一律不动。 */
export function spellSourceItemUpdates(items: SpellSourceItem[], beforeIds: ReadonlySet<string>, sourceItem: string | undefined): SourceItemUpdate[] {
  const source = String(sourceItem ?? '').trim()
  if (!source) return []
  return items.flatMap((item) => {
    const id = String(item?._id ?? item?.id ?? '')
    if (!id || beforeIds.has(id) || item?.type !== 'spell') return []
    if (String(item.system?.sourceItem ?? '').trim()) return []
    return [{ _id: id, 'system.sourceItem': source }]
  })
}

/** 直接从库里加的那一条法术（不是跟着职业 / 种族 / 专长 / 升级导入来的）：打上手动标记，不进成长。 */
export function isManualSpell(item: { flags?: Record<string, any> | null } | null | undefined): boolean {
  return item?.flags?.['tavern-trpg']?.manual === true
}

/** 旧法术 / 已经由成长导入的法术不打标记；只给这次新加的法术打。 */
export function spellManualUpdates(items: SpellSourceItem[], beforeIds: ReadonlySet<string>): Array<{ _id: string; 'flags.tavern-trpg.manual': true }> {
  return items.flatMap((item) => {
    const id = String(item?._id ?? item?.id ?? '')
    if (!id || beforeIds.has(id) || item?.type !== 'spell' || item?.system?.linkedActivity) return []
    return [{ _id: id, 'flags.tavern-trpg.manual': true as const }]
  })
}

/** commands-add 的 addToActor 创建前给直接添加的单条法术打标记（同一次创建，不另写一次）。 */
export function markManualSpellData(data: Record<string, any>): void {
  if (data.type && data.type !== 'spell') return
  const flags = (data.flags ??= {})
  const own = (flags['tavern-trpg'] ??= {})
  own.manual = true
}
