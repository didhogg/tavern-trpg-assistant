// 底图组合的统一判断（P8-5B 返工第二批）：导入预览、拆开 / 并入、旧数据改底图、往已有层追加底图共用 combineBlocker，
// 按画布实际能画几份判断：只有离线瓦片包能叠；视频、在线瓦片服务、地理栅格、图片底图每层一份，组合在写入前拒绝。
import { describe, expect, it } from 'vitest'
import { combineBlocker } from '../../src/core/map/base-combo'

const m = (name: string, reader: string) => ({ name, reader })
describe('combineBlocker', () => {
  it('一份或没有：永远可以', () => {
    expect(combineBlocker([])).toBeNull()
    expect(combineBlocker([m('a.mp4', 'video')])).toBeNull()
  })
  it('离线瓦片包（PMTiles、瓦片目录）几份可以叠', () => {
    expect(combineBlocker([m('a.pmtiles', 'pmtiles'), m('b.pmtiles', 'pmtiles'), m('c', 'tiledir')])).toBeNull()
  })
  it('视频 + 瓦片、视频 + 视频、在线 + 离线、在线 + 在线、栅格 + 瓦片、图片 + 瓦片：都拒绝，且说清是哪一份、为什么', () => {
    const cases: Array<[Array<{ name: string; reader: string }>, string]> = [
      [[m('v.mp4', 'video'), m('a.pmtiles', 'pmtiles')], '视频'],
      [[m('v1.mp4', 'video'), m('v2.mp4', 'video')], '视频'],
      [[m('在线服务', 'tiles'), m('a.pmtiles', 'pmtiles')], '在线瓦片服务'],
      [[m('s1', 'tiles'), m('s2', 'tiles')], '在线瓦片服务'],
      [[m('dem.tif', 'gdal'), m('a.pmtiles', 'pmtiles')], '地理栅格影像'],
      [[m('图片底图', 'image'), m('a.pmtiles', 'pmtiles')], '图片底图'],
    ]
    for (const [members, label] of cases) {
      const why = combineBlocker(members)
      expect(why, JSON.stringify(members)).toContain(label)
      expect(why).toContain('不能和')
    }
  })
  it('原因里写出另一份的名字', () => {
    expect(combineBlocker([m('a.pmtiles', 'pmtiles'), m('视频.mp4', 'video')])).toContain('「a.pmtiles」')
  })
})
