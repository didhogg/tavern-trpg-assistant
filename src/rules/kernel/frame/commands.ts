// 结算命令：只按顺序调用 dnd5e / Plutonium / Foundry 的官方入口（蓝图 §3.2～§3.6）。
// 同一份代码既在插件结算小窗里跑，也注入演示站官方原件页面跑，两边结果直接逐项比较（tests/e2e/kernel/scenarios.mjs）。
// 不弹窗、不发聊天消息；骰点只从传入的“已掷点数”取；写入经数据库后端记成变更计划，不保存。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方全局对象没有类型声明。 */

const g = globalThis as any

import { unsupportedFor, type UnsupportedItem } from './writings'
import { createItemCommands } from './commands-items'
import { createCoinCommands } from './coins'
import { createGiveCommands } from './commands-give'
import { authorConverters } from './author-classes'
import { createCombatCommands } from './commands-combat'
import { createMonsterCommands } from './commands-monsters'
import { createLevelCommands } from './commands-level'
import { createAddCommands } from './commands-add'
import { createBatchCommands } from './commands-batch'
import { createOptionsCommands } from './commands-options'
import { createEquipmentCommands } from './commands-equipment'
import { createSheetCommands } from './commands-sheet'
import { createCheckCommands } from './commands-checks'
import { createWorkflowCommands } from './workflow-commands'
import { damageRows } from './damage-rows'
import { createPreviewCommands } from './commands-preview'
import { createFieldCommands } from './commands-fields'
import { createPrepareCommands } from './commands-prepare'
import { createTraitCommands } from './commands-traits'
import { createAttributeCommands } from './attribute-panel'
import { createImportCommands } from './commands-import'
import { createAiCommands } from './commands-ai'
import { createMapCommands } from './commands-map'
import { settled } from './server'
import { syncBloodied } from './derived-sync'
import { warmItems } from './commands-equipment'
import { restCommands } from './commands-rest'
import { restRandom } from './rest-rolls'
import type { RestRandom, RestRolls } from '../rest'
import { laneDice, type DiceLanes, type LaneDice } from './dice-lanes'
import { freely } from './random'

/**
 * 五种结果状态（上位设计 §3.5）：
 * complete 完整结果+来源；pending 等玩家选择/输入；unsupported 已算部分+未支持项；
 * missing 缺东西暂停（缺骰点、缺条目）并说明缺什么；error 执行出错（不冒充未支持）。
 */
export type KernelStatus = 'complete' | 'pending' | 'unsupported' | 'missing' | 'error'

export interface DiceRequest { faces: number; index: number }
export interface Change { action: string; type: string; pack: string | null; parentUuid: string | null; data: any }

class NeedsDice extends Error {
  constructor(readonly request: DiceRequest) { super('KERNEL_NEEDS_DICE') }
}
class NeedsInput extends Error {
  constructor(readonly where: string) { super('KERNEL_NEEDS_INPUT') }
}

/** 已掷点数：每项是 1..面数 的整数，按掷骰顺序消耗。换算成官方随机数入口的值（Die#mapRandomFace 的逆运算）。 */
function withDice<T>(points: number[], run: () => Promise<T>): Promise<{ value?: T; used: number; needs?: DiceRequest; input?: string }> {
  const Dice = g.CONFIG.Dice
  const original = Dice.randomUniform
  const DieProto = g.foundry.dice.terms.Die.prototype
  const ownRoll = Object.hasOwn(DieProto, 'roll')
  const baseRoll = DieProto.roll
  let used = 0
  let faces = 0
  // 记下正在掷的骰面，用于报告“还要掷的骰”和校验点数。
  DieProto.roll = function(this: any, ...args: any[]) { faces = this.faces; return baseRoll.apply(this, args) }
  Dice.randomUniform = () => {
    if (used >= points.length) throw new NeedsDice({ faces, index: used })
    const point = points[used++]
    if (!Number.isInteger(point) || point < 1 || (faces && point > faces)) throw Error(`Invalid die result ${point} for d${faces}`)
    // mapRandomFace(u) = ceil((1 - u) * faces) → 取区间中点，避免浮点边界。
    return 1 - (point - 0.5) / (faces || 1)
  }
  const restore = (): void => { Dice.randomUniform = original; if (ownRoll) DieProto.roll = baseRoll; else delete DieProto.roll }
  return run().then(value => { restore(); return { value, used } }, (error: unknown) => {
    restore()
    if (error instanceof NeedsDice) return { used, needs: error.request }
    if (error instanceof NeedsInput) return { used, input: error.where }
    throw error
  })
}

