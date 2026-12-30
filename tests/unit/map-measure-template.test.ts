// 范围模板与多层补齐纯逻辑单测（P8-6C 后）：四种形状、填数与拖出一致、墙/门/矮墙截断、限知不露墙不计数、
//   旧版 templates[] 与 v14 MeasuredTemplate 换算、存库剥离、sceneView 分流、下层底图勾选与高度重叠提醒。
import { describe, expect, it } from 'vitest'
import { CONE_ANGLE, templateRegion, templatesOf, TEMPLATE_KINDS } from '../../src/core/map/objects'
import { dragShape, measureTemplate, placedShape, pxOf, sizeText, valueOf, withSize, type Footprint, type Scale } from '../../src/core/map/measure-template'
import { wallOf } from '../../src/core/map/scene-lighting'
import { toCurrentScene } from '../../src/core/map/content/foundry-migrate'
import { withoutPlayState } from '../../src/core/map/explored'
import { sceneView } from '../../src/core/map/scene-view'
import { levelBelowOf, lowerLevelsOf, overlappingLevels, withLevelBelow } from '../../src/core/map/floor-height'
import { tileFade } from '../../src/core/map/roof-fade'
import type { SceneTile } from '../../src/core/map/scene-frame'
import type { Known } from '../../src/core/map/fog-known'

const scale: Scale = { unitsPerPx: 5 / 100, unit: '尺', cellPx: 100 }
const makeWall = (id: string, c: [number, number, number, number], doc: Record<string, unknown> = {}) =>
  wallOf({ id, c, doc: { sight: 20, light: 20, ...doc } }, (d) => d * 20)
const tok = (key: string, x: number, y: number, size = 100): Footprint => ({ key, x, y, width: size, height: size, rotation: 0 })

describe('四种形状、填数与读数', () => {
  it('线形改名且四种标签正确', () => {
    expect(TEMPLATE_KINDS.map((k) => k.label)).toEqual(['圆形', '锥形', '方形', '线形'])
  })

  it('拖出与填数一致（圆、锥圆弧/平底、线、正方形/矩形）', () => {
    const circle = dragShape('circle', { x: 100, y: 100 }, { x: 500, y: 100 }, { widthPx: 100 })!
    expect(circle).toEqual({ type: 'circle', x: 100, y: 100, radius: 400 })
    expect(withSize(placedShape('circle', { x: 100, y: 100 }, 200, { widthPx: 100 }), 'radius', 400)).toEqual(circle)

    const cone = dragShape('cone', { x: 0, y: 0 }, { x: 0, y: 300 }, { widthPx: 100, angle: 60, curvature: 'flat' })!
    expect(cone).toEqual({ type: 'cone', x: 0, y: 0, radius: 300, angle: 60, rotation: 90, curvature: 'flat' })
    expect(withSize(cone, 'angle', 90)).toMatchObject({ angle: 90, radius: 300, rotation: 90 })
    expect(dragShape('cone', { x: 0, y: 0 }, { x: 100, y: 0 }, { widthPx: 100 })).toMatchObject({ angle: CONE_ANGLE, curvature: 'round' })

    const line = dragShape('line', { x: 0, y: 0 }, { x: 600, y: 0 }, { widthPx: 100 })!
    expect(line).toEqual({ type: 'line', x: 0, y: 0, length: 600, width: 100, rotation: 0 })
    expect(withSize(withSize(line, 'length', 300), 'width', 200)).toEqual({ type: 'line', x: 0, y: 0, length: 300, width: 200, rotation: 0 })

    const sq = dragShape('rectangle', { x: 100, y: 100 }, { x: 250, y: 180 }, { widthPx: 100, square: true })!
    expect(sq).toEqual({ type: 'rectangle', x: 100, y: 100, width: 150, height: 150, rotation: 0 })
    expect(withSize(sq, 'side', 300)).toMatchObject({ width: 300, height: 300 })

    const rect = dragShape('rectangle', { x: 100, y: 100 }, { x: 40, y: 20 }, { widthPx: 100, square: false })!
    expect(rect).toEqual({ type: 'rectangle', x: 40, y: 20, width: 60, height: 80, rotation: 0 })
    expect(withSize(rect, 'width', 120)).toMatchObject({ width: 120, height: 80 })
  })

  it('有网格写尺数，没校准写 % 图宽，不编尺数', () => {
    const circle = { type: 'circle' as const, x: 0, y: 0, radius: 400 }
    expect(sizeText(circle, scale, 2000)).toBe('半径 20 尺')
    expect(sizeText(circle, null, 2000)).toBe('半径 20% 图宽')
    expect(pxOf(20, scale, 2000)).toBe(400)
    expect(valueOf(400, null, 2000)).toBe(20)
    expect(sizeText({ type: 'cone', x: 0, y: 0, radius: 300, angle: 53.13, rotation: 0 }, scale, 2000)).toBe('长 15 尺 · 53.1°')
    expect(sizeText({ type: 'line', x: 0, y: 0, length: 600, width: 100, rotation: 0 }, scale, 2000)).toBe('长 30 尺 × 宽 5 尺')
    expect(sizeText({ type: 'rectangle', x: 0, y: 0, width: 300, height: 300, rotation: 0 }, scale, 2000)).toBe('边长 15 尺')
    expect(sizeText({ type: 'rectangle', x: 0, y: 0, width: 300, height: 200, rotation: 0 }, scale, 2000)).toBe('15 尺 × 10 尺')
  })
})

