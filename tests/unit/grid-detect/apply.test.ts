// 识别结果换回原图坐标：用搬来的 imageToWorld 正着算一遍格角，对照换出来的带小数格子。
import { describe, expect, it } from 'vitest'
import { detectedGrid, usable } from '../../../src/core/map/grid-detect/apply'
import { detectGridInMapGray } from '../../../src/core/map/grid-detect/detectGrid'
import { axialToPixel, createHexLayout } from '../../../src/core/map/grid-detect/hexGeometry'
import { imageToWorld, worldToImage } from '../../../src/core/map/grid-detect/mapStretch'
import type { AlignmentResult } from '../../../src/core/map/grid-detect/types'
import { cellAt, cellCenter, type GridSpec, type GridType } from '../../../src/core/map/grid'
import { syntheticMap } from './fixtures'

const spec = (r: AlignmentResult, image: { width: number; height: number }, scene: { width: number; height: number }, now: GridType): GridSpec => {
  const e = detectedGrid(r, image, scene, now)
  return { type: e.type, size: Math.round(e.size), distance: 5, units: '', shiftX: 0, shiftY: 0, visible: true, calibrated: true, exact: e }
}

describe('识别结果 → 带小数的格子', () => {
  const image = { width: 1700, height: 2429 }, scene = { width: 850, height: 1214.5 }
  for (const gridType of ['hex-horizontal', 'hex-vertical'] as const) for (const now of [1, 3, 5] as GridType[]) {
    it(`${gridType}，原来是 ${now}`, () => {
      const r: AlignmentResult = { gridType, cellSize: 71.3, offsetX: -31.5, offsetY: -22.25, confidence: 0.6, mapStretch: { x: 1, y: 1.0116, rotation: 0.9 } }
      const g = spec(r, image, scene, now)
      expect(g.type).toBe(gridType === 'hex-vertical' ? (now === 3 ? 3 : 2) : (now === 5 ? 5 : 4))
      const layout = createHexLayout(gridType, r.cellSize, r.offsetX, r.offsetY)
      for (const hex of [{ q: 0, r: 0 }, { q: 5, r: 3 }, { q: 2, r: 11 }]) {
        const px = worldToImage(axialToPixel(layout, hex), image, r.mapStretch!)
        const p = { x: px.x * 0.5, y: px.y * 0.5 }, c = cellCenter(g, cellAt(g, p))
        expect(Math.hypot(c.x - p.x, c.y - p.y)).toBeLessThan(0.01)
        // 来回换算自洽
        expect(imageToWorld(px, image, r.mapStretch!).x).toBeCloseTo(axialToPixel(layout, hex).x, 4)
      }
    })
  }
  it('只收六边形、把握够的', () => {
    const r: AlignmentResult = { gridType: 'hex-horizontal', cellSize: 70, offsetX: 0, offsetY: 0, confidence: 0.31 }
    expect(usable(r)).toBe(true)
    expect(usable({ ...r, confidence: 0.29 })).toBe(false)
    expect(usable({ ...r, gridType: 'square', confidence: 0.9 })).toBe(false)
    expect(usable(null)).toBe(false)
  })
  it('画一张尖顶六边形图认出来，换算后的格心落在画的那张上', () => {
    const found = detectGridInMapGray(syntheticMap('hex-vertical', 64, 17, 9, 900, 700), { width: 900, height: 700 })!
    expect(usable(found)).toBe(true)
    const g = spec(found, { width: 900, height: 700 }, { width: 900, height: 700 }, 1)
    const layout = createHexLayout('hex-vertical', 64, 17, 9)
    for (const hex of [{ q: 1, r: 1 }, { q: 6, r: 2 }, { q: 2, r: 8 }]) {
      const p = axialToPixel(layout, hex), c = cellCenter(g, cellAt(g, p))
      expect(Math.hypot(c.x - p.x, c.y - p.y)).toBeLessThan(1)
    }
  })
})
