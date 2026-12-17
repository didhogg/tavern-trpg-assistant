// M3 工具的纯计算：工具集、测距读数、画图、网格校准（设计 D02-C / D03 / D03-M3）。
import type { Geometry } from 'geojson'
import { describe, expect, it } from 'vitest'
import type { GridSpec } from '../../src/core/map/grid'
import { DRAW_CATS, DRAW_MODES, canFinish, defaultName, prefixOf, snapDraw, toGeometry } from '../../src/ui/map-next/tool-draw'
import { hitFeature, nearestVertex, pxShape, shifted, vertexList, withVertex } from '../../src/ui/map-next/tool-select'
import { ERR, initialCalib, nudge, resizeBox, shiftOf, textOf, toPatch, validate, withBox, withField } from '../../src/ui/map-next/tool-calibrate'
import { measureText, segmentLines } from '../../src/ui/map-next/tool-measure'
import { BUILTIN_SETS, MIN_ONE_TOOL, blankPrefs, copySet, createSet, deleteSet, moveTool, renameSet, sanitizePrefs, setNameError, toggleTool } from '../../src/ui/map-next/tool-sets'

const grid = (o: Partial<GridSpec> = {}): GridSpec => ({ type: 1, size: 50, distance: 5, units: '尺', shiftX: 0, shiftY: 0, visible: true, calibrated: true, ...o })

describe('工具集', () => {
  it('内置两个集都是 画图→网格→测距 固定顺序', () => { expect(BUILTIN_SETS.map((s) => s.tools.join())).toEqual(['draw,grid,measure', 'draw,grid,measure']) })
  it('名称：空 / 内置名 / 重名都拦，trim 后可用', () => {
    let p = createSet(blankPrefs(), '  我的地城  ')
    expect(p.customToolSets[0]!.name).toBe('我的地城')
    expect(setNameError(p, '')).toBe('工具集名称不能为空')
    expect(setNameError(p, '通用')).toBe('已有同名工具集，请换个名称')
    expect(setNameError(p, '跑团')).toBe('已有同名工具集，请换个名称')
    expect(setNameError(p, '我的地城')).toBe('已有同名工具集，请换个名称')
    expect(setNameError(p, '我的地城', p.customToolSets[0]!.id)).toBe('')
    expect(() => createSet(p, '我的地城')).toThrow()
    p = renameSet(p, p.customToolSets[0]!.id, '新名')
    expect(p.customToolSets[0]!.name).toBe('新名')
  })
  it('最后 1 项不许取消勾选；排序首尾不动；复制内置得到可编辑副本；删除回到通用', () => {
    let p = copySet(blankPrefs(), 'general')
    const id = p.customToolSets[0]!.id
    expect(p.customToolSets[0]!.name).toBe('通用 副本')
    expect(p.activeToolSetId).toBe(id)
    p = toggleTool(p, id, 'draw').prefs; p = toggleTool(p, id, 'grid').prefs
    const last = toggleTool(p, id, 'measure')
    expect(last.error).toBe(MIN_ONE_TOOL)
    expect(last.prefs.customToolSets[0]!.tools).toEqual(['measure'])
    p = toggleTool(p, id, 'draw').prefs
    expect(p.customToolSets[0]!.tools).toEqual(['measure', 'draw'])
    expect(moveTool(p, id, 'draw', -1).customToolSets[0]!.tools).toEqual(['draw', 'measure'])
    expect(moveTool(p, id, 'measure', -1)).toBe(p)
    expect(deleteSet(p, id).activeToolSetId).toBe('general')
    expect(copySet(copySet(blankPrefs(), 'general'), 'general').customToolSets.map((s) => s.name)).toEqual(['通用 副本', '通用 副本 2'])
  })
  it('本机坏数据逐项丢弃', () => {
    const p = sanitizePrefs({ activeToolSetId: 'custom:nope', customToolSets: [{ id: 'custom:a', name: '好', tools: ['draw', 'x', 'draw'] }, { id: 'custom:b', name: '通用', tools: ['draw'] }, { id: 'bad', name: 'z', tools: ['draw'] }, { id: 'custom:c', name: '空', tools: [] }, 5] })
    expect(p.customToolSets).toEqual([{ id: 'custom:a', name: '好', tools: ['draw'] }])
    expect(p.activeToolSetId).toBe('general')
    expect(sanitizePrefs('x')).toEqual(blankPrefs())
  })
})

describe('测距读数', () => {
  const pts = [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 50 }]
  it('没校准只说占图宽，不编尺数', () => { expect(measureText(pts, null, 1000)).toBe('占图宽 15.0%'); expect(measureText(pts.slice(0, 1), null, 1000)).toBe('') })
  it('已校准：有单位 ≈ 尺（格），无单位只写格', () => {
    expect(measureText(pts, grid(), 1000)).toBe('≈ 15 尺（3.0 格）')
    expect(measureText(pts, grid({ units: '格' }), 1000)).toBe('3.0 格')
  })
  it('分段明细', () => { expect(segmentLines(pts, grid(), 1000)).toEqual(['① 起点 → 拐点1：10 尺（2.0 格）', '② 拐点1 → 终点：5 尺（1.0 格）']) })
})

