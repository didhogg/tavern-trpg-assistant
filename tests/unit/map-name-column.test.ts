import { describe, expect, it } from 'vitest'
import { guessNameColumn } from '../../src/core/map/sources/readers/name-column'

describe('没写明哪一列是名称：照 QGIS 的候选次序', () => {
  it('整名相同优先，再看包含；带类型、分类字样的不算；猜不中就不给', () => {
    expect(guessNameColumn(['id', 'type', 'Name', 'buildingType'])).toBe('Name')
    expect(guessNameColumn(['id', 'label', 'title'])).toBe('title')
    expect(guessNameColumn(['id', 'place_name'])).toBe('place_name')
    expect(guessNameColumn(['id', 'typename', 'categoryName'])).toBeNull()
    expect(guessNameColumn(['categoryId', 'popup', 'id'])).toBeNull()
  })
})
