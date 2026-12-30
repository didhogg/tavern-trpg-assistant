import type { ChallengePreview, SheetRequest } from '../person-views'
// P6 B1：人物页用的读 / 改 / 掷 / 删人命令。只接 dnd5e / Foundry 官方入口，不写规则。
// 能改哪些字段由文档自己的数据结构判断（schema.getField），不写字段名单；
// 只挡住几处结构性的路径：文档编号、内嵌集合（物品 / 效果有自己的改法）、作者编号（引用靠它）。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方文档对象没有类型声明。 */

import { itemState, type ActorGetter, type Operate } from './commands-items'
import { fromAuthor, valueText } from '../shown'
import { itemText } from './sheet-texts'
import { featureSource, featureText } from './feature-source'
import { itemForStateKey } from '../../../core/saves/state'
import { sheetView } from './sheet-view'
import { activeEffects, effectDurationNote, effectName, manualCondition, misfiledSpells, shellEffects, spellSlots } from './shell-rows'
import { spellItemCharges } from './spell-charges'
import { sheetTraits } from './sheet-traits'
import { sheetLevels, traitGrowth } from './sheet-levels'
import { originGrowth, originIndex } from './origin-view'
import { originGrants } from './origin-grants'
import { hitPointBreakdown } from './hp-breakdown'
import { spendHitDie } from './hit-dice'
import { armorClassBreakdown, concentrationBreakdown, initiativeBreakdown, proficiencyBasis, skillBreakdowns } from './shell-breakdown'
import { baseItemIds } from './author-classes'
import type { OffRow } from './off'
import { nameText, registryCaptured, statusKey, tableNames } from './registry-keys'
import { keyText } from './system-text'
import { activityWritable, applyActivityEdit, type ActivityEdit } from './activities'

import { stopwatch } from '../../../core/stopwatch'

const g = globalThis as any
const NO_DIALOG = { configure: false }
const NO_MESSAGE = { create: false }
/** 官方 CR 表的整数档，外加官方格式化入口标为分数的档。 */
const challengeRatings = (): number[] => {
  const fractional = Array.from({ length: 7 }, (_, i) => (i + 1) / 8)
    .filter(n => g.dnd5e.utils.formatCR(n, { narrow: false }).includes('/'))
  return [0, ...fractional, ...Object.keys(g.CONFIG.DND5E.CR_EXP_LEVELS).map(Number).filter(n => n > 0)]
}

/**
 * 人物自己没有的那一半（玩家角色类型没有挑战等级、怪物类型没有总等级）：官方数据模型没有这个字段，插件把值存在人物自己的 flags 里（和 creatureTypeSource 同一处），
 * 经验、熟练加值仍由官方算：玩家角色记了挑战等级就用官方 getCRExp 查击败经验，熟练加值照人物自己的等级。
 */
const TRACKED = { challengeRating: 'challengeRating', totalLevel: 'totalLevel' } as const
const tracked = (a: any, key: keyof typeof TRACKED): number | null => { const v = a.flags?.['tavern-trpg']?.[TRACKED[key]]; return typeof v === 'number' && Number.isFinite(v) ? v : null }
/** 击败这个人能得多少经验：怪物类型取官方算好的；玩家角色类型记了挑战等级才有（官方 getCRExp）。 */
const rewardXp = (a: any): number | null => {
  if (a.system.isNPC) return Number.isFinite(a.system.details?.xp?.value) ? a.system.details.xp.value : null
  const cr = tracked(a, 'challengeRating')
  return cr === null ? null : a.getCRExp(cr)
}

/**
 * 改动一条：set = 设成 value；remove = 删掉这个键（基准里没有的字段回到"没有"）。
 * 效果的三种改法共用一个定位：带 itemId = 那件物品里的效果（专长、装备自带的），不带 = 人物直属效果。
 */
