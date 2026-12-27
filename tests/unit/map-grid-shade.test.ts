// 返修 J5、J6：网格深浅规矩；绘图文字的描边和不变淡。
import { describe, expect, it } from 'vitest'
import { gridShade } from '../../src/ui/map-next/canvas/tools-draw'
import { paintDrawing } from '../../src/ui/map-next/canvas/drawing-paint'

describe('网格深浅', () => {
  it('24 像素起全深，往下越来越淡，不到 6 像素不画', () => {
    expect([gridShade(100), gridShade(24), gridShade(5.9), gridShade(2)]).toEqual([1, 1, 0, 0])
    const down = [23, 18, 12, 8, 6].map(gridShade)
    expect(down.every((v, i) => v > 0 && v < 1 && (i === 0 || v < down[i - 1]!))).toBe(true)
  })
})

describe('绘图文字', () => {
  const paint = (textColor: string, hidden: number) => {
    const log: Array<{ op: string; alpha: number; style: string; width: number }> = []
    const ctx = { globalAlpha: hidden, fillStyle: '', strokeStyle: '', lineWidth: 0, save() {}, restore() {}, beginPath() {}, moveTo() {}, lineTo() {}, closePath() {}, fill() {}, stroke() {}, translate() {}, rotate() {},
      measureText: (t: string) => ({ width: t.length * 10 }), strokeText() { log.push({ op: 'edge', alpha: this.globalAlpha, style: this.strokeStyle, width: this.lineWidth }) }, fillText() { log.push({ op: 'text', alpha: this.globalAlpha, style: this.fillStyle, width: 0 }) } }
    paintDrawing(ctx as never, { shape: { type: 'area', polygons: [] }, drawing: { text: '开门', box: { x: 0, y: 0, width: 400, rotation: 0 }, size: 80, textColor, textAlpha: 1, fill: null, fillAlpha: 0, strokeWidth: 0, strokeAlpha: 0, stroke: '#000000' } } as never, 0.5, (x, y) => [x, y], false)
    return log
  }
  it('亮字描深、暗字描浅；边不透明、按屏幕字号；隐藏的不变淡', () => {
    expect(paint('#ffffff', 0.4)).toEqual([{ op: 'edge', alpha: 1, style: '#000000', width: 5 }, { op: 'text', alpha: 1, style: '#ffffff', width: 0 }])
    expect(paint('#101010', 1)[0]).toMatchObject({ style: '#ffffff' })
  })
})
