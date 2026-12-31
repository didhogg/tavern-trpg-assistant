// P6 B1 人物页统一入口（界面只从这里取）：读人、改人、回到自动、掷骰、休息 / 升降级（先预览）、
// 加人 / 复制 / 回收站 / 彻底删除、撤销与改动记录。规则全在结算小窗（官方 dnd5e），这里只按顺序调用、写存档、让小窗和存档一致。
//
//  小操作：小窗执行 → 立刻写存档（可撤销）          大操作：小窗执行 → 预览 → [确认] 写存档 / [取消] 按存档退回
//  撤销：存档退一步 → 小窗里受影响的人按存档退回     回到自动：小窗里把字段改回基准值 → 写存档时差别自然消失
import type { KernelActorCompact, KernelSaveService } from '../../core/saves/kernel'
import type { MapCommitInput } from '../../core/saves/kernel-roster'
import type { BaseLookup } from '../../core/map/overlay'
import { isObject, itemForStateKey, type KernelActorStateLike } from '../../core/saves/state'
import { actorIdOf } from '../../core/saves/split'
import type { EntryRef } from '../../library/scopes'
import type { KernelActor, KernelChange } from '../../schemas/kernel'
import type { SheetEdit } from './frame/commands-sheet'
import { coinActorIds, type CoinPreview, type CoinPurses, type CoinRequest } from './frame/coins'
import type { GivePreview, GiveRequest } from './frame/commands-give'
import type { Displayed, FrameText } from './shown'
import type { SheetRequest, ShownFieldInfo, TraitState } from './person-views'
export type { FieldEffect, FieldInfo, ShownField, ShownFieldInfo, SpecialTraits, TraitChoices } from './person-views'
import { executed, type KernelSession } from './host'
import { stopwatch } from '../../core/stopwatch'
import { classRefsOf, readAiSheet, readAttributePanel, readFields, readLevelPreview, readRemovePreview, readShown, readSheet, type AiSheetPlan } from './people-sheet'
import { readRestOptions } from './people-rest'
import { grantItemOf, type OffRow } from './frame/off'
import { actorData } from './rebuild'
import type { RestKind } from './rest'
import { baseName, nextNames } from './people-names'
export { nextNames } from './people-names'
import type { KernelRuntime } from './runtime'
import { isTracked } from './prepared'
import { loadActors, readRoster, savedRoster, withBase, type LoadedActor, type Roster, type Saved } from './people-roster'

/**
 * 游戏中会变的状态（不是手改设定，不画金线）。登记表：加一种 = 加一行，按 dnd5e 6.1 数据路径匹配。
 * 其余和基准不同的字段都算"手改设定"（加值、覆盖、基础值、熟练…）。
 */
export const PLAY_STATE: RegExp[] = [
  /^system\.attributes\.hp\.(value|temp|tempmax)$/, /^system\.attributes\.death\./, /^system\.attributes\.(inspiration|exhaustion)$/,
  /^system\.spells\.[^.]+\.value$/, /^system\.resources\.[^.]+\.value$/, /^system\.currency\./, /^system\.details\.xp\./,
  /^system\.(uses\.spent|quantity|equipped|attuned|prepared|container|hd\.spent)$/, /^system\.activities\.[^.]+\.uses\.spent$/,
  // 怪物（dnd5e NPC）的生命骰已用、传奇动作 / 传奇抗性已用（dnd5e 6.1 npc.mjs）
  /^system\.attributes\.hd\.spent$/, /^system\.resources\.[^.]+\.spent$/,
]

export interface ChangedField { path: string; kind: 'state' | 'setting' }

/** 小窗交回的编号名字（未过出口）；Glossary = 过了唯一显示出口的成品：tables[登记表名][编号] = 名字，statuses = 能开关的状态。 */
interface FrameGlossary { tables: Record<string, Record<string, FrameText>>; statuses: Array<{ id: string; name: FrameText; img: string | null; manualCondition: boolean; hud: boolean; special: string | null
  /** condition = 官方「状况」表里的正式状况；group = 同组只能有一个（掩护）；levels = 能叠几级（力竭）。 */
  condition?: boolean; group?: string | null; levels?: number | null; coverBonus?: number | null }> }
export type Glossary = Displayed<FrameGlossary> & { untranslated?: string[] }

export type { LoadedActor, Roster, RosterCategory, RosterDifficulty, RosterRow } from './people-roster'
export { ROSTER_CATEGORIES } from './people-roster'

const get = (obj: unknown, path: string): unknown => path.split('.').reduce<unknown>((v, k) => isObject(v) ? (v as Record<string, unknown>)[k] : undefined, obj)
const itemsById = (data: Record<string, unknown> | null): Map<string, Record<string, unknown>> =>
  new Map(((data?.items ?? []) as Array<Record<string, unknown>>).map((i) => [String(i._id), i]))

