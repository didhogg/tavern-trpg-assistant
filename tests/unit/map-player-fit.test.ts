import { describe, expect, it } from 'vitest'
import { playerFitOf } from '../../src/core/map/player-fit'

const data = (mapParent: Record<string, unknown>) => ({ X: { chapters: [{ images: [
  { type: 'image', id: 'gm', imageType: 'map', href: { path: 'a/主.webp' }, width: 2000, height: 1000 },
  { type: 'image', imageType: 'mapPlayer', href: { path: 'a/玩 家.webp' }, mapParent: { id: 'gm', ...mapParent } },
] }] } })
const src = 'https://img.example/a/%E7%8E%A9%20%E5%AE%B6.webp'

describe('玩家版摆在哪', () => {
  it('写了平移缩放：照着换', () => { expect(playerFitOf(data({ offsetX: 100, offsetY: 50, scaleX: 0.9, scaleY: 0.9 }), src, { w: 2000, h: 1000 }, 4000)).toEqual([1.8, 0, 0, 1.8, 200, 100]) })
  it('autoScale 没写缩放：拉到主图大小', () => { expect(playerFitOf(data({ autoScale: true }), src, { w: 1000, h: 500 }, 2000)).toEqual([2, 0, 0, 2, 0, 0]) })
  it('对不上图片 = 不动', () => { expect(playerFitOf(data({}), 'https://img.example/别的.webp', { w: 1, h: 1 }, 2000)).toBeNull() })
})
