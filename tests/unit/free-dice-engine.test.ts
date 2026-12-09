import { describe, expect, it } from 'vitest'
import {
  applyAdvancedModInFormula,
  applyKeepToFormula,
  evalFreeRoll,
  evaluateOpposed,
  evaluateTarget,
  parseFreeFormula,
  presetById,
} from '../../src/rules/dice'

describe('自由骰引擎、FVTT 写法兼容与判定预设', () => {
  it('支持四则运算、数学函数、硬币 d2 与命运骰 4dF', () => {
    const arith = evalFreeRoll('(2d6+4)*1.5 # 易伤结算', { points: [4, 2] })
    expect(arith.total).toBe(15)
    expect(arith.inlineNote).toBe('易伤结算')

    const flr = evalFreeRoll('floor(1d12/3)', { points: [10] })
    expect(flr.total).toBe(3)

    const coin = evalFreeRoll('1dc', { points: [2] })
    expect(coin.dice[0].special).toBe('coin')
    expect(coin.dice[0].display).toBe('正')

    const fate = evalFreeRoll('4dF', { points: [3, 3, 2, 1] })
    expect(fate.total).toBe(1)
    expect(fate.dice.map((d) => d.display)).toEqual(['+', '+', '□', '−'])
  })

  it('支持优劣势/骰池取舍、爆炸上限、重骰与成功数+大失败扣减', () => {
    const kh = evalFreeRoll('2d8kh1', { points: [2, 7] })
    expect(kh.total).toBe(7)
    expect(kh.dice.filter((d) => d.dim)).toHaveLength(1)

    const capExp = evalFreeRoll('1d6!', { explodeCap: 2, points: [6, 6, 6, 6, 6] })
    expect(capExp.total).toBe(18)
    expect(capExp.dice).toHaveLength(3)
    expect(capExp.dice[0].exploded).toBe(true)

    const onceExp = evalFreeRoll('1d6xo', { points: [6, 6, 6] })
    expect(onceExp.total).toBe(12)
    expect(onceExp.dice).toHaveLength(2)

    const ro = evalFreeRoll('2d6ro<3', { points: [1, 5, 4] })
    expect(ro.total).toBe(9)
    expect(ro.dice.some((d) => d.rerolled && d.oldValue === 1)).toBe(true)

    const fvttR = evalFreeRoll('1d20r1', { points: [1, 14] })
    expect(fvttR.total).toBe(14)

    const pool = evalFreeRoll('5d10cs>=8df1', { points: [10, 8, 9, 1, 4] })
    expect(pool.isSuccessPool).toBe(true)
    expect(pool.successCount).toBe(3)
    expect(pool.failureCount).toBe(1)
    expect(pool.total).toBe(2)
  })

  it('快捷取高/取低（任意单骰 & 多骰池）与高阶注入可逆', () => {
    const r1 = applyKeepToFormula('1d8', 'kh', 1)
    expect(r1.next).toBe('2d8kh1')
    expect(r1.expandedFromSingle).toBe(true)
    const back = applyKeepToFormula(r1.next, 'normal', 1, { collapsePair: r1.expandedFromSingle })
    expect(back.next).toBe('1d8')

    expect(applyKeepToFormula('4d6', 'kh', 3).next).toBe('4d6kh3')
    expect(applyAdvancedModInFormula('4d6', 'dl', { dropCount: 1 })).toBe('4d6dl1')
    expect(applyAdvancedModInFormula('10d10', 'botch', { botchVal: 1 })).toBe('10d10>=8f=1')
    expect(applyAdvancedModInFormula('', 'fate')).toBe('1dF')
    expect(applyAdvancedModInFormula('1dF', 'fate')).toBe('2dF')
    expect(parseFreeFormula('abc').ok).toBe(false)
  })

  it('目标判定预设（D&D 20/1、19-20、CoC 7e 分级/严格、骰池）与双方对抗', () => {
    const d20 = presetById('dnd20')
    expect(evaluateTarget({ total: 22, primaryRaw: 20, isSuccessPool: false, successCount: 0, failureCount: 0 }, {
      preset: 'dnd20', dir: 'gte', targetValue: 25, critMin: d20.critMin, critMax: d20.critMax, fumbleMin: d20.fumbleMin, fumbleMax: d20.fumbleMax, tiered: false,
    }).label).toBe('大成功')

    const coc = presetById('coc7')
    const cocCfg = {
      preset: coc.id, dir: coc.dir, targetValue: 60, critMin: coc.critMin, critMax: coc.critMax, fumbleMin: coc.fumbleMin, fumbleMax: coc.fumbleMax, tiered: true,
    }
    expect(evaluateTarget({ total: 11, primaryRaw: 11, isSuccessPool: false, successCount: 0, failureCount: 0 }, cocCfg).label).toBe('极难成功')
    expect(evaluateTarget({ total: 28, primaryRaw: 28, isSuccessPool: false, successCount: 0, failureCount: 0 }, cocCfg).label).toBe('困难成功')

    const strict = presetById('coc7Strict')
    expect(evaluateTarget({ total: 97, primaryRaw: 97, isSuccessPool: false, successCount: 0, failureCount: 0 }, {
      preset: 'coc7Strict', dir: 'lte', targetValue: 60, critMin: strict.critMin, critMax: strict.critMax, fumbleMin: strict.fumbleMin, fumbleMax: strict.fumbleMax, tiered: true,
    }).label).toBe('失败')
    expect(evaluateTarget({ total: 97, primaryRaw: 97, isSuccessPool: false, successCount: 0, failureCount: 0 }, {
      preset: 'coc7Strict', dir: 'lte', targetValue: 40, critMin: strict.critMin, critMax: strict.critMax, fumbleMin: strict.fumbleMin, fumbleMax: strict.fumbleMax, tiered: true,
    }).label).toBe('大失败')

    const vs = evaluateOpposed(
      { total: 25, primaryRaw: 25, isSuccessPool: false, successCount: 0, failureCount: 0 },
      { total: 30, primaryRaw: 30, isSuccessPool: false, successCount: 0, failureCount: 0 },
      'tier', 60, 40, cocCfg,
    )
    expect(vs.winner).toBe('self')
    expect(vs.diffText).toContain('困难成功')

    expect(evaluateTarget({ total: 20, primaryRaw: 20, isSuccessPool: false, successCount: 0, failureCount: 0 }, {
      preset: 'basic', dir: 'gte', targetValue: 15, critMin: 20, critMax: 20, fumbleMin: 1, fumbleMax: 1, tiered: false,
    }).label).toBe('成功')

    expect(evaluateTarget({ total: 94, primaryRaw: 94, isSuccessPool: false, successCount: 0, failureCount: 0 }, {
      preset: 'coc7Strict', dir: 'lte', targetValue: 45, critMin: 1, critMax: 1, fumbleMin: 96, fumbleMax: 100, tiered: true,
      strictSplit: 50, strictLowFumble: 94, strictHighFumble: 99,
    }).label).toBe('大失败')

    expect(evaluateTarget({ total: 6, primaryRaw: null, isSuccessPool: true, successCount: 6, failureCount: 0 }, {
      preset: 'pool', dir: 'gte', targetValue: 3, critMin: 0, critMax: 0, fumbleMin: 0, fumbleMax: 0, tiered: false,
      poolCritMargin: 0, poolBotchFumble: true,
    }).label).toBe('成功')
    expect(evaluateTarget({ total: 0, primaryRaw: null, isSuccessPool: true, successCount: 0, failureCount: 1 }, {
      preset: 'pool', dir: 'gte', targetValue: 3, critMin: 0, critMax: 0, fumbleMin: 0, fumbleMax: 0, tiered: false,
      poolCritMargin: 3, poolBotchFumble: false,
    }).label).toBe('失败')
  })
})
