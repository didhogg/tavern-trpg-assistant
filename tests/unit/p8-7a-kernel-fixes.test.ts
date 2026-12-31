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

    // 结构化 targetLimit 与 damageDistribution：严格区分「多目标上限」与「可重复分配单发」
    const oldSimplify = g.dnd5e.utils.simplifyBonus
    g.dnd5e.utils.simplifyBonus = (f: string, d: any) => (
      f === '2 + @item.level' || f === '@item.level + 2' ? 2 + Number(d?.item?.level ?? 0) : oldSimplify(f, d)
    )
    const xphbMmAct: any = {
      id: 'mm', type: 'damage', name: 'Cast',
      activation: { type: 'action' },
      getRollData: () => ({ pending: Promise.resolve(1) }),
      damage: { parts: [{ number: 1, denomination: 4, bonus: '1', types: ['force'], custom: { enabled: false }, scaling: { number: 1 } }] },
      item: { name: 'Spell', type: 'spell', system: { level: 1, target: { affects: { type: 'creature', count: '2 + @item.level' }, template: { type: '' } }, activities: { contents: [] } } },
      target: { affects: {}, template: {}, override: false },
      _usageChatButtons: () => [{ action: 'rollDamage', label: '伤害' }],
      shouldHideChatButton: () => false,
    }
    xphbMmAct.item.system.activities.contents = [xphbMmAct]
    expect(cardInfo({ id: 'c1', system: { scaling: 0 }, getFlag: () => undefined }, xphbMmAct, [])).toMatchObject({
      targetLimit: 3, damageDistribution: { maxCount: 3, damageScope: 'per-hit' },
    })
    expect(cardInfo({ id: 'c2', system: { scaling: 1 }, getFlag: () => undefined }, xphbMmAct, [])).toMatchObject({
      targetLimit: 4, damageDistribution: { maxCount: 4, damageScope: 'per-hit' },
    })
    // Foundry 准备态会把 affects.count 算成整数 3，原始公式保留在 _source
    const preparedXphbMm: any = {
      ...xphbMmAct,
      item: {
        ...xphbMmAct.item,
        _source: { system: { target: { affects: { count: '2 + @item.level' } } } },
        system: { ...xphbMmAct.item.system, target: { affects: { type: 'creature', count: 3 }, template: { type: '' } } },
      },
    }
    expect(cardInfo({ id: 'c3', system: { scaling: 0 }, getFlag: () => undefined }, preparedXphbMm, [])).toMatchObject({
      targetLimit: 3, damageDistribution: { maxCount: 3, damageScope: 'per-hit' },
    })
    // PHB'14 自定义总伤公式：绝不能当单发重复倍乘
    const phbMmAct: any = {
      ...xphbMmAct,
      damage: { parts: [{ custom: { enabled: true, formula: '(1d4 + 1) * (2 + @item.level)' }, types: ['force'] }] },
      item: { name: 'Spell', type: 'spell', system: { level: 1, target: { affects: { type: 'creature', count: '1' }, template: { type: '' } }, activities: { contents: [] } } },
    }
    phbMmAct.item.system.activities.contents = [phbMmAct]
    expect(cardInfo({ id: 'p1', system: { scaling: 0 }, getFlag: () => undefined }, phbMmAct, [])).toMatchObject({
      targetLimit: null, damageDistribution: { maxCount: 3, unitFormula: '1d4 + 1' },
    })
    // 祝福术（utility 2+@item.level）
    const blessAct: any = {
      id: 'bl', type: 'utility', name: 'Cast', activation: { type: 'action' },
      item: { name: 'Bless', type: 'spell', system: { level: 1, target: { affects: { type: 'creature', count: '2 + @item.level' }, template: { type: '' } }, activities: { contents: [] } } },
      target: { affects: {}, template: {}, override: false },
      _usageChatButtons: () => [], shouldHideChatButton: () => false,
    }
    expect(cardInfo({ id: 'b1', system: { scaling: 0 }, getFlag: () => undefined }, blessAct, [])).toMatchObject({
      targetLimit: 3, damageDistribution: null,
    })
    // 群体治疗真言（heal 6）
    const mhwAct: any = {
      id: 'mhw', type: 'heal', name: 'Cast', activation: { type: 'action' },
      item: { name: 'MHW', type: 'spell', system: { level: 3, target: { affects: { type: 'creature', count: '6' }, template: { type: '' } }, activities: { contents: [] } } },
      target: { affects: {}, template: {}, override: false },
      _usageChatButtons: () => [{ action: 'rollHealing', label: '治疗' }], shouldHideChatButton: () => false,
    }
    expect(cardInfo({ id: 'h1', system: { scaling: 0 }, getFlag: () => undefined }, mhwAct, [])).toMatchObject({
      targetLimit: 6, damageDistribution: null,
    })
    // 任意门 2024（willing 2 + sibling teleport）与 传送术 2024（willing 9）
    const ddSib = { id: 'dd-tp', type: 'teleport', isHidden: false, canUse: true }
    const ddAct: any = {
      id: 'dd', type: 'damage', name: 'Mishap', activation: { type: 'action' },
      damage: { parts: [{ number: 4, denomination: 6, types: ['force'], custom: { enabled: false }, scaling: { number: 1 } }] },
      item: { name: 'DD', type: 'spell', system: { level: 4, target: { affects: { type: 'willing', count: '2' }, template: { type: '' } }, activities: { contents: [ddSib] } } },
      target: { affects: {}, template: {}, override: false },
      _usageChatButtons: () => [{ action: 'rollDamage', label: '伤害' }], shouldHideChatButton: () => false,
    }
    ddAct.item.system.activities.contents = [ddAct, ddSib]
    expect(cardInfo({ id: 'd1', system: { scaling: 0 }, getFlag: () => undefined }, ddAct, [])).toMatchObject({
      targetLimit: 2, damageDistribution: null,
    })
    const tpAct: any = {
      id: 'tp', type: 'utility', name: 'Cast', activation: { type: 'action' },
      item: { name: 'TP', type: 'spell', system: { level: 7, target: { affects: { type: 'willing', count: '9' }, template: { type: '' } }, activities: { contents: [] } } },
      target: { affects: {}, template: {}, override: false },
      _usageChatButtons: () => [], shouldHideChatButton: () => false,
    }
    expect(cardInfo({ id: 't1', system: { scaling: 0 }, getFlag: () => undefined }, tpAct, [])).toMatchObject({
      targetLimit: 9, damageDistribution: null,
    })
    // 火球术（区域模板）
    expect(info.damageDistribution).toBeNull()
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

  it('actionRun：XPHB 2+1 精确扣 8 与 4 且超上限阻断；PHB 自定义总伤与多目标法术拒绝越权倍乘', async () => {
    const oldSimplify = g.dnd5e.utils.simplifyBonus
    g.dnd5e.utils.simplifyBonus = (f: string, d: any) => (f === '2 + @item.level' ? 2 + Number(d?.item?.level ?? 0) : oldSimplify(f, d))
    const applied: Record<string, number> = { t1: 0, t2: 0 }
    const makeTarget = (id: string) => {
      const t: any = {
        id, name: id, effects: [], concentration: { effects: [] },
        system: { attributes: { hp: { value: 20, max: 20, temp: 0 }, ac: { value: 15 } } },
        calculateDamage: (ds: any[]) => Object.assign(ds.map((d) => ({ ...d, active: { multiplier: 1 } })), { amount: ds.reduce((n, d) => n + d.value, 0), temp: 0, tempMax: 0 }),
        applyDamage: async (ds: any[]) => { const amt = ds.reduce((n, d) => n + d.value, 0); applied[id]! += amt; t.system.attributes.hp.value = Math.max(0, 20 - applied[id]!) },
      }
      return t
    }
    const t1 = makeTarget('t1')
    const t2 = makeTarget('t2')
    const mkAct = (opts: { custom: boolean; count: string; type?: string }) => {
      const act: any = {
        id: 'mm', type: opts.type ?? 'damage', name: 'Cast', activation: { type: 'action' },
        damage: opts.custom
          ? { parts: [{ custom: { enabled: true, formula: '(1d4 + 1) * (2 + @item.level)' }, types: ['force'] }] }
          : { parts: [{ number: 1, denomination: 4, bonus: '1', types: ['force'], custom: { enabled: false }, scaling: { number: 1 } }] },
        target: { affects: {}, template: {}, override: false },
        _usageChatButtons: () => [{ action: 'rollDamage', label: '伤害' }],
        shouldHideChatButton: () => false,
        rollDamage: async () => [{ formula: opts.custom ? '(1d4+1)*3' : '1d4+1', total: opts.custom ? 12 : 4, isCritical: false, options: { type: 'force', properties: [] } }],
        use: async () => {
          const card = { id: 'm-mm', system: { scaling: 0 }, getFlag: () => undefined, getAssociatedActivity: () => act }
          g.game.messages.set('m-mm', card)
          return { message: card }
        },
      }
      const spell = {
        id: 'sp-mm', name: 'Spell', type: 'spell',
        system: { level: 1, target: { affects: { type: 'creature', count: opts.count }, template: { type: '' } }, activities: { contents: [act], get: () => act } },
        toObject: () => ({ _id: 'sp-mm', name: 'Spell', type: 'spell', system: { level: 1 } }),
      }
      act.item = spell
      return { act, spell }
    }
    const byId = (id: string, spell: any) => (id === 'c1' ? { id: 'c1', name: '法师', effects: [], concentration: { effects: [] }, items: { get: () => spell }, system: { spells: {} } } : id === 't1' ? t1 : t2)
    try {
      // 1. XPHB 2+1 → 8 与 4
      const xphb = mkAct({ custom: false, count: '2 + @item.level' })
      const okRep = await actionRun((id) => byId(id, xphb.spell), {
        casterId: 'c1', itemId: 'sp-mm', activityId: 'mm', usage: {}, targets: ['t1', 't2'], apply: true,
        attacks: [], saveAbility: null, saveBonus: '', saves: {}, checks: {}, damageBonus: '', damageCritical: false,
        damageTypes: {}, formulaBonus: '', conc: {}, effects: {}, enchant: null, lanes: { damage: [3] },
        missileCounts: { t1: 2, t2: 1 },
      }, { lane: async (_k, fn) => fn() }, (r) => r)
      expect(okRep.blocked).toEqual([])
      expect(applied.t1).toBe(8)
      expect(applied.t2).toBe(4)
      // 2. XPHB 超上限 (3+1=4 > 3) → 阻断
      const overRep = await actionRun((id) => byId(id, xphb.spell), {
        casterId: 'c1', itemId: 'sp-mm', activityId: 'mm', usage: {}, targets: ['t1', 't2'], apply: true,
        attacks: [], saveAbility: null, saveBonus: '', saves: {}, checks: {}, damageBonus: '', damageCritical: false,
        damageTypes: {}, formulaBonus: '', conc: {}, effects: {}, enchant: null, lanes: { damage: [3] },
        missileCounts: { t1: 3, t2: 1 },
      }, { lane: async (_k, fn) => fn() }, (r) => r)
      expect(overRep.blocked[0]).toContain('超出上限')
      // 无法拆分的总伤拒绝分发
      const phb = mkAct({ custom: true, count: '1' })
      phb.spell.system.activities.contents[0]!.damage.parts[0]!.custom!.formula = '3d4+3'
      const phbBlocked = await actionRun((id) => byId(id, phb.spell), {
        casterId: 'c1', itemId: 'sp-mm', activityId: 'mm', usage: {}, targets: ['t1'], apply: true,
        attacks: [], saveAbility: null, saveBonus: '', saves: {}, checks: {}, damageBonus: '', damageCritical: false,
        damageTypes: {}, formulaBonus: '', conc: {}, effects: {}, enchant: null, lanes: { damage: [3] },
        missileCounts: { t1: 2 },
      }, { lane: async (_k, fn) => fn() }, (r) => r)
      expect(phbBlocked.blocked[0]).toContain('拒绝越权倍乘')
    } finally {
      g.dnd5e.utils.simplifyBonus = oldSimplify
    }
  })
})
