// 作者没写明分类列时认不认得出（readers/category-column.ts）。夹具按常见写法手写，不取自样本。
import { describe, expect, it } from 'vitest'
import { guessCategoryColumn } from '../../src/core/map/sources/readers/category-column'

const many = (n: number, make: (i: number) => Record<string, unknown>) => Array.from({ length: n }, (_, i) => make(i))
describe('分类列', () => {
  it('线、面、点混在一层：每个都写了、来回就几种的那一列；只有一部分对象才有的列不算', () => {
    expect(guessCategoryColumn(many(30, (i) => ({ id: i, type: ['wall', 'house', 'field'][i % 3], ...(i % 3 === 1 ? { houseType: ['shop', 'inn'][i % 2] } : {}) })))).toBe('type')
  })
  it('列名写法不同也认：building_type、LandClass、group；中间碰巧有这几个字母的不算（location 里的 cat）', () => {
    expect(guessCategoryColumn(many(12, (i) => ({ building_type: i % 2 ? 'a' : 'b' })))).toBe('building_type')
    expect(guessCategoryColumn(many(12, (i) => ({ LandClass: i % 2 ? 'a' : 'b' })))).toBe('LandClass')
    expect(guessCategoryColumn(many(12, (i) => ({ group: i % 2 ? 'a' : 'b' })))).toBe('group')
    expect(guessCategoryColumn(many(12, (i) => ({ location: i % 2 ? 'a' : 'b' })))).toBeNull()
  })
  it('不像分类的不认：几乎每个都不一样、只有一种、是网址、是数字、有的没写、就是名称列', () => {
    expect(guessCategoryColumn(many(10, (i) => ({ type: `t${i}` })))).toBeNull()
    expect(guessCategoryColumn(many(200, (i) => ({ type: `t${i % 90}` })))).toBeNull()
    expect(guessCategoryColumn(many(10, () => ({ type: 'same' })))).toBeNull()
    expect(guessCategoryColumn(many(10, (i) => ({ type: `https://x.org/${i % 2}` })))).toBeNull()
    expect(guessCategoryColumn(many(10, (i) => ({ type: i % 2 })))).toBeNull()
    expect(guessCategoryColumn(many(10, (i) => (i ? { type: i % 2 ? 'a' : 'b' } : { type: '' })))).toBeNull()
    expect(guessCategoryColumn(many(10, (i) => ({ type: i % 2 ? 'a' : 'b' })), 'type')).toBeNull()
  })
})
