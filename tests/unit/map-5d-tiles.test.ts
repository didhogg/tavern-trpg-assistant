// P8-5D 步骤 3：图块编辑几何（移动、缩放、旋转、写回原字段、叠放、新图块、复制、换贴图）。纯函数，不碰界面。
import { describe, expect, it } from 'vitest'
import { copyTileDoc, geomPatch, handlePoints, isVideoSrc, moveGeom, newTileDoc, resizeGeom, restack, retexturePatch, rotateGeom, setCenter, setRotation, setSize, sizeInPx, centerOf, type TileGeom } from '../../src/core/map/tile-edit'
import { sceneTilesOf, settledGeom, tileCorners } from '../../src/core/map/scene-frame'
import { tileContains } from '../../src/core/map/scene-hit'

const g0: TileGeom = { x: 100, y: 100, width: 200, height: 100, px: 200, py: 150, rotation: 0 }
const near = (a: number, b: number, d = 1e-6): void => expect(Math.abs(a - b)).toBeLessThan(d)
const scene = (tile: Record<string, unknown>): Parameters<typeof sceneTilesOf>[0] => ({ width: 1000, height: 1000, padding: 0, tiles: [tile] } as never)

describe('缩放：对边不动，被拖的边跟着指针', () => {
  it('不旋转：拖右下角，左上角不变', () => {
    const g = resizeGeom(g0, 'se', [400, 250], { lock: false })
    expect([g.x, g.y, g.width, g.height]).toEqual([100, 100, 300, 150])
  })
  it('锁比例：按拉得更多的那一边等比放大', () => {
    const g = resizeGeom(g0, 'se', [500, 160], { lock: true })
    near(g.width / g.height, 2)
    near(g.x, 100); near(g.y, 100)
  })
  it('边上的手柄只拉一个方向，锁比例也不影响', () => {
    const g = resizeGeom(g0, 'e', [500, 999], { lock: true })
    expect([g.width, g.height]).toEqual([400, 100])
  })
  it('旋转 90° 后按它自己的方向缩放，对角固定', () => {
    const r: TileGeom = { ...g0, rotation: 90 }
    const before = tileCorners(r)
    const hp = handlePoints(r, 20).scale.se
    const g = resizeGeom(r, 'se', [hp[0] + 0, hp[1] + 50], { lock: false }) // 屏幕向下 50 = 图块自己的「宽」方向（旋转 90° 后 x 朝下）
    near(g.width, 250); near(g.height, 100)
    const after = tileCorners(g)
    near(after[0]![0], before[0]![0]); near(after[0]![1], before[0]![1]) // nw 角没动
  })
  it('不会缩到最小边长以下', () => {
    const g = resizeGeom(g0, 'se', [90, 90], { lock: false })
    expect(g.width).toBeGreaterThanOrEqual(4); expect(g.height).toBeGreaterThanOrEqual(4)
  })
  it('锚点不在中心时（锚 0 = 左上角为旋转中心）缩放后仍自洽', () => {
    const a: TileGeom = { x: 100, y: 100, width: 200, height: 100, px: 100, py: 100, rotation: 30 }
    const before = tileCorners(a)
    const g = resizeGeom(a, 'se', tileCorners({ ...a, width: 300, height: 150 })[2]!, { lock: false })
    near(g.width, 300); near(g.height, 150)
    near(tileCorners(g)[0]![0], before[0]![0], 1e-6); near(tileCorners(g)[0]![1], before[0]![1], 1e-6)
  })
})

describe('旋转：中心不动，朝向指针', () => {
  it('指针在正上方 = 0°，正右方 = 90°，Shift 吸到 15°', () => {
    const [cx, cy] = centerOf(g0)
    near(rotateGeom(g0, [cx, cy - 100]).rotation, 0)
    near(rotateGeom(g0, [cx + 100, cy]).rotation, 90)
    expect(rotateGeom(g0, [cx + 100, cy - 30], { step: 15 }).rotation % 15).toBe(0)
  })
  it('转完中心还在原处（锚点不在中心时也是）', () => {
    const a: TileGeom = { x: 100, y: 100, width: 200, height: 100, px: 100, py: 100, rotation: 0 }
    const [c0x, c0y] = centerOf(a)
    const g = rotateGeom(a, [c0x + 80, c0y + 80])
    near(centerOf(g)[0], c0x); near(centerOf(g)[1], c0y)
  })
  it('角度标准化到 0–360', () => {
    expect(setRotation(g0, -90).rotation).toBe(270)
    expect(setRotation(g0, 360).rotation).toBe(0)
  })
})

