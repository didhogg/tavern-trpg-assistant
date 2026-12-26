// 放大镜：圆心看的是手底下那一点（铺满和自带平移缩放的图都是）；不钻到顶栏、提示条底下。
import { describe, expect, it } from 'vitest'
import { lensPicture, lensPlace, type Placed } from '../../src/ui/map-next/canvas/lens-math'

/** 图片元素里的像素（占元素宽高的比例）经 CSS matrix 落在圆里哪一点。 */
const shown = (p: ReturnType<typeof lensPicture>, fx: number, fy: number): { x: number; y: number } => {
  const [a, b, c, d, e, f] = p.matrix, x = fx * p.width, y = fy * p.height
  return { x: a * x + c * y + e, y: b * x + d * y + f }
}

describe('放大镜里的图', () => {
  const scene = { w: 2000, h: 1500 }, at = { x: 600, y: 450 }
  it('铺满的图：手底下那一点在圆心', () => {
    const p = lensPicture(at, null, scene, 4000, 0.2, 66)
    expect(shown(p, at.x / scene.w, at.y / scene.h)).toEqual({ x: 66, y: 66 })
    expect(p.width).toBe(4000) // 原图一个像素对屏幕一个像素
  })
  it('玩家版自带平移缩放：照它真实的摆法', () => {
    const placed: Placed = { size: { w: 1000, h: 800 }, m: [1.64, 0, 0, 1.64, 237, 210] }
    const px = { x: (at.x - 237) / 1.64, y: (at.y - 210) / 1.64 }
    const p = lensPicture(at, placed, scene, 1000, 0.5, 66), q = shown(p, px.x / 1000, px.y / 800)
    expect(q.x).toBeCloseTo(66, 6); expect(q.y).toBeCloseTo(66, 6)
    expect(p.width).toBeCloseTo(1000 * 1.64 * 1.5, 6)
  })
})

describe('放大镜搁在哪', () => {
  const canvas = { w: 390, h: 500 }, lens = { w: 132, h: 160 }
  it('手指上方放得下就在上方；会钻到顶栏和提示条底下就翻到下面', () => {
    expect(lensPlace({ x: 200, y: 400 }, true, canvas, lens, 80).y).toBe(400 - 160 - 56)
    const low = lensPlace({ x: 200, y: 260 }, true, canvas, lens, 80)
    expect(low.y).toBe(260 + 56)
    expect(lensPlace({ x: 200, y: 260 }, true, canvas, lens, 0).y).toBe(260 - 160 - 56) // 上边没东西占时照旧在上方
  })
  it('下面也放不下：放旁边，仍不进上边那一截', () => {
    const side = lensPlace({ x: 300, y: 230 }, true, { w: 390, h: 320 }, lens, 80)
    expect(side.y).toBeGreaterThanOrEqual(84)
    expect(side.x + lens.w).toBeLessThan(300)
  })
})
