import { describe, expect, it } from 'vitest'
import { createEmptyMapDraft, planActionChanges } from '../../src/core/action-map/plan'
import { applyMapOpsToStored, revertMapOpsOnStored } from '../../src/core/action-map/map-commit'
import type { ActionTarget } from '../../src/core/action-map/types'
import { KernelSaveService } from '../../src/core/saves/kernel'
import { defaultCampaignLibrary } from '../../src/library/scopes'
import { kernelCampaignSchema, kernelUndoSchema, type KernelCampaign } from '../../src/schemas/kernel'
import { executeRecipeAttempt } from '../../src/stores/action-workflow'
import * as R from '../../src/stores/action-workflow-recipe'
import type { ActionCardInfo, ActionReport } from '../../src/rules/kernel/workflow-types'
import { OWNER, setup } from '../helpers/harness'
import { makeRegistry, withDb } from '../helpers/fixtures'

const NEW = { ...OWNER, ruleId: 'dnd5e2014', name: 'P8-7A 联合事务测试' }
const actor = (id: string, hp: number, slot2 = 2) => ({
  id, name: `人物${id}`, seed: id, refs: [{ kind: 'race', set: 'en-official', prop: 'race', hash: 'human' }], choices: {},
  state: { actor: { system: { attributes: { hp: { value: hp } }, spells: { spell2: { value: slot2, max: 2 } } } }, items: {}, effects: {}, itemAdded: [], itemRemoved: [], effectAdded: [], effectRemoved: [] },
})
const makeCampaign = (): KernelCampaign => kernelCampaignSchema.parse({
  rule: 'dnd5e2014', kernelVersion: 1, library: defaultCampaignLibrary('dnd5e2014', 'en'),
  actors: [{ ...actor('c1', 20, 2), adjustments: { category: 'party' } }], revision: 0, undo: [],
})

const cardOf = (over: Partial<ActionCardInfo> = {}): ActionCardInfo => ({
  activityId: 'a1', activityType: 'save', activityName: '火球术', itemName: '火球术', buttons: ['rollSave', 'rollDamage'],
  hasAttack: false, hasSave: true, hasCheck: false, hasDamage: true, hasFormula: false, isHeal: false,
  saveSpec: { abilities: [{ key: 'dex', label: '敏捷' }], dc: 15, onSave: 'half', onSaveLabel: '豁免通过半伤' },
  checkSpec: null, utilitySpec: null, healSpec: null, damageHint: '8d6 fire', damageChoices: [], effects: [],
  enchant: null, form: false, mapActions: [], unsupported: [], scaling: 0, spellLevel: 3, ...over,
})

const reportOf = (damage: number, type = 'fire'): ActionReport => ({
  card: cardOf(), blocked: [], attacks: [],
  damages: { damage: { isCritical: false, isHealing: false, isTempHp: false, total: damage, formula: '8d6', parts: [{ formula: '8d6', total: damage, type, typeLabel: '火焰', dice: [] }] } },
  saves: [], checks: [], formula: null, targets: [], enchanted: null, formApplied: [], casterSummary: [],
  casterName: '法师', itemName: '火球术', activityName: '火球术',
})

