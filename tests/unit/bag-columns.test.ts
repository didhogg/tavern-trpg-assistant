import { describe, expect, it } from 'vitest'
import { COLUMNS, NAME_MAX_SHARE, NAME_MIN_REM, columnsFor, gridOf, tableRuler } from '../../src/ui/person/table/spec'

// 背包各类物品的列：「时间」列在（驾驶员 12-06：背包里要看得到物品的动作）；列放不下时整张表左右滑，不收列、不挤名字（驾驶员 12-07）。
describe('背包列的登记与列模板', () => {
  const kinds = ['weapon', 'consumable', 'equipment', 'tool'] as const
  it.each(kinds)('%s 组列里有 时间 和 数量', (k) => {
    const cols = columnsFor('inventory', k)
    expect(cols).toContain('time')
    expect(cols).toContain('quantity')
  })
  it.each(kinds)('%s 组的列模板：名字一格 + 每个列一格 + 空位一格 + 行按钮一格；其余宽度 = 各列宽 + 按钮宽', (k) => {
    const cols = columnsFor('inventory', k)
    const { template, fixedRem } = gridOf(cols, 6)
    expect(template.startsWith('var(--dt-name)')).toBe(true)
    expect(template.split(' ').length - template.match(/minmax\(0, 1fr\)/)!.length).toBeGreaterThan(cols.length)
    expect(fixedRem).toBeCloseTo(cols.reduce((n, c) => n + COLUMNS[c].rem, 0) + 6)
  })
  it('整张表一把尺子：名字列宽、表最小宽度只看最宽的那一组，列少的组不会让名字列变宽', () => {
    const wide = gridOf(columnsFor('inventory', 'weapon'), 8).fixedRem
    const narrow = gridOf(columnsFor('inventory', 'container'), 8).fixedRem
    expect(wide).toBeGreaterThan(narrow)
    const both = tableRuler([{ fixedRem: wide, extraRem: 0 }, { fixedRem: narrow, extraRem: 0 }])
    const onlyWide = tableRuler([{ fixedRem: wide, extraRem: 0 }])
    expect(both).toEqual(onlyWide)
    expect(both['--dt-name']).toContain(`${wide}rem`)
  })
  it('两头钉住有预算：名字列最小宽度不超过窗口的一定比例，组头要放法术位圆点时只加宽名字最小值', () => {
    const plain = tableRuler([{ fixedRem: 20, extraRem: 0 }])
    const pips = tableRuler([{ fixedRem: 20, extraRem: 10 }])
    expect(plain['--dt-name-min']).toBe(`min(${NAME_MIN_REM}rem, ${NAME_MAX_SHARE}cqw)`)
    expect(pips['--dt-name-min']).toBe(`min(${NAME_MIN_REM + 10}rem, ${NAME_MAX_SHARE}cqw)`)
  })
})
