// P8-F F-B：FVTT 场景 JSON 认法、多张图片 = 多层楼。
//   GeoPackage、QGIS 工程、MBTiles 的旧读取代码已删（P8-1，驾驶员 12-15 批）：现在由登记的读取器读（GDAL、QGIS 工程读取器），
//   真样本核对在 tests/e2e/library/p8-f-b-formats.mjs、p8-f3-backend.mjs（Toril 工程 44 层、GeoPackage 当依赖、MBTiles 保存与读取）。
import { describe, expect, it } from 'vitest'
import { fvttScenesOf } from '../../src/core/map/sources/readers/json'

describe('FVTT 场景 JSON 认法', () => {
  it('单个 / 一组场景认出；GeoJSON、地图包不算', () => {
    const scene = { _id: 'sceneA', name: 'A', levels: [], walls: [], grid: { size: 100 } }
    expect(fvttScenesOf(scene)).toHaveLength(1)
    expect(fvttScenesOf([scene, { ...scene, _id: 'sceneB', name: 'B' }])).toHaveLength(2)
    expect(fvttScenesOf({ type: 'FeatureCollection', features: [] })).toHaveLength(0)
    expect(fvttScenesOf({ name: 'x', grid: {} })).toHaveLength(0)
    expect(fvttScenesOf({ _id: 'v12', name: 'v12', grid: { size: 100 }, background: { src: 'a.webp' }, walls: [] })).toHaveLength(1)
    // 没有 Foundry 文档编号（_id）的不是 Foundry 导出：别的工具自造的地图包碰巧有 name / grid / width 也不认
    expect(fvttScenesOf({ id: 'pkg', name: '深水城', kind: 'image', width: 100, height: 100, grid: { size: 50 }, markers: [], regions: [] })).toHaveLength(0)
    expect(fvttScenesOf({ ...scene, _id: undefined })).toHaveLength(0)
  })
})

describe('多张图片 = 多层楼（atlas 楼层认法）', () => {
  it('有层号：按层号排、日夜同高；没层号：同一层的几个版本', async () => {
    const { uvttFloorGroups } = await import('../../src/core/map/uvtt-scene')
    const house = ['HouseOfRest_IMG_Night_Lvl2_14x17.jpg', 'HouseOfRest_IMG_Day_Lvl1_14x17.jpg', 'HouseOfRest_IMG_Day_Lvl2_14x17.jpg', 'HouseOfRest_IMG_Night_Lvl1_14x17.jpg'].map((fileName) => ({ fileName }))
    const g = uvttFloorGroups(house, { unnumbered: 'variants' })
    expect(g.levels.map((l) => [l.name, l.floor])).toEqual([['第 1 层 · Day', 0], ['第 1 层 · Night', 0], ['第 2 层 · Day', 1], ['第 2 层 · Night', 1]])
    const troll = [0, 1, 2].map((n) => ({ fileName: `TrollskullAlley_WM_Summer_Day_Repaired_Lvl${n}_16x16.jpg` }))
    expect(uvttFloorGroups(troll, { unnumbered: 'variants' }).levels.map((l) => l.floor)).toEqual([0, 1, 2])
    const cave = ['Bandit_Cave.jpg', 'Bandit_Cave_Gridless.jpg', 'Bandit_Cave_Night.jpg', 'Bandit_Cave_Night_Lit.jpg'].map((fileName) => ({ fileName }))
    const c = uvttFloorGroups(cave, { unnumbered: 'variants' })
    expect(c.levels.every((l) => l.floor === 0)).toBe(true)
    expect(c.levels.map((l) => l.name)).toEqual(['第 1 层', 'Gridless', 'Night', 'Night Lit'])
  })
})
