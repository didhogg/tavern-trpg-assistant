// 内核按血量、负重自动挂的状态不带到独立棋子上（P8-6A §5 快审）：带过去就成了回血也不消的死记号。
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { runtimeOfPerson } from '../../src/core/map/token-state'
import { automaticKind, DND5E_EFFECT_IDS } from '../../src/rules/kernel/auto-effects'

const sick = { _id: 'aaaaaaaaaaaaaaaa', name: '奥术枯萎病', flags: { 'tavern-trpg': { manual: true, kind: 'disease' } } }
const actor = { doc: { system: { attributes: { hp: { value: 3, max: 7 }, exhaustion: 2 } }, effects: [
  { _id: DND5E_EFFECT_IDS.BLOODIED, name: '浴血', statuses: ['bloodied'] },
  { _id: DND5E_EFFECT_IDS.ENCUMBERED, name: '超重', statuses: ['encumbered'] },
  { _id: DND5E_EFFECT_IDS.EXHAUSTION, name: '力竭', statuses: ['exhaustion'] },
  { _id: 'dnd5eprone0000000', name: '倒地', statuses: ['prone'] },
  sick,
] } }

describe('人物的状态记到棋子上', () => {
  it('浴血、超重不带；疾病、手动倒地、力竭照带', () => {
    const got = runtimeOfPerson(actor, null)
    expect(got.statuses).toEqual(['prone'])
    expect(got.statusLevels).toEqual({ exhaustion: 2 })
    expect(got.effects?.map((e) => e.name)).toEqual(['奥术枯萎病'])
  })
  it('认法：力竭不算自动', () => {
    expect([automaticKind(DND5E_EFFECT_IDS.BLOODIED, DND5E_EFFECT_IDS), automaticKind(DND5E_EFFECT_IDS.ENCUMBERED, DND5E_EFFECT_IDS), automaticKind(DND5E_EFFECT_IDS.EXHAUSTION, DND5E_EFFECT_IDS), automaticKind('x', DND5E_EFFECT_IDS)]).toEqual(['hp', 'load', null, null])
  })
  it('这张表和系统源码里的一致', () => {
    const source = readFileSync('vendor/foundry/systems/dnd5e/dnd5e.js', 'utf8')
    const block = /(?:\w+: staticID\("dnd5e\w+"\),?\s*){2,}/.exec(source.slice(source.indexOf('BLOODIED: staticID') - 40))![0]
    const official = Object.fromEntries([...block.matchAll(/(\w+): staticID\("(\w+)"\)/g)].map((m) => [m[1], m[2]!.slice(0, 16).padEnd(16, '0')]))
    expect(official).toEqual(DND5E_EFFECT_IDS)
  })
})
