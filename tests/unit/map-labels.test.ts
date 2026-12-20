// P8-5B2：文字标注和避让（core/map/labels.ts，设计 D22 第 3 条 / D23）。坐标全是屏幕像素，预期位置按规则手算。
import { describe, expect, it } from 'vitest'
import { PRIO, clipRing, longestVisibleSegment, placeLabels, pointBoxes, type LabelCand } from '../../src/core/map/labels'

const view = { minX: 0, minY: 0, maxX: 400, maxY: 300 }
const pt = (key: string, x: number, y: number, prio: number = PRIO.plain, w = 40, h = 14): LabelCand => ({ key, text: key, kind: 'point', prio, x, y, r: 5, w, h })

describe('点标注：8 个方位依次试', () => {
  it('没有碰撞：放右边（方位 0），文字紧挨着点（点半径 5 + 间隙 3）', () => {
    const [p] = placeLabels([pt('a', 100, 100)], view)
    expect(p).toMatchObject({ key: 'a', anchor: 0, x: 100 + 5 + 3 + 20, y: 100 })
  })
  it('右边被占了换下面：第二个点的右侧文字压到第一个，就放到自己的下面', () => {
    const [a, b] = placeLabels([pt('a', 100, 100), pt('b', 110, 100)], view)
    expect(a!.anchor).toBe(0)
    expect(b!.anchor).toBe(1) // 下
    expect(b!.y).toBeGreaterThan(100)
  })
  it('外框刚好挨着（边重合）不算碰', () => {
    // a 的文字框右边缘 = 133 + 20 = 153……b 紧贴在它右边：b 的右侧候选框左边缘 = 153，应当能放
    const placed = placeLabels([pt('a', 100, 100), { ...pt('b', 100 + 40 + 8 + 5 + 3 + 20 + 10, 100), r: 5 }], view)
    expect(placed.find((p) => p.key === 'b')!.anchor).toBe(0)
  })
  it('8 个方位全被占：不画（对象本身不受影响，调用方照样给它可搜可选）', () => {
    const crowd = [pt('c', 100, 100, PRIO.plain), ...pointBoxes(100, 100, 5, 40, 14).map((b, i) => ({ ...pt(`blk${i}`, (b.minX + b.maxX) / 2, (b.minY + b.maxY) / 2, PRIO.selected, 2, 2), r: 0 }))]
    const placed = placeLabels(crowd, view)
    expect(placed.some((p) => p.key === 'c')).toBe(false)
  })
  it('视口外的不画', () => { expect(placeLabels([pt('far', 900, 100)], view)).toEqual([]) })
})
describe('优先级：选中 > 队伍 > 悬停 > 带图标 > 区域名 > 线名 > 普通点名', () => {
  it('同一个位置两个点：优先级高的先放（拿到右边），低的让到下面', () => {
    const [first, second] = placeLabels([pt('plain', 100, 100, PRIO.plain), pt('icon', 100, 100, PRIO.icon)], view)
    expect(first).toMatchObject({ key: 'icon', anchor: 0 })
    expect(second).toMatchObject({ key: 'plain', anchor: 1 })
  })
  it('选中的永不因碰撞被丢：就算别的标注先占了右边，选中的照样放在右边（可以压别的标注）', () => {
    const first = pt('first', 100, 100, PRIO.selected) // 先放的
    const [a, b] = placeLabels([first, { ...pt('sel', 100, 100, PRIO.selected), prio: PRIO.selected }], view)
    expect([a!.anchor, b!.anchor]).toEqual([0, 0]) // 同级的选中标注互相不让位
  })
  it('队伍图钉等先占住的外框（blocked）：普通标注绕开', () => {
    const [p] = placeLabels([pt('a', 100, 100)], view, [{ minX: 105, minY: 90, maxX: 150, maxY: 110 }])
    expect(p!.anchor).not.toBe(0)
  })
})
describe('线标注：沿线、正向可读、太短不画', () => {
  const line = (key: string, pts: Array<[number, number]>, w = 60): LabelCand => ({ key, text: key, kind: 'line', prio: PRIO.line, w, h: 14, line: pts })
  it('水平线：转角 0，放在这一段中点', () => {
    const [l] = placeLabels([line('铃铛街', [[50, 100], [250, 100]])], view)
    expect(l).toMatchObject({ x: 150, y: 100, angle: 0 })
  })
  it('向左下走的线：转角翻成左到右可读（不会倒着）', () => {
    const [l] = placeLabels([line('s', [[300, 50], [100, 150]])], view)
    expect(Math.abs(l!.angle)).toBeLessThan(Math.PI / 2)
    expect(l!.angle).toBeCloseTo(Math.atan2(100, -200) - Math.PI, 6) // 原方向 (−200, 100) 朝左下，翻 180°
  })
  it('这一段屏幕长度 < 文字宽 × 1.15：不画', () => {
    expect(placeLabels([line('短', [[50, 100], [100, 100]], 60)], view)).toEqual([])
    expect(placeLabels([line('刚好', [[50, 100], [120, 100]], 60)], view)).toHaveLength(1) // 70 ≥ 69
  })
  it('只取视口里的部分：线一半在视口外，用可见那段的中点', () => {
    const seg = longestVisibleSegment([[-200, 100], [200, 100]], view)!
    expect(seg.len).toBeCloseTo(200, 6)
    expect(seg.a[0]).toBeCloseTo(0, 6)
  })
})
describe('面比视口大：标注落在可见那一块里', () => {
  it('大面只有一角在视口里：标注在视口内，不在视口外的整体中心', () => {
    const ring = [[-1000, -1000], [1000, -1000], [1000, 1000], [-1000, 1000], [-1000, -1000]] // 整体中心 (0, 0) 在视口外（视口 100..400 × 100..300）
    const [r] = placeLabels([{ key: 'big', text: '大区', kind: 'region', prio: PRIO.region, w: 30, h: 12, rings: [ring] }], { minX: 100, minY: 100, maxX: 400, maxY: 300 })
    expect(r!.x).toBeGreaterThanOrEqual(100); expect(r!.x).toBeLessThanOrEqual(400)
    expect(r!.y).toBeGreaterThanOrEqual(100); expect(r!.y).toBeLessThanOrEqual(300)
  })
  it('裁剪：方块裁到视口 = 视口矩形；完全在外 = 空', () => {
    const out = clipRing([[-10, -10], [110, -10], [110, 110], [-10, 110]], { minX: 0, minY: 0, maxX: 100, maxY: 100 })
    expect(new Set(out.map((p) => p.join(',')))).toEqual(new Set(['0,0', '100,0', '100,100', '0,100']))
    expect(clipRing([[200, 200], [300, 200], [300, 300]], { minX: 0, minY: 0, maxX: 100, maxY: 100 })).toEqual([])
  })
})
describe('面标注：最大内切圆中心（凹形也落在区域里）', () => {
  it('L 形面：标签中心在面里面（外框中心在凹口外）', () => {
    // L 形：横条 0–200 × 0–40，竖条 0–40 × 0–200；外框中心 (100,100) 在凹口外
    const ring = [[0, 0], [200, 0], [200, 40], [40, 40], [40, 200], [0, 200], [0, 0]]
    const [r] = placeLabels([{ key: 'L', text: 'L 区', kind: 'region', prio: PRIO.region, w: 20, h: 10, rings: [ring] }], { minX: -50, minY: -50, maxX: 400, maxY: 400 })
    const inside = (x: number, y: number) => (x >= 0 && x <= 200 && y >= 0 && y <= 40) || (x >= 0 && x <= 40 && y >= 0 && y <= 200)
    expect(inside(r!.x, r!.y)).toBe(true)
    expect(inside(100, 100)).toBe(false)
  })
  it('作者给了标签位置：用作者的', () => {
    const [r] = placeLabels([{ key: 'R', text: 'R', kind: 'region', prio: PRIO.region, w: 20, h: 10, at: [120, 80], rings: [[[0, 0], [10, 0], [10, 10], [0, 0]]] }], view)
    expect([r!.x, r!.y]).toEqual([120, 80])
  })
  it('大的面先放（同级按面积）：两个面标签撞了，大的留、小的让', () => {
    const big: LabelCand = { key: 'big', text: 'big', kind: 'region', prio: PRIO.region, area: 9000, w: 40, h: 12, at: [100, 100] }
    const small: LabelCand = { key: 'small', text: 'small', kind: 'region', prio: PRIO.region, area: 100, w: 40, h: 12, at: [110, 102] }
    expect(placeLabels([small, big], view).map((p) => p.key)).toEqual(['big'])
  })
})

describe('全显模式（不避让）', () => {
  it('同一处两个点：避让时第二个换方位，不避让时都在首选位置（右边）', () => {
    const two = [pt('a', 100, 100), pt('b', 100, 100)]
    expect(placeLabels(two, view).map((p) => p.anchor)).toEqual([0, 1])
    expect(placeLabels(two, view, [], false).map((p) => p.anchor)).toEqual([0, 0])
  })
})

describe('选中的标注不压队伍图钉 / 聚合圆', () => {
  it('首选方位（右）被队伍图钉占住：选中的点标注换到别的方位；不选中的也一样；全被占住才回首选', () => {
    const blockRight = [{ minX: 100, minY: 70, maxX: 140, maxY: 110 }]
    const [sel] = placeLabels([pt('a', 100, 100, PRIO.selected)], view, blockRight)
    expect(sel!.anchor).not.toBe(0)
    const [plain] = placeLabels([pt('a', 100, 100)], view, blockRight)
    expect(plain!.anchor).not.toBe(0)
    const all = [{ minX: 40, minY: 40, maxX: 200, maxY: 160 }]
    expect(placeLabels([pt('a', 100, 100, PRIO.selected)], view, all)[0]!.anchor).toBe(0)
  })
})
