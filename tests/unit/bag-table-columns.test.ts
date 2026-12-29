import { describe, expect, it } from 'vitest'
import { columnsFor, columnsForGroup } from '../../src/ui/person/table/spec'
import { attachInventoryColumns, visibleInventoryColumns } from '../../src/ui/person/table/bag-columns'
import { refine, type DocGroup, type DocRow } from '../../src/ui/person/table/rows'

// 第 4 批第 1 步：背包一组的栏只看组里装的是哪几类东西（登记只在 spec.ts 的 PARTITIONS）。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方物品数据没有类型声明 */
const row = (id: string, type: string, system: any = {}, extra: any = {}): DocRow => ({
  id, name: id, type, subtitle: '', labels: extra.labels ?? {}, ctx: extra.ctx ?? {},
  item: { id, name: id, type, system: { quantity: 1, identified: true, ...system } }, children: [],
})
const group = (key: string, type: string | null, rows: DocRow[]): DocGroup => ({ key, label: key, type, slot: null, pips: [], usesSlots: false, rows, dataset: {} })

describe('背包各种分组的栏规则', () => {
  it('单类就是那一类的登记栏', () => {
    expect(columnsForGroup('inventory', ['weapon'])).toEqual(columnsFor('inventory', 'weapon'))
    expect(columnsForGroup('inventory', ['equipment'])).toEqual(columnsFor('inventory', 'equipment'))
    expect(columnsForGroup('inventory', ['consumable'])).toEqual(columnsFor('inventory', 'consumable'))
    expect(columnsForGroup('inventory', ['tool'])).toEqual(columnsFor('inventory', 'default'))
    expect(columnsForGroup('inventory', ['loot'])).toEqual(columnsFor('inventory', 'loot'))
    expect(columnsForGroup('inventory', ['container'])).toEqual(columnsFor('inventory', 'container'))
    expect(columnsForGroup('inventory', [])).toEqual(columnsFor('inventory', null))
  })

  it('混合组取并集，顺序固定为武器那一排；次数只占一栏；容器容量不单开一栏', () => {
    expect(columnsForGroup('inventory', ['loot', 'weapon', 'equipment'])).toEqual(['charges', 'time', 'roll', 'formula', 'price', 'quantity', 'weight'])
    expect(columnsForGroup('inventory', ['container', 'weapon', 'loot'])).toEqual(['charges', 'time', 'roll', 'formula', 'price', 'quantity', 'weight'])
    expect(columnsForGroup('inventory', ['loot', 'container'])).toEqual(['price', 'quantity', 'weight'])
    // 没武器时仍按同一排的顺序：次数（uses）在拍，价格、数量、重量在后
    expect(columnsForGroup('inventory', ['loot', 'equipment'])).toEqual(['uses', 'time', 'price', 'quantity', 'weight'])
    // 同类重复不重复列
    expect(columnsForGroup('inventory', ['equipment', 'tool'])).toEqual(columnsFor('inventory', 'equipment'))
  })

  it('整组都空的栏不显示；数量、重量一直在；未鉴定不靠栏名泄露次数和公式', () => {
    const rings = [
      row('r1', 'equipment', { rarities: ['uncommon'], type: { value: 'ring' } }),
      row('r2', 'equipment', { type: { value: 'ring' } }),
      row('r3', 'equipment', { type: { value: 'ring' } }),
    ]
    expect(visibleInventoryColumns(rings)).toEqual(['quantity', 'weight'])
    const sword = row('s', 'weapon', { uses: { max: 3, spent: 1 } }, {
      labels: { activation: '动作', damages: [{ formula: '1d8' }] },
      ctx: { uses: { hasUses: true, max: 3, value: 2 }, toHit: 5 },
    })
    expect(visibleInventoryColumns([sword])).toEqual(['charges', 'time', 'roll', 'formula', 'quantity', 'weight'])
    const hidden = row('h', 'weapon', { identified: false, uses: { max: 3, spent: 1 }, price: { value: 50, denomination: 'gp' } }, {
      labels: { activation: '动作', damages: [{ formula: '1d8' }] },
      ctx: { uses: { hasUses: true, max: 3, value: 2 }, toHit: 5 },
    })
    expect(visibleInventoryColumns([hidden])).toEqual(['time', 'quantity', 'weight'])
    const identified = row('i', 'weapon', { uses: { max: 3, spent: 1 }, price: { value: 50, denomination: 'gp' } }, {
      labels: { activation: '动作', damages: [{ formula: '1d8' }] },
      ctx: { uses: { hasUses: true, max: 3, value: 2 }, toHit: 5 },
    })
    expect(visibleInventoryColumns([identified])).toEqual(['charges', 'time', 'roll', 'formula', 'price', 'quantity', 'weight'])
  })

  it('搜索、筛选只动行不动栏：栏挂在分组上，refine 后不变', () => {
    const weapon = row('w', 'weapon', { uses: { max: 3, spent: 1 } }, { labels: { activation: '动作', damages: [{ formula: '1d8' }] }, ctx: { uses: { hasUses: true, max: 3, value: 2 }, toHit: 4 } })
    const ring = row('r', 'equipment', { type: { value: 'ring' } })
    const attached = attachInventoryColumns([group('all', null, [weapon, ring])])
    expect(attached[0]!.columns).toEqual(['charges', 'time', 'roll', 'formula', 'quantity', 'weight'])
    const searched = refine(attached, 'r', 'm')
    expect(searched[0]!.columns).toEqual(attached[0]!.columns)
    const onlyRing = attachInventoryColumns([group('g', null, [ring])])
    expect(onlyRing[0]!.columns).toEqual(['quantity', 'weight'])
    const filtered = refine(attached, '', 'm', new Set(['r']))
    expect(filtered[0]!.columns).toEqual(attached[0]!.columns)
  })

  it('别的四页 columnsFor 结果一点不变', () => {
    expect(columnsFor('action', 'default')).toEqual(['charges', 'roll', 'formula', 'range', 'target', 'time'])
    expect(columnsFor('feature', 'default')).toEqual(['uses', 'time', 'recovery', 'featureSource'])
    expect(columnsFor('spell', 'default')).toEqual(['uses', 'components', 'school', 'time', 'target', 'range', 'roll'])
    expect(columnsFor('effect', 'default')).toEqual(['source', 'duration'])
    expect(columnsForGroup('action', ['weapon'])).toEqual(columnsFor('action', null))
    expect(columnsForGroup('effect', ['container'])).toEqual(columnsFor('effect', null))
  })
})