export type SheetEdit =
  | { kind: 'set'; path: string; value?: unknown; remove?: boolean }
  | { kind: 'item'; itemId: string; path: string; value?: unknown; remove?: boolean }
  | { kind: 'itemDelete'; itemId: string }
  | { kind: 'effect'; effectId: string; itemId?: string; path: string; value?: unknown; remove?: boolean }
  | { kind: 'effectCreate'; itemId?: string; data: Record<string, unknown> }
  | { kind: 'effectDelete'; effectId: string; itemId?: string }
  | { kind: 'status'; statusId: string; active?: boolean; levels?: number }
  | ActivityEdit

const LOCKED = [/^_id$/, /^_stats(\.|$)/, /^type$/, /^items(\.|$)/, /^effects(\.|$)/, /^flags\.plutonium(\.|$)/, /^system\.advancement(\.|$)/]

/** 路径是不是这个文档能存的字段：system.* 问模型字段，flags.* 是模块附加数据，其余问文档字段。 */
function writable(doc: any, path: string): boolean {
  if (!path || LOCKED.some((re) => re.test(path))) return false
  if (path.startsWith('flags.')) return path.split('.').length >= 3
  // 动作里的路径：按这条动作自己的官方模型查（system.activities 是编号表，按编号 + 类型换模型，字段表查不到）
  const inActivity = activityWritable(doc, path)
  if (inActivity !== null) return inActivity
  if (path.startsWith('system.')) return !!doc.system?.schema?.getField?.(path.slice(7))
  return !!doc.schema?.getField?.(path)
}

/** 一条 set / remove 换成官方 update 的写法；remove 用 Foundry 的 `-=键` 删除。 */
function patchOf(doc: any, path: string, value: unknown, remove?: boolean): Record<string, unknown> {
  if (!writable(doc, path)) throw Error(`不能改这个字段：${path}`)
  if (!remove) return { [path]: value }
  const cut = path.lastIndexOf('.')
  return { [`${path.slice(0, cut)}.-=${path.slice(cut + 1)}`]: null }
}

/** 效果挂在谁身上：人物，或人物身上的某件物品（按编号找，不按名字）。 */
const effectHost = (a: any, itemId?: string): any => itemId ? a.items.get(itemId, { strict: true }) : a

/** 数据结构里的 JSON 化（去掉文档对象、HTML 锚点这类界面专用的东西）。 */
const plain = (v: any): any => JSON.parse(JSON.stringify(v ?? null, (k, val) => (k === 'document' || k === 'anchor' || k === 'fields' || k === 'field' || k === 'parent') ? undefined : val))

/** 数据类上写成取值函数的值（dnd5e HitDice 的 value / max 等）：沿原型链收集；Foundry 数据模型基类自己的（schema、parent…）不收。 */
function computedGetters(v: object): Array<[string, () => unknown]> {
  const stop = new Set<object>([Object.prototype, g.foundry.abstract.DataModel.prototype])
  const out: Array<[string, () => unknown]> = []
  for (let p = Object.getPrototypeOf(v); p && !stop.has(p); p = Object.getPrototypeOf(p)) {
    for (const [k, d] of Object.entries(Object.getOwnPropertyDescriptors(p))) if (d.get && !out.some(([n]) => n === k)) out.push([k, d.get])
  }
  return out
}

/**
 * 引擎算好的数值（不是 toObject：toObject 只交存起来的原始值，AC、调整值、被动察觉这类算出来的值会丢）。
 * 照对象自己的属性逐层抄成普通数据；跳过文档对象、父链接、下划线开头的内部字段与函数。
 */
