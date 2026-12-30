// 运行时每个人物的准备账本（一战役一份，随结算小窗开关）：
//   base   完整基准：重建结果，原始来源与原始选择都在；换算缓存存的就是它；退回 / 撤销从它重新准备
//   view   取下后的视图：按取下安排处理后、叠游戏状态前；存档差别、回到自动、金线都相对它算（没有取下时就是 base）
//   choices 取下时作者 reverse 记下的原始选择（按作者来源）；保存时用它保护原始选择，不让「当前没应用」写成「原来没选」
// 只记账，不算规则。
import type { OffRow } from './frame/off'

export type ActorData = Record<string, unknown>
export type OffChoices = Record<string, Array<{ id: string; type: string; level: number; data: unknown }>>

interface Entry { base: ActorData; view: ActorData | null; choices: OffChoices; stored: boolean; auto: AutoValues; pending: Set<string>; off: OffRow[] }

/**
 * 「自动给的原样」账（驾驶员 12-06：改过的自动内容能「用回自动」）：人物存完整数据后重建基准就是现在的样子，没法再比；
 * 所以只给登记过的字段（AUTO_TRACKED）记：玩家手改这些字段时，把改之前的值记下来（路径 → { v: 自动值 }，原来没有就是 {}），
 * 随人物完整数据存进 flags.tavern-trpg.autoValues，读档 / 撤销按它建回；改回原值时这一条自然消失。
 */
export type AutoValues = Record<string, { v?: unknown }>
/** 登记的字段前缀：加一类 = 加一行（技能最先用；工具、豁免以后同一条路）。 */
export const AUTO_TRACKED: readonly string[] = ['system.skills', 'system.abilities', 'system.attributes.concentration']
const FLAG = 'tavern-trpg'
const KEY = 'autoValues'
export const isTracked = (path: string): boolean => AUTO_TRACKED.some((p) => path === p || path.startsWith(`${p}.`))
export function readAuto(data: ActorData | null | undefined): AutoValues {
  const flags = (data?.flags as Record<string, Record<string, unknown>> | undefined)?.[FLAG]?.[KEY]
  return flags && typeof flags === 'object' ? structuredClone(flags) as AutoValues : {}
}
/** 把账写进一份人物数据的 flags（空账就拿掉那一项）。 */
export function withAuto(data: ActorData, auto: AutoValues): ActorData {
  const flags = { ...((data.flags as Record<string, Record<string, unknown>> | undefined) ?? {}) }
  const mine = { ...(flags[FLAG] ?? {}) }
  if (Object.keys(auto).length) mine[KEY] = auto; else delete mine[KEY]
  if (Object.keys(mine).length) flags[FLAG] = mine; else delete flags[FLAG]
  return { ...data, flags }
}
const pick = (obj: unknown, path: string): unknown => path.split('.').reduce<unknown>((v, k) => (v && typeof v === 'object' ? (v as Record<string, unknown>)[k] : undefined), obj)
const same = (a: unknown, b: unknown): boolean => JSON.stringify(a ?? null) === JSON.stringify(b ?? null)

export class PreparedActors {
  private readonly rows = new Map<string, Entry>()
  /** 每次加条目新加进基准的物品编号（一次一批）：撤销 / 退回时存档里已没有这批，就从基准里拿掉。 */
  private readonly added = new Map<string, Array<Set<string>>>()