describe('墙截断（实墙、关门、开门、矮墙）与限知', () => {
  const circle = { type: 'circle' as const, x: 0, y: 0, radius: 300 }
  const behind = tok('tokens:behind', 120, -50, 100)
  const front = tok('tokens:front', -180, -50, 100)

  it('实墙与关门截断、开门放行、无视线阻挡的墙放行', () => {
    const solid = [makeWall('w1', [80, -400, 80, 400])]
    const resSolid = measureTemplate({ shape: circle, cell: 100, walls: solid, tokens: [front, behind] })
    expect(resSolid.clipped).toBe(true)
    expect(resSolid.dashed.length).toBeGreaterThan(0)
    expect(resSolid.covered).toEqual(['tokens:front'])

    const closedDoor = [makeWall('d1', [80, -400, 80, 400], { door: 1, ds: 0 })]
    expect(measureTemplate({ shape: circle, cell: 100, walls: closedDoor, tokens: [front, behind] }).covered).toEqual(['tokens:front'])

    const openDoor = [makeWall('d1', [80, -400, 80, 400], { door: 1, ds: 1 })]
    expect(measureTemplate({ shape: circle, cell: 100, walls: openDoor, tokens: [front, behind] }).covered).toEqual(['tokens:front', 'tokens:behind'])

    const passWall = [makeWall('p1', [80, -400, 80, 400], { sight: 0, light: 0, move: 20 })]
    expect(measureTemplate({ shape: circle, cell: 100, walls: passWall, tokens: [front, behind] }).covered).toEqual(['tokens:front', 'tokens:behind'])
  })

  it('矮墙按眼高过滤：传给 measureTemplate 的是已按眼高筛选的墙', () => {
    const lowWall = makeWall('lw', [80, -400, 80, 400], { flags: { 'wall-height': { bottom: 0, top: 3 } } })
    expect(lowWall.band).toEqual([0, 3])
    const lowActive = [lowWall].filter((w) => !w.band || (2 >= w.band[0] && 2 < w.band[1]))
    const highActive = [lowWall].filter((w) => !w.band || (5 >= w.band[0] && 5 < w.band[1]))
    expect(measureTemplate({ shape: circle, cell: 100, walls: lowActive, tokens: [front, behind] }).covered).toEqual(['tokens:front'])
    expect(measureTemplate({ shape: circle, cell: 100, walls: highActive, tokens: [front, behind] }).covered).toEqual(['tokens:front', 'tokens:behind'])
  })

  it('限知下没探过的墙不参与截断、只靠可见棋子列表计数', () => {
    const unexploredWall = [makeWall('uw', [80, -400, 80, 400])]
    const knownLeftOnly: Known = (x) => x < 0
    const res = measureTemplate({ shape: circle, cell: 100, walls: unexploredWall, known: knownLeftOnly, tokens: [front] })
    // 没探过的墙（x=80）不截断，所以 clipped = false，不透露墙在哪
    expect(res.clipped).toBe(false)
    expect(res.covered).toEqual(['tokens:front'])
  })
})

