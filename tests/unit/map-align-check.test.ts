// 数据放到底图上对没对齐（core/map/sources/align-check.ts）。底图的线、数据的线都在这里手画，预期按画法写，不由被测代码算。
import { describe, expect, it } from 'vitest'
import { checkFit, type Affine, type Stroke } from '../../src/core/map/sources/align-check'

const N = 400, box = { w: N, h: N }, SAME: Affine = [1, 0, 0, 0, 1, 0]
/** 每个像素离最近的线有多远（逐段算，只算 12 像素以内）。 */
function nearOf(lines: readonly Stroke[]): Float32Array {
  const f = new Float32Array(N * N).fill(99)
  for (const l of lines) for (let i = 2; i < l.length; i += 2) {
    const [ax, ay, bx, by] = [l[i - 2]!, l[i - 1]!, l[i]!, l[i + 1]!], L = (bx - ax) ** 2 + (by - ay) ** 2 || 1
    for (let y = Math.max(0, Math.floor(Math.min(ay, by)) - 12); y < Math.min(N, Math.max(ay, by) + 12); y++) for (let x = Math.max(0, Math.floor(Math.min(ax, bx)) - 12); x < Math.min(N, Math.max(ax, bx) + 12); x++) {
      const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / L)), d = Math.hypot(ax + t * (bx - ax) - x, ay + t * (by - ay) - y), k = y * N + x
      if (d < f[k]!) f[k] = d
    }
  }
  return f
}
const house = (x: number, y: number, w: number, h: number): Stroke => [x, y, x + w, y, x + w, y + h, x, y + h, x, y]
let seed = 11
const rnd = (a: number, b: number): number => a + ((seed = (seed * 16807) % 2147483647) / 2147483647) * (b - a)
/** 一座城：大小、位置都不规则的房子，铺满整张图。 */
const city = (): Stroke[] => Array.from({ length: 80 }, (_, i) => house(12 + (i % 10) * 38 + rnd(0, 12), 12 + Math.floor(i / 10) * 47 + rnd(0, 18), rnd(9, 24), rnd(9, 26)))
const 甲城 = city(), 乙城 = city(), near = nearOf(甲城)

describe('对齐才放行', () => {
  it('同一座城：放行；整体偏 6 像素：不放行', () => {
    expect(checkFit(near, N, box, 甲城, SAME, [])).toMatchObject({ ok: true, regions: 9, weakest: 1 })
    expect(checkFit(near, N, box, 甲城, [1, 0, 6, 0, 1, 0], []).ok).toBe(false)
  })
  it('中间对得上、越往边上偏得越多（放大了 4%）：不放行', () => expect(checkFit(near, N, box, 甲城, [1.04, 0, -8, 0, 1.04, -8], []).ok).toBe(false))
  it('别的城，房子差不多大、也铺满全图：不放行', () => expect(checkFit(near, N, box, 乙城, SAME, []).ok).toBe(false))
  it('只有左上一角相同，其余是别的城：不放行', () => {
    const mix = 甲城.map((s, i) => (i % 10 < 5 && i < 40 ? s : 乙城[i]!)), f = checkFit(near, N, box, mix, SAME, [])
    expect(f.ok).toBe(false); expect(f.weakest).toBeLessThan(0.3)
  })
  it('九成五的房子一样，但有一整片全错：不放行', () => {
    const f = checkFit(near, N, box, 甲城.map((s, i) => (i % 10 > 6 && i >= 60 ? 乙城[i]! : s)), SAME, [])
    expect(f.aligned / f.pieces).toBeGreaterThan(0.85); expect(f.ok).toBe(false)
  })
})
describe('分不清、说明不了什么的，也不放行', () => {
  it('一格一格重复的房子：挪一格照样全对上', () => {
    const grid = Array.from({ length: 100 }, (_, i) => house(6 + (i % 10) * 39, 6 + Math.floor(i / 10) * 39, 18, 18)), f = checkFit(nearOf(grid), N, box, grid.filter((_, i) => i % 10 < 8 && i < 80), SAME, [])
    expect(f.aligned).toBe(f.pieces); expect(f.elsewhere).toBeGreaterThan(0.95); expect(f.ok).toBe(false)
  })
  it('底图上密密麻麻全是线：放哪儿都压得上', () => {
    const hatch = Array.from({ length: 130 }, (_, i): Stroke => [0, i * 3, N, i * 3])
    expect(checkFit(nearOf(hatch), N, box, 甲城, SAME, []).ok).toBe(false)
  })
  it('只剩求解时看过的那一片：没有东西可核对', () => expect(checkFit(near, N, box, 甲城, SAME, [{ x: 200, y: 200, r: 400 }])).toMatchObject({ pieces: 0, ok: false }))
  it('线都挤在一小块里：说明不了整张图', () => expect(checkFit(near, N, box, 甲城.filter((_, i) => i % 10 < 2 && i < 20), SAME, []).ok).toBe(false))
})