/** 记录本次操作发给数据库的全部写入（变更计划）。 */
async function capture<T>(run: () => Promise<T>, after?: (changes: Change[], value: T) => Promise<void>, changes: Change[] = []): Promise<{ value: T; changes: Change[] }> {
  const socket = g.game.socket
  const emit = socket.emit
  socket.emit = function(event: string, ...args: any[]) {
    if (event === 'modifyDocument' || event === 'modifyDocumentBatch') {
      const requests = JSON.parse(JSON.stringify(event === 'modifyDocument' ? [args[0]] : args[0]))
      for (const request of requests) {
        const op = request.operation
        const data = request.action === 'create' ? op.data : request.action === 'update' ? op.updates : op.ids
        for (const d of data ?? []) changes.push({ action: request.action, type: request.type, pack: op.pack ?? null, parentUuid: op.parentUuid ?? null, data: d })
      }
    }
    return emit.call(this, event, ...args)
  }
  try {
    const value = await run()
    // 收尾（比如官方只在生命值更新时才判断的浴血）：这里发出的写入也记进变更计划，和本次操作存成同一步
    if (after) { await after(changes, value); await settled() }
    return { value, changes: changes.filter(c => c.action !== 'get' && c.type !== 'ChatMessage') }
  } finally { socket.emit = emit }
}

/**
 * 界面渲染即“需玩家输入”（蓝图 §3.4 兜底）：任何应用窗口要显示就停在那里。
 * 侧边栏页（物品 / 人物目录等，AbstractSidebarTab）只是显示、从不要输入：dnd5e 加删物品后会顺手刷新它（_renderContainers，发出去不等），
 * 小窗里不画它、也不算要输入（以前会变成未捕获的 KERNEL_NEEDS_INPUT）。
 */
function guardRender<T>(run: () => Promise<T>): Promise<T> {
  const App = g.foundry.applications.api.ApplicationV2.prototype
  const Sidebar = g.foundry.applications.sidebar?.AbstractSidebarTab
  const render = App.render
  App.render = function(this: any) {
    if (Sidebar && this instanceof Sidebar) return Promise.resolve(this)
    throw new NeedsInput(this.constructor.name)
  }
  return run().finally(() => { App.render = render })
}

function rollSummary(roll: any): any {
  if (!roll) return null
  return { formula: roll.formula, total: roll.total, isCritical: roll.isCritical ?? null, isFumble: roll.isFumble ?? null,
    dice: roll.dice.map((d: any) => ({ faces: d.faces, results: d.results.map((r: any) => ({ result: r.result, active: r.active })) })) }
}

const actor = (id: string): any => g.game.actors.get(id, { strict: true })

/** 变更计划里改到的 system 路径 → dnd5e 的效果归属（每个数的来源）。 */
function sourcesFor(changes: Change[]): Record<string, any[]> {
  const out: Record<string, any[]> = {}
  for (const c of changes) {
    if (c.action !== 'update' || c.type !== 'Actor' || c.parentUuid) continue
    const a = g.game.actors.get(c.data._id)
    if (!a?._prepareActiveEffectAttributions) continue
    for (const path of Object.keys(g.foundry.utils.flattenObject(c.data)).filter(k => k.startsWith('system.'))) {
      const list = a._prepareActiveEffectAttributions(path) ?? []
      if (list.length) out[`${a.id}:${path}`] = list.map((x: any) => ({ label: x.label, mode: x.mode, value: x.value }))
    }
  }
  return out
}