describe('Foundry 旧版 templates[] 与 v14 模板导入换算', () => {
  it('按官方 BaseRegion._migrateMeasuredTemplateData 换算四种形状，中文名、无权限无作者、幂等', () => {
    const raw = {
      _id: 'S1', name: '测试', width: 1000, height: 1000,
      grid: { type: 1, size: 100, distance: 5 },
      levels: [{ _id: 'lv1', name: '一层', sort: 0 }],
      templates: [
        { _id: 'tC', t: 'circle', x: 100, y: 200, distance: 20, direction: 0, fillColor: '#ff5500', author: 'abc1234567890123' },
        { _id: 'tK', t: 'cone', x: 50, y: 60, distance: 15, direction: 90, angle: 60, fillColor: '#00ff00' },
        { _id: 'tR', t: 'rect', x: 0, y: 0, distance: 10, direction: 45, fillColor: '#0000ff' },
        { _id: 'tL', t: 'ray', x: 10, y: 20, distance: 30, direction: 0, width: 5, fillColor: '#ffff00' },
      ],
    }
    const once = toCurrentScene(raw).scene as Record<string, unknown>
    const regions = once.regions as Array<Record<string, unknown>>
    expect(regions).toHaveLength(4)
    expect(regions.map((r) => r.name)).toEqual(['圆形模板', '锥形模板', '方形模板', '线形模板'])
    expect(regions.every((r) => !('ownership' in r))).toBe(true)
    expect(regions.every((r) => (r.flags as Record<string, Record<string, unknown>>).core?.MeasuredTemplate === true)).toBe(true)
    expect(regions.every((r) => (r.flags as Record<string, Record<string, unknown>>)['trpg-assistant']?.template === true)).toBe(true)
    const rectShape = (regions[2]!.shapes as Array<Record<string, unknown>>)[0]!
    expect(rectShape.anchorX).toBe(0)
    expect(rectShape.anchorY).toBe(0)
    expect(rectShape.rotation).toBe(0)
    expect(rectShape.width).toBeCloseTo(Math.cos(Math.PI / 4) * 200, 5)
    expect(rectShape.height).toBeCloseTo(Math.sin(Math.PI / 4) * 200, 5)
    const loaded = templatesOf(once)
    expect(loaded).toHaveLength(4)
    expect(loaded[0]!.shape).toEqual({ type: 'circle', x: 100, y: 200, radius: 400 })
    expect(loaded[1]!.shape).toEqual({ type: 'cone', x: 50, y: 60, radius: 300, angle: 60, rotation: 90, curvature: 'round' })
    expect(loaded[3]!.shape).toEqual({ type: 'line', x: 10, y: 20, length: 600, width: 100, rotation: 0 })
    const kept = ((once.flags as Record<string, Record<string, unknown>>)['trpg-assistant']?.kept ?? []) as Array<{ path: string }>
    expect(kept.map((k) => k.path)).toEqual(['templates.tC', 'templates.tK', 'templates.tR', 'templates.tL'])
    // 再跑一次幂等
    expect(toCurrentScene(once).scene).toBe(once)
  })

  it('v14 区域带 flags.core.MeasuredTemplate 时补上插件标记并把英文名换成中文（自定义名保留）', () => {
    const raw = {
      _id: 'S2', levels: [{ _id: 'lv1' }],
      regions: [
        { _id: 'r1', name: 'Circle Template', shapes: [{ type: 'circle', x: 0, y: 0, radius: 100 }], flags: { core: { MeasuredTemplate: true } } },
        { _id: 'r2', name: '我的火球', shapes: [{ type: 'circle', x: 0, y: 0, radius: 200 }], flags: { core: { MeasuredTemplate: true } } },
        { _id: 'r3', name: '普通区域', shapes: [{ type: 'circle', x: 0, y: 0, radius: 50 }] },
      ],
    }
    const got = toCurrentScene(raw).scene as Record<string, unknown>
    const rs = got.regions as Array<Record<string, unknown>>
    expect(rs[0]!.name).toBe('圆形模板')
    expect((rs[0]!.flags as Record<string, Record<string, unknown>>)['trpg-assistant']?.template).toBe(true)
    expect(rs[1]!.name).toBe('我的火球')
    expect((rs[1]!.flags as Record<string, Record<string, unknown>>)['trpg-assistant']?.template).toBe(true)
    expect((rs[2]!.flags as Record<string, unknown> | undefined)?.['trpg-assistant']).toBeUndefined()
    expect(toCurrentScene(got).scene).toBe(got)
  })
})

