// 资料棋子的筛选和排序（P8-6A §8.6）。
import { describe, expect, it } from 'vitest'
import { emptyFilter, facetValues, filterCount, filterRows, sortRows, type FilterRow } from '../../src/core/map/entry-filter'
import { systemTokens } from '../../src/rules/system-modules'

const spec = systemTokens('dnd5e')!
const item = (name: string, cr: string | undefined, size: string, type: unknown, source = 'MM'): FilterRow => {
  const raw = { name, ...(cr ? { cr } : {}), size: [size], type, source }
  return {
    name,
    facets: Object.fromEntries(spec.facets.map((f) => [f.id, f.id === 'source' ? [source] : f.values(raw)])),
    keys: Object.fromEntries(spec.sorts.map((x) => [x.id, x.id === 'source' ? source : x.key?.(raw) ?? null])),
  }
}
const rows = [item('乙', '1/2', 'M', 'humanoid'), item('丙', '10', 'H', { type: 'dragon' }), item('甲', '1/8', 'S', { type: { choose: ['beast', 'fey'] } }, 'LMoP'), item('丁', undefined, 'L', 'beast')]
const names = (l: FilterRow[]) => l.map((r) => r.name)

describe('排序', () => {
  it('挑战等级按数值，没有的排最后，反过来也排最后', () => {
    expect(names(sortRows(rows, 'cr', false))).toEqual(['甲', '乙', '丙', '丁'])
    expect(names(sortRows(rows, 'cr', true))).toEqual(['丙', '乙', '甲', '丁'])
  })
  it('体型按大小', () => { expect(names(sortRows(rows, 'size', false))).toEqual(['甲', '乙', '丁', '丙']) })
})
describe('筛选', () => {
  it('同一项多选满足一个就行，不同项都要满足', () => {
    expect(names(filterRows(rows, { picked: { type: ['beast', 'dragon'] }, ranges: {} }))).toEqual(['丙', '甲', '丁'])
    expect(names(filterRows(rows, { picked: { type: ['beast', 'dragon'], source: ['LMoP'] }, ranges: {} }))).toEqual(['甲'])
  })
  it('范围：没有挑战等级的不算', () => {
    expect(names(filterRows(rows, { picked: {}, ranges: { cr: { from: 0.5, to: null } } }))).toEqual(['乙', '丙'])
  })
  it('计数、清空、选项只列有的', () => {
    expect(filterCount(emptyFilter())).toBe(0)
    expect(filterCount({ picked: { type: ['beast'], size: [] }, ranges: { cr: { from: null, to: 1 } } })).toBe(2)
    expect(facetValues(rows, 'size').sort()).toEqual(['H', 'L', 'M', 'S'])
  })
})
