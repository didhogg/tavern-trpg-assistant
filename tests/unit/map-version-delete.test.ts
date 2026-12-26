/* eslint-disable @typescript-eslint/no-explicit-any -- 场景是任意 JSON */
// 删版本时归版本的物件：只归这一版的删、共用的摘编号、跨层的只摘本层、没写归属的不动；两层并成版本时编号和明暗不丢。
import { describe, expect, it } from 'vitest'
import { planVersionDelete } from '../../src/core/map/version-delete'
import { mergeLevelAsVersion } from '../../src/core/map/version-merge'

const F = 'trpg-assistant'
const own = (versions: string[]) => ({ [F]: { versions } })
const level = (id: string, name: string, versions?: any[]): any => ({ _id: id, name, background: { src: `trpg-asset/${id}.png` }, flags: versions ? { [F]: { versions, version: versions[0].id } } : {} })
const day = { id: 'vDay', name: 'Day', environment: { darkness: 0 } }, night = { id: 'vNight', name: 'Night', src: 'trpg-asset/n.png', environment: { darkness: 1 } }
const scene: any = {
  _id: 'A', levels: [level('L1', '一层', [day, night]), level('L2', '二层')],
  lights: [{ _id: 'only', levels: ['L1'], flags: own(['vNight']) }, { _id: 'both', levels: ['L1'], flags: own(['vDay', 'vNight']) }, { _id: 'span', levels: ['L1', 'L2'], flags: own(['vNight']) }, { _id: 'free', levels: ['L1'] }],
  walls: [{ _id: 'd', levels: ['L1'], door: 2, c: [0, 0, 1, 1], flags: own(['vNight']) }],
}

describe('删版本', () => {
  it('只归这一版的删，共用的只去掉编号，跨层的摘掉这一层，不归版本的不动', () => {
    const p = planVersionDelete(scene, 'L1', 'vNight')
    expect(p.gone).toEqual([{ collection: 'walls', id: 'd' }, { collection: 'lights', id: 'only' }])
    expect(p.counts).toEqual([{ name: '暗门', count: 1 }, { name: '光源', count: 1 }])
    expect((p.scene.lights as any[]).map((l) => [l._id, l.levels, l.flags?.[F].versions])).toEqual([['both', ['L1'], ['vDay']], ['span', ['L2'], []], ['free', ['L1'], undefined]])
    expect(scene.lights.map((l: any) => [l._id, l.flags?.[F].versions])).toEqual([['only', ['vNight']], ['both', ['vDay', 'vNight']], ['span', ['vNight']], ['free', undefined]])
  })
  it('两层并成版本：原编号、明暗、归属都留着', () => {
    const two: any = { _id: 'A', levels: [level('L1', '一层', [day]), level('L2', '一层 · Night', [{ ...night, src: undefined }])], lights: [{ _id: 'n', levels: ['L2'], flags: own(['vNight']) }] }
    two.levels[1].flags[F].versions = [{ id: 'vNight', name: 'Night', environment: { darkness: 1 } }]
    const map = { scenes: [two], layers: [], positions: [], folders: [], journal: [] }
    const next: any = mergeLevelAsVersion(map, 'A', 'L2', 'L1').map
    const s = next.scenes[0], list = s.levels[0].flags[F].versions
    expect(list.map((v: any) => [v.id, v.environment])).toEqual([['vDay', { darkness: 0 }], ['vNight', { darkness: 1 }]])
    expect([s.lights[0].levels, s.lights[0].flags[F].versions]).toEqual([['L1'], ['vNight']])
  })
})