/** 一次结算操作：统一结果格式（状态、数值、来源、变更计划、缺什么、等什么、未支持、错误）。 */
/** ui = 这条命令要让作者窗口显示给玩家（作者整机建卡）；其余命令一显示窗口就停下（蓝图 §3.4 兜底）。 */
// 这些命令会临时替换同一个小窗里的骰子、写入记录和渲染入口。后台装人和前台命令共享这条队列。
let operations: Promise<unknown> = Promise.resolve()
/** lanes = P7-11 行动整机：骰点按用途分道（dice-lanes.ts），缺点时交回哪一道。 */
/** steady = 按存档把人装回来：编号要和上次一样，走确定序列；其余命令是用户动手的改动，编号一律新的（random.ts freely）。 */
export interface OperateOpts { ui?: boolean; steady?: boolean; rest?: { points: RestRolls; fresh: boolean; run: (random: RestRandom) => Promise<unknown> }; lanes?: { points: DiceLanes; run: (dice: LaneDice) => Promise<unknown> } }
function operate(points: number[], run: () => Promise<any>, actors: string[] = [], opts: OperateOpts = {}): Promise<any> {
  const go = (): Promise<any> => execute(points, run, actors, opts)
  const next = operations.then(() => (opts.steady ? go() : freely(go)))
  operations = next.then(() => undefined, () => undefined)
  return next
}

async function execute(points: number[], run: () => Promise<any>, actors: string[], { ui = false, rest, lanes }: OperateOpts): Promise<any> {
  let outcome: any; let changes: Change[] = []
  // 命令返回前等官方"发出去不等"的写入落地，免得它们漏出变更计划（server.ts settled）
  // 算完（没有缺骰点 / 等输入）才做收尾：换职业、重选、升降级的中间状态会让官方加上浴血，最后上限回落时没有人再去判断（derived-sync.ts）
  // 把共享数组传进 capture：即使 run() 中途抛错，已经发给数据库的改动也会随错误返回，调用方能准确识别脏状态并恢复
  try { ({ value: outcome, changes } = await capture(() => (rest ? guardRender(() => restRandom(rest.points, rest.fresh, rest.run)).then(value => ({ value, used: 0, needs: undefined, input: undefined })) : lanes ? guardRender(() => laneDice(lanes.points, lanes.run)).then(v => ({ ...v, input: undefined })) : withDice(points, () => (ui ? run() : guardRender(run)))).then(async (v) => { await settled(); return v }), async (done, v) => { if (!v.needs && !v.input) await syncBloodied(done) }, changes)) }
  // 失败原因交错误说明本身（上位设计 §3.5）；堆栈另放，只供排查（各浏览器格式不同，也含代码地址）
  catch (error) { return { status: 'error', error: error instanceof Error ? error.message : String(error), stack: error instanceof Error ? error.stack ?? null : null, changes: changes.filter(c => c.action !== 'get' && c.type !== 'ChatMessage') } }
  const unsupported: UnsupportedItem[] = actors.flatMap(id => unsupportedFor(actor(id)))
  const value = outcome.value
  const status: KernelStatus = outcome.needs ? 'missing' : outcome.input ? 'pending' : (value?.kernelStatus ?? (unsupported.length ? 'unsupported' : 'complete'))
  return { status, result: value ?? null, sources: sourcesFor(changes), changes, diceUsed: outcome.used,
    missing: outcome.needs ? { dice: outcome.needs } : outcome.missing ?? null,
    pending: outcome.input ? { input: outcome.input } : value?.pending ?? null, unsupported }
}

