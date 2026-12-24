// 引用的三种样子（稿 §5.4.8）：换样子只动一格；卡片几项照登记的路径取。
import { describe, expect, it } from 'vitest'
import { cardRows, fieldOf, lookOfCard, paramRows, withLook } from '../../src/core/map/note-card'
import { systemNotes } from '../../src/rules/system-modules'

describe('卡片', () => {
  it('资料条目用作者的 collapsed，别的用 view；换过去再换回来和原来一样', () => {
    const e = { type: 'statblock', prop: 'monster', hash: 'goblin_mm', source: 'MM', name: '地精' }, c = { type: 'trpgCard', ref: 'trpg:person/p', name: '杜兰', view: 'card' }
    expect(lookOfCard(e)).toBe('full'); expect(withLook(e, 'card')).toEqual({ ...e, collapsed: true }); expect(withLook(withLook(e, 'card'), 'full')).toEqual(e)
    expect(lookOfCard(c)).toBe('card'); expect(withLook(c, 'full')).toEqual({ ...c, view: 'full' }); expect(withLook(withLook(c, 'full'), 'card')).toEqual(c)
  })
  it('5e 的怪物：作者的几种写法都取得到护甲、生命、挑战', () => {
    const f = systemNotes('dnd5e')!.cardFields.monster
    expect(cardRows({ ac: [{ ac: 15, from: ['皮甲'] }], hp: { average: 7, formula: '2d6' }, cr: '1/4' }, f)).toEqual([{ label: '护甲', value: '15' }, { label: '生命', value: '7' }, { label: '挑战', value: '1/4' }])
    expect(cardRows({ ac: [12], hp: { special: '40' }, cr: { cr: '5', lair: '6' } }, f).map((r) => r.value)).toEqual(['12', '40', '5']); expect(cardRows({}, f)).toEqual([]); expect(cardRows({ ac: [1] }, undefined)).toEqual([])
    expect(fieldOf({ a: [{ b: 0 }] }, 'x.y|a.0.b')).toBe('0')
  })
  it('地图上的东西：作者写的参数列出来，本插件自己用的几格不列', () => { expect(paramRows({ name: '旧塔', note: 'n', _id: '1', trpgX: 1, 人口: 300, 说明: '塌了一半', 形状: {}, 空: ' ' })).toEqual([{ label: '人口', value: '300' }, { label: '说明', value: '塌了一半' }]) })
})
