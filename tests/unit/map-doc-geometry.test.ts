// P8-5B2：FVTT Drawings 的几何（content/doc-geometry.ts）。预期坐标按 Foundry 文档对 Drawing 的定义手算：x y = 外框左上角，旋转绕外框中心顺时针，p / f 的点相对 (x, y)；
// 样本一条取自 tychmaps Level 1-E 的真实绘图（Map Key：矩形 400×100 在 (1500, 1500)，带文字）。
import { describe, expect, it } from 'vitest'
import { DOC_GEOMETRY } from '../../src/core/map/content/doc-geometry'

const D = DOC_GEOMETRY['fvtt-drawing']!
const draw = (over: Record<string, unknown>) => ({ x: 0, y: 0, rotation: 0, fillType: 0, strokeWidth: 8, strokeAlpha: 1, strokeColor: '#ff0000', fillColor: '#00ff00', fillAlpha: 0.5, ...over })
const close = (a: number[][], b: number[][]) => { expect(a).toHaveLength(b.length); a.forEach((p, i) => { expect(p[0]).toBeCloseTo(b[i]![0]!, 6); expect(p[1]).toBeCloseTo(b[i]![1]!, 6) }) }

describe('FVTT 绘图 → 几何', () => {
  it('矩形：外框四角（闭合）；真实样本 Map Key', () => {
    const g = D.geometry({ shape: { width: 400, height: 100, type: 'r', radius: null, points: [] }, x: 1500, y: 1500, rotation: 0, fillType: 1, fillAlpha: 0.1, text: 'Map Key' }) as { type: string; coordinates: number[][][] }
    expect(g.type).toBe('Polygon')
    close(g.coordinates[0]!, [[1500, 1500], [1900, 1500], [1900, 1600], [1500, 1600], [1500, 1500]])
  })
  it('矩形转 90°（绕中心 (150, 100)）：200×100 的矩形变成竖的，四角手算 (200,0) (200,200) (100,200) (100,0)', () => {
    const g = D.geometry(draw({ shape: { type: 'r', width: 100, height: 200 }, x: 100, y: 0, rotation: 90 })) as { coordinates: number[][][] }
    // 原矩形 x 100–200、y 0–200，中心 (150, 100)；顺时针 90°：(x, y) → (cx − (y − cy), cy + (x − cx))
    close(g.coordinates[0]!, [[250, 50], [250, 150], [50, 150], [50, 50], [250, 50]])
  })
  it('椭圆：64 边近似，最右点 = (x + w, y + h/2)，最上点 = (x + w/2, y)', () => {
    const g = D.geometry(draw({ shape: { type: 'e', width: 200, height: 100 }, x: 10, y: 20 })) as { coordinates: number[][][] }
    const ring = g.coordinates[0]!
    expect(ring).toHaveLength(65)
    expect(ring[0]![0]).toBeCloseTo(210, 6); expect(ring[0]![1]).toBeCloseTo(70, 6)
    expect(ring[48]![0]).toBeCloseTo(110, 6); expect(ring[48]![1]).toBeCloseTo(20, 6) // 3/4 圈 = 上（y 向下）
  })
  it('多边形：有填充 = 封闭面；没填充 = 开口线；点相对 (x, y)', () => {
    const shape = { type: 'p', width: 0, height: 0, points: [0, 0, 100, 0, 100, 50] }
    const filled = D.geometry(draw({ shape, x: 10, y: 20, fillType: 1 })) as { type: string; coordinates: number[][][] }
    expect(filled.type).toBe('Polygon')
    close(filled.coordinates[0]!, [[10, 20], [110, 20], [110, 70], [10, 20]])
    const open = D.geometry(draw({ shape, x: 10, y: 20, fillType: 0 })) as { type: string; coordinates: number[][] }
    expect(open.type).toBe('LineString')
    close(open.coordinates, [[10, 20], [110, 20], [110, 70]])
  })
  it('手绘线：开口线；读不懂的（没点、没宽高、未知类型）= null', () => {
    expect((D.geometry(draw({ shape: { type: 'f', points: [0, 0, 5, 5, 9, 2] } })) as { type: string }).type).toBe('LineString')
    expect(D.geometry(draw({ shape: { type: 'p', points: [0, 0] } }))).toBeNull()
    expect(D.geometry(draw({ shape: { type: 'r', width: 0, height: 10 } }))).toBeNull()
    expect(D.geometry(draw({ shape: { type: 'z' } }))).toBeNull()
    expect(D.geometry(null)).toBeNull()
  })
})
describe('FVTT 绘图 → 外观和文字', () => {
  it('填充 + 填充透明度取最接近的档；没填充 = 0；颜色优先用填充色；描边宽度分三档；描边透明 = 无边框', () => {
    expect(D.style!(draw({ fillType: 1, fillAlpha: 0.1 }))).toMatchObject({ color: '#00ff00', fillOpacity: 0.15, strokeWidth: 'md' })
    expect(D.style!(draw({ fillType: 0, strokeWidth: 2 }))).toMatchObject({ color: '#ff0000', fillOpacity: 0, strokeWidth: 'sm' })
    expect(D.style!(draw({ strokeWidth: 20 }))).toMatchObject({ strokeWidth: 'lg' })
    expect(D.style!(draw({ strokeAlpha: 0 }))).toMatchObject({ borderStyle: 'none' })
  })
  it('文字：有文字才有；字号默认 48', () => {
    expect(D.text!(draw({ text: 'Map Key', fontSize: 40, textColor: '#111111' }))).toEqual({ text: 'Map Key', size: 40, color: '#111111' })
    expect(D.text!(draw({ text: '  ' }))).toBeNull()
    expect(D.text!(draw({ text: 'x' }))!.size).toBe(48)
  })
})