describe('P8-7A 纯计划入口 planActionChanges 与单事务联合提交 / 撤销', () => {
  it('混合同步人物 + 同模板独立棋子 + 手填目标；tokenId 不泄漏进 personTargetIds；抗性/豁免减半/多发真实计算', () => {
    const tPerson: ActionTarget = { id: 'p:a1', kind: 'person', actorId: 'a1', name: '队友' }
    const tTokA: ActionTarget = {
      id: 't:sc1:g1', kind: 'token', sceneId: 'sc1', tokenId: 'g1', name: '地精 1', ac: 15,
      hp: { value: 12, max: 12, temp: 2 }, saveMods: { dex: 2 }, traits: { di: [], dr: ['fire'], dv: [], ci: [] },
      runtime: { hp: { value: 12, max: 12, temp: 2 } },
    }
    const tTokB: ActionTarget = {
      id: 't:sc1:g2', kind: 'token', sceneId: 'sc1', tokenId: 'g2', name: '地精 2', ac: 15,
      hp: { value: 12, max: 12, temp: 0 }, saveMods: { dex: 2 }, traits: { di: ['fire'], dr: [], dv: [], ci: [] },
      runtime: { hp: { value: 12, max: 12, temp: 0 } },
    }
    const tManual: ActionTarget = { id: 'm:1', kind: 'manual', name: '远处伏兵' }
    const draft = createEmptyMapDraft()
    draft.tokenSaves[tTokA.id] = { mode: 'rule', manualPassed: true, ability: 'dex', mod: 2, dc: 15, total: 17, passed: true, formula: '1d20+2' }
    // 非多发法术即使草稿强行写入 missileCounts，planActionChanges 也绝不倍乘
    draft.missileCounts[tTokA.id] = 2

    const plan = planActionChanges({
      casterId: 'c1', casterName: '法师', itemId: 'fb', itemName: '火球术', activityId: 'a1', activityName: '火球术',
      card: cardOf(), report: reportOf(16, 'fire'),
      targets: [tPerson, tTokA, tTokB, tManual], apply: true, mapDraft: draft,
      tokenDocs: {
        'sc1:g1': { _id: 'g1', name: '地精 1', x: 100, y: 100, flags: { 'trpg-assistant': { runtime: { hp: { value: 12, max: 12, temp: 2 } } } } },
        'sc1:g2': { _id: 'g2', name: '地精 2', x: 200, y: 100, flags: { 'trpg-assistant': { runtime: { hp: { value: 12, max: 12, temp: 0 } } } } },
      },
    })

    // 只有同步人物进内核
    expect(plan.personTargetIds).toEqual(['a1'])
    // 地精 1：16 火焰 * 抗性0.5 * 豁免通过0.5 = 4（强塞的 2 发被忽略）-> 先扣 2 临时生命，再扣 2 HP -> HP 10/12, temp 0
    expect(plan.tokenOutcomes[0]).toMatchObject({ tokenId: 'g1', hpBefore: 12, hpAfter: 10, tempBefore: 2, tempAfter: 0, appliedDamage: 4, missiles: 1 })
    // 地精 2：免疫火焰 -> 0 伤害，无 mapOp
    expect(plan.tokenOutcomes[1]).toMatchObject({ tokenId: 'g2', hpBefore: 12, hpAfter: 12, appliedDamage: 0 })
    expect(plan.mapOps).toHaveLength(1)
    expect(plan.manualOutcomes[0]?.name).toBe('远处伏兵')
    expect(plan.reportLines.some((l) => l.includes('远处伏兵（手填）'))).toBe(true)

    // 显式 damageDistribution 时按发数精确倍乘（无抗性单发 4，2 发扣 8）
    const distDraft = createEmptyMapDraft()
    distDraft.missileCounts[tTokB.id] = 2
    const distCard = cardOf({ hasSave: false, saveSpec: null, activityType: 'damage', buttons: ['rollDamage'], damageDistribution: { maxCount: 3, damageScope: 'per-hit' } })
    const distPlan = planActionChanges({
      casterId: 'c1', casterName: '法师', itemId: 'mm', itemName: '魔法飞弹', activityId: 'a1', activityName: 'Cast',
      card: distCard, report: { ...reportOf(4, 'force'), card: distCard },
      targets: [tTokB], apply: true, mapDraft: distDraft,
      tokenDocs: { 'sc1:g2': { _id: 'g2', name: '地精 2', x: 200, y: 100, flags: { 'trpg-assistant': { runtime: { hp: { value: 12, max: 12, temp: 0 } } } } } },
    })
    expect(distPlan.tokenOutcomes[0]).toMatchObject({ tokenId: 'g2', hpBefore: 12, hpAfter: 4, appliedDamage: 8, missiles: 2 })
  })

  it('召唤带唯一 summonCastId + 专注模板带正式 concentrationEffectId；预览零写入', () => {
    const draft = createEmptyMapDraft()
    draft.summon = {
      sceneId: 'sc1', levelId: null, summonCastId: 'cast-99', profileId: 'p-land', profileName: 'Land',
      actorUuid: null, positions: [{ x: 100, y: 100 }, { x: 200, y: 100 }], tokenSize: { width: 1, height: 1 }, tokenBaseName: '野兽之魂',
    }
    draft.template = {
      sceneId: 'sc1', levelId: null, regionId: 'reg-1', shape: { type: 'circle', x: 150, y: 150, radius: 100 },
      color: '#854535', clipWalls: true, keepOnMap: true, isEmanation: true, durationLabel: '10 分钟', concentration: true, name: '灵体卫士',
    }
    const preview = planActionChanges({
      casterId: 'c1', casterName: '牧师', itemId: 'sg', itemName: '灵体卫士', activityId: 'a1', activityName: '豁免',
      card: cardOf(), report: null, targets: [], apply: false, mapDraft: draft, tokenDocs: {},
    })
    expect(preview.mapOps).toEqual([])

    const real = planActionChanges({
      casterId: 'c1', casterName: '牧师', itemId: 'sg', itemName: '灵体卫士', activityId: 'a1', activityName: '豁免',
      card: cardOf(), report: null, targets: [], apply: true, mapDraft: draft, tokenDocs: {}, concentrationEffectId: 'eff-formal-1',
      makeId: (() => { let i = 0; return () => `tok-${++i}` })(),
    })
    expect(real.mapOps).toHaveLength(3)
    const tok1 = real.mapOps[0]!.after!.flags as Record<string, Record<string, unknown>>
    const reg = real.mapOps[2]!.after!.flags as Record<string, Record<string, unknown>>
    expect(tok1['trpg-assistant']).toMatchObject({ summonCastId: 'cast-99', concentrationEffectId: 'eff-formal-1' })
    expect(reg['trpg-assistant']).toMatchObject({ template: true, concentrationEffectId: 'eff-formal-1', isEmanation: true })
  })

  it('executeRecipeAttempt 支持 kernel × map 全部 4 种组合（含零内核改动+有地图改动）', async () => {
    const start = R.newRecipe('c1', 'tp', 'a1', {})
    const confirmed: Array<{ k: number; m: number }> = []
    const cancelled: number[] = []
    const runCase = async (kernelLen: number, mapLen: number) => {
      await executeRecipeAttempt({
        ownerKey: 'k', commit: true, start,
        attempt: async () => ({
          outcome: { status: 'complete', result: reportOf(0) },
          changes: Array.from({ length: kernelLen }, (_, i) => ({ action: 'update', type: 'Actor', pack: null, parentUuid: null, data: { _id: `c${i}` } })),
        }),
        cancel: async () => { cancelled.push(1) },
        buildMapCommit: () => (mapLen ? { ops: [{ scene: 'sc1', field: 'tokens', id: 't1', before: { _id: 't1', x: 0 }, after: { _id: 't1', x: 100 } }] } : undefined),
        confirm: async (_k, ch, mc) => { confirmed.push({ k: ch.length, m: mc?.ops.length ?? 0 }) },
        takeDie: async () => 10,
      })
    }
    await runCase(1, 1) // 双有
    await runCase(1, 0) // 仅内核
    await runCase(0, 1) // 仅地图（零消耗传送）
    await runCase(0, 0) // 双无（纯文字战报）
    expect(confirmed).toEqual([{ k: 1, m: 1 }, { k: 1, m: 0 }, { k: 0, m: 1 }])
    expect(cancelled).toHaveLength(1)
  })

  it('真实 IndexedDB 单事务联合提交（迷踪步法术位 + 位置）→ 一步联合撤销；后续冲突整步拒绝；旧档无 mapBefore 兼容', async () => {
    await withDb(async (db) => {
      const { campaign: c, clock } = await setup(db)
      await c.startNewCampaign(NEW)
      const ws = await c.getWorkspace(OWNER.ownerKey)
      const casterTok = { _id: 'tok-c1', name: '人物c1', x: 100, y: 100, flags: { 'trpg-assistant': { personId: 'c1' } } }
      await db.workspaces.put({
        ...ws!,
        data: { ...ws!.data, map: { scenes: [{ _id: 'sc1', name: '大厅', tokens: [casterTok], regions: [] }] } },
      })
      const s = new KernelSaveService({ db, campaign: c, rules: makeRegistry(), now: clock, checkRefs: async (refs) => refs.map((ref) => ({ ok: true, ref })) })
      await s.bind(OWNER.ownerKey, makeCampaign())

      // 联合提交：消耗 2 环法术位 (2→1) + 移动棋子 (100,100)→(400,250)
      const committed = await s.apply(
        OWNER.ownerKey,
        [{ action: 'update', type: 'Actor', pack: null, parentUuid: null, data: { _id: 'c1', system: { spells: { spell2: { value: 1 } } } } }],
        0,
        { ops: [{ scene: 'sc1', field: 'tokens', id: 'tok-c1', before: casterTok, after: { ...casterTok, x: 400, y: 250 } }] },
      )
      const savedMap = committed.workspace.data.map as { scenes: Array<{ tokens: Array<{ x: number; y: number }> }> }
      expect(savedMap.scenes[0]!.tokens[0]!.x).toBe(400)
      expect(committed.kernel.undo.at(-1)?.mapBefore?.items).toHaveLength(1)

      // 一步联合撤销：法术位和位置同时还原
      const undone = await s.undo(OWNER.ownerKey, committed.kernel.revision)
      expect(undone?.mapRestored).toBe(true)
      const revertedMap = undone!.workspace.data.map as { scenes: Array<{ tokens: Array<{ x: number; y: number }> }> }
      expect(revertedMap.scenes[0]!.tokens[0]!.x).toBe(100)
      const actorAfter = undone!.kernel.actors.find((a) => a.id === 'c1')!
      expect((actorAfter.state.actor.system as { spells: { spell2: { value: number } } }).spells.spell2.value).toBe(2)

      // 再提交一次 → 用户随后把棋子另移到 (900, 900) → 撤销必须整步拒绝（不半撤法术位）
      const committed2 = await s.apply(
        OWNER.ownerKey,
        [{ action: 'update', type: 'Actor', pack: null, parentUuid: null, data: { _id: 'c1', system: { spells: { spell2: { value: 1 } } } } }],
        undone!.kernel.revision,
        { ops: [{ scene: 'sc1', field: 'tokens', id: 'tok-c1', before: casterTok, after: { ...casterTok, x: 500, y: 200 } }] },
      )
      const modified = await db.workspaces.get(OWNER.ownerKey)
      const nextMap = structuredClone(modified!.data.map) as { scenes: Array<{ tokens: Array<{ x: number }> }> }
      nextMap.scenes[0]!.tokens[0]!.x = 900
      await db.workspaces.put({ ...modified!, data: { ...modified!.data, map: nextMap } })

      await expect(s.undo(OWNER.ownerKey, committed2.kernel.revision)).rejects.toMatchObject({ code: 'E_REVISION_CONFLICT' })
      // 法术位仍保持 1（未被半撤销）
      const afterReject = await s.read(OWNER.ownerKey)
      expect((afterReject!.actors[0]!.state.actor.system as { spells: { spell2: { value: number } } }).spells.spell2.value).toBe(1)

      // 旧档无 mapBefore 字段兼容
      expect(kernelUndoSchema.parse({ at: 1, revision: 0, actorIds: ['c1'], before: {} }).mapBefore).toBeUndefined()
    })
  })

  it('map-commit 对 overlay / 本地地图均保持最小改动与精确恢复', () => {
    const stored = { scenes: [{ _id: 's1', tokens: [{ _id: 't1', x: 10, y: 20 }], regions: [] }] }
    const { map, mapBefore } = applyMapOpsToStored(stored, [{ scene: 's1', field: 'tokens', id: 't1', before: { _id: 't1', x: 10, y: 20 }, after: { _id: 't1', x: 50, y: 60 } }])
    expect(mapBefore.items).toHaveLength(1)
    const back = revertMapOpsOnStored(map, mapBefore) as { scenes: Array<{ tokens: Array<{ x: number; y: number }> }> }
    expect(back.scenes[0]!.tokens[0]).toEqual({ _id: 't1', x: 10, y: 20 })
  })

  it('独立棋子豁免待判定（savePassed === null）绝不默认失败扣血', () => {
    const tTok: ActionTarget = {
      id: 't:sc1:g-nomod', kind: 'token', sceneId: 'sc1', tokenId: 'g-nomod', name: '未知怪物', ac: 13,
      hp: { value: 18, max: 18, temp: 0 }, saveMods: { dex: null },
      runtime: { hp: { value: 18, max: 18, temp: 0 } },
    }
    const plan = planActionChanges({
      casterId: 'c1', casterName: '法师', itemId: 'fb', itemName: '火球术', activityId: 'a1', activityName: '火球术',
      card: cardOf(), report: reportOf(20, 'fire'), targets: [tTok], apply: true, mapDraft: createEmptyMapDraft(),
      tokenDocs: { 'sc1:g-nomod': { _id: 'g-nomod', name: '未知怪物', x: 100, y: 100, flags: { 'trpg-assistant': { runtime: { hp: { value: 18, max: 18, temp: 0 } } } } } },
    })
    expect(plan.mapOps).toEqual([])
    expect(plan.tokenOutcomes[0]).toMatchObject({ hpBefore: 18, hpAfter: 18, appliedDamage: 0, savePassed: null })
    expect(plan.tokenOutcomes[0]?.notes).toContain('待手动判定豁免')
  })

  it('真实 overlay 地图（refs + patches + baseLookup）联合提交、失败回滚、联合撤销与冲突拒绝', async () => {
    const baseScene = {
      _id: 'sc-lib-1', name: '库地图', width: 1000, height: 1000,
      tokens: [{ _id: 'tok-lib-1', name: '库地精', x: 120, y: 120, flags: { 'trpg-assistant': { runtime: { hp: { value: 10, max: 10, temp: 0 } } } } }],
      regions: [],
    }
    const baseLookup = (version: string) => (version === 'v-lib-1'
      ? { scene: structuredClone(baseScene), layers: [], notes: [], nfolders: [], sources: [] }
      : undefined)
    const afterTok = { _id: 'tok-lib-1', name: '库地精', x: 120, y: 120, flags: { 'trpg-assistant': { runtime: { hp: { value: 3, max: 10, temp: 0 } } } } }
    const initOverlay = { refs: [{ map: 'sc-lib-1', version: 'v-lib-1', name: '库地图' }], patches: {}, scenes: [] }

    await withDb(async (db) => {
      const { campaign: c, clock } = await setup(db)
      await c.startNewCampaign(NEW)
      const ws = await c.getWorkspace(OWNER.ownerKey)
      await db.workspaces.put({
        ...ws!,
        data: { ...ws!.data, map: structuredClone(initOverlay) },
      })
      const s = new KernelSaveService({ db, campaign: c, rules: makeRegistry(), now: clock, checkRefs: async (refs) => refs.map((ref) => ({ ok: true, ref })) })
      await s.bind(OWNER.ownerKey, makeCampaign())

      // 失败回滚：op.before 不匹配时抛错，法术位与地图补丁均零残留
      await expect(s.apply(
        OWNER.ownerKey,
        [{ action: 'update', type: 'Actor', pack: null, parentUuid: null, data: { _id: 'c1', system: { spells: { spell2: { value: 1 } } } } }],
        0,
        { ops: [{ scene: 'sc-lib-1', field: 'tokens', id: 'tok-lib-1', before: { ...baseScene.tokens[0]!, x: 999 }, after: afterTok }], baseLookup },
      )).rejects.toMatchObject({ code: 'E_REVISION_CONFLICT' })
      const afterFailKernel = await s.read(OWNER.ownerKey)
      expect((afterFailKernel!.actors[0]!.state.actor.system as { spells: { spell2: { value: number } } }).spells.spell2.value).toBe(2)
      expect((await db.workspaces.get(OWNER.ownerKey))!.data.map).toEqual(initOverlay)

      // 正式联合提交：写入 patches 而非整图副本
      const committed = await s.apply(
        OWNER.ownerKey,
        [{ action: 'update', type: 'Actor', pack: null, parentUuid: null, data: { _id: 'c1', system: { spells: { spell2: { value: 1 } } } } }],
        0,
        { ops: [{ scene: 'sc-lib-1', field: 'tokens', id: 'tok-lib-1', before: baseScene.tokens[0]!, after: afterTok }], baseLookup },
      )
      expect((committed.workspace.data.map as { scenes: unknown[]; patches: Record<string, unknown> }).scenes).toEqual([])
      expect(Object.keys((committed.workspace.data.map as { patches: Record<string, unknown> }).patches).length).toBeGreaterThan(0)

      // 联合撤销：精确回到原件（法术位 2 + 无补丁残留）
      const undone = await s.undo(OWNER.ownerKey, committed.kernel.revision, baseLookup)
      expect(undone?.mapRestored).toBe(true)
      expect((undone!.kernel.actors[0]!.state.actor.system as { spells: { spell2: { value: number } } }).spells.spell2.value).toBe(2)
      expect((undone!.workspace.data.map as { patches?: Record<string, unknown> }).patches ?? {}).toEqual({})
      expect((undone!.workspace.data.map as { scenes?: unknown[] }).scenes ?? []).toEqual([])
    })
  })

  it('攻击类独立棋子按 attackTargetMap 逐发命中结算伤害且不污染内核 targetId', () => {
    const tTok: ActionTarget = {
      id: 't:sc1:gob1', kind: 'token', sceneId: 'sc1', tokenId: 'gob1', name: '地精 1', ac: 15,
      hp: { value: 15, max: 15, temp: 0 }, saveMods: { dex: 2 }, traits: { di: [], dr: ['fire'], dv: [], ci: [] },
      runtime: { hp: { value: 15, max: 15, temp: 0 } },
    }
    const atkCard = cardOf({ buttons: ['rollAttack', 'rollDamage'], hasAttack: true, hasSave: false, saveSpec: null })
    const atkReport: ActionReport = {
      ...reportOf(0),
      card: atkCard,
      attacks: [
        { index: 0, targetId: null, formula: '1d20+5', total: 18, targetAc: 15, hit: true, natural: null, isCritical: false, isFumble: false, mode: 'normal', dice: [], effectiveHit: true, critical: false },
        { index: 1, targetId: null, formula: '1d20+5', total: 11, targetAc: 15, hit: false, natural: null, isCritical: false, isFumble: false, mode: 'normal', dice: [], effectiveHit: false, critical: false },
      ],
      damages: {
        'damage:0': { isCritical: false, isHealing: false, isTempHp: false, total: 10, formula: '2d6', parts: [{ formula: '2d6', total: 10, type: 'fire', typeLabel: '火焰', dice: [] }] },
        'damage:1': { isCritical: false, isHealing: false, isTempHp: false, total: 8, formula: '2d6', parts: [{ formula: '2d6', total: 8, type: 'fire', typeLabel: '火焰', dice: [] }] },
      },
    }
    const plan = planActionChanges({
      casterId: 'c1', casterName: '法师', itemId: 'ray', itemName: '灼热射线', activityId: 'a1', activityName: '攻击',
      card: atkCard, report: atkReport, targets: [tTok], apply: true, mapDraft: createEmptyMapDraft(),
      attackTargetMap: { 0: tTok.id, 1: tTok.id },
      tokenDocs: { 'sc1:gob1': { _id: 'gob1', name: '地精 1', x: 100, y: 100, flags: { 'trpg-assistant': { runtime: { hp: { value: 15, max: 15, temp: 0 } } } } } },
    })
    expect(plan.personTargetIds).toEqual([])
    // 第 0 发命中 10 火焰（抗性减半=5），第 1 发未中忽略 -> HP 15 → 10
    expect(plan.tokenOutcomes[0]).toMatchObject({ tokenId: 'gob1', hpBefore: 15, hpAfter: 10, appliedDamage: 5 })

    // 未掷命中骰直接改判命中（report.attacks 为空）也必须实扣伤害
    const manualPlan = planActionChanges({
      casterId: 'c1', casterName: '法师', itemId: 'fb', itemName: '火焰箭', activityId: 'a1', activityName: '攻击',
      card: atkCard, report: { ...atkReport, attacks: [], damages: { 'damage:0': atkReport.damages['damage:0']! } },
      targets: [tTok], apply: true, mapDraft: createEmptyMapDraft(),
      attackTargetMap: { 0: tTok.id }, manualAttackHits: { 0: true },
      tokenDocs: { 'sc1:gob1': { _id: 'gob1', name: '地精 1', x: 100, y: 100, flags: { 'trpg-assistant': { runtime: { hp: { value: 15, max: 15, temp: 0 } } } } } },
    })
    expect(manualPlan.tokenOutcomes[0]).toMatchObject({ tokenId: 'gob1', hpBefore: 15, hpAfter: 10, appliedDamage: 5 })
  })
})
