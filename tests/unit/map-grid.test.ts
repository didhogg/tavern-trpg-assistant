// UNIT 4 网格（core/map/grid.ts）：官方字段读写、六角排法对照官方 getTopLeftPoint、吸附、距离文字、tavern-map 网格换算。
import { describe, expect, it } from 'vitest'
import { cellAt, cellBox, cellCenter, cellCorners, formatCellDistance, gridFromTavernMap, DEFAULT_SCALE, gridOf, hexCellsIn, parseGridFromFilename, officialHexTopLeft, pathCells, scaleShort, snapToGrid, withGrid, type GridSpec, type GridType } from '../../src/core/map/grid'

const spec = (type: GridType, extra: Partial<GridSpec> = {}): GridSpec => ({ type, size: 100, distance: 5, units: '尺', shiftX: 0, shiftY: 0, visible: false, calibrated: true, ...extra })
const close = (a: { x: number; y: number }, b: { x: number; y: number }) => { expect(a.x).toBeCloseTo(b.x, 6); expect(a.y).toBeCloseTo(b.y, 6) }

describe('网格字段', () => {
  it('读官方 Scene.grid + shift + 插件 flags', () => {
    const g = gridOf({ grid: { type: 2, size: 70, distance: 5, units: 'ft', alpha: 0.2 }, shiftX: 12, shiftY: -4, flags: { 'trpg-assistant': { gridVisible: true } } })
    expect(g).toEqual({ type: 2, size: 70, distance: 5, units: 'ft', shiftX: 12, shiftY: -4, alpha: 0.2, visible: true, calibrated: false })
    expect(gridOf({})).toBeNull()
  })
  it('写回只改给的键，别的官方字段原样', () => {
    const s = { _id: 'a', grid: { type: 1, size: 100, color: '#000000', style: 'solidLines' }, shiftX: 0, flags: { other: { x: 1 } } }
    const next = withGrid(s, { type: 4, size: 50.4, shiftX: 10.6, visible: true })
    expect(next.grid).toEqual({ type: 4, size: 50.4, color: '#000000', style: 'solidLines' })
    expect(next.shiftX).toBe(11)
    expect(next.flags).toEqual({ other: { x: 1 }, 'trpg-assistant': { gridVisible: true } })
    expect(s.grid.type).toBe(1)
  })
})

describe('六角排法 = 官方', () => {
  for (const type of [2, 3, 4, 5] as GridType[]) {
    it(`type ${type}：每格中心 = 官方左上角 + 半格；点回格子`, () => {
      const g = spec(type, { shiftX: -17, shiftY: 9 })
      const { w, h } = cellBox(g)
      for (let i = -2; i <= 3; i++) for (let j = -2; j <= 3; j++) {
        const tl = officialHexTopLeft(g, { i, j })
        const c = cellCenter(g, { i, j })
        close(c, { x: tl.x + w / 2 + 17, y: tl.y + h / 2 - 9 })
        expect(cellAt(g, c)).toEqual({ i, j })
        expect(cellCorners(g, { i, j })).toHaveLength(6)
      }
    })
  }
  it('尖顶：宽 = size、高 = size·2/√3；平顶反过来', () => {
    expect(cellBox(spec(2)).w).toBe(100)
    expect(cellBox(spec(2)).h).toBeCloseTo(115.47, 2)
    expect(cellBox(spec(5)).h).toBe(100)
  })
  it('官方「奇」：偶数行往左挪半格（第 0 行从 −size/2 开始）', () => {
    expect(officialHexTopLeft(spec(2), { i: 0, j: 0 })).toEqual({ x: -50, y: 0 })
    expect(officialHexTopLeft(spec(3), { i: 0, j: 0 })).toEqual({ x: 0, y: 0 })
    expect(officialHexTopLeft(spec(3), { i: 1, j: 0 }).x).toBe(-50)
  })
})

describe('方格、吸附、范围', () => {
  it('方格格子、格心、格点', () => {
    const g = spec(1, { shiftX: -10, shiftY: -20 })
    expect(cellAt(g, { x: 115, y: 125 })).toEqual({ i: 1, j: 1 })
    expect(cellCenter(g, { i: 1, j: 1 })).toEqual({ x: 160, y: 170 })
    expect(snapToGrid(g, { x: 104, y: 128 }, 'vertex')).toEqual({ x: 110, y: 120 })
    expect(snapToGrid(g, { x: 104, y: 128 }, 'center')).toEqual({ x: 60, y: 170 })
  })
  it('六角吸附到格点 = 这一格最近的角', () => {
    const g = spec(2)
    const c = cellCenter(g, { i: 2, j: 3 })
    const p = { x: c.x + 3, y: c.y - 50 }
    const v = snapToGrid(g, p, 'vertex')
    expect(cellCorners(g, { i: 2, j: 3 }).some((q) => Math.hypot(q.x - v.x, q.y - v.y) < 1e-6)).toBe(true)
  })
  it('无网格不吸附；格子太多不画', () => {
    expect(snapToGrid(spec(0), { x: 3, y: 4 }, 'center')).toEqual({ x: 3, y: 4 })
    expect(hexCellsIn(spec(2), { minX: 0, minY: 0, maxX: 500, maxY: 500 })!.length).toBeGreaterThan(20)
    expect(hexCellsIn(spec(2, { size: 2 }), { minX: 0, minY: 0, maxX: 5000, maxY: 5000 })).toBeNull()
  })
})

