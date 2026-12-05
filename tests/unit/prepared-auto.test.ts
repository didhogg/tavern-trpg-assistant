// 「自动给的原样」账（prepared.ts）：只给登记字段记、只由手改产生；改回原值这一条消失；随完整数据存进 flags，读档按它建回。
import { describe, expect, it } from 'vitest'
import { PreparedActors, readAuto, withAuto } from '../../src/rules/kernel/prepared'

const actor = (ins: number, extra: Record<string, unknown> = {}) => ({ system: { skills: { ins: { value: ins, ability: 'wis' } }, attributes: { hp: { value: 8 } } }, flags: {}, ...extra })

describe('自动给的原样账', () => {
  it('手改登记字段：记下改之前的值；没手改的字段（等级带来的变化）不记', () => {
    const p = new PreparedActors()
    p.set('a', actor(1))
    p.noteEdit('a', ['system.skills.ins.value'])
    const auto = p.settleAuto('a', actor(1), { ...actor(2), system: { skills: { ins: { value: 2, ability: 'cha' } }, attributes: { hp: { value: 9 } } } })
    expect(auto).toEqual({ 'system.skills.ins.value': { v: 1 } })
  })
  it('没登记的字段（生命、状态）手改也不记', () => {
    const p = new PreparedActors()
    p.set('a', actor(1))
    p.noteEdit('a', ['system.attributes.hp.value'])
    expect(p.settleAuto('a', actor(1), actor(1))).toEqual({})
  })
  it('原来没有这个字段：记成 {}；改回（又没有）这一条消失', () => {
    const p = new PreparedActors()
    p.set('a', actor(1))
    p.noteEdit('a', ['system.skills.ins.roll.bonus'])
    const withBonus = { ...actor(1), system: { skills: { ins: { value: 1, ability: 'wis', roll: { bonus: '3' } } } } }
    expect(p.settleAuto('a', actor(1), withBonus)).toEqual({ 'system.skills.ins.roll.bonus': {} })
    p.noteEdit('a', ['system.skills.ins.roll.bonus'])
    expect(p.settleAuto('a', withBonus, actor(1))).toEqual({})
  })
  it('第二次改同一字段不覆盖最早的自动值；改回最早的值时消失', () => {
    const p = new PreparedActors()
    p.set('a', actor(1))
    p.noteEdit('a', ['system.skills.ins.value']); p.settleAuto('a', actor(1), actor(2))
    p.noteEdit('a', ['system.skills.ins.value'])
    expect(p.settleAuto('a', actor(2), actor(0.5))).toEqual({ 'system.skills.ins.value': { v: 1 } })
    p.noteEdit('a', ['system.skills.ins.value'])
    expect(p.settleAuto('a', actor(0.5), actor(1))).toEqual({})
  })
  it('随完整数据存进 flags，读档（set）按它建回；空账不留痕', () => {
    const saved = withAuto(actor(2), { 'system.skills.ins.value': { v: 1 } })
    expect(readAuto(saved)).toEqual({ 'system.skills.ins.value': { v: 1 } })
    const p = new PreparedActors()
    p.set('a', saved)
    expect(p.autoOf('a')).toEqual({ 'system.skills.ins.value': { v: 1 } })
    expect(withAuto(saved, {}).flags).toEqual({})
  })
})
