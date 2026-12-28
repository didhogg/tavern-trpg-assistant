import { expect, it, vi } from 'vitest'
import { createFieldCommands } from '../../src/rules/kernel/frame/commands-fields'
import { applyActivityEdit } from '../../src/rules/kernel/frame/activities'
import { KernelSaveService } from '../../src/core/saves/kernel'
import { defaultCampaignLibrary } from '../../src/library/scopes'
import { kernelCampaignSchema, type KernelChange } from '../../src/schemas/kernel'
import { OWNER, setup } from '../helpers/harness'
import { makeRegistry, withDb } from '../helpers/fixtures'

it('草稿读取默认字段但不记写入；确认一笔保存，撤销恢复完整人物', async () => {
  await withDb(async db => {
    const { campaign, clock } = await setup(db)
    await campaign.startNewCampaign({ ...OWNER, ruleId: 'dnd5e2014', name: '动作草稿' })
    const saves = new KernelSaveService({ db, campaign, now: clock, rules: makeRegistry(), checkRefs: async () => [] })
    const state = kernelCampaignSchema.parse({ rule: 'dnd5e2014', kernelVersion: 1, library: defaultCampaignLibrary('dnd5e2014', 'cn'),
      dataVersion: { official: '1', brews: {} }, actors: [{ id: 'hero', name: '测试人物', refs: [], choices: {}, adjustments: {}, dice: [] }] })
    const owner = OWNER.ownerKey
    await saves.bind(owner, state)
    const snapshot = (await saves.read(owner))!
    const changes: KernelChange[] = []
    class StringField {}
    class SchemaField { fields = { name: new StringField() } }
    class OtherField {}
    class Activity {
      static schema = new SchemaField()
      id = 'newAction0000001'
      toObject() { return { _id: this.id, name: '', type: 'utility' } }
    }
    class Item {
      system: { activities: Map<string, Activity> }
      constructor(public _source: { system: { activities: Record<string, unknown> } }) {
        this.system = { activities: new Map(Object.keys(_source.system.activities).map(id => [id, new Activity()])) }
      }
      toObject() { return structuredClone(this._source) }
      // Foundry 的文档边界；提交和撤销走真实存档服务。
      async createActivity(type: string, data: Record<string, unknown>) {
        changes.push({ action: 'update', type: 'Item', pack: null, parentUuid: 'Actor.hero', data: { _id: 'item1', system: { activities: { newAction0000001: { _id: 'newAction0000001', type, ...data } } } } })
      }
    }
    const item = new Item({ system: { activities: {} } })
    const actor = { items: new Map([['item1', item]]) }
    vi.stubGlobal('CONFIG', { DND5E: { activityTypes: { utility: { documentClass: Activity } } } })
    vi.stubGlobal('foundry', { data: { fields: { StringField, SchemaField, ...Object.fromEntries(['BooleanField', 'NumberField', 'HTMLField', 'SetField', 'ArrayField', 'ObjectField', 'DataField', 'EmbeddedDataField'].map(k => [k, OtherField])) } } })
    try {
      const commands = createFieldCommands(async (_, run) => run(), () => actor)
      const draft = await commands.activityDraftFields('hero', 'item1', 'utility')
      expect(draft.tree?.children).toMatchObject([{ path: 'system.activities.newAction0000001.name', value: '', kind: 'text' }])
      expect(item.toObject()).toEqual({ system: { activities: {} } })
      expect(changes).toEqual([])
      expect(await saves.read(owner)).toEqual(snapshot)

      await applyActivityEdit(actor, { kind: 'activity', op: 'create', itemId: 'item1', type: 'utility', data: { name: '新动作' } })
      expect(changes).toHaveLength(1)
      const saved = await saves.apply(owner, changes, snapshot.revision)
      expect(saved.kernel.revision).toBe(snapshot.revision + 1)
      expect(saved.kernel.actors[0]?.state.items.item1).toMatchObject({ system: { activities: { newAction0000001: { type: 'utility', name: '新动作' } } } })
      const undone = await saves.undo(owner, saved.kernel.revision)
      expect(undone?.kernel.actors).toEqual(snapshot.actors)
      expect(await saves.undo(owner, undone!.kernel.revision)).toBeNull()
    } finally { vi.unstubAllGlobals() }
  })
})