/** b 段物品命令：只接线官方入口，结果格式复用上面的 operate。 */
const ITEM_COMMANDS = createItemCommands(operate, actor)
/** c 段战斗命令：只接线官方入口，结果格式复用上面的 operate。 */
const COMBAT_COMMANDS = createCombatCommands(operate, actor)
/** d 段怪物命令：完整导入走 Plutonium 公开 API。 */
const MONSTER_COMMANDS = createMonsterCommands(operate)
/** e 段建卡升级命令：只接线 dnd5e AdvancementManager。 */
const LEVEL_COMMANDS = createLevelCommands(operate, actor)
const ADD_COMMANDS = createAddCommands(operate, actor)
const BATCH_COMMANDS = createBatchCommands(operate)
/** P6 人物页：读数、统一改动、检定登记表、删人。 */
const SHEET_COMMANDS = createSheetCommands(operate, actor, rollSummary)
/** P7 骰盘：人物检定读数与统一掷骰。 */
const CHECK_COMMANDS = createCheckCommands(operate, actor, rollSummary)
/** P7-4 第一批：活动命中与伤害/治疗快捷只读掷骰。 */
/** P7-4 第二批：通用行动自动化流水线与多角色原子结算。 */
const WORKFLOW_COMMANDS = createWorkflowCommands(operate, actor, rollSummary)
/** P6-R 降级演练：只算不存，主线随后按存档退回。 */
const PREVIEW_COMMANDS = createPreviewCommands(operate, actor)
/** P6-R：编辑窗口字段（官方字段定义）。 */
const FIELD_COMMANDS = createFieldCommands(operate, actor)
/** P6-R 法术页准备悬浮窗：公式预览（通用）+ 职业的准备法术数现状与计算方式。 */
const PREPARE_COMMANDS = createPrepareCommands(operate, actor)
/** P6 特征单元：统一特质勾选页的读数与写入。 */
const TRAIT_COMMANDS = createTraitCommands(operate, actor)
/** P6 属性值面板：只读账本 + 原始值写回。 */
const ATTRIBUTE_COMMANDS = createAttributeCommands(operate, actor)
/** P6 建卡选项：每件条目要玩家选的事（官方进阶算候选）。 */
const OPTIONS_COMMANDS = createOptionsCommands(operate)
const EQUIPMENT_COMMANDS = createEquipmentCommands(operate)
/** P6 建卡走作者整机（Plutonium「导入到人物」）。 */
const IMPORT_COMMANDS = createImportCommands(operate, actor)
/** P11-1 人物给 AI 的文字：作者整机 GG Sheet Export 导出。 */
const AI_COMMANDS = createAiCommands(operate, actor)

const NO_DIALOG = { configure: false }
const CONVERT_TIMEOUT_MS = 15_000
const NO_MESSAGE = { create: false }

