// P8-3 A1 左右栏宽度：记住的宽度只在用户操作时改；窗口变窄临时压窄（先左后右），画布保底 300；中档 440–500 右栏保持 200、画布让步。
import { describe, expect, it } from 'vitest'
import { CANVAS_MIN, SIDE_BORDER, dragRange, preferred, sideWidths, type SideInput } from '../../src/ui/map/side-widths'

const wide = (page: number, left: number | null = null, right: number | null = null, docked = { left: true, right: true }): SideInput => ({ page, layout: 'wide', saved: { left, right }, docked })
const canvas = (i: SideInput) => { const s = sideWidths(i); return i.page - (i.docked.left && i.layout === 'wide' ? s.left + SIDE_BORDER : 0) - (i.docked.right ? s.right + SIDE_BORDER : 0) }

describe('侧栏宽度', () => {
  it('没记过用默认 208 / 220；记过的值夹在范围内', () => {
    expect(preferred('left', null)).toBe(208)
    expect(preferred('right', undefined)).toBe(220)
    expect(preferred('left', 999)).toBe(340)
    expect(preferred('right', 10)).toBe(200)
  })
  it('默认 960×640（地图页 758）：左 208、右 220、画布 328', () => {
    expect(sideWidths(wide(758))).toEqual({ left: 208, right: 220 })
    expect(canvas(wide(758))).toBe(328)
  })
  it('宽档变窄：先压左栏到 180，再压右栏到 200，画布不低于 300；不改记住的值', () => {
    const i = wide(720, 340, 360)
    const s = sideWidths(i)
    expect(s.left).toBe(180)
    expect(canvas(i)).toBeGreaterThanOrEqual(CANVAS_MIN)
    expect(i.saved).toEqual({ left: 340, right: 360 })
    expect(sideWidths(wide(1400, 340, 360))).toEqual({ left: 340, right: 360 })
  })
  it('宽档最窄 720 两栏取最小值时画布仍 ≥300', () => {
    expect(canvas(wide(720, 180, 200))).toBeGreaterThanOrEqual(CANVAS_MIN)
  })
  it('只开一侧：另一侧不占宽', () => {
    expect(sideWidths(wide(758, 340, 360, { left: false, right: true })).right).toBe(360)
  })
  it('中档：右栏跟记住的值，但给画布留 300；页宽 501 以下保持最小 200、画布让步', () => {
    const mid = (page: number, right: number | null = null): SideInput => ({ page, layout: 'mid', saved: { left: null, right }, docked: { left: false, right: true } })
    expect(sideWidths(mid(600)).right).toBe(220)
    expect(sideWidths(mid(600, 360)).right).toBe(299)
    expect(sideWidths(mid(501)).right).toBe(200)
    expect(canvas(mid(501))).toBe(300)
    expect(sideWidths(mid(480)).right).toBe(200)
    expect(canvas(mid(440))).toBe(239)
  })
  it('中 / 窄档临时盖出来的左栏：跟记住的宽度，至少给画布留 40', () => {
    expect(sideWidths({ page: 390, layout: 'stack', saved: { left: 340, right: null }, docked: { left: false, right: false } }).left).toBe(340)
    expect(sideWidths({ page: 360, layout: 'stack', saved: { left: 340, right: null }, docked: { left: false, right: false } }).left).toBe(320)
  })
  it('拖动范围：不超上限，也不把画布挤到 300 以下', () => {
    const i = wide(758)
    expect(dragRange('left', i, 220)).toEqual({ min: 180, max: 758 - 300 - 1 - 221 })
    expect(dragRange('right', wide(1600), 208).max).toBe(360)
  })
})
