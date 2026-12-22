// 页签④（也是页签③）落点同名自动加（2）（设计 §5.4 M3）：同集同上级才算重名，批里先后落的同名也互相算。
import { describe, expect, it } from 'vitest'
import { uniqueMapNames } from '../../src/core/map/content/plan-edit'
import { atlasFolder, readMap } from '../../src/core/map/data'
import type { ImportPlan } from '../../src/core/map/content/plan'

const plan = (maps: Array<{ key: string; name: string; atlas: { id: string } | { key: string }; parent: { id: string } | null }>): ImportPlan => ({ atlases: [], maps: maps as ImportPlan['maps'], levels: [], puts: [] })
const view = (scenes: Array<Record<string, unknown>>) => readMap({ folders: [atlasFolder('A1', '一'), atlasFolder('A2', '二')], scenes: scenes.map((s, i) => ({ _id: `S${i}`, ...s })) }).view
const scene = (name: string, folder: string, parent?: string) => ({ name, folder, flags: { 'trpg-assistant': parent ? { parent } : {} } })

describe('uniqueMapNames', () => {
  it('同一集同一上级下已有同名：改成（2）；批里重名依次（2）（3）；别的集、别的上级不算', () => {
    const out = uniqueMapNames(plan([
      { key: 'a', name: '深水城', atlas: { id: 'A1' }, parent: null },
      { key: 'b', name: '深水城', atlas: { id: 'A1' }, parent: null },
      { key: 'c', name: '深水城', atlas: { id: 'A2' }, parent: null },
      { key: 'd', name: '深水城', atlas: { id: 'A1' }, parent: { id: 'P' } },
    ]), view([scene('深水城', 'A1'), scene('深水城', 'A1', 'OTHER')]))
    expect(out.maps.map((m) => m.name)).toEqual(['深水城（2）', '深水城（3）', '深水城', '深水城'])
  })
  it('新建的地图集里（key 引用）只有批里自己的重名；不改传进来的计划', () => {
    const p = plan([{ key: 'a', name: '同名', atlas: { key: 'n' }, parent: null }, { key: 'b', name: '同名', atlas: { key: 'n' }, parent: null }])
    const before = JSON.stringify(p)
    expect(uniqueMapNames(p, view([scene('同名', 'A1')])).maps.map((m) => m.name)).toEqual(['同名', '同名（2）'])
    expect(JSON.stringify(p)).toBe(before)
  })
})
