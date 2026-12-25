// P8-5B2：点聚合（core/map/cluster.ts，supercluster）。只改显示：输入点不被改；挨近的合成一簇、放大拆开；有作者图标的点当代表。
import { describe, expect, it } from 'vitest'
import { buildClusterIndex, type ClusterPoint } from '../../src/core/map/cluster'

const all = { minX: -1e9, minY: -1e9, maxX: 1e9, maxY: 1e9 }
const W = 8192, H = 4096
/** 一团挨得很近的点（相互差 1 像素）和一个远处的单点。 */
const crowd = (n: number, rank: (i: number) => number = () => 1): ClusterPoint[] => [...Array.from({ length: n }, (_, i) => ({ id: `c${i}`, x: 4000 + i, y: 2000 + (i % 3), rank: rank(i) })), { id: 'far', x: 500, y: 500, rank: 1 }]

describe('聚合只改显示，不改原对象', () => {
  it('输入的点原样不动（冻结后也能聚合）', () => {
    const pts = crowd(6).map((p) => Object.freeze({ ...p }))
    const before = JSON.stringify(pts)
    buildClusterIndex(pts, { width: W, height: H }).at(all, -6)
    expect(JSON.stringify(pts)).toBe(before)
  })
})

describe('缩小时合成一簇，放大拆开', () => {
  const idx = buildClusterIndex(crowd(6), { width: W, height: H })
  it('缩小：一团 6 个点 = 一簇（count 6），远处的点仍是单点；位置是成员的平均', () => {
    const items = idx.at(all, -6)
    const cl = items.filter((i) => i.kind === 'cluster')
    expect(cl).toHaveLength(1)
    expect(cl[0]).toMatchObject({ count: 6 })
    expect(Math.abs(cl[0]!.x - 4002.5)).toBeLessThan(2)
    expect(items.filter((i) => i.kind === 'point').map((i) => (i as { id: string }).id)).toEqual(['far'])
  })
  it('放大到足够：全部拆成单点，编号都在，坐标和原来一致（往返不漂）', () => {
    const items = idx.at(all, 4)
    expect(items.every((i) => i.kind === 'point')).toBe(true)
    expect(items).toHaveLength(7)
    const c3 = items.find((i) => i.kind === 'point' && i.id === 'c3')!
    expect(Math.abs(c3.x - 4003)).toBeLessThan(1e-3)
    expect(Math.abs(c3.y - 2000)).toBeLessThan(1e-3)
  })
  it('点开一簇该放大到哪一级才拆开；成员编号完整', () => {
    const cl = idx.at(all, -6).find((i) => i.kind === 'cluster')! as { key: number }
    expect(idx.expansionZoom(cl.key)).toBeGreaterThan(-6)
    expect(idx.members(cl.key).sort()).toEqual(['c0', 'c1', 'c2', 'c3', 'c4', 'c5'])
  })
  it('只取视野里的：框外的点和簇不出来', () => {
    const items = idx.at({ minX: 0, minY: 0, maxX: 1000, maxY: 1000 }, -6)
    expect(items.map((i) => (i.kind === 'point' ? i.id : 'cluster'))).toEqual(['far'])
  })
})

describe('有作者图标的点优先露面', () => {
  it('一簇的代表 = 优先级数字最小的那个点（这里 c4 有作者图标）', () => {
    const idx = buildClusterIndex(crowd(6, (i) => (i === 4 ? 0 : 1)), { width: W, height: H })
    const cl = idx.at(all, -6).find((i) => i.kind === 'cluster')! as { rep: string }
    expect(cl.rep).toBe('c4')
  })
  it('不到 3 个点不成簇（两个点挨着也各自显示）', () => {
    const idx = buildClusterIndex([{ id: 'a', x: 100, y: 100 }, { id: 'b', x: 101, y: 100 }], { width: W, height: H })
    expect(idx.at(all, -6)).toHaveLength(2)
  })
})

describe('最难散开的圆', () => {
  it('放到那一级只剩位置完全相同的点', () => {
    const pts = [[100, 100], [100.5, 100], [101, 100], [500, 500], [500, 500], [500, 500]].map(([x, y], i) => ({ id: String(i), x: x!, y: y! }))
    const idx = buildClusterIndex(pts, { width: 1000, height: 1000 }), s = idx.separationZoom()
    expect(idx.at({ minX: 0, minY: 0, maxX: 1000, maxY: 1000 }, s).map((c) => (c.kind === 'cluster' ? c.count : 1)).sort()).toEqual([1, 1, 1, 3])
  })
})