/** 新取下职业学来的法术：先把它现在的完整数据并进底本（同编号换整件、没有就补上），并清掉相对视图的旧差别。 */
function mergeGrantBase(saved: Saved, off: OffRow[], current: Record<string, unknown>): Saved {
  const oldOff = saved.off ?? []
  const added = new Set(off.map(grantItemOf).filter((id): id is string => id !== null && !oldOff.some((o) => grantItemOf(o) === id)))
  const source = saved.base ?? saved.doc
  if (!added.size || !source) return saved
  const currentItems = Array.isArray(current.items) ? current.items as Array<Record<string, unknown>> : []
  const base = structuredClone(source) as Record<string, unknown>
  const items = Array.isArray(base.items) ? base.items as Array<Record<string, unknown>> : []
  const state = structuredClone((saved.state ?? { actor: {}, items: {}, effects: {}, itemAdded: [], itemRemoved: [], effectAdded: [], effectRemoved: [] }) as KernelActorStateLike)
  for (const id of added) {
    const item = currentItems.find((row) => String(row._id) === id)
    if (!item) continue
    const copy = structuredClone(item)
    const at = items.findIndex((row) => String(row._id) === id)
    if (at >= 0) items[at] = copy; else items.push(copy)
    for (const key of Object.keys(state.items ?? {})) {
      if (itemForStateKey([item], key)) delete state.items[key]
    }
    state.itemAdded = (state.itemAdded ?? []).filter((row) => String(row?._id) !== id)
  }
  base.items = items
  // “哪一级学的”也跟着换成现在的：身上先有别的东西取下时，后来升级记的那几行只在差别里；底本里没有，降级后就认不出这件该一起清掉
  const mine = (data: Record<string, unknown>): Record<string, unknown> => ((data.flags as Record<string, unknown> | undefined)?.['tavern-trpg'] ?? {}) as Record<string, unknown>
  if (mine(current).grants) base.flags = { ...(base.flags as object | undefined), 'tavern-trpg': { ...mine(base), grants: structuredClone(mine(current).grants) } }
  return { ...saved, base, state }
}

export class KernelPeople {
  private readonly glossaries = new WeakMap<KernelSession, Promise<Glossary>>()
  constructor(private readonly deps: { runtime: KernelRuntime; saves: KernelSaveService }) {}

  async rev(ownerKey: string): Promise<number> {
    const k = await this.deps.saves.read(ownerKey)
    if (!k) throw new Error('这个战役还没有绑定结算内核')
    return k.revision
  }
  private async call(ownerKey: string, fn: string, ...args: unknown[]): Promise<any> { // eslint-disable-line @typescript-eslint/no-explicit-any -- 小窗命令结果原样交回
    const { session } = await this.deps.runtime.session(ownerKey)
    return (session.call as unknown as (fn: string, ...args: unknown[]) => Promise<unknown>)(fn, ...args)
  }
  /** 存档里的这个人；B′ 人物带上战役层的完整数据（base），退回 / 读档 / 取下都从它建回。 */
  private async saved(ownerKey: string, id: string): Promise<Saved | null> {
    const kernel = await this.deps.saves.read(ownerKey)
    const actor = kernel?.actors.find((a) => a.id === id)
    return kernel && actor ? withBase(kernel, actor) : null
  }
  /** 装入结算小窗（rebuildMany）。 */
  private readonly loading = new Map<string, Promise<LoadedActor[]>>()
  load(ownerKey: string, ids?: string[]): Promise<LoadedActor[]> {
    const pending = this.loading.get(ownerKey)
    const read = () => loadActors(this.deps, ownerKey, ids)
    const next = pending ? pending.then(read, read) : read()
    this.loading.set(ownerKey, next)
    const clear = () => { if (this.loading.get(ownerKey) === next) this.loading.delete(ownerKey) }
    void next.then(clear, clear)
    return next
  }

