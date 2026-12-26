// 断言搬自 Atlas VTT `pixi/lighting/__tests__/lightMarker.test.ts`：可读色、对比度、颜色解析、点击半径随缩放。
import { describe, expect, it } from 'vitest'
import { contrast, LIGHT_MARKER_HIT_RADIUS, lightColorNumber, lightMarkerHitRadius, readableTint } from '../../src/core/map/vendor/atlas-lights/lightMarker'

const DARK = 0x262626, LIGHT = 0xffffff

describe('灯标', () => {
  it('对比够就原色；浅色在浅底上压暗但色相还在；深色在深底上提亮', () => {
    expect(readableTint(0xff9a3c, DARK)).toBe(0xff9a3c)
    const pale = 0xfff2b0
    expect(contrast(pale, LIGHT)).toBeLessThan(3)
    const tint = readableTint(pale, LIGHT)
    expect(contrast(tint, LIGHT)).toBeGreaterThanOrEqual(3)
    expect((tint >> 16) & 0xff).toBeGreaterThan(tint & 0xff)
    expect(contrast(readableTint(0x200000, DARK), DARK)).toBeGreaterThanOrEqual(3)
  })
  it('认不出的颜色用暖光色；点击半径在屏幕上不变', () => {
    expect(lightColorNumber('#ff0000')).toBe(0xff0000)
    expect(lightColorNumber('orange')).toBe(0xffcc66)
    expect(lightMarkerHitRadius(1) * 1).toBe(LIGHT_MARKER_HIT_RADIUS)
    expect(lightMarkerHitRadius(2) * 2).toBe(LIGHT_MARKER_HIT_RADIUS)
  })
})
