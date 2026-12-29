import { describe, expect, it } from 'vitest'
import { docGroups, flatRows, type DocRow } from '../../src/ui/person/table/rows'
import { attachInventoryColumns } from '../../src/ui/person/table/bag-columns'
import {
  bagGroupingOptions, inventoryContainerGroups, inventorySubtypeGroups, inventoryTypeGroups,
} from '../../src/ui/person/table/bag-groups'
import { foldAll, isGroupFolded, isSubFolded, revealMatches, subFoldKey, toggleFold, visibleSubgroups } from '../../src/ui/person/table/bag-fold'
import { toggleSelected } from '../../src/ui/person/table/bag-select'
import { readBagPrefs, writeBagPrefs } from '../../src/ui/person/table/bag-prefs'

// 第 4 批第 2 步：按细分类两层（大类 → 细分类）、按容器（随身 + 最外层容器）、本机记忆、折叠 / 全选 / 筛选展开。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方物品数据没有类型声明 */
function makeSheet(items: any[], extra: { sections?: any[]; containers?: any[]; itemContext?: Record<string, any> } = {}) {
  const itemContext: Record<string, any> = {}
  for (const it of items) {
    itemContext[it.id] = {
      subtitle: it.system?.type?.label ? `${it.system.type.label} · 动作` : '',
      groups: { type: it.type },
      uses: it.ctx?.uses ?? {}, toHit: it.ctx?.toHit ?? null, save: it.ctx?.save ?? {},
      capacity: it.type === 'container' ? { value: 0, max: 100, maxLabel: '100', units: '磅', pct: 0 } : undefined,
      ...(it.ctx ?? {}),
      ...(extra.itemContext?.[it.id] ?? {}),
    }
  }
  const byType = new Map<string, any[]>()
  for (const it of items) {
    if (it.system?.container && items.some((x) => x.id === it.system.container)) continue
    if (!byType.has(it.type)) byType.set(it.type, [])
    byType.get(it.type)!.push({ id: it.id, name: it.name, labels: it.labels ?? {} })
  }
  const ORDER = ['weapon', 'equipment', 'consumable', 'tool', 'loot', 'container']
  const LABELS: Record<string, string> = { weapon: '武器', equipment: '装备', consumable: '消耗品', tool: '工具', loot: '战利品', container: '容器' }
  const sections = extra.sections ?? ORDER.filter((t) => byType.has(t)).map((t, i) => ({ label: LABELS[t]!, order: i, groups: { type: t }, items: byType.get(t)!, dataset: {} }))
  const containers = extra.containers ?? items.filter((i) => i.type === 'container').map((c) => ({ id: c.id, name: c.name, labels: c.labels ?? {} }))
  return {
    name: '测试人物', items,
    view: { base: { itemContext, isNPC: false }, parts: { inventory: { sections, containers, listControls: { label: '搜', sorting: [{ key: 'm', label: '手动' }, { key: 'a', label: '名字' }], grouping: [{ key: 'type', label: '按类型' }, { key: 'contents', label: '不分组' }], filters: [] } } } },
  } as any
}
const mk = (id: string, type: string, system: any = {}, extra: any = {}) => ({
  id, name: extra.name ?? id, type, sort: extra.sort ?? 0,
  system: { quantity: 1, identified: true, weight: { value: 1, units: 'lb' }, ...system },
  labels: extra.labels ?? {}, flags: extra.flags ?? {}, ctx: extra.ctx ?? {},
})
const idsOf = (rows: DocRow[]): string[] => flatRows(rows).map((r) => r.id).sort()

