// 从库里加法术时的归属：官方字段 system.sourceItem = class:<职业标识>，只在作者没写来源的新法术上写；
// 和作者导入一起交给小窗在同一次变更里写（一条撤销）。
export interface SpellSourceItem { id?: string; _id?: string; type?: string; system?: { sourceItem?: unknown } | null }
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
