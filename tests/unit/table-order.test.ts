import { readFileSync } from 'node:fs'
// 表格五处修订（12-08）的纯函数：置顶排最前、拖动落点、旧存档里记错方式的契约魔法法术、行按钮登记里没有 ▲▼。
import { describe, expect, it } from 'vitest'
import { floatPinned, reorderEdits, type DocGroup, type DocRow } from '../../src/ui/person/table/rows'
import { targetIndex } from '../../src/ui/person/table/use-row-drag'
import { ROW_ACTIONS } from '../../src/ui/person/table/spec'
import { misfiledSpells } from '../../src/rules/kernel/frame/shell-rows'

const row = (id: string): DocRow => ({ id, name: id, subtitle: '', type: 'spell', item: {}, labels: {}, ctx: {}, children: [] })
const grp = (key: string, ids: string[]): DocGroup => ({ key, label: key, type: null, slot: null, pips: [], usesSlots: false, rows: ids.map(row), dataset: {} })

describe('置顶 = 本组第一个', () => {
  it('置顶的行排到本组最前，别的组、没置顶的组原样', () => {
    const out = floatPinned([grp('a', ['x', 'y', 'z']), grp('b', ['p', 'q'])], new Set(['z', 'q']))
    expect(out[0]!.rows.map((r) => r.id)).toEqual(['z', 'x', 'y'])
    expect(out[1]!.rows.map((r) => r.id)).toEqual(['q', 'p'])
  })
  it('没有置顶时交回原数组（不白算）', () => {
    const g = [grp('a', ['x'])]
    expect(floatPinned(g, new Set())).toBe(g)
  })
})

describe('拖动落点', () => {
  // 四行，中线 10 / 30 / 50 / 70；拖第 0 行
  const mids = [10, 30, 50, 70]
  it('指针在其余行的中线之间 → 落点 = 前面有几行', () => {
    expect(targetIndex(mids, 0, 5)).toBe(0)
    expect(targetIndex(mids, 0, 40)).toBe(1)
    expect(targetIndex(mids, 0, 200)).toBe(3)
  })
  it('拖最后一行到最前', () => { expect(targetIndex(mids, 3, -50)).toBe(0) })
  it('落点和 reorderEdits 配合：拖第 0 行到第 2 位，只改变了的排序号', () => {
    const edits = reorderEdits([{ id: 'a', sort: 100 }, { id: 'b', sort: 200 }, { id: 'c', sort: 300 }], 0, 2)
    expect(Object.fromEntries(edits.map((e) => [e.id, e.sort]))).toEqual({ a: 300, b: 100, c: 200 })
  })
})

describe('行按钮登记', () => {
  it('四张表都没有 ▲ ▼（改成拖动竖线）', () => {
    for (const list of Object.values(ROW_ACTIONS)) expect(list.some((a) => (a as string) === 'up' || (a as string) === 'down')).toBe(false)
  })
})

describe('旧存档里记错方式的契约魔法法术', () => {
  const cls = (progression: string) => ({ id: 'c', type: 'class', system: { identifier: 'warlock', spellcasting: { progression } } })
  const spell = (id: string, o: Record<string, unknown>) => ({ id, type: 'spell', system: { method: 'spell', level: 1, sourceItem: 'class:warlock', ...o } })
  it('来源职业是契约魔法、环阶 ≥ 1、方式却是普通法术位 → 认出来', () => {
    const a = { items: [cls('pact'), spell('s1', {}), spell('s2', { level: 0 }), spell('s3', { method: 'pact' }), spell('s4', { sourceItem: 'class:wizard' })] }
    expect(misfiledSpells(a)).toEqual(['s1'])
  })
  it('来源职业不是契约魔法（术士）时不动', () => {
    expect(misfiledSpells({ items: [cls('full'), spell('s1', {})] })).toEqual([])
  })
})

describe('行尾按钮不留空格（§7.6 / §8 6d）', () => {
  it('新顺序：背包 attune, use, favorite, equip, expand, menu；法术 prepare, use, favorite, expand, menu；行动 / 特性 / 效果不变', () => {
    expect(ROW_ACTIONS.inventory).toEqual(['attune', 'use', 'favorite', 'equip', 'expand', 'menu'])
    expect(ROW_ACTIONS.spell).toEqual(['prepare', 'use', 'favorite', 'expand', 'menu'])
    expect(ROW_ACTIONS.action).toEqual(['use', 'favorite', 'expand', 'menu'])
    expect(ROW_ACTIONS.feature).toEqual(['use', 'favorite', 'expand', 'menu'])
    expect(ROW_ACTIONS.effect).toEqual(['toggle', 'expand', 'menu'])
  })
  it('每行都有的按钮排在右边，渲染模板和样式里没有占位元素 dt-act-gap', () => {
    const doc = readFileSync('src/ui/person/table/DocTable.vue', 'utf8')
    const css = readFileSync('src/ui/styles/person-doc.css', 'utf8')
    expect(doc).not.toContain('dt-act-gap')
    expect(css).not.toContain('dt-act-gap')
    // 每行都有的 ☆ 📖 ⋯ 排在可选按钮（同调 / 用 / 准备）右边
    for (const domain of ['action', 'feature', 'spell', 'inventory'] as const) {
      const list = ROW_ACTIONS[domain]
      expect(list.indexOf('favorite')).toBeGreaterThan(list.indexOf('use'))
      expect(list.indexOf('expand')).toBeGreaterThan(list.indexOf('favorite'))
      expect(list.indexOf('menu')).toBeGreaterThan(list.indexOf('expand'))
    }
  })
})
