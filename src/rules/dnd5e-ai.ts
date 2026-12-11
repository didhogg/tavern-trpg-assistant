/**
 * 5e 给 AI 的体系专用部分（P11-2 ④）：持有者等级。
 * 资料条目按作者分块后，带等级的块（职业 / 子职的各级特性）在自动 / 半自动里只把持有者等级以内的跟着送，
 * 这里回答「这个人身上和这条资料对应的那一件（存档池记下的 itemId）在几级」。
 *   职业 = 这件职业的 system.levels；子职 = 它所属职业（system.classIdentifier = 职业的 system.identifier）的等级。
 */
const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)

const sys = (item: Record<string, unknown>): Record<string, unknown> => (isObject(item.system) ? item.system : {})

export function dnd5eHolderLevel(actorDoc: Record<string, unknown>, itemId: string): number | null {
  const items = Array.isArray(actorDoc.items) ? actorDoc.items.filter(isObject) : []
  const item = items.find((i) => i._id === itemId)
  if (!item) return null
  const levelOf = (cls: Record<string, unknown> | undefined): number | null => {
    const n = cls ? sys(cls).levels : null
    return typeof n === 'number' ? n : null
  }
  if (item.type === 'class') return levelOf(item)
  if (item.type === 'subclass') {
    const id = sys(item).classIdentifier
    return levelOf(items.find((i) => i.type === 'class' && sys(i).identifier === id))
  }
  return null
}
