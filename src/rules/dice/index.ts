// 骰盘的按钮与排版小工具；骰式读取与掷骰在作者骰子程序（src/library/runtime/dice.ts）。
export { commentFromLine, lineText, resultOf, type AuthorRoll, type RollMode, type RollResult } from './format'
export { DICE_FACES, EMPTY_BUILDER, MAX_DICE_COUNT, addDie, authorFormula, builderText, canUseMode, countOf, diceTotal, heroSides, mergeGroups, removeDie, stepMod, type Builder, type DiceGroup } from './builder'
/** 骰式 / 算式的结果落到血量上：5e「向下取整」，按零的方向舍去小数（10/3 → 3，−10/3 → −3）。 */
export const wholeAmount = (total: number): number => Math.trunc(total)
