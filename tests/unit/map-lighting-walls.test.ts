// 单元 3 · C2：按距离透光的墙（Foundry light = 30 / 40）接进引擎的挡光规则；两个替身文件。
import { describe, expect, it } from 'vitest'
import { splitBlocking } from '../../src/core/map/vendor/atlas-lighting/app/lighting/segments'
import { blocksFrom } from '../../src/core/map/vendor/atlas-lighting/app/vision/wallReach'
import { computeVisibility, pointInPolygon } from '../../src/core/map/vendor/atlas-lighting/app/vision/visibility'
import type { WallSegment } from '../../src/core/map/vendor/atlas-lighting/app/types/wallTypes'
import { BUILT_IN_SYSTEM_PRESETS } from '../../src/core/map/vendor/atlas-lighting/app/gameSystems/builtInPresets'
import { t } from '../../src/core/map/vendor/atlas-lighting/app/i18n'

const window30 = (more: Partial<WallSegment> = {}): WallSegment => ({ id: 'w', kind: 'wall', type: 'solid', p1: { x: 100, y: -500 }, p2: { x: 100, y: 500 }, seeThrough: { near: true, distance: 50 }, ...more })
const near = { x: 60, y: 0 }, far = { x: 0, y: 0 }, outside = { x: 200, y: 0 }

describe('按距离透光的墙', () => {
  it('30：离墙不到门槛的灯透，远的挡；同一扇窗对两盏灯结果不同', () => {
    expect([blocksFrom(window30(), near, 'light'), blocksFrom(window30(), far, 'light')]).toEqual([false, true])
  })
  it('40：比门槛远才透', () => {
    const w = window30({ seeThrough: { near: false, distance: 50 } })
    expect([blocksFrom(w, near, 'light'), blocksFrom(w, far, 'light')]).toEqual([true, false])
  })
  it('没写距离的一直挡；又是单向的：透得过距离还要看哪一边', () => {
    expect(blocksFrom(window30({ seeThrough: undefined }), near, 'light')).toBe(true)
    const one = window30({ direction: 'left' }), other = window30({ direction: 'right' })
    expect([blocksFrom(one, far, 'light'), blocksFrom(other, far, 'light')].sort()).toEqual([false, true])
    expect([blocksFrom(one, near, 'light'), blocksFrom(other, near, 'light')]).toEqual([false, false])
  })
  it('按灯单独判断（和单向墙走同一条路）；照到的范围：近灯过得去窗，远灯过不去', () => {
    expect(splitBlocking([window30()], 'light').oneWay).toHaveLength(1)
    const lit = (from: { x: number; y: number }): boolean => pointInPolygon(outside, computeVisibility(from, 400, [window30()], undefined, 'light'))
    expect([lit(near), lit(far)]).toEqual([true, false])
  })
  it('两个替身：规则预设是空表；固定字能填数', () => {
    expect(BUILT_IN_SYSTEM_PRESETS).toEqual([])
    expect([t('sceneLight.day'), t('light.schedule.below', { percent: 30 }), t('别的键')]).toEqual(['Day', 'Below 30 % light', '别的键'])
  })
})