  async rosterSnapshot(ownerKey: string) {
    return savedRoster((await this.deps.saves.read(ownerKey))?.actors ?? [])
  }
  /** 人物列表：全员 + 敌人栏难度目标（实现在 people-roster.ts）。 */
  roster(ownerKey: string): Promise<Roster> {
    return readRoster({ saves: this.deps.saves, call: (k, fn, ...args) => this.call(k, fn, ...args), runtime: this.deps.runtime }, ownerKey)
  }
  classRefsOf(ownerKey: string, actorId: string) { return classRefsOf(this.ctx(), ownerKey, actorId) } // 已有职业 / 子职业的库条目引用（升级、重选某一级时显示出口拿它们对照中文），实现在 people-sheet.ts
  /** 只读取数用的几样（people-sheet.ts 的实现拿它读存档、调小窗、过显示出口）。 */
  private ctx() { return { saved: (k: string, id: string) => this.saved(k, id), call: (k: string, fn: string, ...args: unknown[]) => this.call(k, fn, ...args), runtime: this.deps.runtime } }
  /** 读人物页：官方数值 + 官方显示数据（过唯一出口），实现在 people-sheet.ts。 */
  sheet(ownerKey: string, actorId: string, request?: SheetRequest, actorReady?: Promise<void>) {
    return readSheet(this.ctx(), ownerKey, actorId, request, actorReady)
  }
  /** 人物给 AI 的文字（作者整机 GG Sheet Export 导出，按小标题切块）；这个人还没装进小窗就先装（people-sheet.ts readAiSheet）。 */
  async aiSheet(ownerKey: string, actorId: string, plan: AiSheetPlan) {
    await this.load(ownerKey, [actorId])
    return readAiSheet(this.ctx(), ownerKey, actorId, plan)
  }
  /** 编辑窗口：一块字段的官方定义 + 改到它的效果 + 官方明细（people-sheet.ts readFields）。 */
  fields(ownerKey: string, actorId: string, target: { itemId?: string; path: string }) {
    return readFields(this.ctx(), ownerKey, actorId, target)
  }
  activityDraftFields(ownerKey: string, actorId: string, itemId: string, type: string) {
    return readShown<ShownFieldInfo>(this.ctx(), ownerKey, 'activityDraftFields', actorId, itemId, type)
  }
  /** 物品的只读字段表（第 2 批）：itemId = 这件物品的副本，type = 空白物品副本；system = 界面上还没保存的值。不写存档。 */
  itemDraftFields(ownerKey: string, actorId: string, target: { itemId: string } | { type: string }, system: Record<string, unknown>) {
    return readShown<ShownFieldInfo>(this.ctx(), ownerKey, 'itemDraftFields', actorId, target, system)
  }
  /** 属性值面板：六属性账本（只读）。 */
  attributePanel(ownerKey: string, actorId: string) {
    return readAttributePanel(this.ctx(), ownerKey, actorId)
  }
  /** 改一项“原始值”：后端按当前生效 advancement 反算底值，一条撤销。 */
  setAbilityOriginal(ownerKey: string, actorId: string, key: string, value: number) {
    return this.act(ownerKey, actorId, 'setAbilityOriginal', actorId, key, value)
  }

  /** 属性生成：六项原始值一次写，一条撤销。 */
  applyAbilityOriginals(ownerKey: string, actorId: string, values: Record<string, number>) {
    return this.act(ownerKey, actorId, 'applyAbilityOriginals', actorId, values)
  }

  /** 只读的小窗取数并过唯一出口（特质选项 traitChoices、特殊特质 specialTraits……）：不写存档；没取成 = null。 */
  shown<T>(ownerKey: string, fn: string, ...args: unknown[]): Promise<T | null> { return readShown<T>(this.ctx(), ownerKey, fn, ...args) }

  /** 官方物品筛选（人物页工具条筛选开关）：只读，交回通过的物品编号。 */
  async filterItems(ownerKey: string, actorId: string, filters: string[]): Promise<string[] | null> {
    const out = await this.call(ownerKey, 'filterItems', actorId, filters)
    return out.status === 'complete' ? (out.result?.ids ?? []) as string[] : null
  }

  /** 编号的显示名（伤害类型、语言、体型、技能、物品属性……整表 + 能开关的状态），过唯一出口；本战役只取一次。 */
  async glossary(ownerKey: string): Promise<Glossary> {
    const { session } = await this.deps.runtime.session(ownerKey)
    let pending = this.glossaries.get(session)
    if (!pending) {
      pending = (async () => {
        const out = await this.call(ownerKey, 'glossary')
        if (out.status !== 'complete') throw new Error(out.error ?? `取编号名字失败：${out.status}`)
        const shown = await (await this.deps.runtime.displayFor(ownerKey, [])).show(out.result as FrameGlossary)
        return { ...shown.value, ...(shown.missed.length ? { untranslated: shown.missed } : {}) }
      })()
      this.glossaries.set(session, pending)
      pending.catch(() => this.glossaries.delete(session))
    }
    return pending
  }

  private async commit(ownerKey: string, changes: KernelChange[], transaction?: { revision: number; ids: string[] }) {
    if (!changes.length) return null
    try { return await this.deps.saves.apply(ownerKey, changes, transaction?.revision ?? await this.rev(ownerKey)) }
    catch (error) {
      const ids = transaction?.ids ?? [...new Set(changes.map(actorIdOf).filter((id): id is string => !!id))]
      await this.cancel(ownerKey, ids).catch(restoreError => console.warn('[trpg-assistant] 写入失败后未能恢复人物', restoreError))
      throw error
    }
  }
  /** 小操作：小窗执行，成功就立刻写进存档（一条撤销）；没成功就按存档把这个人退回，免得小窗留着半截改动。 */
  async act(ownerKey: string, actorId: string, fn: string, ...args: unknown[]) {
    const outcome = await this.call(ownerKey, fn, ...args)
    const changes = (outcome.changes ?? []) as KernelChange[]
    // 没算完（缺骰 / 等选择 / 出错）才退回；unsupported = 已算完 + 未支持提示，照常写入，提示随 outcome 交回
    if (!executed(outcome.status)) { if (changes.length) await this.cancel(ownerKey, [actorId]); return { outcome, kernel: null } }
    const saved = await this.commit(ownerKey, changes)
    return { outcome, kernel: saved?.kernel ?? null, workspace: saved?.workspace }
  }

