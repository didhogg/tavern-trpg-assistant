import { describe, expect, it } from 'vitest'
import { KernelPeople } from '../../src/rules/kernel/people'
import type { KernelRuntime } from '../../src/rules/kernel/runtime'
import { KernelSaveService } from '../../src/core/saves/kernel'
import { defaultCampaignLibrary } from '../../src/library/scopes'
import { kernelCampaignSchema, type KernelChange } from '../../src/schemas/kernel'
import { OWNER, setup } from '../helpers/harness'
import { makeRegistry, withDb } from '../helpers/fixtures'

const key = OWNER.ownerKey
const ids = ['receiver', 'payer']
const initial = { receiver: 0, payer: 100 }
const moved = { receiver: 20, payer: 80 }
const state = (gp: number) => ({ system: { currency: { gp } } })
const change = (id: string, gp: number): KernelChange => ({ action: 'update', type: 'Actor', pack: null, parentUuid: null, data: { _id: id, ...state(gp) } })

async function fixture(db: Parameters<Parameters<typeof withDb>[0]>[0], mode: 'partial' | 'throw' | 'conflict' | 'success') {
  const { campaign, clock } = await setup(db)
  await campaign.startNewCampaign({ ...OWNER, ruleId: 'dnd5e2014', name: '多人写入' })
  const saves = new KernelSaveService({ db, campaign, rules: makeRegistry(), now: clock, checkRefs: async () => [] })
  await saves.bind(key, kernelCampaignSchema.parse({ rule: 'dnd5e2014', kernelVersion: 1,
    library: defaultCampaignLibrary('dnd5e2014', 'cn'),
    actors: Object.entries(initial).map(([id, gp]) => ({ id, name: id, state: { actor: state(gp) } })),
  }))
  const live = { ...initial }
  const restored: string[] = []
  let calls = 0
  // Only the remote frame boundary is simulated. Commit and undo use the real save service.
  const runtime = {
    session: async () => ({ session: { call: async (fn: string, target: string[]) => {
      if (fn === 'presentActorIds') return ids
      expect(fn).toBe('awardExperienceTo')
      expect(target).toEqual(ids)
      calls++
      Object.assign(live, moved)
      if (mode === 'throw') throw new Error('付款方失败')
      if (mode === 'partial') return { status: 'error', error: '付款方失败', changes: [] }
      if (mode === 'conflict') {
        const revision = (await saves.read(key))!.revision
        await saves.setAdjustments(key, ['payer'], { note: '并发编辑' }, revision)
      }
      return { status: 'complete', changes: mode === 'conflict' ? [change('receiver', 20)] : [change('receiver', 20), change('payer', 80)] }
    } } }),
    restore: async (_key: string, id: keyof typeof initial, saved: { state: { actor: ReturnType<typeof state> } }) => {
      restored.push(id)
      live[id] = saved.state.actor.system.currency.gp
    },
  } as unknown as KernelRuntime
  return { people: new KernelPeople({ runtime, saves }), read: () => saves.read(key), live, restored, calls: () => calls }
}

describe('多人写入只落一步，失败退回所有人物', () => {
  it.each(['partial', 'throw'] as const)('命令中途失败（%s）也要退回所有人', async mode => withDb(async db => {
    const f = await fixture(db, mode)
    const before = await f.read()
    const operation = f.people.awardExperience(key, [...ids, 'payer'], 20, false)
    if (mode === 'throw') await expect(operation).rejects.toThrow('付款方失败')
    else await expect(operation).resolves.toMatchObject({ outcome: { error: '付款方失败', changes: [] }, kernel: null })
    expect(f.restored).toEqual(ids)
    expect(f.live).toEqual(initial)
    expect(await f.read()).toEqual(before)
  }))

  it('存档版本冲突时退回所有人，不覆盖并发修改', async () => withDb(async db => {
    const f = await fixture(db, 'conflict')
    await expect(f.people.awardExperience(key, ids, 20, false)).rejects.toMatchObject({ code: 'E_REVISION_CONFLICT' })
    expect(f.restored).toEqual(ids)
    expect(f.live).toEqual(initial)
    expect((await f.read())?.actors).toMatchObject([{ id: 'receiver', state: { actor: state(0) } }, { id: 'payer', state: { actor: state(100) }, adjustments: { note: '并发编辑' } }])
  }))

  it('一次存好所有人，一次撤销同时退回存档和内核', async () => withDb(async db => {
    const f = await fixture(db, 'success')
    const before = await f.read()
    await f.people.awardExperience(key, ids, 20, false)
    const after = await f.read()
    expect(f.calls()).toBe(1)
    expect(after?.undo).toHaveLength(1)
    expect(after?.actors).toMatchObject([{ id: 'receiver', state: { actor: state(20) } }, { id: 'payer', state: { actor: state(80) } }])
    expect(f.live).toEqual(moved)
    expect((await f.people.undo(key))?.actors).toEqual(before?.actors)
    expect(f.live).toEqual(initial)
  }))
})