export const KERNEL_COMMANDS = {
  /** 问答（导入到人物）开始后的后台预读：只读资料、不写文档，所以不经 operate（不记变更计划）。 */
  warmImport: () => warmItems(),
  ...IMPORT_COMMANDS,
  ...ITEM_COMMANDS,
  ...createCoinCommands(operate, id => g.game.actors.get(id)),
  ...createGiveCommands(operate, actor),
  ...restCommands(operate, actor),
  ...COMBAT_COMMANDS,
  ...MONSTER_COMMANDS,
  ...LEVEL_COMMANDS,
  ...ADD_COMMANDS,
  ...BATCH_COMMANDS,
  ...SHEET_COMMANDS,
  ...CHECK_COMMANDS,
  ...WORKFLOW_COMMANDS,
  ...PREVIEW_COMMANDS,
  ...FIELD_COMMANDS,
  ...PREPARE_COMMANDS,
  ...TRAIT_COMMANDS,
  ...ATTRIBUTE_COMMANDS,
  ...OPTIONS_COMMANDS,
  ...EQUIPMENT_COMMANDS,
  ...AI_COMMANDS,
  /** P8-1 地图：场景交官方 Scene 类洗（不建进世界）。 */
  ...createMapCommands(),
  /**
   * 掷一个骰式：同一串点数得到同一结果。kind 选 dnd5e 的掷骰类（d20 = D20Roll，damage = DamageRoll，basic = BasicRoll），
   * options 原样交给它（优势、精灵精准、半身人幸运、最低值、暴击等）；不给 kind 用 Foundry 的 Roll。
   */
  roll: (formula: string, data: any = {}, points: number[] = [], build: { kind?: 'basic' | 'd20' | 'damage'; options?: any } = {}) => operate(points, async () => {
    const classes: Record<string, any> = { basic: g.CONFIG.Dice.BasicRoll, d20: g.CONFIG.Dice.D20Roll, damage: g.CONFIG.Dice.DamageRoll }
    const Roll = build.kind ? classes[build.kind] : g.Roll
    const roll = new Roll(formula, data, build.options ? structuredClone(build.options) : undefined)
    await roll.evaluate({ allowInteractive: false })
    return rollSummary(roll)
  }),
  /**
   * 受伤 / 治疗（官方 applyDamage）。damages = 数字（官方当「忽略抗性」，没有明细）或 [{ value, type }]（带类型，抗性 / 免疫 / 易伤 / 伤害阈值生效）。
   * 交回：生命；rows = 每项伤害被改成多少和原因（官方 calculateDamage，只有带类型时有）；concentration = 正在专注时的检定 DC（官方 getConcentrationDC，按实际掉的生命算）。
   */
  damage: (actorId: string, damages: any, points: number[] = [], options: any = {}) => operate(points, async () => {
    const a = actor(actorId)
    const hp = a.system.attributes.hp
    const before = Number(hp.value ?? 0) + Number(hp.temp ?? 0)
    const rows = Array.isArray(damages) ? damageRows(a, damages, options) : null
    await a.applyDamage(damages, options)
    const now = a.system.attributes.hp
    const lost = before - (Number(now.value ?? 0) + Number(now.temp ?? 0))
    const concentration = lost > 0 && a.concentration?.effects?.size ? { dc: a.getConcentrationDC(lost), lost } : null
    return { hp: now.toObject?.() ?? { ...now }, rows, concentration }
  }, [actorId]),
  rest: (actorId: string, type: 'short' | 'long', points: number[] = [], config: any = {}) => operate(points, async () => {
    const result = await actor(actorId)[type === 'short' ? 'shortRest' : 'longRest']({ dialog: false, chat: false, ...config })
    return result ? JSON.parse(JSON.stringify(result, (k, v) => k === 'clone' ? undefined : v)) : null
  }, [actorId]),
  save: (actorId: string, ability: string, points: number[] = []) => operate(points, async () =>
    (await actor(actorId).rollSavingThrow({ ability }, NO_DIALOG, NO_MESSAGE))?.map(rollSummary) ?? null, [actorId]),
  skill: (actorId: string, skill: string, points: number[] = []) => operate(points, async () =>
    (await actor(actorId).rollSkill({ skill }, NO_DIALOG, NO_MESSAGE))?.map(rollSummary) ?? null, [actorId]),
  attack: (actorId: string, itemId: string, points: number[] = []) => operate(points, async () => {
    const activity = actor(actorId).items.get(itemId, { strict: true }).system.activities.find((x: any) => x.type === 'attack')
    if (!activity) return null
    const attack = await activity.rollAttack({}, NO_DIALOG, NO_MESSAGE)
    const damage = await activity.rollDamage({}, NO_DIALOG, NO_MESSAGE)
    return { attack: attack?.map(rollSummary) ?? null, damage: damage?.map(rollSummary) ?? null }
  }, [actorId]),
  /** 出处：dnd5e 自带的效果归属（任意数值路径）。 */
  attribution: (actorId: string, paths: string[]) => Object.fromEntries(paths.map(path =>
    [path, (actor(actorId)._prepareActiveEffectAttributions(path) ?? []).map((a: any) => ({ label: a.label, mode: a.mode, value: a.value }))])),
  /** 未支持检测（蓝图 §3.6，登记表见 writings.ts）：全部角色/怪物。 */
  unsupported: () => g.game.actors.contents.flatMap((a: any) => unsupportedFor(a)),
  /**
   * Plutonium 条目转换（蓝图 §3.1）：照 ⓪ 探路的调用方式（tests/e2e/library/p3-2-effects-browser.mjs）——
   * 取 Plutonium 原包源码里的作者转换器类，按探路同样的初始化与按类别分派调用；区别只在运行于真实 Foundry + dnd5e。
   * 一批条目逐条转换，每条一行：转出的 system / effects / type，或错误、或探路已定的边界说明（原文照搬）。
   */
  convert: async (kind: string, entries: any[], scope: Record<string, any[]> = {}) => {
    const C = await authorConverters()
    const converters: Record<string, any> = { classFeature: C.DataConverterClassSubclassFeature, subclassFeature: C.DataConverterClassSubclassFeature,
      feat: C.DataConverterFeat, optionalfeature: C.DataConverterOptionalfeature, spell: C.DataConverterSpell, item: C.DataConverterItem,
      race: C.DataConverterRace, raceFeature: C.DataConverterRaceFeature, monsterFeature: C.DataConverterCreatureFeature, background: C.DataConverterBackground }
    const timeout = <T>(promise: Promise<T>): Promise<T> => {
      let timer: ReturnType<typeof setTimeout> | undefined
      return Promise.race([promise, new Promise<never>((_, reject) => { timer = setTimeout(() => reject(Error(`PROBE_TIMEOUT ${CONVERT_TIMEOUT_MS}`)), CONVERT_TIMEOUT_MS) })]).finally(() => clearTimeout(timer))
    }
    const copy = (v: any): any => C.MiscUtil.copyFast(v)
    const rows = []
    for (const ent of entries) {
      const row: any = { kind, name: ent.name, source: ent.source }
      row.ownerCompatible = [ent.classSource, ent.subclassSource].filter(Boolean).every((source: string) => C.SourceUtil.isClassicSource(source))
      if (!row.ownerCompatible) { row.notAttempted = '所属职业/子职业来源不是作者判断的旧版；资料可见不代表兼容 2014 结算'; rows.push(row); continue }
      if (ent.__prop === 'monsterSpellcasting') { row.notAttempted = '必须走作者完整 NPC 施法导入流程；不能把原始施法对象当普通特性'; rows.push(row); continue }
      try {
        let doc: any
        if (kind === 'class') doc = await timeout(C.DataConverterClass.pGetDocumentJsonClass(copy(ent), { isClsDereferenced: true }))
        else if (kind === 'subclass') {
          const cls = (scope.class ?? []).find((c: any) => c.name === ent.className && c.source === ent.classSource)
          if (!cls) throw Error('Parent class outside input scope')
          doc = await timeout(C.DataConverterClass.pGetDocumentJsonSubclass(copy(cls), copy(ent), { isScDereferenced: true }))
        } else if (kind === 'monster') {
          row.hpProbe = C.DataConverterCreature.getDataHp(copy(ent))
          row.notAttempted = '完整怪物需 Actor 导入流程；本行只验证作者 HP 处理'
          rows.push(row); continue
        } else if (!converters[kind]) { row.notAttempted = 'No standalone document converter in this probe'; rows.push(row); continue }
        else doc = await timeout(converters[kind].pGetDocumentJson(copy(ent), {}))
        row.effects = doc?.effects ?? []; row.system = doc?.system ?? null; row.type = doc?.type
        JSON.parse(JSON.stringify(row))
      } catch (e: any) { row.error = String(e?.stack ?? e).split('\n').slice(0, 4).join(' | ') }
      rows.push(row)
    }
    return rows
  },
}

export type KernelCommandName = keyof typeof KERNEL_COMMANDS