  /** 多人一条撤销；小窗出错时不能靠 changes 判断谁已经改过。 */
  async actMany(ownerKey: string, actorIds: string[], fn: string, ...args: unknown[]) {
    const ids = [...new Set(actorIds)]
    const revision = await this.rev(ownerKey)
    const loaded = await this.load(ownerKey, ids)
    if (ids.some(id => !loaded.some(a => a.id === id && a.status === 'complete'))) throw Error('操作涉及的人物没有准备好或已不在战役中')
    const rollback = () => this.cancel(ownerKey, ids).catch(error => console.warn('[trpg-assistant] 操作失败后未能恢复人物', error))
    const outcome = await this.call(ownerKey, fn, ...args).catch(async error => { await rollback(); throw error })
    const changes = (outcome.changes ?? []) as KernelChange[]
    if (!executed(outcome.status)) { await rollback(); return { outcome, kernel: null } }
    const saved = await this.commit(ownerKey, changes, { revision, ids })
    return { outcome, kernel: saved?.kernel ?? null, workspace: saved?.workspace }
  }
  awardExperience(ownerKey: string, actorIds: string[], amount: number, each: boolean) {
    const ids = [...new Set(actorIds)]
    return this.actMany(ownerKey, ids, 'awardExperienceTo', ids, amount, each)
  }
  async coinPurses(ownerKey: string, ids: string[], actorId: string): Promise<CoinPurses> {
    const loaded = await this.load(ownerKey, ids)
    return this.readCoins(ownerKey, 'coinPurses', loaded.filter(a => a.status === 'complete').map(a => a.id), actorId)
  }
  async previewCoins(ownerKey: string, request: CoinRequest): Promise<CoinPreview> {
    const ids = coinActorIds(request), loaded = await this.load(ownerKey, ids)
    if (ids.some(id => !loaded.some(a => a.id === id && a.status === 'complete'))) throw Error('找不到这个钱包')
    return this.readCoins(ownerKey, 'previewCoins', request)
  }
  applyCoins(ownerKey: string, request: CoinRequest) { return this.actMany(ownerKey, coinActorIds(request), 'applyCoins', request) }
  /** 交给…：只读预览（不写存档）；两个人一起装好再问小窗。 */
  async previewGive(ownerKey: string, request: GiveRequest): Promise<GivePreview> {
    const ids = [...new Set([request.from, request.to])], loaded = await this.load(ownerKey, ids)
    if (ids.some(id => !loaded.some(a => a.id === id && a.status === 'complete'))) throw Error('找不到交出或收到物品的人物')
    const outcome = await this.call(ownerKey, 'previewGive', request)
    if (!executed(outcome.status)) throw Error(outcome.error ?? '没能预览')
    return outcome.result as GivePreview
  }
  giveItems(ownerKey: string, request: GiveRequest) { return this.actMany(ownerKey, [request.from, request.to], 'giveItems', request) }
  private async readCoins<T>(ownerKey: string, fn: string, ...args: unknown[]): Promise<T> {
    const outcome = await this.call(ownerKey, fn, ...args)
    if (!executed(outcome.status)) throw Error(outcome.error ?? '没能读到钱币')
    return outcome.result as T
  }

  /** 从库里给人物加条目（物品等；驾驶员 11-23 批）：结算内核的加条目，成功就写进存档成一条可撤销的改动；没成功按存档退回。 */
  async add(ownerKey: string, actorId: string, refs: EntryRef[]) {
    const added = await this.deps.runtime.addToActor(ownerKey, actorId, refs)
    const changes = (added.changes ?? []) as KernelChange[]
    if (added.status !== 'complete') { if (changes.length) await this.cancel(ownerKey, [actorId]); return { added, kernel: null } }
    const saved = await this.commit(ownerKey, changes)
    return { added, kernel: saved?.kernel ?? null, workspace: saved?.workspace }
  }

  /** 拿掉一件条目（官方退回它带来的成长再删），一条可撤销改动。 */
  remove(ownerKey: string, actorId: string, itemId: string) { return this.act(ownerKey, actorId, 'removeItem', actorId, itemId) }
  /** 换掉一件条目（换种族 / 换背景）：先官方拿掉旧的，再加新的；两步合成一条可撤销改动，哪步没成都按存档退回。 */
  async replace(ownerKey: string, actorId: string, oldItemId: string, ref: EntryRef) {
    const removed = await this.call(ownerKey, 'removeItem', actorId, oldItemId)
    if (!executed(removed.status)) { await this.cancel(ownerKey, [actorId]); return { added: { status: removed.status, error: removed.error }, kernel: null } }
    const added = await this.deps.runtime.addToActor(ownerKey, actorId, [ref])
    if (added.status !== 'complete') { await this.cancel(ownerKey, [actorId]); return { added, kernel: null } }
    const changes = [...(removed.changes ?? []), ...(added.changes ?? [])] as KernelChange[]
    return { added, kernel: changes.length ? (await this.deps.saves.apply(ownerKey, changes, await this.rev(ownerKey))).kernel : null }
  }

