// P8-5B1：在线瓦片场景框架最细一级怎么定（content/facts.ts finestUsableZoom）。预期值按「边长 = 范围占世界的比例 × 256 × 2^z ≤ 2^30」手算。
import { describe, expect, it } from 'vitest'
import { finestUsableZoom, MAX_SCENE_SIDE } from '../../src/core/map/content/facts'

describe('最细一级：只受场景边长限制，不再一律封顶 18', () => {
  it('整个世界：256 × 2^22 = 2^30 正好，z22 可用，z23 不行（降到 22）', () => {
    expect(MAX_SCENE_SIDE).toBe(2 ** 30)
    expect(finestUsableZoom(22, undefined)).toBe(22)
    expect(finestUsableZoom(23, undefined)).toBe(22)
    expect(finestUsableZoom(19, undefined)).toBe(19)
  })
  it('城市级范围（东西 0.2° 南北 0.1°）：服务写多细就多细（z22 → 边长 0.2/360 × 256 × 2^22 ≈ 6 亿 < 2^30）', () => {
    expect(finestUsableZoom(22, [-0.1, 51.4, 0.1, 51.5])).toBe(22)
    expect(finestUsableZoom(28, [-0.1, 51.4, 0.1, 51.5])).toBeLessThanOrEqual(30)
    expect(256 * 2 ** finestUsableZoom(28, [-0.1, 51.4, 0.1, 51.5]) * (0.2 / 360)).toBeLessThanOrEqual(2 ** 30)
  })
  it('半个世界（东西 180°）：最细一级比整个世界多 1 级', () => {
    expect(finestUsableZoom(30, [-90, -40, 90, 40])).toBe(23)
  })
})
