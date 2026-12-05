// 兼职门槛：作者的要求（单项、多项都要、or 任选）→ 「几组里满足一组」。
import { describe, expect, it } from 'vitest'
import { groupsOf } from '../../src/rules/kernel/frame/multiclass-gate'

const abilities = ['str', 'dex', 'con', 'int', 'wis', 'cha']

describe('groupsOf', () => {
  it('没有要求 = 没有组（满足）', () => { expect(groupsOf(undefined, abilities)).toEqual([]); expect(groupsOf({}, abilities)).toEqual([]) })
  it('单项', () => { expect(groupsOf({ cha: 13 }, abilities)).toEqual([[{ key: 'cha', min: 13 }]]) })
  it('多项都要（圣武士：力量 13 和魅力 13）= 一组里两项', () => { expect(groupsOf({ str: 13, cha: 13 }, abilities)).toEqual([[{ key: 'str', min: 13 }, { key: 'cha', min: 13 }]]) })
  it('or 任选（战士：力量 13 或 敏捷 13）= 两组', () => { expect(groupsOf({ or: [{ str: 13 }, { dex: 13 }] }, abilities)).toEqual([[{ key: 'str', min: 13 }], [{ key: 'dex', min: 13 }]]) })
  it('不认识的键不算属性', () => { expect(groupsOf({ foo: 13, wis: 13 }, abilities)).toEqual([[{ key: 'wis', min: 13 }]]) })
})
