// 状态与效果的唯一纯计算（P8-6A 第 1 次交付）：状态栏、添加面板、效果页、以后的棋子都从这里取，不各写一份。
// 输入 = 人物读数（官方准备好的效果行）+ 官方状态登记 + 【库】里的状况 / 疾病 / 状态条目；输出 = 显示用的行和要写的改动。
// 不写状态名单、不按中文名匹配：库条目只按英文名对官方状态编号，对不上的就是一条自己的手动效果。
import type { EntryRef } from '../library/scopes'
import type { SheetEdit } from '../rules/kernel/frame/commands-sheet'

export interface StatusMeta { id: string; name: string; hud: boolean; special: string | null; condition?: boolean; group?: string | null; levels?: number | null; coverBonus?: number | null }
/** 读数里要用的几格（人物页的 PersonSheet 是它的超集）。 */
export interface StatusSheet {
  system?: { attributes?: { exhaustion?: number } }
  shellRows?: { effects: ShellRow[] }
  effects?: RawEffect[]
}
export interface ShellRow { id: string; itemId: string | null; kind: 'status' | 'effect' | 'concentration'; name: string; source: string | null; duration: string | null; statusId: string | null; statuses: string[]; dismiss: 'status' | 'disable' | 'break' | null }
export interface RawEffect { id: string; disabled?: boolean; from?: { itemId: string } | null; mark?: { kind?: string; sourceRef?: EntryRef; manual?: boolean } | null }

/** 库里同名的几条（2014 / 2024 各一条）收在一起。 */
export interface LibStatus { prop: string; name: string; english: string; source: string; refs: EntryRef[] }

export interface StatusSource {
  effectId: string | null
  itemId: string | null
  /** 手动加的、哪件东西带来的、哪条效果带来的。 */
  label: string
  dismiss: 'status' | 'disable' | 'break' | 'level' | null
  statusId: string | null
}
export interface ActiveRow {
  key: string
  name: string
  kind: 'status' | 'level' | 'effect' | 'concentration'
  statusId: string | null
  level: number | null
  duration: string | null
  sources: StatusSource[]
}

export const MANUAL = '手动'
/** 官方有等级的状态里，人物身上记等级的那一格。 */
const LEVEL_PATHS: Record<string, string> = { exhaustion: 'system.attributes.exhaustion' }
export const levelPath = (statusId: string): string | null => LEVEL_PATHS[statusId] ?? null
export const levelOf = (sheet: StatusSheet, statusId: string): number => (statusId === 'exhaustion' ? Number(sheet.system?.attributes?.exhaustion ?? 0) : 0)

/** 现在生效的都有哪些：一个状态一行，几个来源收在一起；疾病、自定义效果各自一行。 */
export function activeRows(sheet: StatusSheet, statuses: readonly StatusMeta[]): ActiveRow[] {
  const meta = new Map(statuses.map((s) => [s.id, s]))
  const rows = new Map<string, ActiveRow>()
  const row = (key: string, more: Omit<ActiveRow, 'key' | 'sources'>): ActiveRow => {
    let r = rows.get(key)
    if (!r) { r = { key, ...more, sources: [] }; rows.set(key, r) }
    return r
  }
  for (const s of statuses) {
    if (!levelPath(s.id)) continue
    const level = levelOf(sheet, s.id)
    if (level > 0) row(`status:${s.id}`, { name: s.name, kind: 'level', statusId: s.id, level, duration: null }).sources.push({ effectId: null, itemId: null, label: MANUAL, dismiss: 'level', statusId: s.id })
  }
  for (const e of sheet.shellRows?.effects ?? []) {
    const label = e.source ?? (e.statusId ? MANUAL : e.name)
    const source: StatusSource = { effectId: e.id, itemId: e.itemId, label, dismiss: e.dismiss, statusId: e.statusId }
    const ids = e.kind === 'status' ? e.statuses.filter((id) => !levelPath(id)) : []
    if (!ids.length) {
      row(`effect:${e.itemId ?? ''}:${e.id}`, { name: e.name, kind: e.kind === 'concentration' ? 'concentration' : 'effect', statusId: null, level: null, duration: e.duration }).sources.push(source)
      continue
    }
    for (const id of ids) {
      const r = row(`status:${id}`, { name: meta.get(id)?.name ?? e.name, kind: 'status', statusId: id, level: null, duration: null })
      r.duration ??= e.duration
      // 一条效果顺带的状态（昏迷带来倒地）：从这里只能看来源，要去掉得关那一条本身
      r.sources.push(e.statusId && e.statusId !== id ? { ...source, label: meta.get(e.statusId)?.name ?? e.name, dismiss: null, statusId: null } : source)
    }
  }
  return [...rows.values()]
}