  /** 统一改人物（字段 / 加值 / 覆盖 / 物品 / 效果 / 状态与力竭级数）。 */
  async edit(ownerKey: string, actorId: string, edits: SheetEdit[]) {
    // 登记字段（prepared.ts AUTO_TRACKED）：存档前先报，好把改之前的值记作「自动给的原样」
    const paths = edits.flatMap((e) => (e.kind === 'set' ? [e.path] : []))
    if (paths.some(isTracked)) await this.deps.runtime.noteEdit(ownerKey, actorId, paths)
    return this.act(ownerKey, actorId, 'edit', actorId, edits)
  }

  /**
   * 回到自动：把这些字段改回「自动给的原样」（手改时记下的账，prepared.ts）；账里没有的 = 本来就是自动，不动。
   * 物品上的字段（items）没有账，照旧按重建基准处理（取不到就不动）。
   */
  async revert(ownerKey: string, actorId: string, fields: string[], items: Record<string, string[]> = {}) {
    const auto = await this.deps.runtime.autoOf(ownerKey, actorId)
    const edits: SheetEdit[] = fields.filter((path) => path in auto).map((path) => ('v' in auto[path] ? { kind: 'set', path, value: auto[path].v } : { kind: 'set', path, remove: true }))
    const baseItems = Object.keys(items).length ? itemsById(await this.deps.runtime.baseOf(ownerKey, actorId)) : new Map()
    for (const [itemId, list] of Object.entries(items)) for (const path of list) {
      const v = get(baseItems.get(itemId), path)
      edits.push(v === undefined ? { kind: 'item', itemId, path, remove: true } : { kind: 'item', itemId, path, value: v })
    }
    if (!edits.length) return { outcome: { status: 'complete', changes: [] }, kernel: null }
    return this.edit(ownerKey, actorId, edits)
  }

  /** 检定登记表（属性 / 工具 / 死亡豁免 / 生命骰 / 战斗外先攻）；会改人物的（死亡豁免、生命骰）立刻写存档。 */
  check(ownerKey: string, actorId: string, kind: string, key?: string, points: number[] = []) { return this.act(ownerKey, actorId, 'check', actorId, kind, key, points) }

  restOptions(ownerKey: string, actorId: string, kind: RestKind) { return readRestOptions({ saves: this.deps.saves, runtime: this.deps.runtime, call: (k, fn, ...args) => this.call(k, fn, ...args) }, ownerKey, actorId, kind) }
  /** 大操作先预览：小窗执行，交回结果 + 存档前后对照；之后 confirm 写入或 cancel 退回。fn = rest / levelUpApply / useItem / cast … */
  async attempt(ownerKey: string, actorId: string, fn: string, ...args: unknown[]) {
    let outcome = await this.call(ownerKey, fn, ...args)
    const changes = (outcome.changes ?? []) as KernelChange[]
    // 行动向导两步（准备 / 整机）里标了来路的文字（物品中文名）过唯一显示出口；其余命令原样交回
    if ((fn === 'workflowPrepare' || fn === 'actionRun') && executed(outcome.status)) {
      const shown = await (await this.deps.runtime.displayFor(ownerKey, [])).show(outcome.result)
      outcome = { ...outcome, result: shown.value }
    }
    const preview = changes.length ? await this.deps.saves.preview(ownerKey, changes) : null
    return { outcome, changes, preview, actorId }
  }
  async confirm(ownerKey: string, changes: KernelChange[], revision?: number) { return (await this.deps.saves.apply(ownerKey, changes, revision ?? await this.rev(ownerKey))).kernel }
  /** 单事务联合提交（内核改动可为 0 条 + 最小地图对象补丁可为 0 条）；失败时按存档恢复小窗人物确保零残留。 */
  async confirmJoint(ownerKey: string, changes: KernelChange[], mapCommit?: MapCommitInput, touchedIds: string[] = [], revision?: number) {
    try {
      return await this.deps.saves.apply(ownerKey, changes, revision ?? await this.rev(ownerKey), mapCommit)
    } catch (error) {
      const ids = [...new Set([...touchedIds, ...changes.map(actorIdOf).filter((id): id is string => !!id)])]
      if (ids.length) await this.cancel(ownerKey, ids).catch((e) => console.warn('[trpg-assistant] 联合提交失败后未能恢复人物', e))
      throw error
    }
  }
  /**
   * 降级演练（职业与出身弹窗右边的降级预览）：官方在小窗里真降一次，交回会收回的物品（已过显示出口）、生命上限 / 总等级前后；
   * 只算不存，算完马上按存档退回。
   */
  levelPreview(ownerKey: string, actorId: string, classId: string, delta: number) { return readLevelPreview({ ...this.ctx(), cancel: (k, ids) => this.cancel(k, ids) }, ownerKey, actorId, classId, delta) }
  /** 删除条目预览（职业 / 子职业 / 种族 / 背景）：只算不存，交回会收回的官方成长与作者导入记录。 */
  removePreview(ownerKey: string, actorId: string, itemId: string) { return readRemovePreview({ ...this.ctx(), cancel: (k, ids) => this.cancel(k, ids) }, ownerKey, actorId, itemId) }
  /** 取消：小窗里这些人按存档退回。 */
  async cancel(ownerKey: string, ids: string[]) {
    const errors: unknown[] = []
    for (const id of ids) {
      try { await this.deps.runtime.restore(ownerKey, id, await this.saved(ownerKey, id)) }
      catch (error) { errors.push(error) }
    }
    if (errors.length) throw new AggregateError(errors, '未能恢复全部人物')
  }

