// 勾选地图（放入本战役、导出）：勾父带子、集头三态。行和拖放在 map-next-tree.test.ts。
import { describe, expect, it } from 'vitest'
import { checkOf, toggleAtlas, toggleScene } from '../../src/ui/map-next/manage-rows'
import type { SceneData } from '../../src/core/map/data'

const sc = (id: string, parent?: string): SceneData => ({ _id: id, name: id, levels: [], flags: parent ? { 'trpg-assistant': { parent } } : {} }) as unknown as SceneData

describe('勾选', () => {
  const all = [sc('P'), sc('C', 'P'), sc('X')]
  it('勾父带子，可单独取消子；只勾子 = 子自己；勾集头 = 整集', () => {
    const on = toggleScene(new Set(), 'P', all, true)
    expect([...on].sort()).toEqual(['C', 'P'])
    expect([...toggleScene(on, 'C', all, false)]).toEqual(['P'])
    expect([...toggleScene(new Set(), 'C', all, true)]).toEqual(['C'])
    expect([...toggleAtlas(new Set(), all, true)].sort()).toEqual(['C', 'P', 'X'])
    expect([...toggleAtlas(new Set(['P', 'C', 'X']), all, false)]).toEqual([])
  })
  it('集头三态（半选短横线）', () => {
    const ids = all.map((s) => s._id)
    expect(checkOf(new Set(), ids)).toBe('none')
    expect(checkOf(new Set(['P']), ids)).toBe('some')
    expect(checkOf(new Set(ids), ids)).toBe('all')
  })
})
