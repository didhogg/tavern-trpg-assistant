// P8-5B2：场景图块的坐标和点选（core/map/scene-frame.ts、scene-hit.ts）。预期值按官方 Tile 的几何定义手算（左上角 x y、宽高、绕中心顺时针转 rotation 度）。
import { describe, expect, it } from 'vitest'
import { sceneRectOf, sceneTilesOf, tileOnLevel } from '../../src/core/map/scene-frame'
import { tileContains, tilesAt } from '../../src/core/map/scene-hit'

const tile = (o: Partial<Parameters<typeof tileContains>[0]> = {}) => ({ x: 100, y: 100, width: 300, height: 200, rotation: 0, ...o })

describe('旋转图块的命中范围', () => {
  it('不旋转：矩形内算，边外不算', () => {
    expect(tileContains(tile(), 101, 101)).toBe(true)
    expect(tileContains(tile(), 399, 299)).toBe(true)
    expect(tileContains(tile(), 99, 200)).toBe(false)
    expect(tileContains(tile(), 250, 301)).toBe(false)
  })
  it('旋转 90°（中心 (250,200)）：实际占 x 150–350、y 50–350；外接框里、图块外的角不算', () => {
    const t = tile({ rotation: 90 })
    expect(tileContains(t, 250, 60)).toBe(true) // 没旋转时在矩形上方，旋转后在里面
    expect(tileContains(t, 340, 340)).toBe(true)
    expect(tileContains(t, 120, 110)).toBe(false) // 没旋转时的左上角，旋转后在外面
    expect(tileContains(t, 380, 200)).toBe(false)
  })
  it('旋转 45°：外接框的四个角在图块外，中心和长轴方向上靠近端点的点在里面', () => {
    const t = tile({ rotation: 45 })
    const cx = 250, cy = 200, half = (300 / 2 + 200 / 2) * Math.SQRT1_2 // 外接框半宽 = (w + h)/2 · cos45
    expect(tileContains(t, cx, cy)).toBe(true)
    expect(tileContains(t, cx - half + 0.5, cy - half + 0.5)).toBe(false)
    expect(tileContains(t, cx + 140 * Math.SQRT1_2, cy + 140 * Math.SQRT1_2)).toBe(true) // 长轴方向（旋转后指向右下）离中心 140
    expect(tileContains(t, cx + 160 * Math.SQRT1_2, cy + 160 * Math.SQRT1_2)).toBe(false) // 超过半长 150
  })
})

describe('场景坐标和图块读取', () => {
  const scene = (extra: Record<string, unknown> = {}) => ({ _id: 'S', name: 's', width: 1000, height: 800, levels: [], flags: {}, ...extra }) as never
  it('留边：padding × 宽向上取整到整格；没写 grid / padding 的 = 0（物件坐标就是背景像素）', () => {
    expect(sceneRectOf(scene({ padding: 0.25, grid: { size: 100 } }))).toEqual({ x: 300, y: 200, width: 1000, height: 800 })
    expect(sceneRectOf(scene())).toEqual({ x: 0, y: 0, width: 1000, height: 800 })
    expect(sceneRectOf(scene({ padding: 0.25, grid: { size: 0 } })).x).toBe(0)
  })
  it('图块的坐标减去留边偏移；按 elevation 再 sort 从下到上排；读不懂的（没有宽高）跳过', () => {
    const tiles = sceneTilesOf(scene({ padding: 0.25, grid: { size: 100 }, tiles: [
      { _id: 'a', x: 500, y: 400, width: 100, height: 50, elevation: 5, sort: 0, texture: { src: 'a.png' } },
      { _id: 'b', x: 400, y: 300, width: 100, height: 50, elevation: 0, sort: 2, texture: { src: 'b.png' }, hidden: true },
      { _id: 'c', x: 0, y: 0, width: 0, height: 10 },
      { _id: 'd', x: 400, y: 300, width: 100, height: 50, elevation: 0, sort: 1, levels: ['L2'] },
    ] }))
    expect(tiles.map((t) => t.id)).toEqual(['d', 'b', 'a'])
    expect(tiles.find((t) => t.id === 'a')).toMatchObject({ x: 200, y: 200, src: 'a.png', hidden: false })
    expect(tiles.find((t) => t.id === 'b')!.hidden).toBe(true)
    expect(tileOnLevel(tiles.find((t) => t.id === 'd')!, 'L2')).toBe(true)
    expect(tileOnLevel(tiles.find((t) => t.id === 'd')!, 'L1')).toBe(false)
    expect(tileOnLevel(tiles.find((t) => t.id === 'a')!, 'L1')).toBe(true)
  })
})

describe('同一位置几个图块：先选上面的；限知看不到隐藏的', () => {
  const s = { _id: 'S', name: 's', width: 500, height: 500, levels: [], flags: {}, tiles: [
    { _id: 'low', x: 0, y: 0, width: 400, height: 400, sort: 0 },
    { _id: 'mid', x: 100, y: 100, width: 100, height: 100, sort: 1, hidden: true },
    { _id: 'top', x: 120, y: 120, width: 30, height: 30, sort: 2, levels: ['L2'] },
  ] } as never
  const tiles = sceneTilesOf(s)
  it('全知：上面的在前；按层过滤', () => {
    expect(tilesAt(tiles, 130, 130).map((t) => t.id)).toEqual(['top', 'mid', 'low'])
    expect(tilesAt(tiles, 130, 130, { level: 'L1' }).map((t) => t.id)).toEqual(['mid', 'low'])
    expect(tilesAt(tiles, 450, 450)).toEqual([])
  })
  it('限知：作者隐藏的完全不参与', () => {
    expect(tilesAt(tiles, 130, 130, { limited: true }).map((t) => t.id)).toEqual(['top', 'low'])
  })
})
