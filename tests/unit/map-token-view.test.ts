// 取景（P8-6A §8.7）：拖不出框、换框不空白、素材预览和图上看到的是同一块。
import { describe, expect, it } from 'vitest'
import { coverRect, tokenLook } from '../../src/core/map/token-look'
import { bareRect, clampTokenView, lookFromAsset, viewFromAsset, type Size } from '../../src/core/map/token-view'
import { viewBox } from '../../src/ui/assets/crop'

const SIZES: Record<string, Size> = { 方图: { w: 400, h: 400 }, 竖图: { w: 300, h: 600 }, 横图: { w: 800, h: 400 } }
const FAR = [{ x: 9, y: 9 }, { x: -9, y: -9 }, { x: 1.4, y: 0 }]

describe.each(Object.entries(SIZES))('%s', (_n, img) => {
  it.each([0.5, 1, 4])('有框，缩放 %s：拖多远都盖着框（盖不满的方向居中）', (scale) => {
    for (const p of FAR) {
      const at = coverRect(img.w, img.h, 1, 1, { ...p, scale })
      for (const [lo, size] of [[at.x, at.width], [at.y, at.height]] as const) {
        if (size >= 1) { expect(lo).toBeLessThanOrEqual(-0.5 + 1e-9); expect(lo + size).toBeGreaterThanOrEqual(0.5 - 1e-9) }
        else expect(lo + size / 2).toBeCloseTo(0)
      }
    }
  })
  it.each([0.5, 1, 4])('无框，缩放 %s：拖多远都有一半在格子里', (scale) => {
    const fit = Math.min(1 / img.w, 1 / img.h), dw = img.w * fit, dh = img.h * fit
    const over = (lo: number, size: number) => Math.max(0, Math.min(0.5, lo + size) - Math.max(-0.5, lo))
    for (const p of FAR) {
      const at = bareRect(dw, dh, 1, 1, { ...p, scale })
      expect(over(at.x, at.width) * over(at.y, at.height)).toBeGreaterThanOrEqual(0.5 * Math.min(at.width, 1) * Math.min(at.height, 1) - 1e-9)
    }
  })
  it('默认位置不被改动', () => { expect(clampTokenView({ x: 0, y: 0, scale: 1 }, img, true)).toEqual({ x: 0, y: 0, scale: 1 }) })
  it.each([true, false])('素材取景换成棋子取景后是同一块（有框 %s）', (framed) => {
    const asset = { x: 0.1, y: -0.15, scale: 2.5 }
    const want = viewBox(asset, img, 1)
    const v = viewFromAsset(asset, img, framed)
    const fit = Math.min(1 / img.w, 1 / img.h)
    const got = framed ? coverRect(img.w, img.h, 1, 1, v) : bareRect(img.w * fit, img.h * fit, 1, 1, v)
    expect(got.width * 100).toBeCloseTo(want.width, 4)
    expect(got.height * 100).toBeCloseTo(want.height, 4)
    expect((got.x + 0.5) * 100).toBeCloseTo(want.left, 4)
    expect((got.y + 0.5) * 100).toBeCloseTo(want.top, 4)
  })
})

describe('无框', () => {
  it('没设过取景 = 和原来一样', () => { expect(bareRect(2, 1, 3, 3)).toEqual({ x: -1, y: -0.5, width: 2, height: 1 }) })
  it('设过的取景交给画的地方', () => {
    expect(tokenLook({ texture: { src: 'https://a/b.png' }, flags: { 'trpg-assistant': { appearance: { shape: 'none', view: { x: 0.2, y: 0, scale: 2 } } } } })).toMatchObject({ framed: false, view: { x: 0.2, y: 0, scale: 2 } })
  })
})

describe('素材设好的样子带过来', () => {
  it('没设过的项不写', () => { expect(lookFromAsset({ shape: 'round', ring: null, back: null, view: { x: 0, y: 0, scale: 1 }, width: 1, height: 1 }, { w: 10, h: 10 })).toEqual({}) })
  it('形状、框色、底色、取景、占格', () => {
    expect(lookFromAsset({ shape: 'square', ring: '#111111', back: '#222222', view: { x: 0, y: 0, scale: 2 }, width: 2, height: 2 }, { w: 10, h: 10 }))
      .toEqual({ shape: 'square', ring: '#111111', back: '#222222', view: { x: 0, y: 0, scale: 2 }, width: 2, height: 2 })
  })
})
