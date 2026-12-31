/* eslint-disable @typescript-eslint/no-explicit-any -- 真实 Pinia + 真实 TrpgDatabase / KernelSaveService 单测 */
import { createPinia, setActivePinia } from 'pinia'
import { describe, expect, it, vi } from 'vitest'
import { KernelSaveService } from '../../src/core/saves/kernel'
import { defaultCampaignLibrary } from '../../src/library/scopes'
import { kernelCampaignSchema } from '../../src/schemas/kernel'
import { commitActorAction, readActorActions } from '../../src/stores/action-actor-io'
import { useAppStore } from '../../src/stores/app'
import { useCampaignStore } from '../../src/stores/campaign'
import { usePersonStore } from '../../src/stores/person'
import { useRosterStore } from '../../src/stores/roster'
import { OWNER, setup } from '../helpers/harness'
import { makeRegistry, withDb } from '../helpers/fixtures'

const actor = (id: string, name: string, category: 'party' | 'npc' | 'enemy') => ({
  id, name, seed: id, refs: [{ kind: 'race', set: 'en-official', prop: 'race', hash: 'human' }], choices: {},
  adjustments: { category },
  state: { actor: { system: { attributes: { hp: { value: 20 } } } }, items: {}, effects: {}, itemAdded: [], itemRemoved: [], effectAdded: [], effectRemoved: [] },
})

function makeSheet(actorId: string, itemId: string, itemName: string) {
  return {
    id: actorId, name: itemName, items: [], view: {
      parts: {
        actions: {
          sections: [{ id: 'all', label: '行动', items: [{ id: itemId, name: itemName, type: 'weapon', labels: { activation: '动作' } }] }],
          meta: {
            [itemId]: {
              itemType: 'weapon', category: 'weapon', consumableSub: '', isCombatConsumable: false,
              equipped: true, isNpcActor: false, inContainer: false, activationType: 'action',
              activationLabel: '动作', isPassive: false, spellBucket: 'none', spellLevel: null,
              spellMethod: '', originKind: 'gear', originKey: 'gear', originLabel: '随身武器与装备',
              override: null, primaryAttackId: null, primaryDamageId: null, primarySave: null, isHealing: false,
            },
          },
          listControls: { label: '搜行动', sorting: [{ key: 'm', label: '手动' }], grouping: [], filters: [] },
        },
      },
      base: { itemContext: {} },
    },
  }
}

describe('P8-7A action-actor-io：冷启读写、甲乙切换不串与不干扰 person.id', () => {
  it('人物页未开（person.id === null）时冷读与联合提交正常；甲乙连续读取晚到的甲自动标 stale；给乙提交不重载甲', async () => {
    await withDb(async (db) => {
      setActivePinia(createPinia())
      const { campaign: campSvc, clock } = await setup(db)
      await campSvc.startNewCampaign({ ...OWNER, ruleId: 'dnd5e2014', name: '冷启行动测试' })
      const kernelSave = new KernelSaveService({ db, campaign: campSvc, rules: makeRegistry(), now: clock, checkRefs: async (refs) => refs.map((ref) => ({ ok: true, ref })) })
      await kernelSave.bind(OWNER.ownerKey, kernelCampaignSchema.parse({
        rule: 'dnd5e2014', kernelVersion: 1, library: defaultCampaignLibrary('dnd5e2014', 'en'),
        actors: [actor('actorA', '甲', 'party'), actor('actorB', '乙', 'party')], revision: 0, undo: [],
      }))
      const ws = await campSvc.getWorkspace(OWNER.ownerKey)
      await db.workspaces.put({ ...ws!, data: { ...ws!.data, map: { scenes: [{ _id: 'sc1', name: '大厅', tokens: [{ _id: 'tokB', name: '乙', x: 10, y: 10 }], regions: [] }] } } })

      let resolveSlowA!: (v: any) => void
      const sheetCalls: string[] = []
      const fakePeople = {
        sheet: (_k: string, actorId: string) => {
          sheetCalls.push(actorId)
          if (actorId === 'actorA' && sheetCalls.length === 1) {
            return new Promise((resolve) => { resolveSlowA = resolve })
          }
          return Promise.resolve({ status: 'complete', result: makeSheet(actorId, `item-${actorId}`, actorId === 'actorB' ? '乙的长剑' : '甲的短剑') })
        },
        roster: async () => [],
        confirmJoint: (k: string, ch: any[], mc: any) => kernelSave.apply(k, ch, 0, mc),
      }
      const fakeSvc: any = {
        rules: makeRegistry(),
        campaign: campSvc,
        lock: { onChange: () => {}, start: () => {}, readOnly: false },
        backend: { people: fakePeople, kernelSave },
      }
      const app = useAppStore()
      const camp = useCampaignStore()
      const person = usePersonStore()
      const roster = useRosterStore()
      app.setServices(fakeSvc)
      await camp.init(fakeSvc, OWNER)
      roster.rows = [
        { id: 'actorA', name: '甲', category: 'party' } as any,
        { id: 'actorB', name: '乙', category: 'party' } as any,
      ]
      const openSpy = vi.spyOn(person, 'open')
      const reloadSpy = vi.spyOn(person, 'reload').mockResolvedValue(undefined)

      // 1) person.id === null 冷读 + 甲乙快速切换防串
      expect(person.id).toBeNull()
      const pA = readActorActions({ ownerKey: OWNER.ownerKey, contextVersion: camp.contextVersion, actorId: 'actorA' })
      const pB = readActorActions({ ownerKey: OWNER.ownerKey, contextVersion: camp.contextVersion, actorId: 'actorB' })
      const resB = await pB
      resolveSlowA({ status: 'complete', result: makeSheet('actorA', 'item-a', '甲的短剑') })
      const resA = await pA
      expect(resA.stale).toBe(true)
      expect(resB.stale).toBe(false)
      expect(resB.items.map((x) => x.name)).toEqual(['乙的长剑'])
      expect(person.id).toBeNull()
      expect(openSpy).not.toHaveBeenCalled()

      // 2) person.id 为甲时给乙提交：真实写入 IndexedDB，但不改 person.id、不重载甲
      person.id = 'actorA'
      const committed = await commitActorAction({
        ctx: { ownerKey: OWNER.ownerKey, contextVersion: camp.contextVersion, actorId: 'actorB' },
        label: '乙传送',
        run: async () => ({
          changes: [],
          touchedIds: ['actorB'],
          mapCommit: {
            ops: [{ scene: 'sc1', field: 'tokens', id: 'tokB', before: { _id: 'tokB', name: '乙', x: 10, y: 10 }, after: { _id: 'tokB', name: '乙', x: 300, y: 200 } }],
          },
        }),
      })
      expect(committed.ok).toBe(true)
      expect(committed.mapChanged).toBe(true)
      expect(person.id).toBe('actorA')
      expect(openSpy).not.toHaveBeenCalled()
      expect(reloadSpy).not.toHaveBeenCalled()
      const afterWs = await campSvc.getWorkspace(OWNER.ownerKey)
      const afterTok = (afterWs!.data.map as any).scenes[0].tokens[0]
      expect(afterTok.x).toBe(300)
    })
  })
})
