import { describe, expect, it } from 'vitest'
import { flattenFields, guessNameColumn, guessedNaming, withNestedName } from '../../src/core/map/sources/readers/name-column'

describe('没写明哪一列是名称：照 QGIS 的候选次序', () => {
  it('整名相同优先，再看包含；带类型、分类字样的不算；猜不中就不给', () => {
    expect(guessNameColumn(['id', 'type', 'Name', 'buildingType'])).toBe('Name')
    expect(guessNameColumn(['id', 'label', 'title'])).toBe('title')
    expect(guessNameColumn(['id', 'place_name'])).toBe('place_name')
    expect(guessNameColumn(['id', 'typename', 'categoryName'])).toBeNull()
    expect(guessNameColumn(['categoryId', 'popup', 'id'])).toBeNull()
  })
  it('候选词一个个试：前一个词的「包含」排在后一个词的「整名」前面', () => {
    expect(guessNameColumn(['street', 'title', 'shop_name'])).toBe('shop_name')
  })
  it('嵌套字段按 GDAL 的写法展平后再认；显示时补上那一列，原来的字段不动', () => {
    const rows = [{ id: 1, popup: { title: '酒馆', tags: ['a'] } }]
    const f = flattenFields(rows)
    expect(f.fields).toEqual(['id', 'popup_title', 'popup_tags'])
    const { naming } = guessedNaming(f.fields, f.nested)
    expect(naming).toEqual({ field: 'popup_title', by: 'reader', path: ['popup', 'title'] })
    expect(withNestedName(naming, rows[0]!)).toEqual({ ...rows[0], popup_title: '酒馆' })
  })
})
