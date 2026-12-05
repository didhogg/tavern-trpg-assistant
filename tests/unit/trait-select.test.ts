// 特质勾选页的组勾选状态：全勾 / 部分 / 清空 / 恢复的点击循环、整类与逐项互相转换。
import { describe, expect, it } from 'vitest'
import { applyStep, buildIndex, countOn, isOn, nextStep, setOn, triState, type SelRow } from '../../src/ui/person/trait-select'

const armor: SelRow[] = [
  { key: 'armor:lgt', selectable: true },
  { key: 'armor:lgt:padded', parent: 'armor:lgt', selectable: true },
  { key: 'armor:lgt:leather', parent: 'armor:lgt', selectable: true },
  { key: 'armor:lgt:studded', parent: 'armor:lgt', selectable: true },
  { key: 'armor:med', selectable: true },
  { key: 'armor:med:hide', parent: 'armor:med', selectable: true },
  { key: 'armor:med:chain', parent: 'armor:med', selectable: true },
]
const idx = buildIndex(armor)
const lgt = ['armor:lgt']
const set = (...keys: string[]): Set<string> => new Set(keys)

describe('三态', () => {
  it('整类选着 = 全勾；子项也算选中', () => {
    expect(triState(idx, set('armor:lgt'), lgt)).toBe('all')
    expect(isOn(idx, set('armor:lgt'), 'armor:lgt:padded')).toBe(true)
  })
  it('只选一部分 = 部分；什么都没选 = 空', () => {
    expect(triState(idx, set('armor:lgt:padded'), lgt)).toBe('some')
    expect(triState(idx, set(), lgt)).toBe('none')
    expect(countOn(idx, set('armor:lgt:padded'), lgt)).toEqual({ on: 1, total: 3 })
  })
  it('逐项全勾 = 全勾', () => {
    expect(triState(idx, set('armor:lgt:padded', 'armor:lgt:leather', 'armor:lgt:studded'), lgt)).toBe('all')
  })
})

describe('逐项改', () => {
  it('勾满同一类别的所有项，自动收成类别一个键', () => {
    let s = set()
    for (const key of ['armor:lgt:padded', 'armor:lgt:leather', 'armor:lgt:studded']) s = setOn(idx, s, key, true)
    expect([...s]).toEqual(['armor:lgt'])
  })
  it('整类选着时取消一项：展开成逐项，去掉这一项', () => {
    const s = setOn(idx, set('armor:lgt'), 'armor:lgt:leather', false)
    expect([...s].sort()).toEqual(['armor:lgt:padded', 'armor:lgt:studded'])
    expect(triState(idx, s, lgt)).toBe('some')
  })
  it('不改原来的集合', () => {
    const before = set('armor:lgt')
    setOn(idx, before, 'armor:lgt:leather', false)
    expect([...before]).toEqual(['armor:lgt'])
  })
})

describe('点组复选框的循环（打开时选了 1 项）', () => {
  const original = set('armor:lgt:padded')
  it('打开时是部分：第 1 下全勾 → 逐项改成部分 → 第 2 下清空 → 第 3 下恢复 → 第 4 下全勾', () => {
    let s = new Set(original)
    expect(nextStep(idx, s, original, lgt)).toBe('all')
    s = applyStep(idx, s, original, lgt, 'all')
    expect(triState(idx, s, lgt)).toBe('all')
    s = setOn(idx, s, 'armor:lgt:studded', false)
    expect(triState(idx, s, lgt)).toBe('some')
    expect(nextStep(idx, s, original, lgt)).toBe('none')
    s = applyStep(idx, s, original, lgt, 'none')
    expect(triState(idx, s, lgt)).toBe('none')
    expect(nextStep(idx, s, original, lgt)).toBe('restore')
    s = applyStep(idx, s, original, lgt, 'restore')
    expect([...s]).toEqual(['armor:lgt:padded'])
    expect(nextStep(idx, s, original, lgt)).toBe('all')
  })
  it('打开时什么都没选：清空后再点是全勾，不是恢复', () => {
    expect(nextStep(idx, set(), set(), lgt)).toBe('all')
  })
  it('只恢复这一组，别的组的选择不动', () => {
    const s = applyStep(idx, set('armor:med'), set('armor:lgt:padded'), lgt, 'restore')
    expect([...s].sort()).toEqual(['armor:lgt:padded', 'armor:med'])
  })
  it('打开时整类全勾：第 1 下清空，第 2 下恢复成整类', () => {
    const all = set('armor:lgt')
    expect(nextStep(idx, all, all, lgt)).toBe('none')
    const cleared = applyStep(idx, all, all, lgt, 'none')
    expect(nextStep(idx, cleared, all, lgt)).toBe('restore')
    expect([...applyStep(idx, cleared, all, lgt, 'restore')]).toEqual(['armor:lgt'])
  })
})

describe('没有类别的列表和「所有…」', () => {
  const flat = buildIndex([
    { key: 'di:ALL', selectable: true },
    { key: 'di:fire', selectable: true },
    { key: 'di:cold', selectable: true },
  ])
  const roots = ['di:fire', 'di:cold']
  it('flat 组：全勾 / 清空', () => {
    const all = applyStep(flat, new Set(), new Set(), roots, 'all')
    expect([...all].sort()).toEqual(['di:cold', 'di:fire'])
    expect(triState(flat, all, roots)).toBe('all')
    expect(triState(flat, applyStep(flat, all, new Set(), roots, 'none'), roots)).toBe('none')
  })
  it('「所有…」选着时，每一项都算选中', () => {
    expect(isOn(flat, new Set(['di:ALL']), 'di:fire')).toBe(true)
    expect(triState(flat, new Set(['di:ALL']), roots)).toBe('all')
  })
})

describe('多层', () => {
  const lang = buildIndex([
    { key: 'languages:exotic', selectable: true },
    { key: 'languages:exotic:abyssal', parent: 'languages:exotic', selectable: true },
    { key: 'languages:exotic:giant', parent: 'languages:exotic', selectable: true },
    { key: 'languages:exotic:sub', parent: 'languages:exotic', selectable: true },
    { key: 'languages:exotic:sub:a', parent: 'languages:exotic:sub', selectable: true },
    { key: 'languages:exotic:sub:b', parent: 'languages:exotic:sub', selectable: true },
  ])
  it('整组选着时取消深层一项：展开到最底层逐项', () => {
    const s = setOn(lang, new Set(['languages:exotic']), 'languages:exotic:sub:a', false)
    expect([...s].sort()).toEqual(['languages:exotic:abyssal', 'languages:exotic:giant', 'languages:exotic:sub:b'])
  })
  it('中间一层勾满后收成中间那一层', () => {
    let s = new Set<string>()
    s = setOn(lang, s, 'languages:exotic:sub:a', true)
    s = setOn(lang, s, 'languages:exotic:sub:b', true)
    expect([...s]).toEqual(['languages:exotic:sub'])
  })
})
