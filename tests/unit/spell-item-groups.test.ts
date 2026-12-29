/* eslint-disable @typescript-eslint/no-explicit-any -- 人物页读数替身 */
import { describe, expect, it } from 'vitest'
import { spellItemGroups } from '../../src/ui/person/table/spell-item-groups'
import { withSections, type DocGroup, type DocRow } from '../../src/ui/person/table/rows'

const row = (id: string, name: string, level: number, linked: any, extra: Record<string, unknown> = {}): DocRow => ({
  id, name, subtitle: '', type: 'spell', item: { id, type: 'spell', system: { level, ...(extra.system ?? {}) }, sort: extra.sort ?? 0, flags: extra.flags ?? {} },
  labels: {}, ctx: { linked }, children: [], ...extra,
})
const sheet = (items: any[], ctx: Record<string, any> = {}): any => ({ items, view: { base: { itemContext: ctx }, parts: {} } })

describe('法术页按物品分组（§6）', () => {
  it('拆开额外法术组：每件来源一组，标题是来源显示名，slot 清空、没有法术位齿轮和＋', () => {
    const groups: DocGroup[] = [
      { key: 'spell1', label: '1 环', type: 'spell', slot: 'spell1', pips: [], usesSlots: true, rows: [row('normal', '魔法飞弹', 1, null)], dataset: { level: 1 } },
      { key: 'item', label: '额外法术', type: 'spell', slot: 'item', pips: [], usesSlots: false, rows: [
        row('fireball', '火球术', 3, { itemId: 'staff1', name: '火焰法杖', type: 'weapon', ready: true, shared: true, uses: null, recovery: ['黎明'] }),
        row('burn', '燃烧之手', 1, { itemId: 'staff1', name: '火焰法杖', type: 'weapon', ready: true, shared: true, uses: null, recovery: ['黎明'] }),
        row('invis', '隐形术', 2, { itemId: 'ring1', name: '某戒指', type: 'ring', ready: true, shared: false, uses: { value: 1, max: 1 }, recovery: ['黎明'] }),
        row('jump', '跳跃术', 1, { itemId: 'ring1', name: '某戒指', type: 'ring', ready: true, shared: false, uses: { value: 2, max: 3 }, recovery: [] }),
      ], dataset: { method: 'item', level: 1 } },
    ]
    const s = sheet([{ id: 'staff1', type: 'weapon', sort: 200 }, { id: 'ring1', type: 'ring', sort: 100 }], { staff1: { uses: { value: 3, max: 10 } } })
    const out = spellItemGroups(groups, s)
    expect(out.map((g) => [g.key, g.label, g.slot, g.usesSlots])).toEqual([
      ['spell1', '1 环', 'spell1', true],
      ['item:ring1', '某戒指', null, false],
      ['item:staff1', '火焰法杖', null, false],
    ])
    expect(out.some((g) => g.label === '额外法术')).toBe(false)
    const staff = out.find((g) => g.key === 'item:staff1')!
    expect(staff.rows.map((r) => r.id)).toEqual(['burn', 'fireball'])
    expect(staff.source).toEqual({ itemId: 'staff1', name: '火焰法杖', type: 'weapon', uses: { value: 3, max: 10 } })
    const ring = out.find((g) => g.key === 'item:ring1')!
    expect(ring.rows.map((r) => r.id)).toEqual(['jump', 'invis'])
    expect(ring.source).toEqual({ itemId: 'ring1', name: '某戒指', type: 'ring', uses: null })
  })

  it('不出现（ready 为假）的行整组没了；没行不出现', () => {
    const groups: DocGroup[] = [{ key: 'item', label: '额外法术', type: 'spell', slot: 'item', pips: [], usesSlots: false, dataset: { method: 'item' }, rows: [
      row('a', '火球术', 3, { itemId: 'staffX', name: '卸下的法杖', type: 'weapon', ready: false, shared: true, uses: null, recovery: [] }),
    ] }]
    expect(spellItemGroups(groups, sheet([{ id: 'staffX', sort: 1 }]))).toEqual([])
  })

  it('两根同名法杖是两组，各管各的 sort 和点', () => {
    const groups: DocGroup[] = [{ key: 'item', label: '额外法术', type: 'spell', slot: 'item', pips: [], usesSlots: false, dataset: { method: 'item' }, rows: [
      row('f1', '火球术', 3, { itemId: 'staffA', name: '火焰法杖', type: 'weapon', ready: true, shared: true, uses: null, recovery: [] }),
      row('f2', '火球术', 3, { itemId: 'staffB', name: '火焰法杖', type: 'weapon', ready: true, shared: true, uses: null, recovery: [] }),
    ] }]
    const out = spellItemGroups(groups, sheet([{ id: 'staffA', sort: 200 }, { id: 'staffB', sort: 100 }], { staffA: { uses: { value: 10, max: 10 } }, staffB: { uses: { value: 2, max: 10 } } }))
    expect(out.map((g) => [g.key, g.source?.uses])).toEqual([['item:staffB', { value: 2, max: 10 }], ['item:staffA', { value: 10, max: 10 }]])
    expect(out[0]!.rows.map((r) => r.id)).toEqual(['f2'])
    expect(out[1]!.rows.map((r) => r.id)).toEqual(['f1'])
  })

  it('放进自定义分组的附带法术仍待在自定义分组（withSections 之后），行里的 linked 留着', () => {
    const groups: DocGroup[] = [{ key: 'item', label: '额外法术', type: 'spell', slot: 'item', pips: [], usesSlots: false, dataset: { method: 'item' }, rows: [
      row('f1', '火球术', 3, { itemId: 'staffA', name: '火焰法杖', type: 'weapon', ready: true, shared: true, uses: null, recovery: [] }, { flags: { 'tavern-trpg': { section: '自定义组' } } }),
    ] }]
    const out = withSections(spellItemGroups(groups, sheet([{ id: 'staffA', sort: 1 }], { staffA: { uses: { value: 5, max: 10 } } })))
    expect(out.map((g) => [g.key, g.label])).toEqual([['custom:自定义组', '自定义组']])
    expect(out[0]!.rows[0]!.ctx.linked.shared).toBe(true)
  })
})
