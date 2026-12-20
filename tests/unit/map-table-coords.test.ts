// P8-5B2：坐标表的坐标列（content/table-coords.ts，设计 §9.3）。设计稿的例子：已读 86 行：80 行能放上去 · 6 行不是数字。
import { describe, expect, it } from 'vitest'
import { cellNumber, rowPoint, tableCoordsOf } from '../../src/core/map/content/table-coords'

describe('三项设置齐了才算', () => {
  it('缺横列 / 纵列 / 类型任何一项 = 不用（不猜）；类型只认三种', () => {
    expect(tableCoordsOf({ xCol: 'x', yCol: 'y', coordType: 'pixel' })).toEqual({ x: 'x', y: 'y', type: 'pixel' })
    expect(tableCoordsOf({ xCol: 'x', yCol: 'y' })).toBeNull()
    expect(tableCoordsOf({ xCol: 'x', coordType: 'pixel' })).toBeNull()
    expect(tableCoordsOf({ xCol: '', yCol: 'y', coordType: 'pixel' })).toBeNull()
    expect(tableCoordsOf({ xCol: 'x', yCol: 'y', coordType: 'utm' })).toBeNull()
  })
})
describe('格子里的数', () => {
  it('整个格子是一个数才算（前后空白去掉）；逗号小数、带字母、空、非有限都不是', () => {
    expect([cellNumber('120.5'), cellNumber(' 98 '), cellNumber('-3'), cellNumber('1e3'), cellNumber('.5'), cellNumber(7)]).toEqual([120.5, 98, -3, 1000, 0.5, 7])
    for (const bad of ['12,5', 'N 40', '', '  ', 'abc', '1.2.3', '0x10', Number.NaN, Infinity, null, undefined, {}]) expect(cellNumber(bad)).toBeNull()
  })
})
describe('一行 → 点', () => {
  const row = { x: '120.5', y: '340', 名称: '补给站' }
  it('地图像素：横列 = x、纵列 = y，原样', () => { expect(rowPoint(row, { x: 'x', y: 'y', type: 'pixel' })).toEqual({ type: 'Point', coordinates: [120.5, 340] }) })
  it('经纬度（先经度后纬度）：横列 = 经度；先纬度后经度：轴序反过来，同一行得到不同的点', () => {
    const r = { a: '116.4', b: '39.9' }
    expect(rowPoint(r, { x: 'a', y: 'b', type: 'lnglat' })).toEqual({ type: 'Point', coordinates: [116.4, 39.9] })
    const r2 = { a: '39.9', b: '116.4' }
    expect(rowPoint(r2, { x: 'a', y: 'b', type: 'latlng' })).toEqual({ type: 'Point', coordinates: [116.4, 39.9] })
    expect(rowPoint(r, { x: 'a', y: 'b', type: 'latlng' })).toBeNull() // 116.4 当纬度超范围：不是合法位置
  })
  it('不是数字 / 缺列 / 经纬度超范围：这一行不上画布（null），不会变成 0,0', () => {
    expect(rowPoint({ x: 'abc', y: '3' }, { x: 'x', y: 'y', type: 'pixel' })).toBeNull()
    expect(rowPoint({ x: '1' }, { x: 'x', y: 'y', type: 'pixel' })).toBeNull()
    expect(rowPoint({ x: '200', y: '10' }, { x: 'x', y: 'y', type: 'lnglat' })).toBeNull()
    expect(rowPoint(null, { x: 'x', y: 'y', type: 'pixel' })).toBeNull()
  })
})
