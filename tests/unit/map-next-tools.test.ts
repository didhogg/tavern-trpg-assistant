// M3 工具的纯计算：工具集、测距读数、画图、网格校准（设计 D02-C / D03 / D03-M3）。
import type { Geometry } from 'geojson'
import { describe, expect, it } from 'vitest'
import type { GridSpec } from '../../src/core/map/grid'
import { DRAW_MODES, DRAW_TYPES, canFinish, cleanTypeName, defaultName, defaultStyle, kindOfGeometry, layerOfType, setsOf, snapDraw, swatches, toGeometry, typePrefix, typesOf, usedCustomTypes } from '../../src/ui/map-next/tool-draw'
import { areaLook, lineLook, pointLook, pointScale } from '../../src/ui/map-next/vector'
import { drawItems, readFeatureStyle } from '../../src/core/map/layers'
import { hitFeature, nearestVertex, pxShape, shifted, vertexList, withVertex } from '../../src/ui/map-next/tool-select'
import { anchorPt, calibRevealBox, ERR, initialCalib, lineColor, nextLineColor, nudge, resizeByHandle, resizeByRail, sameCalib, shiftOf, SIZE_MAX, SIZE_MIN, spanCells, textOf, toPatch, validate, withField, withFilenameGrid, type Calib } from '../../src/ui/map-next/tool-calibrate'
import { measureText, segmentLines } from '../../src/ui/map-next/tool-measure'
import { BUILTIN_SETS, MIN_ONE_TOOL, blankPrefs, copySet, createSet, deleteSet, moveTool, renameSet, sanitizePrefs, setNameError, toggleTool } from '../../src/ui/map-next/tool-sets'

const grid = (o: Partial<GridSpec> = {}): GridSpec => ({ type: 1, size: 50, distance: 5, units: '尺', shiftX: 0, shiftY: 0, visible: true, calibrated: true, ...o })

