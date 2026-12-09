import { describe, expect, it } from 'vitest'
import {
  DICE_FACES,
  EMPTY_BUILDER,
  addDie,
  addFateDieInFormula,
  applyAdvancedModInFormula,
  applyKeepToFormula,
  builderText,
  countOf,
  diceTotal,
  inspectKeepTarget,
  mergeGroups,
  removeDie,
  type SimpleBuilder,
} from '../../src/rules/dice'

const g = (count: number, sides: number, sign: 1 | -1 = 1) => ({ count, sides, sign })
const b = (dice: ReturnType<typeof g>[], mod = 0): SimpleBuilder => mergeGroups(dice, mod)

describe('自由骰按钮与公式构建器', () => {
  it('快捷多面骰包含 d2 硬币与 d3，面数从小到大排列拼装', () => {
    expect(DICE_FACES).toEqual([2, 3, 4, 6, 8, 10, 12, 20, 100])
    let x = addDie(EMPTY_BUILDER, 20)
    x = addDie(x, 2)
    x = addDie(addDie(x, 6), 6)
    expect(builderText(x)).toBe('1d2 + 2d6 + 1d20')
  })

  it('减一颗：减到 0 就从骰式里去掉，命运骰 dF 可直接累加', () => {
    expect(builderText(removeDie(b([g(2, 6), g(1, 20)]), 6))).toBe('1d6 + 1d20')
    expect(builderText(removeDie(b([g(1, 6), g(1, 20)]), 6))).toBe('1d20')
    expect(addFateDieInFormula('')).toBe('1dF')
    expect(addFateDieInFormula('2dF')).toBe('3dF')
    expect(addFateDieInFormula('1d20+3')).toBe('1d20+3 + 1dF')
  })

  it('同面数同符号合并；countOf 只统计正号骰子', () => {
    const x = b([g(1, 6), g(1, 6)], 3)
    expect(countOf(x, 6)).toBe(2)
    expect(builderText(x)).toBe('2d6 + 3')
    expect(diceTotal(x)).toBe(2)
    const y = b([g(1, 20), g(1, 4, -1)])
    expect(countOf(y, 4)).toBe(0)
  })

  it('取高/取低不限于 d20：单骰变双骰取舍，多骰池可调保留颗数', () => {
    const s1 = applyKeepToFormula('1d100', 'kh', 1)
    expect(s1.next).toBe('2d100kh1')
    expect(s1.expandedFromSingle).toBe(true)
    expect(inspectKeepTarget(s1.next)?.mode).toBe('kh')

    const pool = applyKeepToFormula('4d6', 'kl', 2)
    expect(pool.next).toBe('4d6kl2')
    expect(pool.expandedFromSingle).toBe(false)
    expect(applyAdvancedModInFormula('2d6', 'rerollOnce', { cmpOp: '<', cmpVal: 3 })).toBe('2d6ro<3')
  })
})
