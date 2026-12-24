// 物品卡改了没保存就关：每张开着的卡把“能不能走”挂在这里，弹窗离开那一页之前问它（✕、Esc、‹、点外面都算；从别的窗口里推进来的也算）。
export const itemLeave = new Map<string, (again: () => void) => boolean>()
