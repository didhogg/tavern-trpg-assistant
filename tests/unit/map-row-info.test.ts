// 地图行统一文字（设计 §5.4 M1）：各处同一张图写法一样。
import { describe, expect, it } from 'vitest'
import { levelLine, sceneSecondary } from '../../src/core/map/row-info'
import type { SceneData } from '../../src/core/map/data'

const lv = (id: string, name: string, extra: Record<string, unknown> = {}, bg = 'trpg-asset/a.png') => ({ _id: id, name, background: { src: bg }, flags: { 'trpg-assistant': extra } })
const scene = (levels: unknown[], initial?: string): SceneData => ({ _id: 's', name: '深水城', levels, ...(initial ? { initialLevel: initial } : {}) } as unknown as SceneData)
const versions = (cur: string, withPlayer: boolean) => ({ ...(withPlayer ? { playerImage: 'trpg-asset/p.png' } : {}), versions: [{ id: 'v1', name: '白天' }, { id: 'v2', name: '夜晚', src: 'trpg-asset/b.png' }], version: cur })

describe('sceneSecondary', () => {
  it('多层：N层 · 含玩家版 · 当前楼层 当前版本（顺序固定，没有的不写）', () => {
    const s = scene([lv('l1', '1F', versions('v2', true)), lv('l2', '2F')], 'l1')
    expect(sceneSecondary(s)).toBe('2层 · 含玩家版 · 1F 夜晚')
    expect(sceneSecondary(scene([lv('l1', '1F'), lv('l2', '2F')]))).toBe('2层 · 1F')
  })
  it('单层：只有版本名；一个版本都没有就什么都不写', () => {
    expect(sceneSecondary(scene([lv('l1', '地面', versions('v2', false))]))).toBe('夜晚')
    expect(sceneSecondary(scene([lv('l1', '地面')]))).toBe('')
    expect(sceneSecondary(scene([lv('l1', '地面', { playerImage: 'trpg-asset/p.png' })]))).toBe('含玩家版')
  })
})

describe('levelLine', () => {
  it('楼层行：名字 + 当前版本 · N 个版本 · 玩家版 m/n · 份数', () => {
    const l = levelLine(scene([lv('l1', '1F', versions('v2', true))]).levels![0] as never, 2)
    expect(l).toMatchObject({ title: '1F 夜晚', versions: 2, detail: '2 个版本 · 玩家版 1/2', files: 2 })
    expect(levelLine(scene([lv('l1', '1F')]).levels![0] as never, 1)).toMatchObject({ title: '1F', detail: '' })
  })
})
