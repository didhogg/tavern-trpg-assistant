// P8-5B 坐标收口：底图有没有位置信息的判断和原因（core/map/base.ts）。
import { describe, expect, it } from 'vitest'
import { drawState, effectiveBase } from '../../src/core/map/base'
describe('底图有 / 没有位置信息的原因（5B 坐标收口）', () => {
  it('图片没有配准 + 经纬度数据：原因是「底图没有位置信息」，不是笼统的画不了', () => {
    const r = drawState({ kind: 'image', src: 'x.svg' }, { space: 'lnglat' })
    expect(r).toMatchObject({ state: 'mismatch', reason: expect.stringContaining('没有位置信息') })
  })
  it('层上挂着瓦片 / 视频 / 栅格底图来源时算有底图（像素平面），不再是 none', () => {
    const lv = { _id: 'L', name: 'a' } as never
    expect(effectiveBase(lv, false).kind).toBe('none')
    expect(effectiveBase(lv, true).kind).toBe('image')
  })
})