describe('画图', () => {
  it('默认名取同层最大序号 +1，允许重名', () => {
    expect(defaultName('新地点', [])).toBe('新地点 1')
    expect(defaultName('新地点', ['新地点 1', '新地点 7', '新地点 x', '别的 9'])).toBe('新地点 8')
  })
  it('几何：点 / 线 / 面（面自动闭合），最少点数', () => {
    expect(toGeometry('point', [{ x: 1.234, y: 2 }])).toEqual({ type: 'Point', coordinates: [1.23, 2] })
    expect(toGeometry('area', [{ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 4, y: 4 }])).toEqual({ type: 'Polygon', coordinates: [[[0, 0], [4, 0], [4, 4], [0, 0]]] })
    expect([canFinish('line', 1), canFinish('line', 2), canFinish('area', 2), canFinish('area', 3)]).toEqual([false, true, false, true])
  })
  it('吸附：只吸已校准方格；Alt 自由；关吸附不吸', () => {
    expect(snapDraw(grid(), { x: 52, y: 48 }, true, false)).toEqual({ pt: { x: 50, y: 50 }, snapped: true })
    expect(snapDraw(grid(), { x: 70, y: 70 }, true, false).pt).toEqual({ x: 75, y: 75 })
    expect(snapDraw(grid(), { x: 52, y: 48 }, true, true).snapped).toBe(false)
    expect(snapDraw(grid(), { x: 52, y: 48 }, false, false).snapped).toBe(false)
    expect(snapDraw(null, { x: 52, y: 48 }, true, false).snapped).toBe(false)
  })
})

describe('网格校准', () => {
  it('官方默认格宽合理就沿用；不合理按公式', () => {
    expect(initialCalib({ w: 1600, h: 1000 }, { x: 800, y: 500 }, grid({ calibrated: false, size: 100 })).size).toBe(100)
    expect(initialCalib({ w: 1600, h: 1000 }, { x: 800, y: 500 }, grid({ calibrated: false, size: 400 })).size).toBe(63) // round(1000/16 = 62.5)
    expect(initialCalib({ w: 400, h: 400 }, { x: 200, y: 200 }, null).size).toBe(32)
    expect(initialCalib({ w: 8000, h: 8000 }, { x: 0, y: 0 }, null).size).toBe(120)
  })
  it('小底图回落 1×1；框边长 = 格宽 × 倍数', () => {
    expect(initialCalib({ w: 280, h: 280 }, { x: 140, y: 140 }, null).box).toBe(1)
    expect(initialCalib({ w: 1000, h: 1000 }, { x: 500, y: 500 }, null).box).toBe(3)
  })
  it('偏移由框位置推出：线在 -shift + k·size', () => {
    const c = { size: 70, boxX: 152, boxY: -20, box: 1 as const, distance: 5, units: '尺' }
    expect(shiftOf(c)).toEqual({ x: -12, y: -50 }) // 152 mod 70 = 12；-20 mod 70 = 50
    expect(toPatch(c)).toMatchObject({ type: 1, size: 70, shiftX: -12, shiftY: -50, distance: 5, units: '尺' })
  })
  it('校验文案：四项出错各一句，合法无错', () => {
    expect(validate(textOf({ size: 70, boxX: 0, boxY: 0, box: 1, distance: 5, units: '尺' }))).toEqual({})
    expect(validate({ size: '9', shiftX: '1.5', shiftY: 'a', distance: '0', units: ' ' })).toEqual({ size: ERR.size, shiftX: ERR.shift, shiftY: ERR.shift, distance: ERR.distance, units: ERR.units })
    expect(validate({ size: '70.25', shiftX: '0', shiftY: '0', distance: '5.123', units: '一二三四五六七' }).size).toBe(ERR.size)
    expect(validate({ size: '70.5', shiftX: '-3', shiftY: '0', distance: '2.5', units: '米' })).toEqual({})
  })
  it('改格宽框中心不动；1×1↔3×3 中心不动；拖角锚定对角；键盘微调', () => {
    const c = { size: 70, boxX: 100, boxY: 100, box: 1 as const, distance: 5, units: '尺' }
    const w = withField(c, 'size', '90')
    expect(w.boxX + 45).toBe(135)
    const b = withBox(c, 3)
    expect([b.boxX + 105, b.boxY + 105]).toEqual([135, 135])
    const r = resizeBox(c, 2, { x: 270, y: 240 }) // 右下角拖：锚点左上 (100,100)，边长取 170
    expect([r.size, r.boxX, r.boxY]).toEqual([170, 100, 100])
    const r0 = resizeBox(c, 0, { x: 30, y: 60 }) // 左上角拖：锚点右下 (170,170)，边长取 140
    expect([r0.size, r0.boxX, r0.boxY]).toEqual([140, 30, 30])
    expect(nudge(c, 'ArrowRight', false)!.boxX).toBe(101)
    expect(nudge(c, 'ArrowDown', true)!.boxY).toBe(105)
    expect(nudge(c, '+', false)!.size).toBe(70.5)
    expect(nudge(c, '-', false)!.size).toBe(69.5)
    expect(nudge(c, 'a', false)).toBeNull()
  })
})

