// P8-5B1：重叠时谁在上（core/map/tile-order.ts）。预期值照设计 §4.6.2 的示意手算：skyrim-z11 = z9–12 排第 1，skyrim-z6 = z6–10 排第 2 → z9–10 重叠，显示 skyrim-z11。
import { describe, expect, it } from 'vitest'
import { overlapLine, overlapSpans } from '../../src/core/map/tile-order'

const A = { name: 'skyrim-z11', min: 9, max: 12 }, B = { name: 'skyrim-z6', min: 6, max: 10 }
describe('重叠说明', () => {
  it('设计稿的例子：z9–10 重叠，显示排在上面的 skyrim-z11；换顺序后赢家跟着变', () => {
    expect(overlapSpans([A, B])).toEqual([{ from: 9, to: 10, winner: 'skyrim-z11', names: ['skyrim-z11', 'skyrim-z6'] }])
    expect(overlapLine(overlapSpans([A, B])[0]!)).toBe('z9–10 重叠：显示「skyrim-z11」')
    expect(overlapSpans([B, A])[0]!.winner).toBe('skyrim-z6')
  })
  it('没有重叠 = 不写；单份 = 不写；单级重叠写 zN', () => {
    expect(overlapSpans([{ name: 'a', min: 6, max: 8 }, { name: 'b', min: 9, max: 12 }])).toEqual([])
    expect(overlapSpans([A])).toEqual([])
    expect(overlapLine(overlapSpans([{ name: 'a', min: 6, max: 9 }, { name: 'b', min: 9, max: 12 }])[0]!)).toBe('z9 重叠：显示「a」')
  })
  it('三份：参与重叠的份数变了就分段，每段各自的赢家', () => {
    const s = overlapSpans([{ name: 'x', min: 5, max: 8 }, { name: 'y', min: 7, max: 11 }, { name: 'z', min: 10, max: 12 }])
    expect(s.map((v) => [v.from, v.to, v.winner])).toEqual([[7, 8, 'x'], [10, 11, 'y']])
  })
})
