// 人物读数缓存（P7-6）：名单卡片读数、人物页读数各存一份「上次算好的」，按指纹校验后先显示，再照常现读核对。
//   指纹 = sha256(插件版本 + 规则 + 内核版本 + 选书 + 资料版本 + 房规 + 战斗段 + 这个人在存档里的完整记录)。
//   读数只由这些决定（规则小窗按存档建人、按资料算），所以指纹相同 = 现算结果相同；有一点不同就不用缓存，照常现算。
//   读之前、读之后各算一次指纹，两次一致才存（读的过程中有写入就不存）；问答导入进行中的人不存（hold，小窗里有没确认的改动）。
// 存在用户库 meta 表（本机缓存，不进存档、不进导出）；刷新酒馆后照样能用，这是「刷新后第一下」快的来源。
import { sha256Hex } from '../../core/hash'
import type { TrpgDatabase } from '../../core/db'
import type { KernelSaveService } from '../../core/saves/kernel'
import type { KernelCampaign } from '../../schemas/kernel'
import type { EntryRef } from '../../library/scopes'
import type { Roster, RosterDifficulty, RosterRow } from './people-roster'
import type { SheetRequest } from './person-views'
import type { KernelRuntime } from './runtime'

interface PeopleReads {
  roster(ownerKey: string): Promise<Roster>
  sheet(ownerKey: string, actorId: string, request?: SheetRequest, actorReady?: Promise<void>): Promise<{ status: string; result?: unknown; error?: string }>
}
interface SheetEntry { print: string; parts: string[]; result: unknown }
interface RosterEntry { rows: Record<string, { print: string; row: RosterRow }>; difficulty?: { print: string; value: RosterDifficulty | null } }

const SHEET_KEY = (ownerKey: string, id: string) => `view-cache:sheet:${ownerKey}:${id}`
const ROSTER_KEY = (ownerKey: string) => `view-cache:roster:${ownerKey}`

export class KernelViews {
  private readonly prints = new WeakMap<object, { context: string; print: string }>()
  private readonly held = new Set<string>()
  constructor(private readonly deps: {
    db: TrpgDatabase; saves: KernelSaveService; people: PeopleReads; runtime: KernelRuntime; appVersion: string
    /** 资料版本（已发布的库版本不可变，交它的编号即可，不必为列自制包开作者小窗）、房规（和存档写入时同一来源）。 */ dataVersion: () => Promise<unknown>; overrides: () => Promise<unknown>
    /** 库现在是哪一版（发布编号 + 库写入次数）：变了就重算上面两样。 */ libraryStamp: () => Promise<string>
  }) {}
  private readonly contexts = new WeakMap<KernelCampaign, { stamp: string; value: Promise<string> }>()

  /** 问答导入进行中：这个人在小窗里有没确认的改动，期间读到的不存（import-flow 开始时 hold，确认 / 取消后放开）。 */
  hold(ownerKey: string, actorId: string, on: boolean): void {
    const key = `${ownerKey}\u0000${actorId}`
    if (on) this.held.add(key); else this.held.delete(key)
  }
  private isHeld(ownerKey: string, actorId: string): boolean { return this.held.has(`${ownerKey}\u0000${actorId}`) }

  /** 同一份存档（解析结果是同一个对象）+ 同一版库只算一次；选书改了存档就是新的一份。 */
  private async context(ownerKey: string, kernel: KernelCampaign): Promise<string> {
    const stamp = await this.deps.libraryStamp()
    const hit = this.contexts.get(kernel)
    if (hit?.stamp === stamp) return hit.value
    const value = Promise.all([this.deps.saves.campaignView(ownerKey), this.deps.dataVersion(), this.deps.overrides()])
      .then(([{ library }, dataVersion, overrides]) => JSON.stringify([this.deps.appVersion, kernel.rule, kernel.kernelVersion, library, dataVersion, overrides, kernel.combat ?? null]))
    this.contexts.set(kernel, { stamp, value })
    value.catch(() => { if (this.contexts.get(kernel)?.value === value) this.contexts.delete(kernel) })
    return value
  }
  private printOf(kernel: KernelCampaign, actor: KernelCampaign['actors'][number], context: string): string {
    const hit = this.prints.get(actor)
    if (hit?.context === context) return hit.print
    const print = sha256Hex(`${context}\n${JSON.stringify([actor, kernel.bases?.[actor.id] ?? null])}`)
    this.prints.set(actor, { context, print })
    return print
  }
  /** 这些人（不给 = 全员）现在的指纹。 */
  async printsOf(ownerKey: string, ids?: string[]): Promise<Map<string, string>> {
    const kernel = await this.deps.saves.read(ownerKey)
    if (!kernel) return new Map()
    const context = await this.context(ownerKey, kernel)
    const wanted = ids ? new Set(ids) : null
    return new Map(kernel.actors.filter((a) => !wanted || wanted.has(a.id)).map((a) => [a.id, this.printOf(kernel, a, context)]))
  }

