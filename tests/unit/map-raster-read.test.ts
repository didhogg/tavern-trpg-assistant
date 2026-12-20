// P8-5B1：栅格原值读数的文字和点选换算（core/map/raster-read.ts）。文案照设计 §8A.2 的表。
import { describe, expect, it } from 'vitest'
import { bandResultText, bandsLine, rasterPixelAt } from '../../src/core/map/raster-read'

describe('读数结果怎么说', () => {
  it('有值有单位 / 没写单位（不编造）/ 0 / 无数据 / 读不出', () => {
    expect(bandResultText(1342.5, { noData: -9999, unit: '米' })).toBe('1342.5 米')
    expect(bandResultText(1342.5, { noData: null, unit: null })).toBe('1342.5')
    expect(bandResultText(0, { noData: -9999, unit: '米' })).toBe('0（文件里就是 0，不是无数据）')
    expect(bandResultText(-9999, { noData: -9999, unit: null })).toBe('这个位置在文件里标记为无数据（无数据值 = -9999）')
    expect(bandResultText(Number.NaN, undefined)).toBe('读不出这个位置的数值')
  })
  it('无数据值恰好是 0 的文件：0 是无数据，不说「就是 0」', () => {
    expect(bandResultText(0, { noData: 0, unit: null })).toMatch(/无数据（无数据值 = 0）/)
  })
  it('引导条：多个波段全部列出，不只给显示用的那个', () => {
    expect(bandsLine('height.tif', ['1342.5 米', '0（文件里就是 0，不是无数据）', '这个位置在文件里标记为无数据（无数据值 = -9999）'])).toBe('点地图读数值 · height.tif · 第 1 个波段：1342.5 米 · 第 2 个波段：0（文件里就是 0，不是无数据） · 第 3 个波段：这个位置在文件里标记为无数据（无数据值 = -9999）')
  })
})
describe('点在图上 → 栅格像素', () => {
  it('场景和栅格一样大：向下取整；场景是栅格的一半大：坐标 ×2；影像范围外 = null', () => {
    expect(rasterPixelAt({ x: 10.9, y: 4.2 }, { width: 100, height: 50 }, { width: 100, height: 50 })).toEqual({ x: 10, y: 4 })
    expect(rasterPixelAt({ x: 10, y: 4 }, { width: 50, height: 25 }, { width: 100, height: 50 })).toEqual({ x: 20, y: 8 })
    expect(rasterPixelAt({ x: 100, y: 4 }, { width: 100, height: 50 }, { width: 100, height: 50 })).toBeNull()
    expect(rasterPixelAt({ x: -1, y: 4 }, { width: 100, height: 50 }, { width: 100, height: 50 })).toBeNull()
  })
})