function live(v: any, depth = 0, seen: WeakSet<object> = new WeakSet()): any {
  if (typeof v === 'function') return undefined
  if (v === null || typeof v !== 'object') return v
  if (depth > 12 || seen.has(v) || v instanceof g.foundry.abstract.Document) return undefined
  seen.add(v)
  if (v instanceof Set) return [...v].map((x) => live(x, depth + 1, seen))
  // Foundry 的 Collection 是 Map，但逐个取只给值；按键值对取
  if (v instanceof Map) return Object.fromEntries([...Map.prototype.entries.call(v)].map(([k, x]) => [k, live(x, depth + 1, seen)]))
  if (Array.isArray(v)) return v.map((x) => live(x, depth + 1, seen))
  const out: Record<string, unknown> = {}
  for (const k of Object.keys(v)) {
    if (k === 'parent' || k.startsWith('_')) continue
    const x = live(v[k], depth + 1, seen)
    if (x !== undefined) out[k] = x
  }
  // 驾驶员 2026-11-23（详情页对账 B2）：生命骰剩余 / 上限这类现算的值以前读不到
  for (const [k, get] of computedGetters(v)) {
    if (k in out || k === 'parent' || k.startsWith('_')) continue
    let raw: unknown
    try { raw = get.call(v) } catch (error) { raw = undefined; void error } // 取值函数要的上下文不在（例如没挂到人物上）：这一项不交，其余照常
    const x = live(raw, depth + 1, seen)
    if (x !== undefined) out[k] = x
  }
  return out
}

/** 引擎配置窗算好的上下文（不打开窗口）：生命按职业的合计、效果加成；AC 的公式与计算。 */
async function rawConfig(Cls: any, a: any): Promise<Record<string, any> | null> {
  if (!Cls) return null
  const app = new Cls({ document: a })
  const base = await app._prepareContext({ parts: [] })
  return app._preparePartContext(Object.keys(Cls.PARTS ?? {})[0] ?? 'config', base, {})
}

/** 掷骰登记表：一种检定一行，都是官方 roll* 入口；加一种 = 加一行。 */
const CHECKS: Record<string, (a: any, key?: string) => Promise<any[] | null>> = {
  ability: (a, key) => a.rollAbilityCheck({ ability: key }, NO_DIALOG, NO_MESSAGE),
  tool: (a, key) => a.rollToolCheck({ tool: key }, NO_DIALOG, NO_MESSAGE),
  death: (a) => a.rollDeathSave({}, NO_DIALOG, NO_MESSAGE),
  hitDie: (a, key) => a.rollHitDie(key ? { denomination: key } : {}, NO_DIALOG, NO_MESSAGE),
  // 战斗外先攻：官方 rollInitiative 会建战斗，这里只取官方先攻骰再掷。
  initiative: async (a) => {
    const roll = a.getInitiativeRoll()
    if (!roll) return null
    await roll.evaluate({ allowInteractive: false })
    return [roll]
  },
}

