// P8-5B2：场景图块的坐标和点选（core/map/scene-frame.ts、scene-hit.ts）。预期值按官方 Tile 的几何定义手算；
// 位置语义（v14：x y 是贴图锚点在画布上的位置，旋转绕锚点）的预期来自作者数据里的独立控制点（门框图块 vs 同一处门的墙端点），不从被测函数反推。
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { cellAt, cellCenter, gridOf, gridOrigin, withGrid } from '../../src/core/map/grid'
import { levelPicture, sceneRectOf, sceneTilesOf, shiftOfScene, tileCorners, tileOnLevel } from '../../src/core/map/scene-frame'
import { tileContains, tilesAt } from '../../src/core/map/scene-hit'

const tile = (o: Partial<Parameters<typeof tileContains>[0]> = {}) => ({ x: 100, y: 100, width: 300, height: 200, px: 250, py: 200, rotation: 0, ...o })

/** 官方 foundry.mjs 实跑的结果（怎么来的写在文件里）。 */
const OFFICIAL = JSON.parse(readFileSync(new URL('../fixtures/map-official-scene.json', import.meta.url), 'utf8')) as { cases: Array<{ scene: Record<string, unknown>; official: { size: number; centers: Array<[number, number]>; levels: Array<{ id: string; cx: number; cy: number; sx: number; sy: number; ax: number; ay: number; rot: number }>; img: { width: number; height: number } } }> }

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
  it('参照底图左上角、每层底图怎么摆：和官方 foundry.mjs 实跑的结果一样（六种网格 × 留边、shift、贴图偏移、旋转、五种 fit、镜像）', () => {
    for (const { scene: sc, official: o } of OFFICIAL.cases) {
      const lv = o.levels[0]!, corner = { x: lv.cx - o.img.width * lv.sx * lv.ax, y: lv.cy - o.img.height * lv.sy * lv.ay }
      const r = sceneRectOf(sc)
      expect(r.x).toBeCloseTo(corner.x, 6); expect(r.y).toBeCloseTo(corner.y, 6)
      for (const l of o.levels) {
        const p = levelPicture(sc, l.id, o.img)
        for (const [a, b] of [[p.px + corner.x, l.cx], [p.py + corner.y, l.cy], [p.width, Math.abs(o.img.width * l.sx)], [p.height, Math.abs(o.img.height * l.sy)], [p.rotation, l.rot]] as const) expect(a).toBeCloseTo(b, 6)
        expect([p.mirrorX, p.mirrorY]).toEqual([l.sx < 0, l.sy < 0])
      }
    }
  })
  it('格线：官方画布的格线过原点，换到底图上 = −左上角（按格宽取余）', () => {
    for (const { scene: sc, official: o } of OFFICIAL.cases.filter((c) => (c.scene.grid as { type: number }).type <= 1)) {
      const lv = o.levels[0]!, at = gridOrigin(gridOf(sc)!), left = (v: number): number => { const m = ((v % o.size) + o.size) % o.size; return Math.min(m, o.size - m) }
      expect(left(at.x + lv.cx - o.img.width * lv.sx * lv.ax)).toBeCloseTo(0, 6)
      expect(left(at.y + lv.cy - o.img.height * lv.sy * lv.ay)).toBeCloseTo(0, 6)
    }
  })
  it('格子中心（方格和四种六边形）：官方算的中心换到底图上，正好是我们那一格的中心', () => {
    for (const { scene: sc, official: o } of OFFICIAL.cases) {
      const r = sceneRectOf(sc), g = gridOf(sc)!
      for (const [x, y] of o.centers) { const p = { x: x - r.x, y: y - r.y }, c = cellCenter(g, cellAt(g, p)); expect(c.x).toBeCloseTo(p.x, 6); expect(c.y).toBeCloseTo(p.y, 6) }
    }
  })
  it('有留边的图改格子大小：墙和图钉跟着底图左上角走（留边按官方是整数格：1000×800、25% 留边，100 → 300/200，130 → 260/260）', () => {
    const old = { width: 1000, height: 800, padding: 0.25, grid: { type: 1, size: 100 }, walls: [{ _id: 'w', c: [300, 200, 400, 200] }], notes: [{ _id: 'n', x: 350, y: 250 }] }
    const next = withGrid(old, { size: 130 }) as unknown as typeof old
    expect(next.walls[0]!.c).toEqual([260, 260, 360, 260])
    expect([next.notes[0]!.x, next.notes[0]!.y]).toEqual([310, 310])
    expect(next.grid.size).toBe(130)
  })
  it('重新校准网格：底图不动，墙、图钉、图块、灯、区域跟着挪，还贴着底图；v13 的 background.offsetX 同样认', () => {
    const old = { _id: 'S', width: 1000, height: 800, padding: 0.25, grid: { type: 1, size: 100 }, shiftX: 40, shiftY: -10, levels: [{ _id: 'L', textures: { offsetX: 38, offsetY: 6 } }],
      walls: [{ _id: 'w', c: [500, 400, 600, 400] }], notes: [{ _id: 'n', x: 510, y: 420 }], tiles: [{ _id: 't', x: 390, y: 210, width: 10, height: 10 }], lights: [{ _id: 'l', x: 1, y: 2 }], regions: [{ _id: 'r', shapes: [{ type: 'polygon', points: [1, 2, 3, 4] }, { type: 'circle', x: 5, y: 6 }] }] }
    const next = withGrid(old, { shiftX: 53, shiftY: 7 }) as typeof old
    const on = (s: typeof old, x: number, y: number): number[] => { const r = sceneRectOf(s); return [x - r.x, y - r.y] }
    expect(on(next, next.notes[0]!.x, next.notes[0]!.y)).toEqual(on(old, 510, 420))
    expect(on(next, next.walls[0]!.c[0]!, next.walls[0]!.c[1]!)).toEqual(on(old, 500, 400))
    expect(on(next, next.tiles[0]!.x, next.tiles[0]!.y)).toEqual(on(old, 390, 210))
    expect(on(next, next.lights[0]!.x, next.lights[0]!.y)).toEqual(on(old, 1, 2))
    const [poly, circle] = next.regions[0]!.shapes as unknown as [{ points: number[] }, { x: number; y: number }]
    expect([...on(next, poly.points[2]!, poly.points[3]!), ...on(next, circle.x, circle.y)]).toEqual([...on(old, 3, 4), ...on(old, 5, 6)])
    expect(gridOrigin(gridOf(next)!)).toEqual({ x: 53 - 38, y: 7 - 6 })
    expect(shiftOfScene({ background: { offsetX: 7, offsetY: 3 } })).toEqual({ x: 7, y: 3 })
  })
  it('v14 图块：x y 是贴图锚点；独立控制点 = tychmaps Level 1-E 的门框图块对门那段墙的两个端点', () => {
    // 场景 7300×5800、padding 0.25、格 100 → 留边 (1900, 1500)。门框图块：x=8200 y=3800 130×24 旋转 270 锚点 0.5；这处门的墙 c = [8200,3863, 8200,3738]（画布坐标）
    const sc = scene({ width: 7300, height: 5800, padding: 0.25, grid: { size: 100 }, tiles: [
      { _id: 'door', x: 8200, y: 3800, width: 130, height: 24, rotation: 270, texture: { src: 'd.png', anchorX: 0.5, anchorY: 0.5, scaleX: 1, scaleY: 1 } },
      { _id: 'gm', x: 1900, y: 1500, width: 7300, height: 5800, rotation: 0, texture: { src: 'o.png', anchorX: 0, anchorY: 0, scaleX: 1, scaleY: 1 } },
      { _id: 'sm', x: 1950, y: 6000, width: 200, height: 100, rotation: 90, texture: { src: 'w.svg', anchorX: 0.5, anchorY: 0.5, scaleX: 0.25, scaleY: 0.5 } },
    ] })
    const [door, gm, sm] = ['door', 'gm', 'sm'].map((id) => sceneTilesOf(sc).find((t) => t.id === id)!)
    expect([door!.px, door!.py]).toEqual([6300, 2300])
    // 门墙两端（画布 → 场景像素：减 (1900,1500)）都落在旋转后的门框里；相隔 125 像素，门框长 130
    expect(tileContains(door!, 8200 - 1900, 3863 - 1500)).toBe(true)
    expect(tileContains(door!, 8200 - 1900, 3738 - 1500)).toBe(true)
    // 旋转后门框是竖的：x 方向只有 ±12，y 方向 ±65
    expect(tileContains(door!, 6300 + 20, 2300)).toBe(false)
    expect(tileContains(door!, 6300, 2300 + 70)).toBe(false)
    // 锚点 0：整图叠层正好盖住背景（留边之后的原点 = 场景 (0,0)）
    expect([gm!.x, gm!.y, gm!.width, gm!.height]).toEqual([0, 0, 7300, 5800])
    // 缩放乘在外框上：200×100 × (0.25, 0.5) = 50×50，绕锚点（中心）旋转，中心 = (50, 4500)
    expect([sm!.width, sm!.height, sm!.px, sm!.py]).toEqual([50, 50, 50, 4500])
    const c = tileCorners(sm!)
    expect(Math.max(...c.map((p) => p[0])) - Math.min(...c.map((p) => p[0]))).toBeCloseTo(50, 6)
  })
  it('旧版图块（贴图里没写锚点）：x y 是左上角、绕中心转', () => {
    const t = sceneTilesOf(scene({ tiles: [{ _id: 'old', x: 100, y: 100, width: 200, height: 100, rotation: 90, texture: { src: 'o.png' } }] }))[0]!
    expect([t.x, t.y, t.px, t.py]).toEqual([100, 100, 200, 150])
    expect(tileContains(t, 200, 240)).toBe(true) // 转 90° 后竖着：y 方向 ±100
    expect(tileContains(t, 280, 150)).toBe(false)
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

describe('场景前景图', () => {
  const sc = (extra: Record<string, unknown>) => ({ _id: 'S', name: 's', width: 700, height: 500, padding: 0.25, grid: { size: 100 }, flags: {}, ...extra }) as never
  it('v14：各层级自己的前景盖满场景（0,0 到场景宽高），在所有图块之上，不是可选中的图块', () => {
    const t = sceneTilesOf(sc({ levels: [{ _id: 'L1', name: 'a', foreground: { src: 'fg1.png' } }, { _id: 'L2', name: 'b', foreground: { src: null } }], tiles: [{ _id: 't', x: 500, y: 400, width: 50, height: 50, elevation: 99, texture: { src: 't.png', anchorX: 0, anchorY: 0 } }] }))
    expect(t.map((x) => x.id)).toEqual(['t', 'foreground:L1'])
    const f = t[1]!
    expect([f.x, f.y, f.width, f.height, f.kind, f.levels]).toEqual([0, 0, 700, 500, 'foreground', ['L1']])
    expect(tileOnLevel(f, 'L1')).toBe(true)
    expect(tileOnLevel(f, 'L2')).toBe(false)
  })
  it('v13 及以前：场景自己的 foreground 字符串，每一层都有', () => {
    const t = sceneTilesOf(sc({ foreground: 'fg.png' }))
    expect(t).toHaveLength(1)
    expect(t[0]).toMatchObject({ src: 'fg.png', kind: 'foreground', levels: [] })
  })
})

describe('场景留边的独立核对', () => {
  // 独立数据：40 份真实 tychmaps 场景（padding 0.25、格 100、shift 0）里，墙的外包框左上角都正好落在 ceil(宽×padding/格)×格 处，
  // 例：Level1-E 宽 7300 → 墙从 x = 1900 到 9200 = 留边 + 宽。这里用同一份算式手算，不调被测函数来造预期。
  const real = { width: 7300, height: 5800, padding: 0.25, grid: { size: 100 } }
  it('零 shift：留边 = 手算值（1900, 1500）；墙最右 9200 减去它 = 7300 = 场景宽', () => {
    const r = sceneRectOf(real)
    expect([r.x, r.y]).toEqual([Math.ceil(7300 * 0.25 / 100) * 100, Math.ceil(5800 * 0.25 / 100) * 100])
    expect([r.x, r.y]).toEqual([1900, 1500])
    expect(9200 - r.x).toBe(7300)
  })
})