import { drawingFacts } from '../../src/core/map/content/doc-geometry'
describe('绘图详情专属行（§9.6）', () => {
  it('形状、线、填充、叠放、状态；文字绘图多出文字 / 字号 / 颜色；不是绘图 = null', () => {
    const rows = drawingFacts({ shape: { type: 'e', width: 100, height: 60 }, strokeWidth: 8, strokeColor: '#ff0000', strokeAlpha: 0.5, fillType: 1, fillColor: '#00ff00', fillAlpha: 0.25, sort: 3, hidden: true })!
    expect(Object.fromEntries(rows.map((r) => [r.key, r.text]))).toEqual({ shape: '椭圆', stroke: '#ff0000 · 8 像素 · 不透明度 50%', fill: '纯色填充 · #00ff00 · 不透明度 25%', sort: '层序值 3（越大越靠上）', hidden: '作者设为隐藏，玩家看不到' })
    const t = drawingFacts({ shape: { type: 'r', width: 10, height: 10 }, text: '地窖入口', fontSize: 36, textColor: '#112233', strokeWidth: 0, fillType: 0 })!
    expect(t.map((r) => r.key)).toEqual(['shape', 'text', 'font', 'color', 'stroke', 'fill'])
    expect(t.find((r) => r.key === 'text')!.text).toBe('地窖入口')
    expect(t.find((r) => r.key === 'stroke')!.text).toBe('无线')
    expect(drawingFacts({ type: 'Feature' })).toBeNull()
    expect(drawingFacts(null)).toBeNull()
  })
})

import { textLookOf } from '../../src/core/map/layer-draw'
describe('文字外观进标注', () => {
  it('_text 合格才认：字号 > 0、颜色必须是 #rrggbb 否则当没写', () => {
    expect(textLookOf({ size: 48, color: '#112233' })).toEqual({ size: 48, color: '#112233' })
    expect(textLookOf({ size: 20, color: 'red' })).toEqual({ size: 20, color: null })
    expect(textLookOf({ size: 0 })).toBeNull()
    expect(textLookOf(undefined)).toBeNull()
  })
})
