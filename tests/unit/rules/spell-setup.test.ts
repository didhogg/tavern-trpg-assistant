/* eslint-disable @typescript-eslint/no-explicit-any -- 计数的物品形状照真实人物物品原样 */
import { describe, expect, it } from 'vitest'
import {
  countClassSpells, manualCount, parseCountInput, slotCheckChange, slotMaxChange, slotRemainingAfterMax, slotResetChange, slotValueChange, spellLimit,
} from '../../../src/rules/kernel/frame/spell-limits'

describe('法术位换算：改上限不动已经用掉的，剩余夹在 0～上限', () => {
  it('4 用了 2 改 6 剩 4；改 1 剩 0；0 改 2 剩 2', () => {
    expect(slotRemainingAfterMax(4, 2, 6)).toBe(4)
    expect(slotRemainingAfterMax(4, 2, 1)).toBe(0)
    expect(slotRemainingAfterMax(0, 0, 2)).toBe(2)
  })
  it('用回默认同样按已用算；旧剩余超过旧上限先夹到旧上限以内', () => {
    expect(slotRemainingAfterMax(6, 5, 4)).toBe(3)
    expect(slotRemainingAfterMax(4, 99, 2)).toBe(2)
    expect(slotRemainingAfterMax(2, -3, 4)).toBe(2)
  })
  it('改上限：和默认一样就写 null（用回默认），上限和剩余一起交回', () => {
    expect(slotMaxChange(4, 4, 2, 6)).toEqual({ override: 6, value: 4 })
    expect(slotMaxChange(4, 4, 2, 4)).toEqual({ override: null, value: 2 })
    expect(slotMaxChange(0, 0, 0, 2)).toEqual({ override: 2, value: 2 })
  })
  it('勾上 / 去掉勾 / 用回默认各自写的值', () => {
    expect(slotCheckChange(0, 0, 0, true)).toEqual({ override: 1, value: 1 })
    expect(slotCheckChange(4, 0, 0, true)).toEqual({ override: null, value: 4 })
    expect(slotCheckChange(4, 4, 2, false)).toEqual({ override: 0, value: 0 })
    expect(slotCheckChange(0, 1, 1, false)).toEqual({ override: null, value: 0 })
    expect(slotResetChange(4, 6, 5)).toEqual({ override: null, value: 3 })
    expect(slotResetChange(0, 1, 1)).toEqual({ override: null, value: 0 })
  })
  it('改剩余只夹 0～上限，不算手动', () => {
    expect(slotValueChange(4, 7)).toBe(4)
    expect(slotValueChange(4, -2)).toBe(0)
    expect(slotValueChange(4, 2)).toBe(2)
  })
})

describe('计数与输入', () => {
  const spell = (level: number, sourceItem: string, extra: any = {}) => ({
    type: 'spell', name: 's', system: { level, sourceItem, ...(extra.system ?? {}) }, flags: extra.flags ?? {},
  })
  it('物品附带、白送的不算；扩充表里自己选的照算；第二个职业不串；没写来源只在唯一施法职业时算', () => {
    const items = [
      spell(0, 'class:wizard'),
      spell(1, 'class:wizard'),
      spell(1, 'class:wizard', { system: { linkedActivity: { id: 'a' } } }),
      spell(1, 'class:wizard', { flags: { plutonium: { source: 'PHB', hash: 'fireball_phb' } } }),
      spell(2, 'class:wizard', { flags: { plutonium: { source: 'XGE', hash: 'expanded_choice_xge' } } }),
      spell(2, 'class:sorcerer'),
      spell(0, ''),
    ]
    const granted = new Set(['phb|fireball_phb'])
    expect(countClassSpells(items, ['class:wizard'], false, granted)).toEqual({ cantrips: 1, known: 2 })
    expect(countClassSpells(items, ['class:wizard'], true, granted)).toEqual({ cantrips: 2, known: 2 })
    expect(countClassSpells(items, ['class:sorcerer'], false, granted)).toEqual({ cantrips: 0, known: 1 })
  })
  it('白送的只免一次：自己又选了同一个，那个照算', () => {
    const f = { flags: { plutonium: { source: 'PHB', hash: 'Arms_PHB' } } }
    expect(countClassSpells([spell(1, 'class:sorcerer', f), spell(1, '', f)], ['class:sorcerer'], true, new Set(['phb|arms_phb']))).toEqual({ cantrips: 0, known: 1 })
  })
  it('表单上限：默认值 / 手动值 / 超出几个；默认和手动都没有就不出这行', () => {
    expect(spellLimit(7, 4, 6)).toEqual({ count: 7, max: 6, default: 4, manual: 6, over: 1 })
    expect(spellLimit(3, 5, null)).toEqual({ count: 3, max: 5, default: 5, manual: null, over: 0 })
    expect(spellLimit(1, null, null)).toBeNull()
    expect(spellLimit(1, null, 2)).toEqual({ count: 1, max: 2, default: null, manual: 2, over: 0 })
  })
  it('只收 0 以上整数：非数字、负数、小数、空白退回原值', () => {
    expect(parseCountInput('5', 2)).toBe(5)
    expect(parseCountInput('0', 2)).toBe(0)
    for (const bad of ['', ' ', '-1', '1.5', 'abc', '+2', '2e3', '３']) expect(parseCountInput(bad, 2)).toBe(2)
    expect(manualCount(-1)).toBeNull()
    expect(manualCount(3)).toBe(3)
    expect(manualCount('3')).toBeNull()
    expect(manualCount(null)).toBeNull()
  })
})

