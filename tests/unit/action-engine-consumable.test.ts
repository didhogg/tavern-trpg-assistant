/* eslint-disable @typescript-eslint/no-explicit-any -- 最小官方文档与小窗环境替身 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { actionRun, resolveCardActivity } from '../../src/rules/kernel/frame/action-engine'
import type { ActionRecipe } from '../../src/rules/kernel/workflow-types'

const g = globalThis as any

describe('actionRun 自毁消耗品（如最后 1 瓶治疗药水）安全回放', () => {
  beforeEach(() => {
    const messages = new Map<string, any>()
    class FakeItemDoc {
      id: string
      name: string
      type: string
      system: any
      parent: any
      _source: any
      constructor(data: any, opts: { parent?: any } = {}) {
        this.id = data._id
        this.name = data.name
        this.type = data.type
        this.parent = opts.parent
        this._source = structuredClone(data)
        const acts = new Map<string, any>()
        for (const [aid, raw] of Object.entries<any>(data.system?.activities ?? {})) {
          acts.set(aid, {
            ...raw,
            id: aid,
            item: this,
            rollDamage: async () => [{ formula: '2d4+2', total: 7, isCritical: false, options: { type: 'healing', properties: [] } }],
            _usageChatButtons: () => [{ action: 'rollHealing', label: '治疗' }],
            shouldHideChatButton: () => false,
          })
        }
        this.system = {
          ...structuredClone(data.system ?? {}),
          activities: { contents: [...acts.values()], get: (id: string) => acts.get(id) },
        }
      }
      toObject() { return structuredClone(this._source) }
      scaledClone() { return this }
    }

    g.CONFIG = {
      DND5E: { activityTypes: {}, damageTypes: { healing: { label: '治疗' } } },
      Item: { documentClass: FakeItemDoc },
      ChatMessage: { documentClass: { deleteDocuments: async (ids: string[]) => ids.forEach((id) => messages.delete(id)) } },
    }
    g.game = {
      messages,
      i18n: { localize: (s: string) => s, has: () => false, translations: {} },
    }
    g.dnd5e = {
      dice: {
        aggregateDamageRolls: (rolls: any[]) => rolls,
      },
    }
    g.Hooks = { on: () => 1, off: () => {} }
    g.foundry = { utils: { deepClone: (x: any) => structuredClone(x) } }
  })

  afterEach(() => { vi.unstubAllGlobals() })

  it('步骤① autoDestroy 删除物品后，步骤②从快照重建副本继续掷治疗并回血，且输出「已用完消耗」', async () => {
    const items = new Map<string, any>()
    let hp = 7
    const caster: any = {
      id: 'alice',
      name: '爱丽丝',
      effects: [],
      concentration: { effects: [] },
      items: { get: (id: string, opts?: { strict?: boolean }) => {
        const hit = items.get(id)
        if (!hit && opts?.strict) throw new Error(`undefined id [${id}] does not exist in the EmbeddedCollection collection.`)
        return hit
      } },
      system: { spells: {}, attributes: { hp: { value: hp, max: 20, temp: 0 }, ac: { value: 12 } } },
      calculateDamage: (ds: any[]) => ds.map((d) => ({ ...d, active: { multiplier: 1 } })),
      applyDamage: async (descs: any[]) => {
        const heal = descs.reduce((n, d) => n + Number(d.value ?? 0), 0)
        hp = Math.min(20, hp + heal)
        caster.system.attributes.hp.value = hp
      },
    }

    const potionData = {
      _id: 'sYhoD6GDXs9OWwU3',
      name: '治疗药水',
      type: 'consumable',
      system: {
        quantity: 1,
        uses: { max: '1', spent: 0, autoDestroy: true, value: 1 },
        activities: {
          heal1: {
            _id: 'heal1',
            type: 'heal',
            name: 'Drink',
            healing: { formula: '2d4+2', types: new Set(['healing']) },
          },
        },
      },
    }
    const potion = new g.CONFIG.Item.documentClass(potionData, { parent: caster })
    // 模拟官方 source.use：用完最后 1 瓶后立即从 caster.items 删除自身，并给出 getAssociatedActivity() 返回 undefined 的情况
    potion.system.activities.get('heal1').use = async () => {
      items.delete('sYhoD6GDXs9OWwU3')
      const card = {
        id: 'msg1',
        system: { scaling: 0 },
        getFlag: () => undefined,
        getAssociatedActivity: () => undefined,
      }
      g.game.messages.set('msg1', card)
      return { message: card }
    }
    items.set('sYhoD6GDXs9OWwU3', potion)

    const recipe: ActionRecipe = {
      casterId: 'alice', itemId: 'sYhoD6GDXs9OWwU3', activityId: 'heal1', usage: {}, targets: ['alice'], apply: true,
      attacks: [], saveAbility: null, saveBonus: '', saves: {}, checks: {}, damageBonus: '', damageCritical: false,
      damageTypes: {}, formulaBonus: '', conc: {}, effects: {}, enchant: null, lanes: { damage: [2, 3] },
    }
    const dice = { lane: async (_k: string, fn: () => Promise<any>) => fn() }
    const report = await actionRun((id) => (id === 'alice' ? caster : null), recipe, dice, (r) => ({ formula: r.formula, total: r.total, dice: [] }))

    expect(report.blocked).toEqual([])
    expect(report.damages.damage?.total).toBe(7)
    expect(report.targets[0]?.hpBefore).toBe(7)
    expect(report.targets[0]?.hpAfter).toBe(14)
    expect(report.casterSummary.some((s) => JSON.stringify(s).includes('已用完消耗'))).toBe(true)
    expect(g.game.messages.size).toBe(0)
  })

  it('card.getAssociatedActivity() 抛出 EmbeddedCollection 异常时，resolveCardActivity 仍回退到快照', () => {
    const caster: any = { id: 'alice', items: { get: () => undefined } }
    const card: any = {
      system: { scaling: 0 },
      getAssociatedActivity: () => {
        throw new Error('undefined id [sYhoD6GDXs9OWwU3] does not exist in the EmbeddedCollection collection.')
      },
    }
    const snap = {
      _id: 'sYhoD6GDXs9OWwU3',
      name: '治疗药水',
      type: 'consumable',
      system: {
        quantity: 1,
        uses: { max: '1', spent: 0, autoDestroy: true, value: 1 },
        activities: { heal1: { _id: 'heal1', type: 'heal', name: 'Drink' } },
      },
    }
    const rebuilt = resolveCardActivity(caster, card, 'sYhoD6GDXs9OWwU3', snap, 'heal1')
    expect(rebuilt?.id).toBe('heal1')
    expect(rebuilt?.type).toBe('heal')
  })
})