describe('存库剥离与 sceneView 分流', () => {
  it('withoutPlayState 剥离所有来源的范围模板，保留普通区域', () => {
    const scene = {
      regions: [
        templateRegion('t1', '圆形模板', { type: 'circle', x: 0, y: 0, radius: 100 }),
        { _id: 'r1', name: '沼泽', shapes: [{ type: 'circle', x: 0, y: 0, radius: 50 }] },
      ],
    }
    expect(withoutPlayState(scene).regions).toEqual([{ _id: 'r1', name: '沼泽', shapes: [{ type: 'circle', x: 0, y: 0, radius: 50 }] }])
  })

  it('sceneView 把模板单独放到 templates，不混进 items / paint / narrative', () => {
    const scene = {
      _id: 'S3', width: 1000, height: 1000,
      levels: [{ _id: 'lv1', name: '一层', sort: 0 }],
      regions: [
        templateRegion('t1', '圆形模板', { type: 'circle', x: 200, y: 200, radius: 100 }, { color: '#ff0000', locked: true }),
        { _id: 'r1', name: '大厅', shapes: [{ type: 'rectangle', x: 0, y: 0, width: 100, height: 100, rotation: 0 }] },
      ],
    }
    const view = sceneView(scene, { level: 'lv1', limited: false, marks: new Set() })
    expect(view.items.map((i) => i.id)).toEqual(['r1'])
    expect(view.narrative.map((i) => i.id)).toEqual(['r1'])
    expect(view.templates.map((i) => [i.id, i.name, i.locked, i.checked])).toEqual([['t1', '圆形模板', true, true]])
  })
})

describe('下层底图勾选与屋顶淡出参数', () => {
  it('withLevelBelow 只改下层，原样保留更高楼层和 visibility 其他字段', () => {
    const scene = {
      levels: [
        { _id: 'b1', name: '地下', sort: 0, elevation: { bottom: -10, top: 0 } },
        { _id: 'f1', name: '一楼', sort: 1, elevation: { bottom: 0, top: 10 } },
        { _id: 'f2', name: '二楼', sort: 2, elevation: { bottom: 10, top: 20 }, visibility: { levels: ['f3'], fog: true } },
        { _id: 'f3', name: '三楼', sort: 3, elevation: { bottom: 20, top: 30 } },
      ],
    }
    expect(lowerLevelsOf(scene, 'f2').map((l) => l._id)).toEqual(['f1', 'b1'])
    const next = withLevelBelow(scene, 'f2', ['f1'])
    expect(levelBelowOf(next, 'f2')).toEqual(['f1'])
    expect(((next.levels as Array<Record<string, unknown>>)[2]!).visibility).toEqual({ levels: ['f1', 'f3'], fog: true })
  })

  it('overlappingLevels 检测真正重叠区间，相邻不算重叠', () => {
    expect(overlappingLevels({ levels: [{ _id: 'a', elevation: { bottom: 0, top: 10 } }, { _id: 'b', elevation: { bottom: 10, top: 20 } }] })).toEqual([])
    expect(overlappingLevels({ levels: [{ _id: 'a', elevation: { bottom: 0, top: 20 } }, { _id: 'b', elevation: { bottom: 15, top: 30 } }] })).toEqual([['a', 'b']])
  })

  it('tileFade 支持 none / fade(1) / radial(4) 与保留未知模式', () => {
    const base: SceneTile = { id: 'tile', x: 0, y: 0, width: 400, height: 400, px: 200, py: 200, rotation: 0, alpha: 1, hidden: false, src: 'r.png', fit: 'fill', mirrorX: false, mirrorY: false, kind: 'tile', order: [10, 0], levels: [] }
    const walker = [{ x: 100, y: 100, size: 100, elevation: 0 }]
    expect(tileFade({ ...base, occlusion: { modes: [], alpha: 0 } }, walker)).toBeNull()
    expect(tileFade({ ...base, occlusion: { modes: [1], alpha: 0.25 } }, walker)).toEqual({ alpha: 0.25 })
    expect(tileFade({ ...base, occlusion: { modes: [4], alpha: 0 } }, walker)).toEqual({ alpha: 0, holes: [{ x: 100, y: 100, r: 100 }] })
  })
})