describe('工具集', () => {
  it('内置两个集都是 画图→网格→测距→迷雾 固定顺序', () => { expect(BUILTIN_SETS.map((s) => s.tools.join())).toEqual(['draw,grid,measure,fog', 'draw,grid,measure,fog']) })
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
    p = toggleTool(p, id, 'draw').prefs; p = toggleTool(p, id, 'grid').prefs; p = toggleTool(p, id, 'fog').prefs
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
  it('旧工具集里的墙门读成画图，重复的去掉', () => {
    const got = sanitizePrefs({ activeToolSetId: 'custom:a', customToolSets: [{ id: 'custom:a', name: '旧的', tools: ['walls', 'measure', 'draw'] }, { id: 'custom:b', name: '只有墙门', tools: ['walls'] }] })
    expect(got.customToolSets.map((x) => x.tools)).toEqual([['draw', 'measure'], ['draw']])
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

describe('网格校准（锚点模型，整数格宽）', () => {
  const IMG = { w: 1680, h: 1120 }
  const cal = (o: Partial<Calib> = {}): Calib => ({ size: 70, ax: 0, ay: 0, distance: 5, units: '尺', ...o })
  it('官方默认格宽合理就沿用；不合理按公式；已校准的方格原样', () => {
    expect(initialCalib({ w: 1600, h: 1000 }, grid({ calibrated: false, size: 100 })).size).toBe(100)
    expect(initialCalib({ w: 1600, h: 1000 }, grid({ calibrated: false, size: 400 })).size).toBe(63) // round(1000/16 = 62.5)
    expect(initialCalib({ w: 400, h: 400 }, null).size).toBe(32)
    expect(initialCalib({ w: 8000, h: 8000 }, null).size).toBe(120)
    expect(initialCalib({ w: 1600, h: 1000 }, grid({ calibrated: true, size: 400, shiftX: 0, shiftY: 0 })).size).toBe(400)
  })
  it('标尺落点：永远在地图左上角（未校准 0,0），不看当前视野；已校准 = 第一个落在图内的格线交点', () => {
    expect(initialCalib(IMG, grid({ calibrated: false, size: 70 }))).toMatchObject({ ax: 0, ay: 0 })
    const c = initialCalib(IMG, grid({ calibrated: true, size: 70, shiftX: 12, shiftY: 0 }))
    expect([c.ax, c.ay]).toEqual([12, 0]) // 线在 shift + k·size = 12 + 70k
    expect(initialCalib(IMG, grid({ calibrated: true, size: 70, shiftX: 12, shiftY: 30 }))).toMatchObject({ ax: 12, ay: 30 })
  })
  it('进入时要看见的那块：以锚点为角的 L 臂（小图自动缩成 2 / 1 格）', () => {
    const c = initialCalib(IMG, grid({ calibrated: false, size: 70 }))
    expect(calibRevealBox(c, IMG)).toEqual({ x0: 0, y0: 0, x1: 70 * spanCells(70, IMG), y1: 70 * spanCells(70, IMG) })
    const small = { w: 150, h: 150 }
    expect(calibRevealBox({ ...c, size: 70 }, small)).toEqual({ x0: 0, y0: 0, x1: 140, y1: 140 }) // 150 放不下 4 格，缩成 2 格
  })
  it('偏移由锚点推出：线在 shift + k·size；锚点落在印出来的格线上', () => {
    const c = cal({ ax: 152, ay: -20 })
    expect(shiftOf(c)).toEqual({ x: 12, y: 50 }) // 152 mod 70 = 12；-20 mod 70 = 50
    expect(toPatch(c)).toMatchObject({ type: 1, size: 70, shiftX: 12, shiftY: 50, distance: 5, units: '尺' })
    expect(anchorPt(c)).toEqual({ x: 152, y: -20 })
    expect(anchorPt(cal({ ax: 152.4, ay: 0 })).x).toBe(152) // 偏移取整，锚点跟印出的格线对齐
    expect(shiftOf(cal())).toEqual({ x: 0, y: 0 }) // 不出 -0
  })
  it('改格宽锚点原地不动：拖 [→|] 取整(跨度÷格数)，不把角点带偏', () => {
    const c = cal({ ax: 200, ay: 150 })
    const r = resizeByHandle(c, 'x', { x: 200 + 4 * 90, y: 150 }, 4)
    expect([r.size, r.ax, r.ay]).toEqual([90, 200, 150])
    expect(anchorPt(r).x).toBeCloseTo(200, 0)
    expect(resizeByHandle(c, 'y', { x: 0, y: 150 + 4 * 55.4 }, 4).size).toBe(55)
    expect(resizeByHandle(c, 'x', { x: 205, y: 0 }, 4).size).toBe(SIZE_MIN) // 夹到 10
    expect(resizeByHandle(c, 'x', { x: 99999, y: 0 }, 4).size).toBe(SIZE_MAX)
  })
  it('标尺跨 4 格；底图宽或高不足 4 格降 2、再降 1', () => {
    expect(spanCells(70, IMG)).toBe(4)
    expect(spanCells(300, IMG)).toBe(2) // 1120 ≥ 600 但 < 1200
    expect(spanCells(700, IMG)).toBe(1)
  })
  it('精密导轨：以锚点为支点按距离等比改格宽（整数）；离锚点越远越灵敏；抓得离锚点不到一格不动', () => {
    const c = cal({ ax: 0, ay: 0 })
    // 抓在 40 格远（2800px）处往外推 50px：70·2850/2800 = 71.25 → 71
    expect(resizeByRail(c, 'x', { x: 2800, y: 0 }, { x: 2850, y: 0 }).size).toBe(71)
    // 推 1px：70·2801/2800 = 70.025 → 仍是 70（整数格宽的精度下限：这一推看不见）
    expect(resizeByRail(c, 'x', { x: 2800, y: 0 }, { x: 2801, y: 0 }).size).toBe(70)
    // 往里拉
    expect(resizeByRail(c, 'y', { x: 0, y: 1400 }, { x: 0, y: 1330 }).size).toBe(67) // 70·1330/1400 = 66.5 → 67
    expect(resizeByRail(c, 'x', { x: 30, y: 0 }, { x: 90, y: 0 })).toBe(c)
    // 从拖动开始的状态算，不累计：同一抓取点反复算结果一样
    expect(resizeByRail(c, 'x', { x: 2800, y: 0 }, { x: 2850, y: 0 }).size).toBe(resizeByRail(c, 'x', { x: 2800, y: 0 }, { x: 2850, y: 0 }).size)
  })
  it('整图格数 × 双向联动：改列数 / 行数按图宽 / 图高反算格宽（整数）并偏移归 0；格宽回显列行', () => {
    const c = cal({ ax: 33, ay: 41 })
    const a = withField(c, 'cols', '24', IMG)
    expect([a.size, a.ax, a.ay]).toEqual([70, 0, 0])
    expect(textOf(a, IMG)).toMatchObject({ cols: '24.0', rows: '16.0', size: '70', shiftX: '0', shiftY: '0' })
    const b = withField(c, 'rows', '10.5', IMG) // 1120 / 10.5 = 106.67 → 107
    expect(b.size).toBe(107)
    expect(textOf(b, IMG).cols).toBe('15.7') // 1680 / 107 = 15.70
    expect(textOf(withField(c, 'size', '80', IMG), IMG).cols).toBe('21.0')
    expect(withField(c, 'size', '80', IMG)).toMatchObject({ ax: 33, ay: 41 }) // 改格宽锚点不动
  })
  it('偏移输入：移动锚点到最近的网格交点', () => {
    const c = cal({ ax: 152, ay: 0 })
    const r = withField(c, 'shiftX', '12', IMG)
    expect(shiftOf(r).x).toBe(12)
  })
  it('校验文案：各项出错各一句，合法无错；格宽只收整数', () => {
    const ok = textOf(cal(), IMG)
    expect(validate(ok)).toEqual({})
    expect(validate({ ...ok, size: '9', shiftX: '1.5', shiftY: 'a', distance: '0', units: ' ' })).toEqual({ size: ERR.size, shiftX: ERR.shift, shiftY: ERR.shift, distance: ERR.distance, units: ERR.units })
    expect(validate({ ...ok, size: '70.5' }).size).toBe(ERR.size)
    expect(validate({ ...ok, size: '70' }).size).toBeUndefined()
    expect(validate({ ...ok, cols: '0', rows: '501' })).toEqual({ cols: ERR.cells, rows: ERR.cells })
    expect(validate({ ...ok, cols: '24.55' }).cols).toBe(ERR.cells)
    expect(validate({ ...ok, cols: '24.5', rows: '1', distance: '2.5', units: '米', shiftX: '-3' })).toEqual({})
    expect(ERR.cells).toBe('请输入 1 到 500 之间的数字')
  })
  it('键盘微调：方向键移锚点 1px / Shift 5px；+ - 格宽 1px（整数）', () => {
    const c = cal({ ax: 100, ay: 100 })
    expect(nudge(c, 'ArrowRight', false)!.ax).toBe(101)
    expect(nudge(c, 'ArrowDown', true)!.ay).toBe(105)
    expect(nudge(c, '+', false)).toMatchObject({ size: 71, ax: 100 })
    expect(nudge(c, '-', false)!.size).toBe(69)
    expect(nudge(c, 'a', false)).toBeNull()
  })
  it('有没有改：锚点动了但网格线没变 = 没改；线色循环橙→白→黑', () => {
    const c = cal({ ax: 12, ay: 0 })
    expect(sameCalib(c, { ...c, ax: c.ax + 70 })).toBe(true)
    expect(sameCalib(c, { ...c, ax: c.ax + 1 })).toBe(false)
    expect(sameCalib(c, { ...c, size: 71 })).toBe(false)
    expect(nextLineColor('orange')).toBe('white'); expect(nextLineColor('white')).toBe('black'); expect(nextLineColor('black')).toBe('orange')
    expect(lineColor('black')).toMatchObject({ color: '#1C1917', alpha: 0.65 })
  })
  it('文件名规格一键套用：格宽取整，锚点回左上角', () => {
    expect(withFilenameGrid(cal({ ax: 50, ay: 50 }), { size: 139.6, cols: 24, rows: 16, via: 'cells' })).toMatchObject({ size: 140, ax: 0, ay: 0 })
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

describe('T2 自由要素类型与外观（设计 c22835b4）', () => {
  it('每种几何 4 个预设；道路 / 河流 / 区块 / 地势进各自的层，其余预设与自建进自定义层（点全进地点层）', () => {
    expect(DRAW_TYPES.point.map((t) => t.name)).toEqual(['地点', '入口', '危险', '线索'])
    expect(DRAW_TYPES.line.map((t) => t.name)).toEqual(['道路', '河流', '边界', '通道'])
    expect(DRAW_TYPES.area.map((t) => t.name)).toEqual(['区块', '房间', '地势', '势力'])
    expect(DRAW_TYPES.point.every((t) => t.layer === 'place')).toBe(true)
    expect([layerOfType('line', '道路'), layerOfType('line', '河流'), layerOfType('line', '边界'), layerOfType('line', '通道'), layerOfType('line', '国界')]).toEqual(['road', 'river', 'custom', 'custom', 'custom'])
    expect([layerOfType('area', '区块'), layerOfType('area', '地势'), layerOfType('area', '房间'), layerOfType('area', '势力'), layerOfType('area', '帮派领地')]).toEqual(['region', 'terrain', 'custom', 'custom', 'custom'])
    expect(layerOfType('point', '酒馆')).toBe('place')
  })
  it('默认名 = 新 + 类型名 + 序号，允许重名不拦截', () => {
    expect(defaultName(typePrefix('房间'), [])).toBe('新房间 1')
    expect(defaultName(typePrefix('房间'), ['新房间 1', '新房间 3', '别的'])).toBe('新房间 4')
    expect(defaultName(typePrefix('地点'), ['新地点 1', '新地点 1'])).toBe('新地点 2')
  })
  it('自建类型名：去首尾空格、1–16 字，空 / 超长不收', () => {
    expect(cleanTypeName('  酒馆 ')).toBe('酒馆')
    expect(cleanTypeName('   ')).toBeNull()
    expect(cleanTypeName('一二三四五六七八九十一二三四五六')).not.toBeNull()
    expect(cleanTypeName('一二三四五六七八九十一二三四五六七')).toBeNull()
  })
  it('自建类型药丸从已画的要素里读（不是预设、同几何、不重复），不另存清单', () => {
    const found = [{ kind: 'point' as const, category: '酒馆' }, { kind: 'point' as const, category: '地点' }, { kind: 'line' as const, category: '国界' }, { kind: 'point' as const, category: '酒馆' }, { kind: 'area' as const, category: null }, { kind: 'point' as const, category: '陷阱' }]
    expect(usedCustomTypes('point', found)).toEqual(['酒馆', '陷阱'])
    expect(usedCustomTypes('line', found)).toEqual(['国界'])
    expect(usedCustomTypes('area', found)).toEqual([])
  })
  it('类型分集：战术集按几何给，点没有；下拉里只列有东西的集', () => {
    expect(setsOf('point')).toEqual(['common', 'custom'])
    expect(setsOf('area')).toEqual(['common', 'tactic', 'custom'])
    expect(setsOf('line')).toEqual(['common', 'tactic', 'custom'])
    expect(typesOf('line', 'tactic', []).map((t) => t.wall)).toEqual(['wall', 'door', 'secret', 'window', 'terrain', 'oneway', 'ethereal'])
    expect(typesOf('area', 'tactic', []).map((t) => [t.name, t.wall ?? null, !!t.difficult])).toEqual([['困难地形', null, true], ['明暗区', null, false], ['楼梯', null, false]])
    expect(typesOf('line', 'common', ['国界']).map((t) => t.name)).toEqual(['道路', '河流', '边界', '通道'])
    expect(typesOf('line', 'custom', ['国界', '门']).map((t) => [t.name, t.layer])).toEqual([['国界', 'custom'], ['门', 'custom']])
  })
  it('自定类型从整个战役读；勾了困难地形、又叫“困难地形”的面是战术的，不算自定', () => {
    const found = [{ kind: 'area' as const, category: '困难地形', difficult: true }, { kind: 'area' as const, category: '沼泽', difficult: true }, { kind: 'line' as const, category: '困难地形' }, { kind: 'area' as const, category: '帮派领地' }]
    expect(usedCustomTypes('area', found)).toEqual(['沼泽', '帮派领地'])
    expect(usedCustomTypes('line', found)).toEqual(['困难地形'])
  })
  it('几何 → 点 / 线 / 面', () => {
    expect(kindOfGeometry({ type: 'Point', coordinates: [0, 0] })).toBe('point')
    expect(kindOfGeometry({ type: 'MultiLineString', coordinates: [] })).toBe('line')
    expect(kindOfGeometry({ type: 'Polygon', coordinates: [] })).toBe('area')
    expect(kindOfGeometry(null)).toBeNull()
  })
  it('6 色板：点 / 面从朱红起，线从暖棕起；默认外观带全档位', () => {
    expect(swatches('point')[0]).toBe('#8A3529'); expect(swatches('area')[0]).toBe('#8A3529'); expect(swatches('line')[0]).toBe('#5B4B3E')
    expect(swatches('line')).toHaveLength(6)
    expect(defaultStyle('point')).toEqual({ color: '#8A3529', pointSize: 'md' })
    expect(defaultStyle('line')).toEqual({ color: '#5B4B3E', strokeWidth: 'md', strokeStyle: 'solid' })
    expect(defaultStyle('area')).toEqual({ color: '#8A3529', fillOpacity: 0.3, borderStyle: 'solid' })
  })
  it('T2 子操作最左固定是选择，图块后面是灯光（5D 设计 §3.1、6C-1 §4）', () => { expect(DRAW_MODES.map((m) => m.mode)).toEqual(['select', 'point', 'line', 'area', 'tile', 'light']) })
})

describe('单个要素外观 _style（读取与画布数值）', () => {
  it('只认设计列的键和值，别的忽略；一项都没有 = 不带', () => {
    expect(readFeatureStyle({ color: '#3A5A78', pointSize: 'lg', junk: 1 })).toEqual({ color: '#3A5A78', pointSize: 'lg' })
    expect(readFeatureStyle({ color: 'red', pointSize: 'huge', fillOpacity: 0.4 })).toBeUndefined()
    expect(readFeatureStyle({ fillOpacity: 0, borderStyle: 'none' })).toEqual({ fillOpacity: 0, borderStyle: 'none' })
    expect(readFeatureStyle(null)).toBeUndefined(); expect(readFeatureStyle('x')).toBeUndefined(); expect(readFeatureStyle([])).toBeUndefined()
  })
  it('点的低缩放缩小：≥ 0.6× 原大小；越小越缩，最小 60%', () => {
    expect(pointScale(1)).toBe(1); expect(pointScale(0.6)).toBe(1)
    expect(pointScale(0.3)).toBeCloseTo(0.8, 5); expect(pointScale(0)).toBe(0.6); expect(pointScale(0.05)).toBeGreaterThanOrEqual(0.6)
  })
  it('档位 → 画布数值：点 3.5/5/7（12-18 缩小 30%）、线 2/3.5/5.5、虚线、面填充与边线', () => {
    expect([pointLook('#000', { pointSize: 'sm' }, 1).radius, pointLook('#000', { pointSize: 'md' }, 1).radius, pointLook('#000', { pointSize: 'lg' }, 1).radius]).toEqual([3.5, 5, 7])
    expect(pointLook('#111', { color: '#222' }, 1).fillColor).toBe('#222')
    expect(pointLook('#111', undefined, 1)).toMatchObject({ radius: 3.5, fillColor: '#111', color: '#F8F5EE', weight: 1.5 })
    expect([lineLook('#000', { strokeWidth: 'sm' }, 1).weight, lineLook('#000', { strokeWidth: 'md' }, 1).weight, lineLook('#000', { strokeWidth: 'lg' }, 1).weight]).toEqual([2, 3.5, 5.5])
    expect(lineLook('#000', { strokeStyle: 'dashed' }, 1).dashArray).toBe('8 6'); expect(lineLook('#000', { strokeStyle: 'solid' }, 1).dashArray).toBeUndefined()
    expect(areaLook('#000', { fillOpacity: 0.5, borderStyle: 'dashed' })).toMatchObject({ fillOpacity: 0.5, dashArray: '8 6' })
    expect(areaLook('#000', { borderStyle: 'none' }).stroke).toBe(false)
    expect(areaLook('#000', undefined)).toMatchObject({ fillOpacity: 0.15, color: '#000' })
  })
  it('drawItems 把 _style 带给点 / 线 / 面，没写的不带', () => {
    const layer = (id: string, kind: 'place' | 'road' | 'region', geometry: object, props: object) => ({ layer: { id, scene: 'S', name: id, kind, space: 'px', style: {}, fields: { name: 'name' }, features: [{ id: 'f', geometry, properties: { name: 'x', ...props } }] } as never, toPx: (x: number, y: number): [number, number] => [x, y] })
    const out = drawItems([
      layer('P', 'place', { type: 'Point', coordinates: [1, 1] }, { _style: { color: '#3A5A78', pointSize: 'lg' } }),
      layer('R', 'road', { type: 'LineString', coordinates: [[0, 0], [5, 5]] }, { _style: { strokeStyle: 'dashed' } }),
      layer('G', 'region', { type: 'Polygon', coordinates: [[[0, 0], [4, 0], [4, 4], [0, 0]]] }, {}),
    ], new Set())
    expect(out.markers[0]!.style).toEqual({ color: '#3A5A78', pointSize: 'lg' })
    expect(out.streets[0]!.style).toEqual({ strokeStyle: 'dashed' })
    expect(out.regions[0]!.style).toBeUndefined()
  })
})