/** 是不是只能看、不能从状态栏去掉（装备、种族带来的）。 */
export const locked = (row: ActiveRow): boolean => row.sources.every((s) => !s.dismiss)

/** 去掉一个来源要写什么。 */
export function dismissEdits(source: StatusSource): SheetEdit[] {
  const at = source.itemId ? { itemId: source.itemId } : {}
  if (source.dismiss === 'status' && source.statusId) return [{ kind: 'status', statusId: source.statusId, active: false }]
  if (source.dismiss === 'level' && source.statusId) return [{ kind: 'set', path: levelPath(source.statusId)!, value: 0 }]
  if (source.dismiss === 'disable' && source.effectId) return [{ kind: 'effect', effectId: source.effectId, ...at, path: 'disabled', value: true }]
  if (source.dismiss === 'break' && source.effectId) return [{ kind: 'effectDelete', effectId: source.effectId, ...at }]
  return []
}

export const levelEdits = (statusId: string, value: number): SheetEdit[] => [{ kind: 'set', path: levelPath(statusId)!, value }]

/** 官方状态的开关：这个人身上有没有手动开的那一条（别的来源带来的不算，关不掉它们）。 */
export const manualOn = (rows: readonly ActiveRow[], statusId: string): boolean =>
  !!rows.find((r) => r.statusId === statusId)?.sources.some((s) => s.dismiss === 'status' || s.dismiss === 'level')
export const statusEdits = (statusId: string, on: boolean): SheetEdit[] => [{ kind: 'status', statusId, active: on }]

// ───── 库条目 ─────
const plain = (v: string): string => v.toLowerCase().replace(/[^a-z]/g, '')
/** 库条目对应哪个官方状态（按英文名对编号）；疾病一律是自己的效果。 */
export function officialOf(entry: LibStatus, statuses: readonly StatusMeta[]): StatusMeta | null {
  if (entry.prop === 'disease') return null
  const want = plain(entry.english)
  return want ? statuses.find((s) => plain(s.id) === want) ?? null : null
}
const sameRef = (a: EntryRef | undefined, b: EntryRef): boolean => !!a && a.set === b.set && a.prop === b.prop && a.hash === b.hash
/** 这条库条目在人物身上的那条手动效果（加过就只开 / 停它，绝不建第二条）。 */
export function entryEffect(sheet: StatusSheet, entry: LibStatus): RawEffect | null {
  const mine = (sheet.effects ?? []).filter((e) => e.mark?.kind && entry.refs.some((r) => sameRef(e.mark!.sourceRef, r)))
  return mine.find((e) => !e.disabled) ?? mine[0] ?? null
}
export const entryOn = (sheet: StatusSheet, entry: LibStatus): boolean => { const e = entryEffect(sheet, entry); return !!e && !e.disabled }
export function entryEdits(sheet: StatusSheet, entry: LibStatus, on: boolean): SheetEdit[] {
  const had = entryEffect(sheet, entry)
  if (had) {
    if (!had.disabled === on) return []
    return [{ kind: 'effect', effectId: had.id, ...(had.from ? { itemId: had.from.itemId } : {}), path: 'disabled', value: !on }]
  }
  if (!on) return []
  return [{ kind: 'effectCreate', data: { name: entry.name, flags: { 'tavern-trpg': { manual: true, kind: entry.prop === 'disease' ? 'disease' : 'status', sourceRef: { ...entry.refs[0]! } } } } }]
}
