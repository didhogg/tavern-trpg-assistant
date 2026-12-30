/* eslint-disable @typescript-eslint/no-explicit-any -- 存档原样读，不套类型 */
// 随身光与队伍标记的光和视野（6C-2 §5）：走真实写入路径。
import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { getActivePinia, setActivePinia } from 'pinia'
import { bench } from '../helpers/map-bench'
import { applyParty } from '../../src/core/map/party-effective'
import { buildSave } from '../../src/core/map/library/save'
import { docsOfMap } from '../../src/core/map/library/docs'

const A = 'sceneaaaaaaaaaaa'
async function table() {
  const b = await bench({})
  const token = (id: string, x: number) => ({ _id: id, name: id, x, y: 200, width: 1, height: 1, elevation: 0, light: { color: null, future: 1 }, flags: {} })
  b.load({ scenes: [{ _id: A, name: '洞', width: 1000, height: 800, padding: 0, grid: { type: 1, size: 100, distance: 5, units: 'ft' }, environment: { darknessLevel: 1 }, levels: [{ _id: 'defaultLevel0000', name: '地面', background: { src: 'a.png' } }], tokens: [token('tokenaaaaaaaaaaa', 100), token('tokenbbbbbbbbbbb', 400)], walls: [] }], layers: [], folders: [], journal: [], sources: [], positions: [], groups: [], noteLinks: [], relLinks: [] })
  b.map.open(A)
  const pinia = getActivePinia()!
  const { useLightTool } = await import('../../src/ui/map-next/light-tool'), { useAppStore } = await import('../../src/stores/app')
  setActivePinia(pinia)
  ;(useAppStore().svc() as any).rules = { get: () => ({ family: 'dnd5e' }) }
  const tool = useLightTool(), tokens = (): any[] => (b.map.current as any).tokens
  const preset = (label: string) => tool.presets.find((p) => p.label === label)!
  return { b, tool, tokens, preset }
}

describe('随身光', () => {
  it('几枚一起换、一步撤销；场景光影里跟着棋子；别的字段原样', async () => {
    const t = await table()
    await t.tool.carry(['tokenaaaaaaaaaaa', 'tokenbbbbbbbbbbb'], t.preset('火把'))
    expect(t.tokens().map((x) => [x.light.bright, x.light.dim, x.light.future, x.flags['trpg-assistant'].lightPreset])).toEqual([[20, 40, 1, 'dnd5e-torch'], [20, 40, 1, 'dnd5e-torch']])
    expect(t.b.map.sceneObjects.lighting!.lights.map((l) => [l.id, l.x, l.y])).toEqual([['token:tokenaaaaaaaaaaa', 150, 250], ['token:tokenbbbbbbbbbbb', 450, 250]])
    await t.b.map.undoDraw()
    expect(t.tokens().map((x) => x.light)).toEqual([{ color: null, future: 1 }, { color: null, future: 1 }])
  })
  it('改过范围的换种类不动；用回默认；熄掉', async () => {
    const t = await table(), id = 'token:tokenaaaaaaaaaaa'
    await t.tool.carry(['tokenaaaaaaaaaaa'], t.preset('火把'))
    await t.tool.setRange(id, { bright: 7 })
    await t.tool.carry(['tokenaaaaaaaaaaa'], t.preset('蜡烛'))
    expect([t.tokens()[0].light.bright, t.tool.rangeFacts(t.tool.find(id)).changed]).toEqual([7, true])
    await t.tool.resetRange(id)
    expect([t.tokens()[0].light.bright, t.tokens()[0].light.dim]).toEqual([5, 10])
    await t.tool.carry(['tokenaaaaaaaaaaa'], null)
    expect([t.tokens()[0].light.dim, t.b.map.sceneObjects.lighting!.lights]).toEqual([0, []])
  })
  it('复制进地图库：随身光带得走', async () => {
    const t = await table()
    await t.tool.carry(['tokenaaaaaaaaaaa'], t.preset('火把'))
    let n = 0
    const [out] = buildSave([{ scene: A, docs: docsOfMap(t.b.map.wholeMap as never, A)! }], [{ scene: A, name: '', candidates: [], decision: { kind: 'new' } }], [], 'shelf', () => `new${String(++n).padStart(13, '0')}`)
    expect((out!.docs.scene as any).tokens[0].light).toMatchObject({ bright: 20, dim: 40 })
  })
  it('队伍标记挪了地方，它的光和视野还在', () => {
    const old = { positions: [{ who: 'party', scene: A, point: { x: 1, y: 1 }, vision: { darkvision: 30, light: { dim: 40 } } }] }
    const next = applyParty(old, { positions: [{ who: 'party', value: { who: 'party', scene: A, point: { x: 9, y: 9 } } }], groups: [] })
    expect(next.positions).toEqual([{ who: 'party', scene: A, point: { x: 9, y: 9 }, vision: { darkvision: 30, light: { dim: 40 } } }])
  })
})