  /** 新人物写进存档之前先套上要带的改动（棋子「转成人物」）：和建人物是同一次写入、同一步撤销。套不上 = 删掉小窗里的人，交回原因。 */
  private async dress(ownerKey: string, ids: string[], edits: SheetEdit[]): Promise<string | null> {
    const paths = edits.flatMap((e) => (e.kind === 'set' ? [e.path] : []))
    for (const id of edits.length ? ids : []) {
      if (paths.some(isTracked)) await this.deps.runtime.noteEdit(ownerKey, id, paths)
      const out = await this.call(ownerKey, 'edit', id, edits).catch((e: unknown) => ({ status: 'error', error: e instanceof Error ? e.message : String(e) }))
      if (!executed(out.status)) { await this.cancel(ownerKey, ids); return out.error ?? `带上棋子的状态没成：${out.status}` }
    }
    return null
  }

  /** 加人：分步建卡。adjustments = 列表信息（分类等）。 */
  async build(ownerKey: string, plan: Parameters<KernelRuntime['buildCharacter']>[1], adjustments: Record<string, unknown> = {}, edits: SheetEdit[] = []) {
    const built = await this.deps.runtime.buildCharacter(ownerKey, plan)
    if (built.status !== 'complete' || !built.id) return { built, kernel: null }
    const failed = await this.dress(ownerKey, [built.id], edits)
    if (failed) return { built: { ...built, status: 'error', error: failed }, kernel: null }
    return { built, kernel: await this.enroll(ownerKey, [built.id], adjustments) }
  }
  /** 建卡选项：选中的条目现在要玩家选哪些事（官方候选）+ 额外必选项（子职业 / 专长 / 可选特性，带候选）；预览不进存档。 */
  buildOptions(ownerKey: string, plan: Parameters<KernelRuntime['buildOptions']>[1]) { return this.deps.runtime.buildOptions(ownerKey, plan) }
  /** 起始装备选项：选中的职业 / 背景写着的起始装备（每组选项、类别候选、金币骰式）；预览不进存档。 */
  startingEquipment(ownerKey: string, plan: Parameters<KernelRuntime['startingEquipment']>[1]) { return this.deps.runtime.startingEquipment(ownerKey, plan) }
  /** 加人：从模板（库里的怪物 / NPC）加入，count 份。 */
  async fromTemplate(ownerKey: string, ref: EntryRef, count = 1, adjustments: Record<string, unknown> = {}, edits: SheetEdit[] = []) {
    const made = await this.deps.runtime.createActors(ownerKey, Array.from({ length: Math.max(1, count) }, () => ref))
    if (made.status !== 'complete' || !made.actors) return { made, kernel: null }
    const ids = made.actors.map((a: { id: string }) => a.id)
    // 名字：库里的名字（中文战役是中文），按取名规则编号；建好后改名，基准仍是重建结果，名字作为差别写进存档（读档后还在）
    const base = made.names?.[0]
    if (base) {
      const names = nextNames(base, ids.length, ((await this.deps.saves.read(ownerKey))?.actors ?? []).map((a) => a.name))
      for (let i = 0; i < ids.length; i++) await this.call(ownerKey, 'renameActor', ids[i], names[i])
    }
    const failed = await this.dress(ownerKey, ids, edits)
    if (failed) return { made: { ...made, status: 'error', error: failed }, kernel: null }
    return { made, kernel: await this.enroll(ownerKey, ids, adjustments) }
  }
  /** 复制一个人：同样的引用 / 选择 / 状态差别，换新种子重建（读档时编号不会和原来的人撞）；B′ 人物拷贝完整数据换新编号。 */
  async copy(ownerKey: string, actorId: string, given?: string) {
    const source = await this.saved(ownerKey, actorId)
    if (!source) throw new Error(`存档里没有这个人物：${actorId}`)
    const name = given ?? nextNames(baseName(source.name), 1, ((await this.deps.saves.read(ownerKey))?.actors ?? []).map((a) => a.name))[0]
    // 复制品不带原人物编号：重建会沿用存档编号（冷读档编号不变），带着就和原人物撞成同一个
    const { id: _sourceId, base: sourceBase, ...rest } = source
    const base = sourceBase ? { ...structuredClone(sourceBase), _id: crypto.randomUUID().replace(/-/g, '').slice(0, 16), name } : undefined
    const copy = { ...rest, name, seed: `${source.seed || source.name}~${crypto.randomUUID().slice(0, 8)}`, ...(base ? { base } : {}) }
    const result = await this.deps.runtime.rebuild(ownerKey, copy)
    if (result.status !== 'complete' || !result.id) return { result, kernel: null }
    if (copy.name !== (result.data as { name?: string } | undefined)?.name) await this.call(ownerKey, 'renameActor', result.id, name)
    return { result, kernel: await this.enroll(ownerKey, [result.id], source.adjustments, source.off, base ? { [result.id]: base } : {}) }
  }
  /** 写进存档；bases = B′ 人物的完整数据（进战役层，不进人物记录）。 */
  private async enroll(ownerKey: string, ids: string[], adjustments: Record<string, unknown>, off: KernelActor['off'] = [], bases: Record<string, Record<string, unknown>> = {}) {
    const compacts: KernelActorCompact[] = (await this.deps.runtime.compact(ownerKey, ids)).map((c) => ({ ...c, off, ...(bases[c.id] ? { base: bases[c.id] } : {}) }))
    return (await this.deps.saves.addActors(ownerKey, compacts, await this.rev(ownerKey), adjustments)).kernel
  }