describe('位置与尺寸（数字框）', () => {
  it('改中心、改大小都保持另一项', () => {
    const c = setCenter(g0, 500, 500)
    expect(centerOf(c)).toEqual([500, 500]); expect([c.width, c.height]).toEqual([200, 100])
    const s = setSize(g0, 400, 50)
    expect(centerOf(s)).toEqual(centerOf(g0)); expect([s.width, s.height]).toEqual([400, 50])
  })
  it('整体移动也移动旋转中心', () => {
    const m = moveGeom(g0, 10, -5)
    expect([m.x, m.y, m.px, m.py]).toEqual([110, 95, 210, 145])
  })
})

describe('写回官方字段：读 → 改 → 写 → 再读一致，不升级旧格式', () => {
  const raw = { _id: 't', texture: { src: 'a.png', anchorX: 0.5, anchorY: 0.5, scaleX: 0.25, scaleY: 0.5 }, x: 2050, y: 6050, width: 200, height: 100, rotation: 90, alpha: 0.4, levels: [], elevation: 0, sort: 3 }
  it('v14（有锚点、有贴图缩放）：改大小再读回来，位置和旋转一致', () => {
    const t = sceneTilesOf(scene(raw))[0]!
    const g = resizeGeom(t, 'se', [t.x + t.width + 30, t.y + t.height + 30], { lock: false })
    const patch = geomPatch(raw, { x: 0, y: 0 }, g)
    const back = sceneTilesOf(scene({ ...raw, ...patch }))[0]!
    ;(['x', 'y', 'width', 'height', 'px', 'py', 'rotation'] as const).forEach((k) => near(back[k], g[k], 1))
    expect(Object.keys(patch).sort()).toEqual(['height', 'rotation', 'width', 'x', 'y'])
  })
  it('旧版（没写锚点：x y 是未缩放外框左上角、绕中心转）：写回仍是旧约定', () => {
    const old = { _id: 'o', texture: { src: 'a.png' }, x: 100, y: 100, width: 200, height: 100, rotation: 30, alpha: 1, levels: [], elevation: 0, sort: 0 }
    const t = sceneTilesOf(scene(old))[0]!
    const g = moveGeom(t, 40, 20)
    const back = sceneTilesOf(scene({ ...old, ...geomPatch(old, { x: 0, y: 0 }, g) }))[0]!
    near(back.x, g.x, 1); near(back.y, g.y, 1); near(back.px, g.px, 1)
    expect((geomPatch(old, { x: 0, y: 0 }, g) as { x: number }).x).toBeCloseTo(140, 1)
  })
  it('拖着时右栏写的，和松手存下来的一模一样（两种写法、带小数）', () => {
    for (const tex of [{ src: 'a.png' }, { src: 'a.png', anchorX: 0.5, anchorY: 0.5, scaleX: 1.5, scaleY: 1 }]) {
      const old = { _id: 'o', texture: tex, x: 101, y: 99, width: 201, height: 100, rotation: 45, alpha: 1, levels: [], elevation: 0, sort: 0 }, g = { ...moveGeom(sceneTilesOf(scene(old))[0]!, 44.67, 29.78), rotation: 45.123 }
      expect(settledGeom(scene(old) as never, old, g)).toEqual(sceneTilesOf(scene({ ...old, ...geomPatch(old, { x: 0, y: 0 }, g) }))[0])
    }
  })
  it('场景有留边偏移时坐标要加回去', () => {
    const g = moveGeom({ x: 0, y: 0, width: 10, height: 10, px: 5, py: 5, rotation: 0 }, 0, 0)
    expect(geomPatch(raw, { x: 100, y: 50 }, g)).toMatchObject({ x: 105, y: 55 })
  })
  it('旋转后点选范围跟着新外框走', () => {
    const t = sceneTilesOf(scene(raw))[0]!
    const g = setRotation(t, 0)
    expect(tileContains(g, g.x + 1, g.y + 1)).toBe(true)
  })
})