describe('距离文字（tavern-map 原样）', () => {
  it('格 × 每格距离；规则算好的距离优先', () => {
    const g = spec(1)
    expect(pathCells(g, [{ x: 0, y: 0 }, { x: 300, y: 0 }, { x: 300, y: 400 }])).toBe(7)
    expect(formatCellDistance(3, g)).toBe('≈ 15 尺（3.0 格）')
    expect(formatCellDistance(3, g, 20)).toBe('≈ 20 尺（3.0 格）')
    expect(formatCellDistance(3, spec(1, { units: '' }))).toBe('3.0 格')
    expect(scaleShort(g)).toBe('5尺/格')
    expect(scaleShort(spec(0))).toBeNull()
    expect(scaleShort(spec(1, { calibrated: false }))).toBeNull()
  })
  it('tavern-map 网格（0..1）→ 官方字段', () => {
    expect(gridFromTavernMap({ originX: 0.01, originY: 0.02, cellW: 0.05, cellH: 0.1, unitValue: 5, unitLabel: '米', visible: true }, 2000, 1000))
      .toEqual({ type: 1, size: 100, distance: 5, units: '米', shiftX: -20, shiftY: -20, visible: true, calibrated: true })
  })
})

describe('文件名里认网格规格（parseGridFromFilename）', () => {
  it('ppi / dpi / px 明写的每格像素：16..512', () => {
    expect(parseGridFromFilename('Cave_140ppi.webp', 3360, 2240)).toEqual({ size: 140, cols: 24, rows: 16, via: 'ppi' })
    expect(parseGridFromFilename('Inn map 70 px.png', 1400, 1050)).toMatchObject({ size: 70, cols: 20, rows: 15, via: 'ppi' })
    expect(parseGridFromFilename('a-72DPI.jpg', 1440, 1440)).toMatchObject({ size: 72, via: 'ppi' })
    expect(parseGridFromFilename('x_10ppi.png', 1000, 1000)).toBeNull() // 10 < 16
    expect(parseGridFromFilename('x_600ppi.png', 6000, 6000)).toBeNull() // 600 > 512
    expect(parseGridFromFilename('x_140ppi.png', 100, 100)).toBeNull() // 一格比整张图还大
  })
  it('WxH 格数：每边 2..199，且和底图长宽比对得上', () => {
    expect(parseGridFromFilename('Tavern_24x16.jpg', 3360, 2240)).toEqual({ size: 140, cols: 24, rows: 16, via: 'cells' })
    expect(parseGridFromFilename('Hall [30×20].png', 2100, 1400)).toMatchObject({ size: 70, cols: 30, rows: 20 })
    expect(parseGridFromFilename('Hall 30X20.png', 2000, 1334)).toMatchObject({ cols: 30, rows: 20 })
    expect(parseGridFromFilename('Tavern_24x16.jpg', 1000, 1000)).toBeNull() // 24:16 ≠ 1:1
    expect(parseGridFromFilename('Tavern_24x16.jpg', 3360, 1800)).toBeNull() // 1.87 vs 1.5：差 20%，超 15%
  })
  it('1920x1080 这类分辨率不当格数；认不出 = null', () => {
    expect(parseGridFromFilename('wallpaper_1920x1080.jpg', 1920, 1080)).toBeNull()
    expect(parseGridFromFilename('map_3840x2160_final.png', 3840, 2160)).toBeNull()
    expect(parseGridFromFilename('1x1.png', 100, 100)).toBeNull()
    expect(parseGridFromFilename('酒馆一层.png', 1000, 800)).toBeNull()
    expect(parseGridFromFilename('x_140ppi.png', 0, 0)).toBeNull()
  })
  it('明写的 ppi 优先于 WxH；路径和扩展名里的数字不算', () => {
    expect(parseGridFromFilename('maps/2024-12/Cave_24x16_140ppi.webp', 3360, 2240)).toMatchObject({ size: 140, via: 'ppi' })
    expect(parseGridFromFilename('C:\\maps\\40x30\\cave.png', 1000, 800)).toBeNull()
    expect(parseGridFromFilename('Cave 70.5px.png', 1400, 1050)).toBeNull()
  })
  it('第一次校准 / UVTT 导入共用同一个默认比例', () => {
    expect(DEFAULT_SCALE).toEqual({ distance: 5, units: '尺' })
  })
})