  /**
   * 取下 / 装回自动项目：off = 这个人新的完整取下安排（装回 = 去掉那一行）。
   * 先在小窗里按新安排从完整基准重新准备（原始来源与选择不动），成功才把安排和按它拆好的人物一次写进存档（一条撤销）；
   * 准备不成（指向不存在 / 还不能取下的项，problems 写原因）或写存档失败（期间别处改过），小窗按存档退回，存档不变。
   */
  async setOff(ownerKey: string, actorId: string, off: KernelActor['off']) {
    // 分段计时（驾驶员 11-25 评测：取下 / 装回超过 1 秒，要量清等在哪一段）：读存档 / 小窗重新准备 / 拆成存档格式 / 写存档
    const w = stopwatch(); const lap = w.lap
    const saved = await this.saved(ownerKey, actorId)
    if (!saved) throw new Error(`存档里没有这个人物：${actorId}`)
    const rev = await this.rev(ownerKey)
    lap('read')
    const back = async () => { await this.deps.runtime.restore(ownerKey, actorId, await this.saved(ownerKey, actorId)) }
    let prepared: Saved = saved
    const oldOff = saved.off ?? []
    const newGrantIds = new Set(off.map(grantItemOf).filter((id): id is string => id !== null && !oldOff.some((o) => grantItemOf(o) === id)))
    if (newGrantIds.size) {
      const { session } = await this.deps.runtime.session(ownerKey)
      const current = await actorData(session, actorId)
      if (current) prepared = mergeGrantBase(saved, off, current)
    }
    const tried = await this.deps.runtime.restore(ownerKey, actorId, { ...prepared, off })
    lap('prepare')
    if (tried?.status !== 'complete') {
      await back()
      const problems = ((tried?.detail as { result?: { problems?: unknown[] } } | undefined)?.result?.problems ?? []) as Array<{ off: KernelActor['off'][number]; reason: string }>
      return { ok: false as const, error: tried?.error ?? '取下没有完成', problems, kernel: null }
    }
    try {
      const [compact] = await this.deps.runtime.compact(ownerKey, [actorId])
      lap('compact')
      const kernel = (await this.deps.saves.setOff(ownerKey, compact, off, rev)).kernel
      lap('save')
      return { ok: true as const, problems: [], kernel, ms: w.done() }
    } catch (error) {
      await back()
      throw error
    }
  }

  /**
   * 特征勾选页保存：off = 这一类新的取下安排（由界面按「自动项取消 / 补回」算好）；state = 最终选中 / 自定义 / 例外 / 交流 / 修正。
   * 先按新安排从完整基准准备人物，再在小窗里写特质字段，最后把整份人物 + 新安排一次写进存档（一条撤销）。
   * 不新增存档格式；取下记录仍是 off.ts 的写法。
   */
  async traitSave(ownerKey: string, actorId: string, trait: string, state: TraitState, off?: KernelActor['off']) {
    const saved = await this.saved(ownerKey, actorId)
    if (!saved) throw new Error(`存档里没有这个人物：${actorId}`)
    const nextOff = off ?? saved.off ?? []
    const rev = await this.rev(ownerKey)
    const back = async () => { await this.deps.runtime.restore(ownerKey, actorId, await this.saved(ownerKey, actorId)) }
    const tried = await this.deps.runtime.restore(ownerKey, actorId, { ...saved, off: nextOff })
    if (tried?.status !== 'complete') {
      await back()
      const problems = ((tried?.detail as { result?: { problems?: unknown[] } } | undefined)?.result?.problems ?? []) as Array<{ off: unknown; reason: string }>
      return { ok: false as const, error: tried?.error ?? '特征保存没有完成', problems, kernel: null }
    }
    const applied = await this.call(ownerKey, 'traitApply', actorId, trait, state)
    if (applied.status !== 'complete') {
      await back()
      return { ok: false as const, error: applied.error ?? `特征保存没有完成：${applied.status}`, problems: [], kernel: null }
    }
    try {
      const [compact] = await this.deps.runtime.compact(ownerKey, [actorId])
      const kernel = (await this.deps.saves.setOff(ownerKey, compact, nextOff, rev)).kernel
      return { ok: true as const, problems: [], kernel, ms: 0 }
    } catch (error) {
      await back()
      throw error
    }
  }

