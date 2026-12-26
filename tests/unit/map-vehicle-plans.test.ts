// 载具平面图的编号只在一艘里唯一：撞号的换掉，玩家版跟着；没撞的原样（以前导过的认得出）。
import { describe, expect, it } from 'vitest'
import { ownIds } from '../../src/stores/map-corpus-source'

const ship = (path: string, id?: string): unknown[] => [{ ...(id ? { id } : {}), imageType: 'map', href: { path } }, { imageType: 'mapPlayer', href: { path: `${path}-p` }, ...(id ? { mapParent: { id, autoScale: true } } : {}) }]
describe('载具平面图的编号', () => {
  it('和书里、和别的载具撞号：按图片路径换，玩家版指着换过的', () => {
    const used = new Set(['000']), a = ownIds(ship('a', '000'), used), b = ownIds(ship('b', '000'), used)
    expect(a).toEqual([{ id: 'href:a', imageType: 'map', href: { path: 'a' } }, { imageType: 'mapPlayer', href: { path: 'a-p' }, mapParent: { id: 'href:a', autoScale: true } }])
    expect((b[0] as { id: string }).id).toBe('href:b')
  })
  it('没有编号、没撞号的不动', () => {
    expect(ownIds(ship('a'), new Set(['000']))).toEqual(ship('a'))
    expect(ownIds(ship('a', 'x1'), new Set(['000']))).toEqual(ship('a', 'x1'))
  })
})