  /** 记一个人：没给 view（没有取下）= 视图就是基准；stored = 基准是存档里的完整数据（B′，作者整机建的人）。 */
  set(id: string, base: ActorData, view?: ActorData | null, choices?: OffChoices | null, stored = this.rows.get(id)?.stored ?? false, auto?: AutoValues, off: OffRow[] = []): void {
    this.rows.set(id, { base, view: view ?? null, choices: choices ?? {}, stored, auto: auto ?? readAuto(base), pending: new Set(), off })
  }
  /** 这个人的取下记录（清理过期取下 / 写回存档用）。 */
  offOf(id: string): OffRow[] { return this.rows.get(id)?.off ?? [] }
  /** 清理过期取下：换掉底本和新 off；off 变空 = 没有取下，丢掉旧视图和原始选择。 */
  pruneOff(id: string, base: ActorData, off: OffRow[]): void {
    const row = this.rows.get(id)
    if (!row) return
    row.base = base
    row.off = off
    if (!off.length) { row.view = null; row.choices = {} }
  }
  /** 玩家要手改这些字段（people.edit 在写之前报）：存档时按改之前的样子记「自动给的原样」。 */
  noteEdit(id: string, paths: string[]): void { const row = this.rows.get(id); if (row) for (const p of paths) if (isTracked(p)) row.pending.add(p) }
  /** 现在的账（路径 → 自动值）。 */
  autoOf(id: string): AutoValues { return this.rows.get(id)?.auto ?? {} }
  /**
   * 存档时结账：prev = 上一次存档的样子，current = 现在的样子。本次手改过的字段，没记过的把 prev 的值记作自动值；
   * 现在的值等于自动值的（改回去了）这一条拿掉。只由手改产生，升级 / 休息带来的变化不记。
   */
  settleAuto(id: string, prev: ActorData, current: ActorData): AutoValues {
    const row = this.rows.get(id)
    if (!row) return {}
    for (const path of row.pending) {
      if (path in row.auto) continue
      const before = pick(prev, path)
      row.auto[path] = before === undefined ? {} : { v: structuredClone(before) }
    }
    row.pending.clear()
    for (const [path, mark] of Object.entries(row.auto)) if (same(pick(current, path), 'v' in mark ? mark.v : undefined)) delete row.auto[path]
    return row.auto
  }
  /** 这个人按 B′ 存完整数据（读档直接建回，不按引用重建、不抓成长选择）。 */
  isStored(id: string): boolean { return this.rows.get(id)?.stored ?? false }
  delete(id: string): void { this.rows.delete(id); this.added.delete(id) }
  has(id: string): boolean { return this.rows.has(id) }
  /** 完整基准（缓存、重新准备用）。 */
  base(id: string): ActorData | null { return this.rows.get(id)?.base ?? null }
  /** 取下后的视图（差别、回到自动、金线用）。 */
  view(id: string): ActorData | null { const row = this.rows.get(id); return row ? row.view ?? row.base : null }
  /** 这个人现在有取下安排（记账时给了取下后的视图）：存档要存完整基准 + 安排 + 相对视图的差别，不能只存现在的样子。 */
  hasOff(id: string): boolean { return !!this.rows.get(id)?.view }

  /** 给人物加了条目：新条目同时进基准和视图（加条目不影响已有的取下安排）。 */
  addItems(id: string, items: Array<Record<string, unknown>>): void {
    const row = this.rows.get(id)
    if (!row) return
    const fresh = new Set<string>()
    for (const data of row.view ? [row.base, row.view] : [row.base]) {
      const list = data.items
      if (!Array.isArray(list)) continue
      for (const item of items) {
        const index = list.findIndex((x: Record<string, unknown>) => x._id === item._id)
        if (index >= 0) list[index] = item
        else { list.push(item); if (typeof item._id === 'string') fresh.add(item._id) }
      }
    }
    if (fresh.size) this.added.set(id, [...(this.added.get(id) ?? []), fresh])
  }

  /**
   * 按存档退回时取基准（引用建的人）：存档里这个人的条目引用（savedItemIds）一件都不含的那批新加物品，从基准和视图里拿掉
   * （加条目后又撤销：存档已没有这条引用，基准不能还留着它，不然退回会把它建回来）。一批里有引用在 = 整批保留（连带授予的特性）。
   */
  baseFor(id: string, refs: Array<{ itemId?: string }>): ActorData | null {
    this.dropUnsaved(id, new Set(refs.map((r) => r.itemId).filter((x): x is string => !!x)))
    return this.base(id)
  }
  private dropUnsaved(id: string, savedItemIds: Set<string>): void {
    const row = this.rows.get(id)
    const batches = this.added.get(id)
    if (!row || !batches?.length) return
    const gone = batches.filter((b) => ![...b].some((x) => savedItemIds.has(x)))
    if (!gone.length) return
    const drop = new Set(gone.flatMap((b) => [...b]))
    for (const data of row.view ? [row.base, row.view] : [row.base]) {
      if (Array.isArray(data.items)) data.items = data.items.filter((x: Record<string, unknown>) => !drop.has(x._id as string))
    }
    this.added.set(id, batches.filter((b) => !gone.includes(b)))
  }

  /**
   * 保存时的成长选择：从当前人物记下的（captured）为主；取下时动过的那些成长，用取下前的原始选择覆盖
   * （同一作者来源、同一成长、同一级）。键都是作者来源（Plutonium 标记）。
   */
  protect(id: string, captured: Record<string, unknown>): Record<string, unknown> {
    const original = this.rows.get(id)?.choices ?? {}
    const out: Record<string, unknown> = { ...captured }
    for (const [key, rows] of Object.entries(original)) {
      const list = Array.isArray(out[key]) ? [...out[key] as Array<{ id: string; level: number }>] : []
      for (const row of rows) {
        const index = list.findIndex((x) => x.id === row.id && x.level === row.level)
        if (index >= 0) list[index] = row; else list.push(row)
      }
      out[key] = list
    }
    return out
  }
}
