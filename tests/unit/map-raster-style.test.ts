// P8-5B1：地理栅格自动上色（core/map/raster-style.ts，设计 §8A.1）。预期值按设计表手写。
import { describe, expect, it } from 'vitest'
import { bandsFor, paint, rasterModeOf, stretchOf } from '../../src/core/map/raster-style'
import type { RasterBand } from '../../src/core/map/sources/readers/gdal'

const band = (n: number, interp: string, over: Partial<RasterBand> = {}): RasterBand => ({ band: n, interp, type: 'Byte', nodata: null, palette: false, colors: [], ...over })

describe('怎么上色（设计 §8A.1 的表）', () => {
  it('1 个波段 → 灰度；不写说明', () => { expect(rasterModeOf([band(1, 'Gray')])).toEqual({ kind: 'gray', band: 1 }) })
  it('3 个波段写明红绿蓝 → 彩色；4 个且第 4 个是透明 → 带透明', () => {
    expect(rasterModeOf([band(1, 'Red'), band(2, 'Green'), band(3, 'Blue')])).toEqual({ kind: 'rgb', r: 1, g: 2, b: 3 })
    expect(rasterModeOf([band(1, 'Red'), band(2, 'Green'), band(3, 'Blue'), band(4, 'Alpha')])).toEqual({ kind: 'rgb', r: 1, g: 2, b: 3, a: 4 })
  })
  it('颜色含义不按顺序写也认（波段 3、2、1 = 红绿蓝）', () => {
    expect(rasterModeOf([band(1, 'Blue'), band(2, 'Green'), band(3, 'Red')])).toEqual({ kind: 'rgb', r: 3, g: 2, b: 1 })
  })
  it('带调色板 → 按调色板', () => {
    const colors = [[0, 0, 0, 255], [255, 0, 0, 255]]
    expect(rasterModeOf([band(1, 'Palette', { palette: true, colors })])).toEqual({ kind: 'palette', band: 1, colors })
  })
  it('多个波段、没写哪几个是颜色（2 个、5 个）→ 只用第 1 个波段灰度，并写一句说明；说明里带波段数', () => {
    const m2 = rasterModeOf([band(1, 'Undefined'), band(2, 'Undefined')])
    expect(m2).toMatchObject({ kind: 'gray', band: 1 })
    expect((m2 as { note: string }).note).toContain('2 个波段')
    const m5 = rasterModeOf([1, 2, 3, 4, 5].map((n) => band(n, 'Undefined')))
    expect((m5 as { note: string }).note).toContain('5 个波段，没写明哪几个是颜色，暂时只用第 1 个波段灰度显示')
  })
  it('没有波段 = null（画布写「读不出波段」）', () => { expect(rasterModeOf([])).toBeNull() })
  it('要读哪几个波段：灰度 / 调色板 1 个；彩色 3 或 4 个', () => {
    expect(bandsFor({ kind: 'gray', band: 2 })).toEqual([2])
    expect(bandsFor({ kind: 'rgb', r: 3, g: 2, b: 1, a: 4 })).toEqual([3, 2, 1, 4])
  })
})

describe('上色本身', () => {
  const out = (n: number) => new Uint8ClampedArray(n * 4)
  it('拉伸范围忽略无数据（NaN）；全是无数据 = null', () => {
    expect(stretchOf(new Float32Array([5, Number.NaN, -3, 12]))).toEqual({ min: -3, max: 12 })
    expect(stretchOf(new Float32Array([Number.NaN, Number.NaN]))).toBeNull()
  })
  it('灰度：最小 → 黑、最大 → 白、中间按比例；无数据 → 透明（原值不被改）', () => {
    const data = new Float32Array([0, 50, 100, Number.NaN])
    const px = out(4)
    paint({ kind: 'gray', band: 1 }, [data], { min: 0, max: 100 }, px)
    expect([px[0], px[4], px[8]]).toEqual([0, 128, 255]) // 50/100 × 255 = 127.5 → 128（Uint8Clamped 四舍五入）
    expect([px[3], px[7], px[11], px[15]]).toEqual([255, 255, 255, 0])
    expect([...data.slice(0, 3)]).toEqual([0, 50, 100])
  })
  it('数值全相同（拉伸范围宽 0）不除零', () => {
    const px = out(1)
    paint({ kind: 'gray', band: 1 }, [new Float32Array([7])], { min: 7, max: 7 }, px)
    expect(px[3]).toBe(255)
    expect(Number.isFinite(px[0]!)).toBe(true)
  })
  it('调色板：值是调色板下标；超出范围 / 无数据 = 透明', () => {
    const px = out(3)
    paint({ kind: 'palette', band: 1, colors: [[1, 2, 3, 255], [10, 20, 30, 128]] }, [new Float32Array([1, 5, Number.NaN])], null, px)
    expect([...px.slice(0, 4)]).toEqual([10, 20, 30, 128])
    expect(px[7]).toBe(0)
    expect(px[11]).toBe(0)
  })
  it('彩色：红绿蓝原值；有透明波段按它；任一个无数据 = 透明', () => {
    const px = out(2)
    paint({ kind: 'rgb', r: 1, g: 2, b: 3, a: 4 }, [new Float32Array([200, Number.NaN]), new Float32Array([100, 1]), new Float32Array([50, 1]), new Float32Array([255, 255])], null, px)
    expect([...px.slice(0, 4)]).toEqual([200, 100, 50, 255])
    expect(px[7]).toBe(0)
  })
})
