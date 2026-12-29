// 昼夜、全局照明、环境光颜色的读写（6C-1 §3）：走真实写入路径。
import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { bench } from '../helpers/map-bench'
import { withEnv } from '../../src/core/map/scene-environment'

const A = 'sceneaaaaaaaaaaa'
async function table(environment: Record<string, unknown> = {}, level: Record<string, unknown> = {}) {
  const b = await bench({})
  b.load({ scenes: [{ _id: A, name: A, width: 1000, height: 800, padding: 0, grid: { type: 1, size: 100, distance: 5 }, environment, levels: [{ _id: 'defaultLevel0000', name: '一层', background: { src: 'a.png' }, ...level }], tokens: [], walls: [] }], layers: [], folders: [], journal: [], sources: [], positions: [], groups: [], noteLinks: [], relLinks: [] })
  b.map.open(A)
  const scene = (): any => b.raw().scenes[0] // eslint-disable-line @typescript-eslint/no-explicit-any
  return { b, scene, facts: () => b.map.sceneObjects.lighting! }
}

describe('昼夜', () => {
  it('没灯的图也有光影数据；改暗度一步撤销，重做回来', async () => {
    const t = await table()
    expect([t.facts().darkness, t.facts().lights.length]).toEqual([0, 0])
    await t.b.map.setEnvironment({ darkness: 0.85 })
    expect(t.facts().darkness).toBe(0.85)
    await t.b.map.undoDraw()
    expect(t.facts().darkness).toBe(0)
    await t.b.map.redoDraw()
    expect(t.facts().darkness).toBe(0.85)
  })
  it('全局照明只改 enabled，别的字段原样；关了能再开', async () => {
    const own = { enabled: true, bright: true, darkness: { min: 0, max: 0.5 }, color: '#ff0000' }
    const t = await table({ darknessLevel: 0.3, globalLight: own })
    await t.b.map.setEnvironment({ global: false })
    expect(t.scene().environment.globalLight).toMatchObject({ ...own, enabled: false })
    expect(t.facts().global).toBeNull()
    await t.b.map.setEnvironment({ global: true })
    expect(t.scene().environment.globalLight).toMatchObject(own)
    expect(t.facts().global).toEqual({ bright: true, min: 0, max: 0.5 })
  })
  it('环境光颜色写插件标记、能还原；原件的 base / dark 不动', async () => {
    const t = await table({ darknessLevel: 0.5, base: { hue: 0.1 }, dark: { hue: 0.6 } })
    const before = JSON.stringify([t.scene().environment.base, t.scene().environment.dark])
    await t.b.map.setEnvironment({ color: '#ff8800' })
    expect([t.scene().flags['trpg-assistant'].ambientColor, t.facts().ambientColor]).toEqual(['#ff8800', '#ff8800'])
    await t.b.map.setEnvironment({ color: null })
    expect(t.facts().ambientColor).toBeUndefined()
    expect(JSON.stringify([t.scene().environment.base, t.scene().environment.dark])).toBe(before)
  })
  it('当前版本自己带暗度的：写回那个版本，场景那一项不动', async () => {
    const t = await table({ darknessLevel: 0.1 }, { flags: { 'trpg-assistant': { versions: [{ id: 'v1', name: '夜', environment: { darkness: 0.9, baked: false } }] } } })
    await t.b.map.setEnvironment({ darkness: 0.4 })
    expect([t.scene().levels[0].flags['trpg-assistant'].versions[0].environment, t.scene().environment.darknessLevel]).toEqual([{ darkness: 0.4, baked: false }, 0.1])
    await t.b.map.undoDraw()
    expect(t.scene().levels[0].flags['trpg-assistant'].versions[0].environment.darkness).toBe(0.9)
  })
  it('撤销写回当时那个版本：换到别的版本再写，不会串', () => {
    /* eslint-disable @typescript-eslint/no-explicit-any -- 存档原样读 */
    const versions = [{ id: 'v1', environment: { darkness: 0.4 } }, { id: 'v2', environment: { darkness: 0.2 } }]
    const s = { environment: { darknessLevel: 0.1 }, levels: [{ _id: 'L', flags: { 'trpg-assistant': { versions, version: 'v2' } } }] }
    const back = withEnv(s, 'L', { darkness: 0.9 }, 'v1') as any
    expect([back.levels[0].flags['trpg-assistant'].versions.map((v: any) => v.environment.darkness), back.environment.darknessLevel]).toEqual([[0.9, 0.2], 0.1])
    const whole = withEnv(s, 'L', { darkness: 0.7 }, null) as any
    expect([whole.levels[0].flags['trpg-assistant'].versions, whole.environment.darknessLevel]).toEqual([versions, 0.7])
  })
})
