import { describe, expect, it } from 'vitest'
import { columnsFor, hiddenColumns } from '../../src/ui/person/table/spec'

// 背包各类物品的列：宽时「时间」列在（驾驶员 12-06：背包里要看得到物品的动作）；窄时先收次要列，数量最后收。
describe('背包列的登记与收列', () => {
  const kinds = ['weapon', 'consumable', 'equipment', 'tool'] as const
  it.each(kinds)('宽屏：%s 组列里有 时间', (k) => {
    const cols = columnsFor('inventory', k)
    expect(cols.sorted).toContain('time')
    expect(hiddenColumns(2000, 16, cols, 4).size).toBe(0)
  })
  it.each(kinds)('窄屏：%s 组先收 时间 再收 数量，数量最后', (k) => {
    const cols = columnsFor('inventory', k)
    const order = cols.dropOrder
    expect(order.indexOf('time')).toBeLessThan(order.indexOf('quantity'))
    expect(order[order.length - 1]).toBe('quantity')
    const hidden = hiddenColumns(300, 16, cols, 4)
    expect(hidden.has('quantity')).toBe(false)
  })
})
