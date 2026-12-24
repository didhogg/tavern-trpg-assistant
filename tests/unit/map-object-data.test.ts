// 右栏里的一个东西显示什么（稿 §5.1）：颜色跟着谁。预期照稿写，不照代码。
import { describe, expect, it } from 'vitest'
import { followColor, shownColor } from '../../src/core/map/layer-draw'
import type { MapLayer } from '../../src/core/map/layers'

const layer = (o: Partial<MapLayer> = {}): MapLayer => ({ id: 'l', name: '城市', fields: { name: 'name', category: 'kind' }, style: { categories: [{ id: 'Districts', name: 'Districts', color: '#cc0000' }, { id: '无色', name: '无色' }] }, features: [], ...o }) as never
const f = (kind: string | null, color?: string) => ({ id: '1', geometry: null, properties: { ...(kind ? { kind } : {}), ...(color ? { _style: { color } } : {}) } }) as never
describe('颜色：自己的 → 那一类的 → 这一层的', () => {
  it('没单独设过：显示作者给这一类的，不是这一层的蓝', () => { expect(shownColor(layer(), f('Districts'), '#0000ff')).toBe('#cc0000'); expect(followColor(layer(), f('Districts'), '#0000ff')).toEqual({ color: '#cc0000', name: 'Districts' }) })
  it('自己设过的盖住；“跟随”说的还是那一类', () => { expect(shownColor(layer(), f('Districts', '#00ff00'), '#0000ff')).toBe('#00ff00'); expect(followColor(layer(), f('Districts', '#00ff00'), '#0000ff').color).toBe('#cc0000') })
  it('那一类没颜色、没有类：跟着这一层', () => { expect(followColor(layer(), f('无色'), '#0000ff')).toEqual({ color: '#0000ff', name: '城市' }); expect(shownColor(layer(), f(null), '#0000ff')).toBe('#0000ff') })
})
