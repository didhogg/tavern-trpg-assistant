// 物品卡改了没保存就关：每张开着的卡把“能不能走”挂在这里，弹窗离开那一页之前问它（✕、Esc、‹、点外面都算；从别的窗口里推进来的也算）。
export const itemLeave = new Map<string, (again: () => void) => boolean>()
/** 自定义物品小窗的离开检查挂在同一张表上的这个键（一次只开一个）。 */
export const NEW_ITEM_LEAVE_KEY = 'new-item'

/** 自定义法术小窗的离开检查（和自定义物品分开一个键）。 */
export const NEW_SPELL_LEAVE_KEY = 'new-spell'
