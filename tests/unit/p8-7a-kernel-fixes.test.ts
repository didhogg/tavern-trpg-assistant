/* eslint-disable @typescript-eslint/no-explicit-any -- 最小官方文档环境验证 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { actionRun, usageConfig } from '../../src/rules/kernel/frame/action-engine'
import { cardInfo, extractTeleportData, extractTemplateData } from '../../src/rules/kernel/frame/action-card'
import { prepareTempMonster } from '../../src/rules/kernel/frame/commands-monsters'
import { templateShapeFromOfficial } from '../../src/core/action-map/template-map'
import type { ActionRecipe } from '../../src/rules/kernel/workflow-types'

const g = globalThis as any

describe('P8-7A 内核修复：cfg.summons、placeTemplate、teleport、正式专注 ID 与临时怪物准备态', () => {
  const prev: Record<string, any> = {}

  beforeEach(() => {
    for (const k of ['CONFIG', 'game', 'dnd5e', 'Hooks', 'foundry']) prev[k] = g[k]
    const messages = new Map<string, any>()
    g.CONFIG = {
      DND5E: { activityTypes: {}, damageTypes: { force: { label: '力场' }, fire: { label: '火焰' } } },
      ChatMessage: { documentClass: { deleteDocuments: async (ids: string[]) => ids.forEach((id) => messages.delete(id)) } },
    }
    g.game = {
      messages,
      actors: { size: 0 },
      i18n: { localize: (s: string) => s, has: () => false, translations: {} },
    }
    g.dnd5e = {
      dice: { aggregateDamageRolls: (rolls: any[]) => rolls },
      utils: { simplifyBonus: (f: string) => (/^\d+$/.test(f) ? Number(f) : NaN) },
    }
    g.Hooks = { on: () => 1, off: () => {} }
    g.foundry = { utils: { deepClone: (x: any) => structuredClone(x) } }
  })

  afterEach(() => {
    for (const [k, v] of Object.entries(prev)) g[k] = v
  })

  it('usageConfig 按活动类型写入 cfg.summons（复数）且切换活动不串入无关方案', () => {
    const summonCfg = usageConfig({ profile: 'prof-land' }, { type: 'summon' })
    expect(summonCfg.summons).toEqual({ profile: 'prof-land' })
    expect(summonCfg.summon).toBeUndefined()
    expect(summonCfg.transform).toBeUndefined()
    expect(summonCfg.enchantmentProfile).toBeUndefined()

    const transformCfg = usageConfig({ profile: 'form-wolf' }, { type: 'transform' })
    expect(transformCfg.transform).toEqual({ profile: 'form-wolf' })
    expect(transformCfg.summons).toBeUndefined()
  })

  it('actionRun：选中第二召唤方案传入 cfg.summons.profile；无效方案直接阻断且绝不回退第一项', async () => {
    let seenCfg: any = null
    const profiles = [
      { _id: 'p-air', name: 'Air', uuid: '@creature[bestial spirit (air)|xphb]', count: 1, level: { min: 2, max: null } },
      { _id: 'p-land', name: 'Land', uuid: '@creature[bestial spirit (land)|xphb]', count: 1, level: { min: 2, max: null } },
    ]
    const summonAct: any = {
      id: 'act-summon', type: 'summon', name: '召唤', availableProfiles: profiles, profiles,
      summon: { mode: '' }, range: { value: 90, units: 'ft' },
      _usageChatButtons: () => [{ action: 'placeSummons', label: { value: '放置召唤物' } }],
      shouldHideChatButton: () => false,
      use: async (cfg: any) => {
        seenCfg = cfg
        const card = {
          id: 'msg-s1',
          system: { scaling: 0, concentration: 'eff-conc-real-42' },
          getFlag: (ns: string, key: string) => (ns === 'dnd5e' && key === 'summon.profile' ? cfg.summons?.profile : undefined),
          getAssociatedActivity: () => summonAct,
        }
        g.game.messages.set('msg-s1', card)
        return { message: card }
      },
    }
    const spell = {
      id: 'sp-summon', name: '野兽召唤术', type: 'spell',
      system: { level: 2, activities: { contents: [summonAct], get: (id: string) => (id === 'act-summon' ? summonAct : undefined) } },
      toObject: () => ({ _id: 'sp-summon', name: '野兽召唤术', type: 'spell', system: { level: 2 } }),
    }
    summonAct.item = spell
    const concList: any[] = []
    const caster = {
      id: 'c1', name: '德鲁伊', effects: [],
      concentration: { effects: concList },
      items: { get: (id: string) => (id === 'sp-summon' ? spell : undefined) },
      system: { spells: { spell2: { label: '2 环', value: 1, max: 2 } }, attributes: { hp: { value: 20, max: 20 } } },
    }
    const dice = { lane: async (_k: string, fn: () => Promise<any>) => { concList.push({ id: 'eff-conc-real-42' }); return fn() } }

    const okRecipe: ActionRecipe = {
      casterId: 'c1', itemId: 'sp-summon', activityId: 'act-summon', usage: { profile: 'p-land', spellSlot: 'spell2', consumeSpellSlot: true },
      targets: [], apply: true, attacks: [], saveAbility: null, saveBonus: '', saves: {}, checks: {}, damageBonus: '',
      damageCritical: false, damageTypes: {}, formulaBonus: '', conc: {}, effects: {}, enchant: null, lanes: {},
    }
    const rep = await actionRun(() => caster, okRecipe, dice, (r) => r)
    expect(seenCfg?.summons).toEqual({ profile: 'p-land' })
    expect(rep.blocked).toEqual([])
    expect(rep.concentrationEffectId).toBe('eff-conc-real-42')
    expect(rep.card?.mapActions[0]?.data.profile).toBe('p-land')
    expect(rep.card?.mapActions[0]?.data.availableProfiles).toHaveLength(2)

    seenCfg = null
    const badRecipe: ActionRecipe = { ...okRecipe, usage: { profile: 'p-removed-by-downcast' } }
    const blocked = await actionRun(() => caster, badRecipe, dice, (r) => r)
    expect(seenCfg).toBeNull()
    expect(blocked.blocked[0]).toContain('重新选择方案')
  })

  it('无 game.canvas.scene 时 shouldHideChatButton 隐藏 placeTemplate，但 mapActions 仍独立提取 9 种形状与灵气标记', () => {
    const fireballAct: any = {
      id: 'fb', type: 'save', name: '火球术', item: { name: '火球术', type: 'spell', system: { level: 3, duration: { units: 'inst' }, properties: new Set() } },
      range: { value: 150, units: 'ft' },
      target: { template: { type: 'sphere', size: 20, width: null, height: null, count: 1, units: 'ft' } },
      save: { ability: new Set(['dex']), dc: { value: 15 } },
      damage: { onSave: 'half', parts: [{ formula: '8d6', types: new Set(['fire']) }] },
      _usageChatButtons: () => [{ action: 'rollSave', label: '豁免' }, { action: 'rollDamage', label: '伤害' }, { action: 'placeTemplate', label: '放置模板' }],
      shouldHideChatButton: (b: any) => b.action === 'placeTemplate',
    }
    const card = { id: 'm1', system: { scaling: 0 }, getFlag: () => undefined }
    const info = cardInfo(card, fireballAct, [])
    expect(info.buttons).not.toContain('placeTemplate')
    expect(info.mapActions.map((m) => m.action)).toEqual(['placeTemplate'])
    expect(info.mapActions[0]?.data).toMatchObject({ type: 'sphere', size: 20, units: 'ft', isEmanation: false, durationUnits: 'inst', isInstantaneous: true })

    // 灵体卫士（emanation）：item.system.duration 为 10 分钟、act.duration.override=false 时必须继承非瞬时
    const sgTpl = extractTemplateData({
      range: { value: 15, units: 'self' },
      duration: { units: 'inst', override: false },
      item: { system: { duration: { value: '10', units: 'minute' } } },
      target: { template: { type: 'radius', size: 15, units: 'ft' } },
      requiresConcentration: true,
      labels: { duration: '10 分钟' },
    })
    expect(sgTpl).toMatchObject({ type: 'radius', size: 15, isEmanation: true, concentration: true, durationLabel: '10 分钟', durationUnits: 'minute', isInstantaneous: false })

    // 油腻术（非专注持续）：act.duration.override=false 时读取 item.system.duration = minute
    const greaseTpl = extractTemplateData({
      range: { value: 60, units: 'ft' },
      duration: { units: 'inst', override: false },
      item: { system: { duration: { value: '1', units: 'minute' } } },
      target: { template: { type: 'square', size: 10, units: 'ft' } },
      requiresConcentration: false,
      labels: { duration: '1 分钟' },
    })
    expect(greaseTpl).toMatchObject({ type: 'square', size: 10, isEmanation: false, concentration: false, durationUnits: 'minute', isInstantaneous: false })

    // 全部 9 种官方形状都能转为画布 TemplateShape
    const scale = { unitsPerPx: 0.05, unit: '尺', cellPx: 100 }
    for (const type of ['circle', 'sphere', 'cylinder', 'radius', 'cone', 'cube', 'square', 'line', 'wall']) {
      const shape = templateShapeFromOfficial(
        { type, size: 20, width: 5, height: null, count: 1, units: 'ft', rangeValue: 60, rangeUnits: 'ft', durationLabel: '', durationUnits: 'inst', isInstantaneous: true, concentration: false, isEmanation: false, applicableBehaviors: [] },
        { x: 300, y: 300 }, scale, 2000,
      )
      expect(['circle', 'cone', 'rectangle', 'line']).toContain(shape.type)
    }

    // 结构化 projectileCount：仅由官方 target.affects.count 推导，零法术名硬编码
    const oldSimplify = g.dnd5e.utils.simplifyBonus
    g.dnd5e.utils.simplifyBonus = (f: string, d: any) => (f === '2 + @item.level' ? 2 + Number(d?.item?.level ?? 0) : oldSimplify(f, d))
    const mmAct: any = {
      id: 'mm', type: 'damage', name: 'Cast',
      getRollData: () => ({ pending: Promise.resolve(1) }),
      item: { name: 'Spell', type: 'spell', system: { level: 1, target: { affects: { type: 'creature', count: '2 + @item.level' }, template: { type: '' } } } },
      target: { affects: {}, template: {}, override: false },
      _usageChatButtons: () => [{ action: 'rollDamage', label: '伤害' }],
      shouldHideChatButton: () => false,
    }
    expect(cardInfo({ id: 'c1', system: { scaling: 0 }, getFlag: () => undefined }, mmAct, []).projectileCount).toBe(3)
    expect(cardInfo({ id: 'c2', system: { scaling: 1 }, getFlag: () => undefined }, mmAct, []).projectileCount).toBe(4)
    expect(info.projectileCount).toBeNull()
    g.dnd5e.utils.simplifyBonus = oldSimplify
  })

  it('extractTeleportData 严格遵循 teleport.override ? act.teleport : act.range', () => {
    expect(extractTeleportData({ teleport: { override: false, value: 99, units: 'ft' }, range: { value: 30, units: 'ft' } })).toMatchObject({
      distance: 30, units: 'ft', override: false,
    })
    expect(extractTeleportData({ teleport: { override: true, value: 60, units: 'ft' }, range: { value: 30, units: 'ft' } })).toMatchObject({
      distance: 60, units: 'ft', override: true,
    })
  })

  it('prepareTempMonster 用内存临时 Actor 执行 prepareData，零世界污染且能算出未显式列豁免的调整值', () => {
    let createdCount = 0
    class TempActor {
      name: string
      type: string
      system: any
      items: any[]
      constructor(data: any) {
        this.name = data.name
        this.type = data.type
        this.system = structuredClone(data.system)
        this.items = []
      }
      prepareData() {
        const dex = Number(this.system.abilities.dex.value)
        this.system.abilities.dex.mod = Math.floor((dex - 10) / 2)
        this.system.abilities.dex.save = { value: this.system.abilities.dex.mod }
      }
      static create() { createdCount++; throw new Error('禁止调用 ActorClass.create') }
    }
    g.CONFIG.Actor = { documentClass: TempActor }
    const prepared = prepareTempMonster({ name: 'Goblin Warrior', type: 'npc', system: { abilities: { dex: { value: 15 } } } })
    expect(prepared.system.abilities.dex.mod).toBe(2)
    expect(prepared.system.abilities.dex.save.value).toBe(2)
    expect(createdCount).toBe(0)
    expect(g.game.actors.size).toBe(0)
  })

  it('actionRun 魔法飞弹 missileCounts 真正影响同步人物伤害结算', async () => {
    let appliedDamage = 0
    const act: any = {
      id: 'mm', type: 'damage', name: '飞弹',
      _usageChatButtons: () => [{ action: 'rollDamage', label: '伤害' }],
      shouldHideChatButton: () => false,
      rollDamage: async () => [{ formula: '1d4+1', total: 4, isCritical: false, options: { type: 'force', properties: [] } }],
      use: async () => {
        const card = { id: 'm-mm', system: { scaling: 0 }, getFlag: () => undefined, getAssociatedActivity: () => act }
        g.game.messages.set('m-mm', card)
        return { message: card }
      },
    }
    const spell = {
      id: 'sp-mm', name: '魔法飞弹', type: 'spell',
      system: { level: 1, activities: { contents: [act], get: () => act } },
      toObject: () => ({ _id: 'sp-mm', name: '魔法飞弹', type: 'spell', system: { level: 1 } }),
    }
    act.item = spell
    const target: any = {
      id: 't1', name: '地精', effects: [], concentration: { effects: [] },
      system: { attributes: { hp: { value: 12, max: 12, temp: 0 }, ac: { value: 15 } } },
      calculateDamage: (ds: any[]) => Object.assign(ds.map((d) => ({ ...d, active: { multiplier: 1 } })), { amount: ds.reduce((n, d) => n + d.value, 0), temp: 0, tempMax: 0 }),
      applyDamage: async (ds: any[]) => { appliedDamage += ds.reduce((n, d) => n + d.value, 0); target.system.attributes.hp.value = Math.max(0, 12 - appliedDamage) },
    }
    const caster: any = { id: 'c1', name: '法师', effects: [], concentration: { effects: [] }, items: { get: () => spell }, system: { spells: {} } }
    const recipe: ActionRecipe = {
      casterId: 'c1', itemId: 'sp-mm', activityId: 'mm', usage: {}, targets: ['t1'], apply: true,
      attacks: [], saveAbility: null, saveBonus: '', saves: {}, checks: {}, damageBonus: '', damageCritical: false,
      damageTypes: {}, formulaBonus: '', conc: {}, effects: {}, enchant: null, lanes: { damage: [3] },
      missileCounts: { t1: 2 },
    }
    const rep = await actionRun((id) => (id === 'c1' ? caster : target), recipe, { lane: async (_k, fn) => fn() }, (r) => r)
    expect(appliedDamage).toBe(8)
    expect(rep.targets[0]?.hpAfter).toBe(4)
  })
})
