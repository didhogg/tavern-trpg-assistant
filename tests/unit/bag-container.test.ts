import { describe, expect, it } from 'vitest'
import {
  checkContainerMove, locationLabel, placeableContainers, putCandidates, putEdits, putInto,
} from '../../src/ui/person/table/bag-container'

// 第 4 批第 6 步：容器检查（自己、子孙、已删都拒绝）、放入候选与位置、一次放多件一步撤销。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方物品数据没有类型声明 */
const mk = (id: string, type: string, name: string, system: any = {}) => ({ id, name, type, system: { quantity: 1, container: null, ...system } })

const items = [
  mk('sword', 'weapon', '长剑'),
  mk('bag', 'container', '次元袋'),
  mk('pouch', 'container', '小皮袋', { container: 'bag' }),
  mk('gem', 'loot', '蓝宝石', { container: 'pouch' }),
  mk('ring', 'equipment', '戒指', { container: 'bag' }),
  mk('chest', 'container', '木箱'),
  mk('rope', 'tool', '麻绳', { container: 'chest' }),
  mk('orphan', 'loot', '孤儿', { container: 'ghost' }),
]

describe('容器检查：拖动、菜单、选择页共用同一个纯函数', () => {
  it('自己、子孙、已在里面、已删、不是容器都分得清', () => {
    expect(checkContainerMove(items, 'bag', 'bag')).toBe('self')
    expect(checkContainerMove(items, 'sword', 'sword')).toBe('self')
    // 把外层容器放进它里面的小皮袋 → 子孙，拒绝
    expect(checkContainerMove(items, 'bag', 'pouch')).toBe('descendant')
    // 小皮袋已经在次元袋里
    expect(checkContainerMove(items, 'pouch', 'bag')).toBe('inside')
    expect(checkContainerMove(items, 'gem', 'bag')).toBe('inside')
    // 衣服 / 别的容器正常放
    expect(checkContainerMove(items, 'sword', 'bag')).toBe('ok')
    expect(checkContainerMove(items, 'rope', 'bag')).toBe('ok')
    expect(checkContainerMove(items, 'bag', 'chest')).toBe('ok')
    // 已删的容器或已删的物品都拒绝
    expect(checkContainerMove(items, 'ghost', 'bag')).toBe('missing')
    expect(checkContainerMove(items, 'sword', 'ghost')).toBe('missing')
    expect(checkContainerMove(items, 'sword', 'ring')).toBe('not-container')
  })

  it('容器互相指来指去也不死循环', () => {
    const loop = [
      mk('a', 'container', 'A', { container: 'b' }),
      mk('b', 'container', 'B', { container: 'a' }),
      mk('x', 'weapon', '剑', { container: 'a' }),
      mk('y', 'weapon', '匕首'),
    ]
    expect(['descendant', 'inside']).toContain(checkContainerMove(loop, 'a', 'b'))
    expect(['inside', 'ok']).toContain(checkContainerMove(loop, 'x', 'b'))
    expect(checkContainerMove(loop, 'y', 'b')).toBe('ok')
  })

  it('放入候选：不列自己、装着自己的祖先、已经在里面的；位置写明现在在哪', () => {
    const pouchCandidates = putCandidates(items, 'pouch').map((i) => i.id).sort()
    // 不列 pouch 自己、装着 pouch 的 bag、已经在 pouch 里的 gem
    expect(pouchCandidates).toEqual(['chest', 'orphan', 'ring', 'rope', 'sword'])
    const bagCandidates = putCandidates(items, 'bag').map((i) => i.id).sort()
    expect(bagCandidates).toEqual(['chest', 'orphan', 'rope', 'sword'])
    expect(locationLabel(items, 'sword')).toBe('随身')
    expect(locationLabel(items, 'ring')).toBe('次元袋')
    expect(locationLabel(items, 'gem')).toBe('次元袋 › 小皮袋')
    expect(locationLabel(items, 'orphan')).toBe('随身')
  })

  it('菜单里的“放到哪个容器”：排除自己、自己的子孙和已删的容器', () => {
    expect(placeableContainers(items, ['sword']).map((i) => i.id)).toEqual(['bag', 'pouch', 'chest'])
    expect(placeableContainers(items, ['bag']).map((i) => i.id)).toEqual(['chest'])
    expect(placeableContainers(items, ['ring']).map((i) => i.id)).toEqual(['bag', 'pouch', 'chest'])
    expect(placeableContainers(items, ['gone']).map((i) => i.id)).toEqual([])
  })
})

describe('一次放多件：一个 edit 一条撤销', () => {
  it('多件一起生成一组编辑，交给 person.edit 只调一次', async () => {
    expect(putEdits(['ring', 'gem'], 'chest')).toEqual([
      { kind: 'item', itemId: 'ring', path: 'system.container', value: 'chest' },
      { kind: 'item', itemId: 'gem', path: 'system.container', value: 'chest' },
    ])
    const calls: Array<{ label: string; edits: unknown[] }> = []
    const ok = await putInto({ edit: async (label, edits) => { calls.push({ label, edits }); return true } }, ['ring', 'gem'], 'chest', '木箱')
    expect(ok).toBe(true)
    expect(calls).toHaveLength(1)
    expect(calls[0]!.edits).toEqual(putEdits(['ring', 'gem'], 'chest'))
    expect(calls[0]!.label).toContain('2 件')
    expect(calls[0]!.label).toContain('木箱')
  })
  it('放入候选只有实物：法术、特性、职业不列', () => {
    const other = ['spell', 'feat', 'class'].map((type) => ({ id: type, name: type, type, system: {} }))
    expect(putCandidates([...items, ...other], 'chest').map((i) => i.type)).not.toEqual(expect.arrayContaining(['spell']))
    expect(putCandidates([...items, ...other], 'chest').some((i) => ['spell', 'feat', 'class'].includes(String(i.type)))).toBe(false)
  })
})