describe('按细分类两层', () => {
  const items = [
    mk('w1', 'weapon', {}, { labels: { activation: '动作' } }),
    mk('e-ring', 'equipment', { type: { value: 'ring', label: '戒指' } }),
    mk('e-wand', 'equipment', { type: { value: 'wand', label: '魔杖' } }, { ctx: { uses: { max: 3, value: 2, hasUses: true } } }),
    mk('e-cloak', 'equipment', {}),
    mk('l1', 'loot', { type: { value: 'gem', label: '宝石' } }),
    mk('bag', 'container'),
  ]
  const sheet = makeSheet(items)

  it('外层大类顺序、件数和按类型一样，件数相加对得上；细分类嵌在里面，容器不加这一层', () => {
    const byType = inventoryTypeGroups(sheet)
    const base = docGroups(sheet, 'inventory', 'type')
    const sub = inventorySubtypeGroups(sheet)
    expect(sub.map((g) => [g.key, g.label, g.type, g.rows.length])).toEqual(byType.map((g) => [g.key, g.label, g.type, g.rows.length]))
    expect(sub.map((g) => g.label)).toEqual(base.map((g) => g.label))
    for (const g of sub) {
      const sum = (g.subgroups ?? []).reduce((n, s) => n + s.rows.length, 0)
      if (g.subgroups) expect(sum).toBe(g.rows.length)
      if (g.type === 'container') expect(g.subgroups).toBeUndefined()
    }
    expect(sub.map((g) => idsOf(g.rows)).flat().sort()).toEqual(items.map((i) => i.id).sort())
  })

  it('只有一种细分类照样写出这一层；没有细分类归「其他」排最后', () => {
    const sub = inventorySubtypeGroups(sheet)
    const equip = sub.find((g) => g.type === 'equipment')!
    expect(equip.subgroups!.map((s) => s.label)).toEqual(['戒指', '魔杖', '其他'])
    expect(equip.subgroups!.at(-1)!.other).toBe(true)
    expect(equip.subgroups!.at(-1)!.rows.map((r) => r.id)).toEqual(['e-cloak'])
    const loot = sub.find((g) => g.type === 'loot')!
    expect(loot.subgroups).toHaveLength(1)
    expect(loot.subgroups![0]!.label).toBe('宝石')
    const weapon = sub.find((g) => g.type === 'weapon')!
    expect(weapon.subgroups).toBeUndefined() // 整类都没有细分类：不写孤零零的「其他」，东西一件不少
    expect(weapon.rows.map((r) => r.id)).toEqual(['w1'])
  })

  it('收起、展开、筛选展开：大类和细分类各自能收，全部展开/收起两层一起', () => {
    const sub = inventorySubtypeGroups(sheet)
    const equip = sub.find((g) => g.type === 'equipment')!
    const ringKey = subFoldKey(equip.key, equip.subgroups![0]!.key)
    let st = foldAll(sub, false)
    expect(isGroupFolded(st, equip.key)).toBe(true)
    expect(isSubFolded(st, ringKey)).toBe(true)
    expect(visibleSubgroups(equip, st).length).toBe(0)
    // 只点开大类：细分类还收着
    st = toggleFold(st, 'groups', equip.key)
    expect(isGroupFolded(st, equip.key)).toBe(false)
    expect(isSubFolded(st, ringKey)).toBe(true)
    // 再点开戒指细分类
    st = toggleFold(st, 'subs', ringKey)
    expect(visibleSubgroups(equip, st).map((s) => s.label)).toEqual(['戒指'])
    // 筛选命中：所在的大类和细分类自动展开
    const hidden = foldAll(sub, false)
    const shown = revealMatches(sub, hidden)
    expect(isGroupFolded(shown, equip.key)).toBe(false)
    expect(isSubFolded(shown, ringKey)).toBe(false)
    expect(visibleSubgroups(equip, shown).map((s) => s.label)).toEqual(['戒指', '魔杖', '其他'])
    expect(isGroupFolded(foldAll(sub, true), equip.key)).toBe(false)
    // 容器外壳也自动展开（fold.boxes = 展开着的容器）
    const withBox = revealMatches([{ ...sub[0]!, rows: sub[0]!.rows.map((r) => r.children.length ? r : { ...r, children: [{ ...r, id: 'child', children: [] }] }) }], { groups: new Set(), subs: new Set(), boxes: new Set() })
    expect(withBox.boxes.has('w1')).toBe(true)
  })

  it('细分类全选：没全选就全勾上，再点一次全取消', () => {
    const sub = inventorySubtypeGroups(sheet)
    const equip = sub.find((g) => g.type === 'equipment')!
    const ring = equip.subgroups![0]!
    const ringIds = flatRows(ring.rows).map((r) => r.id)
    const once = toggleSelected(new Set<string>(['w1']), ringIds)
    expect([...once].sort()).toEqual(['e-ring', 'w1'])
    const twice = toggleSelected(once, ringIds)
    expect([...twice]).toEqual(['w1'])
  })
})