describe('叠放：只改必要的排序值', () => {
  const rows = [{ id: 'a', sort: 10 }, { id: 'b', sort: 20 }, { id: 'c', sort: 30 }]
  it('上移 = 和上面一个换值，只改两个', () => {
    expect(restack(rows, 'a', 'up')).toEqual([{ id: 'b', sort: 10 }, { id: 'a', sort: 20 }])
  })
  it('置顶 / 置底', () => {
    expect(restack(rows, 'a', 'top').map((r) => r.id).sort()).toEqual(['a', 'b', 'c'])
    const out = restack(rows, 'a', 'top'), v = new Map(rows.map((r) => [r.id, r.sort])); out.forEach((r) => v.set(r.id, r.sort))
    expect([...v.entries()].sort((x, y) => x[1] - y[1]).map((e) => e[0])).toEqual(['b', 'c', 'a'])
  })
  it('到头了 = 什么也不改', () => {
    expect(restack(rows, 'c', 'up')).toEqual([]); expect(restack(rows, 'a', 'down')).toEqual([]); expect(restack(rows, 'c', 'top')).toEqual([]); expect(restack(rows, 'x', 'up')).toEqual([])
  })
  it('排序值相同（官方允许）：换完仍严格升序，换完顺序对', () => {
    const tie = [{ id: 'a', sort: 5 }, { id: 'b', sort: 5 }, { id: 'c', sort: 5 }]
    const out = restack(tie, 'a', 'up'), v = new Map(tie.map((r) => [r.id, r.sort])); out.forEach((r) => v.set(r.id, r.sort))
    const order = [...v.entries()].sort((x, y) => x[1] - y[1]).map((e) => e[0])
    expect(order.indexOf('b')).toBeLessThan(order.indexOf('a'))
    expect(new Set(v.values()).size).toBe(3)
  })
})

describe('新图块、复制、换贴图', () => {
  it('新图块读回来：中心、大小、旋转都对；要写出官方必需字段', () => {
    const d = newTileDoc({ id: 'n1', src: 'trpg-asset/x.png', cx: 300, cy: 400, width: 140, height: 70, rotation: 45, levels: ['L1'], sort: 7 }, { x: 0, y: 0 })
    const t = sceneTilesOf(scene(d))[0]!
    near(centerOf(t)[0], 300); near(centerOf(t)[1], 400); expect([t.width, t.height, t.rotation, t.levels]).toEqual([140, 70, 45, ['L1']])
    expect(d).toMatchObject({ hidden: false, locked: false, alpha: 1, elevation: 0, sort: 7 })
  })
  it('复制：新编号、偏移、叠在上面；不带行为；原件不变', () => {
    const raw = { _id: 'a', x: 10, y: 20, width: 5, height: 5, sort: 1, flags: { m: { actions: [{ id: 'z' }] } }, texture: { src: 's' } }
    const c = copyTileDoc(raw, 'b', 50, 2)
    expect(c).toMatchObject({ _id: 'b', x: 60, y: 70, sort: 2 }); expect('flags' in c).toBe(false)
    expect(raw.x).toBe(10); expect(raw.flags).toBeTruthy()
  })
  it('换贴图只换 src，别的贴图字段留着', () => {
    expect(retexturePatch({ texture: { src: 'a', scaleX: 2, anchorX: 0.5 } }, 'b')).toEqual({ texture: { src: 'b', scaleX: 2, anchorX: 0.5 } })
  })
  it('视频判断按扩展名', () => {
    expect(isVideoSrc('a/b.webm')).toBe(true); expect(isVideoSrc('a/b.MP4?x=1')).toBe(true); expect(isVideoSrc('a/b.png')).toBe(false)
  })
  it('卡片默认大小：格要有网格，像素随时可换', () => {
    expect(sizeInPx({ unit: 'grid', width: 2, height: 2 }, 70)).toEqual({ width: 140, height: 140 })
    expect(sizeInPx({ unit: 'grid', width: 2, height: 2 }, null)).toBeNull()
    expect(sizeInPx({ unit: 'px', width: 90, height: 30 }, null)).toEqual({ width: 90, height: 30 })
    expect(sizeInPx({ unit: 'px', width: 0, height: 30 }, 70)).toBeNull()
  })
})
