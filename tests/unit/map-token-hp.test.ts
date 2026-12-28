// 伤害 / 治疗、血条两段、速度写法（P8-6A §8.2）。
import { describe, expect, it } from 'vitest'
import { hpShares, takeDamage, takeHeal } from '../../src/core/map/token-hp'
import { systemTokens } from '../../src/rules/system-modules'

describe('伤害和治疗', () => {
  const hp = { value: 10, max: 13, temp: 3 }
  it('先扣临时，剩下的扣当前值', () => { expect(takeDamage(hp, 5)).toEqual({ value: 8, temp: 0, absorbed: 3 }) })
  it('临时挡得住：当前值不动', () => { expect(takeDamage(hp, 2)).toEqual({ value: 10, temp: 1, absorbed: 2 }) })
  it('最低 0', () => { expect(takeDamage(hp, 99).value).toBe(0) })
  it('治疗不超过上限', () => { expect(takeHeal(hp, 99)).toBe(13); expect(takeHeal(hp, 2)).toBe(12) })
  it('当前值本来超过上限时治疗不往下压', () => { expect(takeHeal({ value: 15, max: 13, temp: 0 }, 1)).toBe(15) })
  it('血条两段不超过整条', () => {
    expect(hpShares({ value: 5, max: 10, temp: 0 })).toEqual({ value: 50, temp: 0 })
    expect(hpShares({ value: 10, max: 10, temp: 10 })).toEqual({ value: 50, temp: 50 })
  })
})

describe('速度写法', () => {
  const speed = systemTokens('dnd5e')!.speed
  it('走得动只写走路', () => { expect(speed({ walk: 30, fly: 60 })).toBe('30 尺') })
  it('走不动写别的方式', () => { expect(speed({ walk: 0, fly: 30 })).toBe('飞行 30 尺'); expect(speed({ swim: { number: 40 } })).toBe('游泳 40 尺') })
  it('什么都没有', () => { expect(speed({ walk: 0 })).toBe('0 尺'); expect(speed({})).toBeUndefined(); expect(speed(null)).toBeUndefined() })
  it('资料库棋子同一套', () => { expect(systemTokens('dnd5e')!.stats({ speed: { walk: 0, fly: 30 } }).speed).toBe('飞行 30 尺') })
})