  // ---- 人物页 ----
  /** 指纹对得上的上次人物页读数（parts = 当时读了哪些分页）；对不上 / 没有 = null。 */
  async cachedSheet(ownerKey: string, actorId: string): Promise<{ parts: string[]; result: unknown; print: string } | null> {
    const [entry, prints] = await Promise.all([this.deps.db.getMeta<SheetEntry>(SHEET_KEY(ownerKey, actorId)), this.printsOf(ownerKey, [actorId])])
    const print = prints.get(actorId)
    return entry && print && entry.print === print ? { parts: entry.parts, result: entry.result, print } : null
  }
  /** 照常读人物页（people.sheet），附上读之前的指纹（存缓存时用 remember 核对）。 */
  async sheet(ownerKey: string, actorId: string, request?: SheetRequest, actorReady?: Promise<void>) {
    const print = (await this.printsOf(ownerKey, [actorId])).get(actorId) ?? null
    return { ...(await this.deps.people.sheet(ownerKey, actorId, request, actorReady)), print }
  }
  /** 存人物页读数：指纹仍是读之前那个、这个人没在问答导入中才存。 */
  async remember(ownerKey: string, actorId: string, print: string | null, parts: string[], result: unknown): Promise<void> {
    if (!print || this.isHeld(ownerKey, actorId)) return
    if ((await this.printsOf(ownerKey, [actorId])).get(actorId) !== print) return
    await this.deps.db.setMeta(SHEET_KEY(ownerKey, actorId), { print, parts, result: JSON.parse(JSON.stringify(result)) } satisfies SheetEntry)
  }

  // ---- 名单 ----
  /** 指纹对得上的那些人的上次卡片读数；难度目标要全员都对得上才给。 */
  async cachedRoster(ownerKey: string): Promise<{ rows: Map<string, RosterRow>; difficulty?: RosterDifficulty | null }> {
    const [entry, prints] = await Promise.all([this.deps.db.getMeta<RosterEntry>(ROSTER_KEY(ownerKey)), this.printsOf(ownerKey)])
    const rows = new Map<string, RosterRow>()
    for (const [id, print] of prints) { const hit = entry?.rows[id]; if (hit && hit.print === print) rows.set(id, hit.row) }
    const all = allPrint(prints)
    return entry?.difficulty?.print === all ? { rows, difficulty: entry.difficulty.value } : { rows }
  }
  /** 照常读名单（people.roster）；读前读后指纹都没变、已装进小窗、没在问答导入中的人存进缓存。 */
  async roster(ownerKey: string): Promise<Roster> {
    const before = await this.printsOf(ownerKey)
    const got = await this.deps.people.roster(ownerKey)
    const after = await this.printsOf(ownerKey)
    const entry = (await this.deps.db.getMeta<RosterEntry>(ROSTER_KEY(ownerKey))) ?? { rows: {} }
    const rows: RosterEntry['rows'] = {}
    for (const [id, print] of after) {
      const row = got.rows.find((r) => r.id === id)
      if (row?.loaded && before.get(id) === print && !this.isHeld(ownerKey, id)) rows[id] = { print, row }
      else if (entry.rows[id]) rows[id] = entry.rows[id]
    }
    const stable = [...after].every(([id, print]) => before.get(id) === print && rows[id]?.print === print)
    const next: RosterEntry = { rows, ...(stable ? { difficulty: { print: allPrint(after), value: got.difficulty } } : entry.difficulty ? { difficulty: entry.difficulty } : {}) }
    await this.deps.db.setMeta(ROSTER_KEY(ownerKey), JSON.parse(JSON.stringify(next)))
    // 还没装进小窗的人：指纹对得上就交缓存里那份读数（后台分批装人时卡片上的数不会先消失再出现）
    return { ...got, rows: got.rows.map((r) => (!r.loaded && rows[r.id]?.print === after.get(r.id) ? rows[r.id].row : r)) }
  }

  // ---- 预备 ----
  /** 空闲时给这些人预备显示出口（条目 + 中英对照，runtime.displayFor 自己有缓存），切到他们时不再现取。 */
  async prefetch(ownerKey: string, ids: string[], idle: () => Promise<void>): Promise<void> {
    const kernel = await this.deps.saves.read(ownerKey)
    if (!kernel) return
    this.deps.runtime.keepDisplays(kernel.actors.length + 4)
    for (const id of ids) {
      await idle()
      const actor = kernel.actors.find((a) => a.id === id)
      if (!actor) continue
      const refs: EntryRef[] = (actor.refs ?? []).map((r) => ({ set: r.set, prop: r.prop, hash: r.hash }))
      await this.deps.runtime.displayFor(ownerKey, refs)
    }
  }
}

const allPrint = (prints: Map<string, string>): string => sha256Hex([...prints].sort(([a], [b]) => a.localeCompare(b)).map(([id, p]) => `${id}:${p}`).join('\n'))