export function createSheetCommands(operate: Operate, actor: ActorGetter, rollSummary: (roll: any) => any) {
  return {
    /** 人物页读数：官方准备后的数值 + 物品 / 效果 + 生命与 AC 的官方分解；界面只显示，不算。 */
    /** entries = 这个人引用的英文条目（主线给，顺序与显示出口的条目一致），用来给怪物动作等定位。 */
    sheet: (actorId: string, entries: unknown[] = [], request?: SheetRequest, grants?: { off: OffRow[]; base?: Record<string, unknown> }) => operate([], async () => {
      const a = actor(actorId)
      if (request?.kind === 'levels') {
        const levels = await sheetLevels(a)
        return {
          levels, originGrowth: originGrowth(a, levels, entries, grants?.off, grants?.base),
          originGrants: await originGrants(a, levels, entries, grants?.off, grants?.base),
        }
      }
      if (request?.kind === 'parts') { const part = await sheetView(a, entries, request.parts, false); return { parts: part.parts, itemContext: part.itemContext } }
      const apps = g.dnd5e?.applications?.actor ?? {}
      // 分段计时（写完重读人物里小窗这一段在真机上要半秒多）：各块各算多久，主线写进「人物读数用时」
      const w = stopwatch()
      const effects = [...a.allApplicableEffects()]
      const base = {
        id: a.id, name: a.name, img: a.img, type: a.type, maxLevel: g.CONFIG.DND5E.maxLevel,
        challengeRatings: challengeRatings(),
        rewardXp: rewardXp(a),
        // 战役按经验升级吗（官方设置 levelingMode，官方角色表同一句取法）：怪物页「获取经验」按它显示
        levelingXp: g.game.settings.get('dnd5e', 'levelingMode') !== 'noxp',
        flags: plain(a.flags ?? {}),
        system: live(a.system),
        statuses: [...(a.statuses ?? [])],
        items: [...a.items].map((i: any) => ({ ...itemState(i), img: i.img, sort: i.sort, flags: plain(i.flags ?? {}), system: live(i.system), labels: plain(i.labels ?? {}) })),
        effects: effects.map((e: any) => ({
          id: e.id, name: e.name, img: e.img, description: e.description ?? '', disabled: e.disabled, suppressed: e.isSuppressed ?? false,
          origin: e.origin ?? null, from: e.parent?.documentName === 'Item' ? { itemId: e.parent.id, name: e.parent.name } : null,
          statuses: [...(e.statuses ?? [])], duration: plain(e.duration), durationSource: plain(e._source?.duration ?? null), changes: plain(e.system?.changes ?? e.changes ?? []),
          mark: plain(e.flags?.['tavern-trpg'] ?? null),
        })),
        // 界面显示的文字：标好来路，主线交唯一显示出口（kernel/display.ts）换成本战役语言；数值与编号照上面原样
      }
      w.lap('data')
      const shown = {
        items: [...a.items].map((i: any) => { const source = featureSource(i, a); const text = featureText(i, entries); return { id: i.id, ...itemText(i, entries), ...(source ? { requirements: source } : {}), ...(text ? { description: text } : {}) } }),
        // 效果名：状态这类登记过的名字按名字键取；其余（物品自带的效果）按条目原文位置
        effects: effects.map((e: any) => ({
          id: e.id, itemId: e.parent?.documentName === 'Item' ? e.parent.id : null,
          name: effectName(e), durationNote: effectDurationNote(e),
        })),
      }
      w.lap('names')
      // 官方角色表 / NPC 表自己的显示数据（sheet-view.ts），界面显示读这一份
      const view = await sheetView(a, entries, request?.parts)
      w.lap('view')
      // 职业与出身单元：每条成长按级给了什么（逐级细节、按级取下 / 补回）；标题和键名标好来路，主线过显示出口
      const growth = await traitGrowth(a)
      w.lap('levels')
      // 特征单元：体型 / 类型 / 速度 / 感官 / 阵营 + 九类特质；来源与取下目标复用成长记录，页头 / 属性页 / 抽屉同一份
      const baseIds = await baseItemIds().catch((e: unknown) => { console.warn('[trpg-assistant] 基础物品编号没读出来，特质名先按官方原文显示', e); return new Map<string, never>() })
      const traits = sheetTraits(a, entries, growth, grants?.off ?? [], baseIds)
      w.lap('traits')
      // 职业 / 子职业 / 种族 / 背景的身份关系（子职业属于哪个职业、等级、作者叫法、可升级档位）
      const baseView = view.base as Record<string, any> | null
      const origins = request?.kind === 'page' ? originIndex(a, baseView?.itemContext, baseView?.itemCategories, entries) : undefined
      w.lap('origins')
      const breakdown = {
        hp: hitPointBreakdown(a, await rawConfig(apps.HitPointsConfig, a), entries),
        ac: armorClassBreakdown(a, entries),
        init: initiativeBreakdown(a),
        concentration: concentrationBreakdown(a),
        skills: skillBreakdowns(a),
        proficiency: proficiencyBasis(a),
      }
      w.lap('breakdown')
      return { ...base, shown, view, traits, levels: undefined, origins, breakdown, shellRows: { effects: shellEffects(a, effects, entries), slots: spellSlots(a), itemCharges: spellItemCharges([...a.items] as any[], (it) => itemText(it, []).name), misfiled: misfiledSpells(a) }, ms: w.done() }
    }),

    /**
     * 人物列表：全员（或指定的人）引擎算好的数值 + 物品类别 / 名字 / 等级 + 列表药丸；摘哪些字段在宿主 people-roster.ts。
     * 药丸 = 生效中的状态（带 statuses 的效果）+ 生效中的临时效果（官方 isTemporary：有持续时间的，例：祝福）；
     * 名字标好来路（同人物页效果名的取法），主线过唯一显示出口。
     */
    roster: (ids?: string[]) => operate([], async () => {
      // 体型 · 生物类型（怪物行用）：官方登记表的名字，按开机时记下的真实语言键取（同人物页的编号名字表 tableNames）
      const sizes = tableNames('actorSizes', g.CONFIG.DND5E.actorSizes)
      const types = tableNames('creatureTypes', g.CONFIG.DND5E.creatureTypes)
      return [...g.game.actors].filter((a: any) => !ids || ids.includes(a.id)).map((a: any) => {
      const on = activeEffects([...a.allApplicableEffects()])
      const kind = [sizes[a.system?.traits?.size], types[a.system?.details?.type?.value]].filter(Boolean)
      return {
        id: a.id, name: a.name, img: a.img, type: a.type, system: live(a.system),
        items: [...a.items].filter((i: any) => ['class', 'subclass', 'race', 'background'].includes(i.type))
          .map((i: any) => ({ id: i.id, type: i.type, name: i.name, levels: i.system?.levels ?? null, identifier: i.system?.identifier ?? null, classIdentifier: i.system?.classIdentifier ?? null, spellDc: i.system?.spellcasting?.ability ? Number(i.system?.spellcasting?.save ?? i.system?.spellcasting?.dc ?? 0) || null : null })),
        conditions: on.filter(({ kind }) => kind !== 'effect').map(({ effect }) => effectName(effect)),
        effects: on.filter(({ kind }) => kind === 'effect').map(({ effect }) => effectName(effect)),
        kind,
      }
      })
    }),

    /**
     * 遭遇难度（敌人栏的难度目标）：照 dnd5e 官方遭遇的算法（EncounterData.getDifficulty）。
     * 用这几位当队伍、那几位当遭遇，建两份不存的官方「队伍」「遭遇」人物交官方算；门槛线取官方同一张表（CONFIG.DND5E.ENCOUNTER_DIFFICULTY）。
     */
    difficulty: (partyIds: string[], enemyIds: string[]) => operate([], async () => {
      const Actor = g.CONFIG.Actor.documentClass
      const there = (ids: string[]) => ids.map((id) => g.game.actors.get(id)).filter(Boolean)
      const party = new Actor({ name: 'party', type: 'group', system: { type: { value: 'party' }, members: there(partyIds).map((a: any) => ({ actor: a.id })) } })
      const encounter = new Actor({ name: 'encounter', type: 'encounter', system: { members: there(enemyIds).map((a: any) => ({ uuid: a.uuid, quantity: { value: 1 } })) } })
      const level: number = party.system.level
      const size: number = party.system.creatures.length
      const [low, moderate, high] = ((g.CONFIG.DND5E.ENCOUNTER_DIFFICULTY[level] ?? []) as number[]).map((t) => t * size)
      const rating: string | null = await encounter.system.getDifficulty(party)
      return {
        rating, label: rating ? keyText(`DND5E.ENCOUNTER.Difficulty.${rating}`) : null,
        xp: await encounter.system.getXPValue(), partyLevel: level, partySize: size,
        thresholds: low ? { low, moderate, high } : null,
      }
    }),

    /** 统一改人物：一组改动按顺序走官方 update / 建删内嵌文档 / 状态开关。 */
    edit: (actorId: string, edits: SheetEdit[]) => operate([], async () => {
      const a = actor(actorId)
      for (const e of edits) {
        if (e.kind === 'set') await a.update(patchOf(a, e.path, e.value, e.remove))
        else if (e.kind === 'item') { const item = a.items.get(e.itemId, { strict: true }); await item.update(patchOf(item, e.path, e.value, e.remove)) }
        else if (e.kind === 'itemDelete') await a.deleteEmbeddedDocuments('Item', [e.itemId])
        else if (e.kind === 'effect') { const fx = effectHost(a, e.itemId).effects.get(e.effectId, { strict: true }); await fx.update(patchOf(fx, e.path, e.value, e.remove)) }
        else if (e.kind === 'effectCreate') await effectHost(a, e.itemId).createEmbeddedDocuments('ActiveEffect', [e.data])
        else if (e.kind === 'effectDelete') await effectHost(a, e.itemId).deleteEmbeddedDocuments('ActiveEffect', [e.effectId])
        else if (e.kind === 'status') await a.toggleStatusEffect(e.statusId, e.levels !== undefined ? { levels: e.levels } : { active: e.active ?? true })
        else if (e.kind === 'activity') await applyActivityEdit(a, e)
        else throw Error(`不认识的改动：${(e as any).kind}`)
      }
      return { edits: edits.length }
    }, [actorId]),

    /** 用独立人物副本预览，保留职业、巢穴与效果参与的官方计算。 */
    previewChallenge: (actorId: string, cr: number | null) => operate([], async (): Promise<ChallengePreview> => {
      const a = actor(actorId)
      if (cr !== null && !challengeRatings().includes(cr)) throw Error('挑战等级不在可选范围内')
      if (!a.system.isNPC) return { xp: cr === null ? null : a.getCRExp(cr), proficiency: a.system.attributes.prof ?? null }
      const data = a.toObject()
      data.system.details.cr = cr
      const copy = new a.constructor(data)
      return { xp: copy.system.details.xp.value ?? null, proficiency: copy.system.attributes.prof ?? null }
    }),

    /** 只发给当前角色，使用官方发放经验入口，由存档层记录为一步。 */
    awardExperience: (actorId: string, amount: number) => operate([], async () => {
      const a = actor(actorId)
      const current = a.system.details?.xp?.value
      if (!a.system.isCharacter || !Number.isSafeInteger(current) || !Number.isSafeInteger(amount) || amount <= 0
        || !Number.isSafeInteger(current + amount)) throw Error('请输入有效的正整数经验值')
      await g.dnd5e.applications.Award.awardXP(amount, [a])
      return { value: a.system.details.xp.value }
    }, [actorId]),

    /**
     * 发给选中的几个人：官方 Award.awardXP 一次发完（平分 = 每人各得总数 ÷ 人数取整；each = 每人各得这个数）。
     * 只发给玩家角色类型；没选人、数不对、平分后每人不足 1 点都报错、不写；存档层记成一步。
     */
    awardExperienceTo: (actorIds: string[], amount: number, each: boolean) => operate([], async () => {
      const targets = [...new Set(actorIds)].map((id) => actor(id))
      if (!targets.length) throw Error('请至少选一个接收经验的人物')
      const skipped = targets.filter((a) => !a.system.isCharacter).map((a) => a.name)
      if (skipped.length) throw Error(`只有玩家角色类型能记经验：${skipped.join('、')}`)
      if (!Number.isSafeInteger(amount) || amount <= 0) throw Error('请输入有效的正整数经验值')
      if (!each && Math.floor(amount / targets.length) < 1) throw Error(`${amount} XP 平分给 ${targets.length} 人，每人不足 1 点`)
      const before = targets.map((a) => Number(a.system.details.xp.value ?? 0))
      await g.dnd5e.applications.Award.awardXP(amount, targets, { each })
      return targets.map((a, i) => ({ id: a.id, name: a.name, gained: Number(a.system.details.xp.value) - before[i], value: Number(a.system.details.xp.value) }))
    }, actorIds),

    hitDieForPool: (actorId: string, itemId: string | null, points: number[]) => operate(points, () => spendHitDie(actor(actorId), itemId), [actorId]),

    /** 检定登记表里的掷骰（属性 / 工具 / 死亡豁免 / 生命骰 / 战斗外先攻）；点数由调用方给。 */
    check: (actorId: string, kind: string, key?: string, points: number[] = []) => operate(points, async () => {
      const run = CHECKS[kind]
      if (!run) throw Error(`没有这种检定：${kind}`)
      return (await run(actor(actorId), key))?.map(rollSummary) ?? null
    }, [actorId]),

    /**
     * 编号的显示名（本战役每个人共用）：引擎登记表整表交出（伤害类型、语言、体型、技能、物品属性……，不列表名），
     * 加上能开关的状态（名字 + 图标）。界面拿编号查这里，不自己写名字。
     */
    glossary: () => operate([], async () => {
      if (!registryCaptured()) throw Error('开机时没有记下登记表原值（registry-keys.ts）')
      const tables = Object.fromEntries(Object.entries(g.CONFIG.DND5E ?? {}).map(([name, t]) => [name, tableNames(name, t)]).filter(([, rows]) => Object.keys(rows as object).length))
      // 币种名：dnd5e 中文包把五种币翻成 PP / GP…（社区 5e_chn 的选择），中文名只有作者的币种表有——和起始装备的币种名同一条路：
      // 标成作者「值」表里的名字（作者 Parser 的币种表，本战役作者小窗：中文战役即中文），显示出口 display.ts 取字（starting-options.ts 同写法）
      const coins: string[] = [...(g.Parser?.COIN_ABVS ?? [])]
      if (coins.length) (tables as Record<string, unknown>).currencies = Object.fromEntries(coins.map((key) => [key, valueText(key, coins)]))
      // 状态清单按运行时最终的列表（dnd5e 开机后才把自己的状态加进去）；名字找不到语言键的照样列出、记为没翻到，不悄悄丢掉
      const statuses = (g.CONFIG.statusEffects ?? []).flatMap((s: any) => typeof s?.name === 'string'
        ? [{ id: s.id, name: nameText(s.name, statusKey(s.id)) ?? fromAuthor(s.name, null), img: s.img ?? null, manualCondition: manualCondition(s.id), hud: s.hud !== false,
          condition: !!g.CONFIG.DND5E.conditionTypes?.[s.id] && !g.CONFIG.DND5E.conditionTypes[s.id].pseudo,
          group: s.exclusiveGroup ?? null, levels: g.CONFIG.DND5E.conditionTypes?.[s.id]?.levels ?? null, coverBonus: s.coverBonus ?? null, special: Object.entries(g.CONFIG.specialStatusEffects ?? {}).find(([, id]) => id === s.id)?.[0] ?? null }] : [])
      return { tables, statuses }
    }),

    /**
     * 改动记录的字段名：存档人物段里的路径（state.actor.… / state.items.<编号>.…）→ dnd5e 数据结构里这个字段自带的名字
     * （字段没写名字就用最近一个有名字的上级字段）；物品的再带上物品名。插件自己的字段（adjustments.…）不在这里。
     */
    fieldLabels: (rows: Array<{ actorId: string; path: string }>) => operate([], async () => rows.map(({ actorId, path }) => {
      const a = g.game.actors.get(actorId)
      // 存档里物品按状态键记（新存档 ref:类别|作者编号，旧存档物品编号），和读档同一个认法（core/saves/state.ts）
      const m = /^state\.(?:actor|items\.(.+?))\.((?:system|name|img|flags)(?:\..*)?)$/.exec(path)
      if (!a || !m) return null
      const doc = m[1] ? itemForStateKey([...a.items], m[1]) as any : a
      if (!doc) return null
      const parts = m[2].split('.')
      for (let n = parts.length; n > 0; n--) {
        const p = parts.slice(0, n).join('.')
        const label = (p.startsWith('system.') ? doc.system?.schema?.getField(p.slice(7)) : doc.schema?.getField(p))?.label
        if (typeof label !== 'string' || !label) continue
        const field = keyText(label) ?? nameText(label, null) ?? fromAuthor(label, null)
        return { field, ...(m[1] ? { item: itemText(doc, []).name } : {}) }
      }
      return null
    })),

    /** 从小窗里删掉人物（删人、撤销加人、按存档退回前用）。 */
    deleteActors: (ids: string[]) => operate([], async () => {
      const exist = ids.filter((id) => g.game.actors.get(id))
      if (exist.length) await g.CONFIG.Actor.documentClass.deleteDocuments(exist)
      return { deleted: exist }
    }),
  }
}
