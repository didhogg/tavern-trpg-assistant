import { describe, expect, it } from 'vitest'
import { COLUMNS, NAME_MIN_REM, columnsFor, gridOf } from '../../src/ui/person/table/spec'

// 背包各类物品的列：「时间」列在（驾驶员 12-06：背包里要看得到物品的动作）；列放不下时整张表左右滑，不收列、不挤名字（驾驶员 12-07）。
describe('背包列的登记与列模板', () => {
  const kinds = ['weapon', 'consumable', 'equipment', 'tool'] as const
  it.each(kinds)('%s 组列里有 时间 和 数量', (k) => {
    const cols = columnsFor('inventory', k)
    expect(cols).toContain('time')
    expect(cols).toContain('quantity')
  })
  it.each(kinds)('%s 组的列模板：名字一列 + 每个列一格 + 行按钮一格，最小宽度 = 名字最小宽 + 各列宽 + 按钮宽', (k) => {
    const cols = columnsFor('inventory', k)
    const { template, minRem } = gridOf(cols, 6, 0)
    expect(template.match(/[\d.]+rem/g)?.length).toBe(cols.length + 2)
    expect(minRem).toBeCloseTo(NAME_MIN_REM + cols.reduce((n, c) => n + COLUMNS[c].rem, 0) + 6)
  })
  it('组头要放法术位圆点时，名字列加宽，列不变', () => {
    const cols = columnsFor('spell', null)
    expect(gridOf(cols, 4, 10).minRem).toBeCloseTo(gridOf(cols, 4, 0).minRem + 10)
  })
})
