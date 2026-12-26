// 断言搬自 Atlas VTT 0.12.1（AGPL-3.0-only）src/app/pixi/vision/__tests__/wallKindLook.test.ts 的纯几何部分。
import { describe, expect, it } from 'vitest'
import { kindDots, kindStrokes } from '../../src/core/map/vendor/atlas-walls/wallKindLook'

const onScreen = (strokes: [number, number][], zoom: number) => ({
  strokes: strokes.slice(0, -1).map(([from, to]) => Math.round((to - from) * zoom * 100) / 100),
  gaps: strokes.slice(1).map(([from], i) => Math.round((from - strokes[i]![1]) * zoom * 100) / 100),
})

describe('墙线型（Atlas）', () => {
  it.each([0.25, 1, 4])('缩放 %f 下屏幕上的长短不变', (zoom) => {
    const sight = onScreen(kindStrokes(400 / zoom, zoom, 'sight'), zoom)
    expect([new Set(sight.strokes), new Set(sight.gaps)]).toEqual([new Set([12]), new Set([7])])
    const light = onScreen(kindStrokes(400 / zoom, zoom, 'light'), zoom)
    expect(light.strokes.slice(0, 4)).toEqual([10, 2, 10, 2])
  })
  it('不越过墙端；很长的墙换更粗的花样', () => {
    const strokes = kindStrokes(50, 1, 'sight')
    expect(strokes[0]![0]).toBe(0); expect(strokes.at(-1)![1]).toBeLessThanOrEqual(50)
    expect(kindStrokes(8000, 8, 'sight').length).toBeLessThanOrEqual(301)
    expect(kindStrokes(0, 1, 'sight')).toEqual([[0, 0]])
  })
  it('有限阻挡是一排点，屏幕间距固定', () => {
    for (const zoom of [0.25, 1, 4]) {
      const dots = kindDots(450 / zoom, zoom, undefined)
      expect([...new Set(dots.slice(1).map((d, i) => Math.round((d - dots[i]!) * zoom * 100) / 100))]).toEqual([4.5])
    }
    expect(kindDots(100, 1, undefined, false)).toEqual([])
  })
})