describe('T2 选择：命中、顶点、拖移（设计 D03 T2 分支 0）', () => {
  const items = {
    markers: [{ key: 'L/m', layerId: 'L', id: 'm', name: '酒馆', categoryId: '', x: 100, y: 100, opacity: 1 }],
    streets: [{ key: 'L/r', layerId: 'L', id: 'r', name: '路', points: [[0, 200], [300, 200]] as Array<[number, number]>, river: false, opacity: 1 }],
    regions: [
      { key: 'L/big', layerId: 'L', id: 'big', name: '大', polygons: [[[0, 0], [400, 0], [400, 400], [0, 400], [0, 0]] as Array<[number, number]>], geometry: { type: 'Polygon' as const, coordinates: [[[0, 0], [400, 0], [400, 400], [0, 400], [0, 0]]] }, color: '', opacity: 1 },
      { key: 'L/small', layerId: 'L', id: 'small', name: '小', polygons: [[[250, 250], [350, 250], [350, 350], [250, 350], [250, 250]] as Array<[number, number]>], geometry: { type: 'Polygon' as const, coordinates: [[[250, 250], [350, 250], [350, 350], [250, 350], [250, 250]]] }, color: '', opacity: 1 },
    ],
  }
  const id = (x: number, y: number): [number, number] => [x, y]
  it('点标记优先于线，线优先于面，叠着的面取最小的；点空白什么也不中', () => {
    expect(hitFeature(items, { x: 104, y: 103 }, 1)).toBe('L/m')
    expect(hitFeature(items, { x: 50, y: 203 }, 1)).toBe('L/r')
    expect(hitFeature(items, { x: 300, y: 300 }, 1)).toBe('L/small')
    expect(hitFeature(items, { x: 50, y: 50 }, 1)).toBe('L/big')
    expect(hitFeature(items, { x: 500, y: 500 }, 1)).toBeNull()
  })
  it('命中半径按屏幕像素算：放大 2 倍后同样的屏幕距离对应更小的场景距离', () => {
    expect(hitFeature(items, { x: 100, y: 108 }, 1)).toBe('L/m')
    expect(hitFeature(items, { x: 100, y: 108 }, 4)).not.toBe('L/m')
  })
  const poly: Geometry = { type: 'Polygon', coordinates: [[[0, 0], [10, 0], [10, 10], [0, 10], [0, 0]]] }
  it('面的闭合收尾点不单列顶点；拖起点时收尾点一起动', () => {
    const vs = vertexList(poly, id)
    expect(vs.map((v) => v.ref.join())).toEqual(['0,0', '0,1', '0,2', '0,3'])
    const g = withVertex(poly, [0, 0], [-5, -5]) as Extract<Geometry, { type: 'Polygon' }>
    expect(g.coordinates[0]![0]).toEqual([-5, -5])
    expect(g.coordinates[0]![4]).toEqual([-5, -5])
    expect((poly as Extract<Geometry, { type: 'Polygon' }>).coordinates[0]![0]).toEqual([0, 0]) // 原几何不被改
  })
  it('整体平移经图层坐标换算：经纬度图层也按场景像素移动', () => {
    const toPx = (lng: number, lat: number): [number, number] => [lng * 10, -lat * 10]
    const fromPx = (x: number, y: number): [number, number] => [x / 10, 0 - y / 10]
    const line: Geometry = { type: 'LineString', coordinates: [[1, 1], [2, 2]] }
    const moved = shifted(line, 20, 10, toPx, fromPx) as Extract<Geometry, { type: 'LineString' }>
    expect(moved.coordinates).toEqual([[3, 0], [4, 1]])
    expect(pxShape(line, toPx).parts[0]).toEqual([{ x: 10, y: -10 }, { x: 20, y: -20 }])
  })
  it('最近顶点只在屏幕半径内才算', () => {
    const vs = vertexList(poly, id)
    expect(nearestVertex(vs, { x: 9, y: 1 }, 4)?.ref.join()).toBe('0,1') // 放大 4 倍：屏幕 12px = 场景 3px
    expect(nearestVertex(vs, { x: 5, y: 5 }, 4)).toBeNull()
  })
})

describe('T2 / T1 设计对齐 5e2d5469', () => {
  it('画图类别只有手画·地点 / 道路·河流 / 区块·地势，不再有「自定义」，默认名前缀对应', () => {
    expect(DRAW_CATS.point).toEqual(['place'])
    expect(DRAW_CATS.line).toEqual(['road', 'river'])
    expect(DRAW_CATS.area).toEqual(['region', 'terrain'])
    expect(prefixOf('point', 'place')).toBe('新地点')
    expect(prefixOf('line', 'river')).toBe('新河流')
    expect(prefixOf('area', 'terrain')).toBe('新地势')
  })
  it('T2 子操作最左固定是选择', () => { expect(DRAW_MODES.map((m) => m.mode)).toEqual(['select', 'point', 'line', 'area']) })
})
