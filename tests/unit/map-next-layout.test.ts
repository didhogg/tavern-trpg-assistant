// 地图页布局纯计算（P8-3 1A；设计稿 §4.2–4.5）。
import { describe, expect, it } from 'vitest'
import { CANVAS_MIN, LEFT_DEFAULT, RIGHT_DEFAULT, SHEET_CANVAS_MIN, dragRange, drawerWidth, scaleText, sheetHeight, sideLayout, tierOf, toolCollapsed } from '../../src/ui/map-next/layout'

const base = { left: null, right: null, leftWidth: null, rightWidth: null }
describe('地图页三档', () => {
  it('断点按设计 720 / 440', () => {
    expect([tierOf(758), tierOf(720), tierOf(719), tierOf(558), tierOf(440), tierOf(439), tierOf(360)]).toEqual(['wide', 'wide', 'mid', 'mid', 'mid', 'narrow', 'narrow'])
  })
  it('默认左栏 264、右栏 220；放不下时先让右栏再让左栏，画布保住 300', () => {
    const wide = sideLayout({ w: 1000, ...base })
    expect([wide.leftW, wide.rightW, wide.canvasW]).toEqual([LEFT_DEFAULT, RIGHT_DEFAULT, 516])
    expect(LEFT_DEFAULT).toBe(264)
    const s = sideLayout({ w: 758, ...base })
    expect([s.leftW, s.rightW, s.canvasW]).toEqual([258, 200, 300])
  })
  it('用户收起的栏不自己弹出；宽度被记忆', () => {
    const s = sideLayout({ w: 900, left: false, right: null, leftWidth: 300, rightWidth: 260 })
    expect([s.leftOpen, s.leftW, s.rightW]).toEqual([false, 0, 260])
  })
  it('画布保底 300：先压右栏再压左栏', () => {
    const s = sideLayout({ w: 720, left: null, right: null, leftWidth: 340, rightWidth: 360 })
    expect(s.canvasW).toBeGreaterThanOrEqual(CANVAS_MIN)
  })
  it('中窄：左栏只是抽屉，右栏常驻；极窄：两侧都不占画布', () => {
    expect(sideLayout({ w: 558, ...base })).toMatchObject({ leftW: 0, rightW: RIGHT_DEFAULT, canvasW: 338 })
    expect(sideLayout({ w: 390, ...base })).toMatchObject({ leftW: 0, rightW: 0, canvasW: 390 })
  })
  it('中窄 440–499 过渡带：右栏下限 180，画布保底 min(300, w-180)', () => {
    expect(sideLayout({ w: 440, ...base })).toMatchObject({ rightW: 180, canvasW: 260 })
    expect(sideLayout({ w: 470, ...base })).toMatchObject({ rightW: 180, canvasW: 290 })
    expect(sideLayout({ w: 499, ...base })).toMatchObject({ rightW: 199, canvasW: 300 })
    expect(sideLayout({ w: 500, ...base })).toMatchObject({ rightW: 200, canvasW: 300 })
    expect(dragRange('right', 450, 0).min).toBe(180)
  })
  it('拖宽范围受画布保底限制', () => {
    expect(dragRange('left', 758, 220)).toEqual({ min: 180, max: 238 })
    expect(dragRange('right', 1200, 208)).toEqual({ min: 200, max: 360 })
  })
  it('抽屉宽 min(264, 78%)', () => {
    expect([drawerWidth(558), drawerWidth(390), drawerWidth(300)]).toEqual([264, 264, 234])
  })
})
describe('极窄下栏三态', () => {
  it('折起 40；半展 36%；高展 65%；画布永远 ≥140', () => {
    expect(sheetHeight('collapsed', 600, null)).toBe(40)
    expect(sheetHeight('half', 600, null)).toBe(216)
    expect(sheetHeight('expanded', 600, null)).toBe(390)
    for (const h of [360, 420, 520, 640]) expect(h - 40 - sheetHeight('expanded', h, null)).toBeGreaterThanOrEqual(SHEET_CANVAS_MIN)
  })
  it('用户拖出的比例被夹在 10%–65%', () => {
    expect(sheetHeight('half', 600, 0.5)).toBe(300)
    expect(sheetHeight('half', 600, 0.9)).toBe(390)
  })
})
describe('工具丸与比例尺', () => {
  it('宽 / 中窄默认展开，极窄默认收起，分档记忆', () => {
    expect([toolCollapsed('wide', null, null), toolCollapsed('mid', null, null), toolCollapsed('narrow', null, null)]).toEqual([false, false, true])
    expect(toolCollapsed('narrow', null, false)).toBe(false)
    expect(toolCollapsed('wide', true, false)).toBe(true)
  })
  it('比例胶囊：空白图未设底图；就绪显「倍数 │ 刻度」；加载 / 失败只显刻度；<380 精简', () => {
    expect(scaleText(null, { kind: 'none' }, 758)).toBe('未设底图')
    expect(scaleText(0.65, { kind: 'uncalibrated' }, 758)).toBe('0.65× │ 比例未校准')
    expect(scaleText(0.65, { kind: 'grid', label: '5尺/格' }, 758)).toBe('0.65× │ 5尺/格')
    expect(scaleText(0.65, { kind: 'grid', label: '5尺/格' }, 370)).toBe('0.65× │ 5尺')
    expect(scaleText(null, { kind: 'uncalibrated' }, 758)).toBe('比例未校准')
    expect(scaleText(null, { kind: 'grid', label: '5尺/格' }, 758)).toBe('5尺/格')
    expect(scaleText(null, { kind: 'grid', label: '5尺/格' }, 370)).toBe('5尺')
    expect(scaleText(0.65, { kind: 'no-ratio' }, 758)).toBe('0.65× │ 未设比例')
    expect(scaleText(null, { kind: 'unsupported' }, 758)).toBe('暂不可绘')
  })
})

import { sanitizeMapView } from '../../src/stores/map-view'
describe('本机偏好新增字段（工具丸开合、下栏三态）读回', () => {
  it('旧数据没有这些字段 = 全默认 null', () => {
    expect(sanitizeMapView({ scene: 's1' })).toMatchObject({ toolCollapsedWide: null, toolCollapsedNarrow: null, sheetState: null, sheetRatio: null })
  })
  it('好数据原样读回，坏数据落回默认', () => {
    expect(sanitizeMapView({ toolCollapsedWide: true, toolCollapsedNarrow: false, sheetState: 'expanded', sheetRatio: 0.5 })).toMatchObject({ toolCollapsedWide: true, toolCollapsedNarrow: false, sheetState: 'expanded', sheetRatio: 0.5 })
    expect(sanitizeMapView({ toolCollapsedWide: 'yes', sheetState: 'huge', sheetRatio: 0.9 })).toMatchObject({ toolCollapsedWide: null, sheetState: null, sheetRatio: null })
  })
})
