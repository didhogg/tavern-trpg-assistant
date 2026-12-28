import { expect, it } from 'vitest'
import { installItemPropertyTemplates } from '../../src/library/item-property-template'

it('登记时只解码物品属性模板，不改原件或其他文字，也不重复包裹', () => {
  const received: unknown[] = []
  const item = { _addProperty(this: unknown, ent: unknown) { expect(this).toBe(item); received.push(ent) } }
  const renderer = { item }
  installItemPropertyTemplates(renderer)
  const installed = item._addProperty
  installItemPropertyTemplates(renderer)
  expect(item._addProperty).toBe(installed)

  const thrown = Object.freeze({ template: String.raw`{{prop_name_lower}} ({{item.range}}\xa0尺)`, entries: [String.raw`说明 \xa0`] })
  const ammo = Object.freeze({ template: String.raw`ammunition (range {{item.range}}\xa0ft.)` })
  const plain = Object.freeze({ template: 'ordinary text', name: String.raw`名字 \xa0` })
  for (const ent of [thrown, ammo, plain]) item._addProperty(ent)

  expect(received).toEqual([
    { template: '{{prop_name_lower}} ({{item.range}}\u00a0尺)', entries: thrown.entries },
    { template: 'ammunition (range {{item.range}}\u00a0ft.)' }, plain,
  ])
  expect(received[2]).toBe(plain)
  expect(thrown.template).toContain(String.raw`\xa0`)
  expect(ammo.template).toContain(String.raw`\xa0`)
})
