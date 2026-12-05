// 骰式 / 算式落到血量上的取整：向零舍去小数。
import { describe, expect, it } from 'vitest'
import { wholeAmount } from '../../src/rules/dice'

describe('wholeAmount', () => {
  it('整数不变', () => { expect(wholeAmount(7)).toBe(7); expect(wholeAmount(0)).toBe(0); expect(wholeAmount(-3)).toBe(-3) })
  it('正小数向下取整（10/3 → 3）', () => { expect(wholeAmount(10 / 3)).toBe(3); expect(wholeAmount(1.5)).toBe(1) })
  it('负小数向零取整（−10/3 → −3）', () => { expect(wholeAmount(-10 / 3)).toBe(-3) })
})