import { slotAutoEdits, slotMaxEdits, slotResetEdits, slotToggleEdits, slotValueEdits, spellLimitEdits, type SlotView } from '../../../src/ui/person/spell-slot-actions'

const slot = (o: Partial<SlotView> = {}): SlotView => ({ key: 'spell4', label: '4 环', level: 4, pact: false, max: 1, value: 1, defaultMax: 0, override: 1, ...o })

describe('写入计划（SheetEdit）：上限和剩余同一次 edit，切自动只清 1～9 环', () => {
  it('改上限同时写 override 和 value；填和默认一样写 null；剩余只写 value', () => {
    expect(slotMaxEdits(slot(), '2')).toEqual([
      { kind: 'set', path: 'system.spells.spell4.override', value: 2 },
      { kind: 'set', path: 'system.spells.spell4.value', value: 2 },
    ])
    expect(slotMaxEdits(slot({ key: 'spell2', label: '2 环', level: 2, max: 4, value: 3, defaultMax: 2, override: 4 }), '2')).toEqual([
      { kind: 'set', path: 'system.spells.spell2.override', value: null },
      { kind: 'set', path: 'system.spells.spell2.value', value: 1 },
    ])
    expect(slotMaxEdits(slot({ max: 4, value: 2, defaultMax: 4, override: null }), '4')).toBeNull()
    expect(slotMaxEdits(slot(), '-1')).toBeNull()
    expect(slotValueEdits(slot({ max: 4, value: 2 }), '3')).toEqual([{ kind: 'set', path: 'system.spells.spell4.value', value: 3 }])
    expect(slotValueEdits(slot({ max: 4, value: 2 }), '9')).toEqual([{ kind: 'set', path: 'system.spells.spell4.value', value: 4 }])
  })
  it('勾上 / 去掉勾 / 用回默认各自写的字段', () => {
    expect(slotToggleEdits(slot({ max: 0, value: 0, override: null }), true)).toEqual([
      { kind: 'set', path: 'system.spells.spell4.override', value: 1 },
      { kind: 'set', path: 'system.spells.spell4.value', value: 1 },
    ])
    expect(slotToggleEdits(slot({ max: 4, value: 2, defaultMax: 4, override: null }), false)).toEqual([
      { kind: 'set', path: 'system.spells.spell4.override', value: 0 },
      { kind: 'set', path: 'system.spells.spell4.value', value: 0 },
    ])
    expect(slotResetEdits(slot({ key: 'spell2', label: '2 环', level: 2, max: 4, value: 3, defaultMax: 2, override: 4 }))).toEqual([
      { kind: 'set', path: 'system.spells.spell2.override', value: null },
      { kind: 'set', path: 'system.spells.spell2.value', value: 1 },
    ])
  })
  it('切回自动：1～9 环手动值一次全清 null，契约魔法不参与', () => {
    const edits = slotAutoEdits([
      slot({ key: 'spell1', label: '1 环', level: 1, max: 0, value: 0, defaultMax: 4, override: 0 }),
      slot({ key: 'spell2', label: '2 环', level: 2, max: 4, value: 3, defaultMax: 2, override: 4 }),
      slot({ key: 'pact', label: '契约魔法', level: 2, pact: true, max: 2, value: 1, defaultMax: 2, override: 2 }),
    ])
    expect(edits).toEqual([
      { kind: 'set', path: 'system.spells.spell1.override', value: null },
      { kind: 'set', path: 'system.spells.spell1.value', value: 4 },
      { kind: 'set', path: 'system.spells.spell2.override', value: null },
      { kind: 'set', path: 'system.spells.spell2.value', value: 1 },
    ])
  })
  it('戏法 / 已会上限写职业标记；和默认一样写 null；非法退回', () => {
    expect(spellLimitEdits('cls', 'known', 6, 4, 5)).toEqual([{ kind: 'item', itemId: 'cls', path: 'flags.tavern-trpg.spellLimits.known', value: 5 }])
    expect(spellLimitEdits('cls', 'known', 5, 4, 4)).toEqual([{ kind: 'item', itemId: 'cls', path: 'flags.tavern-trpg.spellLimits.known', value: null }])
    expect(spellLimitEdits('cls', 'cantrips', 5, 4, -1)).toBeNull()
    expect(spellLimitEdits('cls', 'cantrips', 5, 4, '')).toBeNull()
  })
})
