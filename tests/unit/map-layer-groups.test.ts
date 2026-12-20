// P8-5B2：作者图层的分组与互斥（core/map/layer-groups.ts，设计 §9.1）。
import { describe, expect, it } from 'vitest'
import { exclusiveSiblings, groupTree } from '../../src/core/map/layer-groups'

const l = (id: string, group?: string[], exclusive?: string, order?: number) => ({ id, meta: { ...(group ? { group } : {}), ...(exclusive ? { exclusive } : {}), ...(order !== undefined ? { order } : {}) } }) as never

describe('互斥组：开一个，同组同名的别的关掉', () => {
  const layers = [l('g1', ['政治'], 'x', 0), l('g2', ['政治'], 'x', 1), l('g3', ['地理'], 'x', 2), l('free', ['政治'], undefined, 3), l('solo', undefined, 'x', 4)]
  it('同一个分组里互斥名相同的才互斥；别的分组同名、没写互斥的都不动', () => {
    expect(exclusiveSiblings(layers, 'g1')).toEqual(['g2'])
    expect(exclusiveSiblings(layers, 'g2')).toEqual(['g1'])
    expect(exclusiveSiblings(layers, 'g3')).toEqual([])
    expect(exclusiveSiblings(layers, 'free')).toEqual([])
    expect(exclusiveSiblings(layers, 'solo')).toEqual([])
    expect(exclusiveSiblings(layers, 'nope')).toEqual([])
  })
})

describe('按分组路径摆成树', () => {
  it('多级分组、没有分组的放根上；按作者的先后排，没写先后的保持原顺序', () => {
    const t = groupTree([l('c', ['政治', '国界'], undefined, 2), l('a', ['政治'], undefined, 0), l('r', undefined, undefined, 1), l('z', ['地理']), l('b', ['政治', '国界'], undefined, 3)])
    expect(t.root).toEqual(['r'])
    expect(t.groups.map((g) => g.name)).toEqual(['政治', '地理'])
    const zz = t.groups[0]!
    expect(zz.layers).toEqual(['a'])
    expect(zz.children).toHaveLength(1)
    expect(zz.children[0]).toMatchObject({ name: '国界', path: ['政治', '国界'], layers: ['c', 'b'] })
    expect(t.groups[1]!.layers).toEqual(['z'])
  })
  it('空列表 = 空树', () => { expect(groupTree([])).toEqual({ root: [], groups: [] }) })
})
