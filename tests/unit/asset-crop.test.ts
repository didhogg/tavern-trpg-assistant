// 取景计算（A14）：scale 1 = 整张放进、不能挪；放大后挪动不出方框；只记参数不改图。
import { describe, expect, it } from 'vitest'
import { ASPECT, clampView, dragView, fitSize, viewBox } from '../../src/ui/assets/crop'

describe('取景', () => {
  it('整张放进：横图占满宽、竖图占满高；scale 1 时不能挪动', () => {
    expect(fitSize({ w: 200, h: 100 }, 1)).toEqual({ dw: 1, dh: 0.5 })
    expect(fitSize({ w: 100, h: 200 }, 1)).toEqual({ dw: 0.5, dh: 1 })
    expect(clampView({ x: 0.9, y: -0.9, scale: 1 }, { w: 100, h: 100 }, 1)).toEqual({ x: 0, y: 0, scale: 1 })
  })
  it('缩放夹在 1…4（上限 400%）', () => {
    expect(clampView({ x: 0, y: 0, scale: 9 }, { w: 100, h: 100 }, 1).scale).toBe(4)
    expect(clampView({ x: 0, y: 0, scale: 0.3 }, { w: 100, h: 100 }, 1).scale).toBe(1)
  })
  it('放大后可以挪，但图片不会离开方框', () => {
    const v = clampView({ x: 5, y: -5, scale: 2 }, { w: 100, h: 100 }, 1)
    expect(v.x).toBeCloseTo(0.5); expect(v.y).toBeCloseTo(-0.5)
    const b = viewBox(v, { w: 100, h: 100 }, 1)
    expect(b.left).toBeLessThanOrEqual(0.0001); expect(b.left + b.width).toBeGreaterThanOrEqual(99.9999)
    expect(b.top + b.height).toBeGreaterThanOrEqual(99.9999)
  })
  it('头像框竖 3:4：横图整张放进时左右占满', () => {
    const b = viewBox({ x: 0, y: 0, scale: 1 }, { w: 400, h: 300 }, ASPECT.portrait)
    expect(b.width).toBeCloseTo(100)
    expect(b.height).toBeLessThan(100)
  })
  it('拖动：图片跟着手走；放大后才能挪', () => {
    const start = { x: 0, y: 0, scale: 2 }
    const moved = dragView(start, 30, 0, { w: 100, h: 100 }, { w: 100, h: 100 }, 1)
    expect(moved.x).toBeLessThan(0)
    expect(dragView({ x: 0, y: 0, scale: 1 }, 50, 50, { w: 100, h: 100 }, { w: 100, h: 100 }, 1)).toEqual({ x: 0, y: 0, scale: 1 })
  })
})