  /** 总览里删掉手动加的一项（自动项取下仍走 setOff）：小窗改字段，整份人物一次写存档。 */
  async traitRemove(ownerKey: string, actorId: string, trait: string, id: string) {
    const saved = await this.saved(ownerKey, actorId)
    if (!saved) throw new Error(`存档里没有这个人物：${actorId}`)
    const off = saved.off ?? []
    const rev = await this.rev(ownerKey)
    const back = async () => { await this.deps.runtime.restore(ownerKey, actorId, await this.saved(ownerKey, actorId)) }
    const tried = await this.deps.runtime.restore(ownerKey, actorId, { ...saved, off })
    if (tried?.status !== 'complete') { await back(); return { ok: false as const, error: tried?.error ?? '删除特征没有完成', kernel: null } }
    const applied = await this.call(ownerKey, 'traitRemove', actorId, trait, id)
    if (applied.status !== 'complete') { await back(); return { ok: false as const, error: applied.error ?? `删除特征没有完成：${applied.status}`, kernel: null } }
    try {
      const [compact] = await this.deps.runtime.compact(ownerKey, [actorId])
      const kernel = (await this.deps.saves.setOff(ownerKey, compact, off, rev)).kernel
      return { ok: true as const, kernel }
    } catch (error) { await back(); throw error }
  }

  /** 列表信息（分类、标签、置顶、回收站、排序）：改人物的个人调整，可撤销。 */
  async adjust(ownerKey: string, ids: string[], patch: Record<string, unknown>) {
    return (await this.deps.saves.setAdjustments(ownerKey, ids, patch, await this.rev(ownerKey))).kernel
  }
  /** 彻底删除（回收站清空）：存档拿掉，小窗里也删掉。可撤销。 */
  async purge(ownerKey: string, ids: string[]) {
    const kernel = (await this.deps.saves.purgeActors(ownerKey, ids, await this.rev(ownerKey))).kernel
    for (const id of ids) await this.deps.runtime.restore(ownerKey, id, null)
    return kernel
  }

  /** 只读怪物准备态读数口（内存临时 Actor，零世界/名册污染）：给独立棋子取准备后豁免与抗性，读不出返回 null。 */
  async monsterStats(ownerKey: string, entry: Record<string, unknown>): Promise<{
    ac: number | null
    hp: { value: number | null; max: number | null } | null
    abilities: Record<string, { value: number | null; mod: number | null; save: number | null; proficient: number | null }>
    traits: { di: string[]; dr: string[]; dv: string[]; ci: string[] }
  } | null> {
    try {
      const out = await this.call(ownerKey, 'importMonster', entry)
      if (!executed(out.status) || !out.result) return null
      const r = out.result as Record<string, unknown>
      return {
        ac: typeof r.ac === 'number' ? r.ac : null,
        hp: r.hp && typeof r.hp === 'object' ? r.hp as { value: number | null; max: number | null } : null,
        abilities: (r.abilities && typeof r.abilities === 'object' ? r.abilities : {}) as Record<string, { value: number | null; mod: number | null; save: number | null; proficient: number | null }>,
        traits: (r.traits && typeof r.traits === 'object' ? r.traits : { di: [], dr: [], dv: [], ci: [] }) as { di: string[]; dr: string[]; dv: string[]; ci: string[] },
      }
    } catch {
      return null
    }
  }

  /** 撤销一步：存档退回后，小窗里受影响的人按存档退回（加人的撤销 = 删掉）。 */
  async undo(ownerKey: string, baseLookup?: BaseLookup) {
    const done = await this.deps.saves.undo(ownerKey, await this.rev(ownerKey), baseLookup)
    if (!done) return null
    for (const row of done.restored) await this.deps.runtime.restore(ownerKey, row.id, row.actor && withBase(done.kernel, row.actor))
    return done.kernel
  }
  /** 撤销到这里：一步一步撤，直到那次写入之前（revision = 改动记录里那一行的 revision）。 */
  async undoTo(ownerKey: string, revision: number) {
    let kernel = await this.deps.saves.read(ownerKey)
    while (kernel && (kernel.undo.at(-1)?.revision ?? -1) >= revision) kernel = await this.undo(ownerKey) ?? null
    return kernel
  }
  /** 改动记录；每个字段带上中文字段名（label）和物品名（item），都过唯一显示出口；取不到的不带。 */
  async history(ownerKey: string) {
    const rows = await this.deps.saves.history(ownerKey)
    const asks = rows.flatMap((r) => r.actors.flatMap((a) => a.fields.map((f) => ({ actorId: a.id, path: f.path }))))
    if (!asks.length) return rows
    const out = await this.call(ownerKey, 'fieldLabels', asks)
    if (out.status !== 'complete') return rows
    const shown = await (await this.deps.runtime.displayFor(ownerKey, [])).show(out.result as Array<{ field: FrameText; item?: FrameText } | null>)
    let i = 0
    return rows.map((r) => ({ ...r, actors: r.actors.map((a) => ({ ...a, fields: a.fields.map((f) => {
      const got = shown.value[i++]
      return got ? { ...f, label: got.field, ...(got.item ? { item: got.item } : {}) } : f
    }) })) }))
  }
}