describe('按容器分组', () => {
  it('先随身，再每个最外层容器一组；套在里面的缩进；孤儿回随身；每件只出现一次', () => {
    const items = [
      mk('sword', 'weapon'),
      mk('bag', 'container'),
      mk('pouch', 'container', { container: 'bag' }),
      mk('gem', 'loot', { container: 'bag', price: { value: 50, denomination: 'gp' } }),
      mk('coin', 'loot', { container: 'pouch', price: { value: 1, denomination: 'gp' } }),
      mk('chest', 'container'),
      mk('rope', 'tool', { container: 'chest', price: { value: 2, denomination: 'gp' } }),
      mk('orphan', 'loot', { container: 'deleted-box' }),
    ]
    const sheet = makeSheet(items, {
      itemContext: {
        bag: { contentIds: ['pouch', 'gem'] },
        pouch: { contentIds: ['coin'] },
        chest: { contentIds: ['rope'] },
      },
    })
    const groups = inventoryContainerGroups(sheet)
    expect(groups[0]!.label).toBe('随身')
    expect(groups[0]!.rows.map((r) => r.id).sort()).toEqual(['orphan', 'sword'])
    const rest = groups.slice(1)
    expect(rest.map((g) => g.label).sort()).toEqual(['包', '箱'].length ? ['bag', 'chest'].map((id) => items.find((i) => i.id === id)!.name).sort() : [])
    const all = groups.flatMap((g) => idsOf(g.rows))
    expect(all.sort()).toEqual(items.map((i) => i.id).sort())
    const bagGroup = groups.find((g) => g.label === 'bag')!
    const flat = flatRows(bagGroup.rows)
    expect(flat.find((r) => r.id === 'pouch')!.depth).toBe(1)
    expect(flat.find((r) => r.id === 'coin')!.depth).toBe(2)
    // 一个容器里混着容器 + 战利品：栏取并集（容器容量不单开一栏，写在名字下面）
    const attached = attachInventoryColumns(groups)
    const bagAttached = attached.find((g) => g.label === 'bag')!
    expect(bagAttached.columns).toEqual(['price', 'quantity', 'weight'])
    expect(bagAttached.mixed).toBe(true)
    const chestAttached = attached.find((g) => g.label === 'chest')!
    expect(chestAttached.columns).toEqual(['uses', 'time', 'price', 'quantity', 'weight']) // 麻绳是工具，栏和工具组一样
  })

  it('容器互相指来指去也不死循环，每件只出现一次', () => {
    const items = [
      mk('a', 'container'),
      mk('b', 'container'),
      mk('x', 'loot', { container: 'a' }),
      mk('c', 'container'),
      mk('d', 'container', { container: 'c' }),
      mk('e', 'weapon', { container: 'd' }),
      mk('lost', 'loot', { container: 'ghost' }),
    ]
    const sheet = makeSheet(items, {
      itemContext: {
        a: { contentIds: ['b', 'x'] },
        b: { contentIds: ['a'] },
        c: { contentIds: ['d'] },
        d: { contentIds: ['e'] },
      },
    })
    const groups = inventoryContainerGroups(sheet)
    const all = groups.flatMap((g) => idsOf(g.rows))
    expect(all.length).toBe(items.length)
    expect(all.sort()).toEqual(items.map((i) => i.id).sort())
    expect(groups.find((g) => g.label === '随身')!.rows.map((r) => r.id)).toEqual(['lost'])
    const depths = Object.fromEntries(groups.flatMap((g) => flatRows(g.rows)).map((r) => [r.id, r.depth]))
    expect(depths.e).toBe(2)
    expect(depths.d).toBe(1)
  })
})

describe('分组选项与本机记忆', () => {
  it('四种分组顺序：按类型、按容器、不分组、自定义分组', () => {
    const opts = bagGroupingOptions({ label: '搜', sorting: [], grouping: [{ key: 'type', label: '按类型分组' }, { key: 'contents', label: '不分组' }], filters: [] })
    expect(opts.map((o) => o.key)).toEqual(['type', 'container', 'contents', 'custom'])
    expect(opts.map((o) => o.label)).toEqual(['按类型分组', '按容器', '不分组', '自定义分组'])
  })

  it('选过的分组、排序和「显示细分类」记在本机，不进存档；细分类默认开', () => {
    const data = new Map<string, string>()
    const storage = { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => { data.set(k, v) }, removeItem: (k: string) => { data.delete(k) } } as Storage
    expect(readBagPrefs(storage)).toEqual({ grouping: '', sort: '', subtypes: true })
    writeBagPrefs({ grouping: 'container', sort: 'a', subtypes: false }, storage)
    expect(readBagPrefs(storage)).toEqual({ grouping: 'container', sort: 'a', subtypes: false })
    expect([...data.keys()]).toEqual(['trpg-assistant:bag-prefs'])
  })
})
