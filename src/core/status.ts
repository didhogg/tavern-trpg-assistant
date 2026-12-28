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
export interface ShellRow { id: string; itemId: string | null; kind: 'status' | 'effect' | 'concentration'; name: string; source: string | null; duration: string | null; statusId: string | null; statuses: string[]; dismiss: 'status' | 'disable' | 'break' | null; passive?: boolean; auto?: 'hp' | 'load' | 'system' | null }
export interface RawEffect { id: string; disabled?: boolean; description?: unknown; statuses?: string[]; from?: { itemId: string } | null; mark?: { kind?: string; sourceRef?: EntryRef; manual?: boolean } | null }

/** 库里同名的几条（2014 / 2024 各一条）收在一起；brief = 原文第一句（来源小窗用）。 */
export interface LibStatus { prop: string; name: string; english: string; source: string; refs: EntryRef[]; brief?: string }

export interface StatusSource {
  effectId: string | null
  itemId: string | null
  /** 手动加的、哪件东西带来的、哪条效果带来的。 */
  label: string
  dismiss: 'status' | 'disable' | 'break' | 'level' | null
  statusId: string | null
  /** 这里去不掉的原因。 */
  why?: string
  /** 顺带带出它的那个状态编号（昏迷带出失能：via = unconscious）。 */
  via?: string
}
export interface ActiveRow {
  key: string
  name: string
  kind: 'status' | 'level' | 'effect' | 'concentration'
  statusId: string | null
  level: number | null
  duration: string | null
  passive: boolean
  sources: StatusSource[]
}

export const MANUAL = '手动'
const AUTO_WHY = { hp: '按生命自动', load: '按负重自动', system: '系统自动算的' } as const
/** 官方有等级的状态里，人物身上记等级的那一格。 */
const LEVEL_PATHS: Record<string, string> = { exhaustion: 'system.attributes.exhaustion' }
export const levelPath = (statusId: string): string | null => LEVEL_PATHS[statusId] ?? null
export const levelOf = (sheet: StatusSheet, statusId: string): number => (statusId === 'exhaustion' ? Number(sheet.system?.attributes?.exhaustion ?? 0) : 0)

/**
 * 现在生效的都有哪些：一个状态一行，几个来源收在一起；疾病、效果各自一行。
 * 先后：状况和其他状态 → 专注 → 临时效果、疾病、自定义 → 常驻被动。
 */
export function activeRows(sheet: StatusSheet, statuses: readonly StatusMeta[]): ActiveRow[] {
  const meta = new Map(statuses.map((s) => [s.id, s]))
  const rows = new Map<string, ActiveRow>()
  const row = (key: string, more: Omit<ActiveRow, 'key' | 'sources' | 'passive'>, passive = false): ActiveRow => {
    let r = rows.get(key)
    if (!r) { r = { key, ...more, passive, sources: [] }; rows.set(key, r) }
    return r
  }
  for (const s of statuses) {
    if (!levelPath(s.id)) continue
    const level = levelOf(sheet, s.id)
    if (level > 0) row(`status:${s.id}`, { name: s.name, kind: 'level', statusId: s.id, level, duration: null }).sources.push({ effectId: null, itemId: null, label: MANUAL, dismiss: 'level', statusId: s.id })
  }
  for (const e of sheet.shellRows?.effects ?? []) {
    const source: StatusSource = { effectId: e.id, itemId: e.itemId, label: e.source ?? (e.statusId ? MANUAL : e.auto ? AUTO_WHY[e.auto] : e.name), dismiss: e.dismiss, statusId: e.statusId, ...(e.auto ? { why: AUTO_WHY[e.auto] } : {}) }
    const ids = e.kind === 'status' ? e.statuses.filter((id) => !levelPath(id)) : []
    if (!ids.length) {
      // 装备、种族带的效果按那件东西出一个药丸、用它的名字（一件带几条效果也是一个，× 一起关）
      const owner = e.itemId && e.kind === 'effect' ? e.source : null
      row(owner ? `item:${e.itemId}:${e.passive ? 'passive' : 'timed'}` : `effect:${e.itemId ?? ''}:${e.id}`,
        { name: owner ?? e.name, kind: e.kind === 'concentration' ? 'concentration' : 'effect', statusId: null, level: null, duration: e.duration }, !!e.passive).sources.push(source)
      continue
    }
    for (const id of ids) {
      const r = row(`status:${id}`, { name: meta.get(id)?.name ?? e.name, kind: 'status', statusId: id, level: null, duration: null })
      r.duration ??= e.duration
      // 一条效果顺带的状态（昏迷带来倒地）：从这里只能看来源，要去掉得关那一条本身
      const from = meta.get(e.statusId ?? '')?.name ?? e.name
      r.sources.push(e.statusId && e.statusId !== id ? { ...source, label: from, dismiss: null, statusId: null, why: `来自${from}`, via: e.statusId } : source)
    }
  }
  const order = (r: ActiveRow): number => (r.kind === 'status' || r.kind === 'level' ? 0 : r.kind === 'concentration' ? 1 : r.passive ? 3 : 2)
  return [...rows.values()].sort((a, b) => order(a) - order(b))
}

/** 有没有能关的来源（没有的不画 ×）。 */
export const closable = (row: ActiveRow): boolean => row.sources.some((s) => !!s.dismiss)

/** 去掉一个来源要写什么。停用 = 只把那条效果关掉，装备原样。 */
function sourceEdits(source: StatusSource): SheetEdit[] {
  const at = source.itemId ? { itemId: source.itemId } : {}
  if (source.dismiss === 'status' && source.statusId) return [{ kind: 'status', statusId: source.statusId, active: false }]
  if (source.dismiss === 'level' && source.statusId) return [{ kind: 'set', path: levelPath(source.statusId)!, value: 0 }]
  if (source.dismiss === 'disable' && source.effectId) return [{ kind: 'effect', effectId: source.effectId, ...at, path: 'disabled', value: true }]
  if (source.dismiss === 'break' && source.effectId) return [{ kind: 'effectDelete', effectId: source.effectId, ...at }]
  return []
}
/** 点 ×（状态栏和添加窗口同一个）：能关的来源一次全关，一起写、一步撤销。 */
export const dismissEdits = (row: ActiveRow): SheetEdit[] => row.sources.flatMap(sourceEdits)
/** 关完之后这一项还在的话，因为谁。 */
export const remains = (row: ActiveRow): string => {
  const left = row.sources.filter((s) => !s.dismiss)
  return closable(row) && left.length ? `${row.name}还在，${left.map((s) => s.why ?? s.label).join('、')}` : ''
}

export const levelEdits = (statusId: string, value: number): SheetEdit[] => [{ kind: 'set', path: levelPath(statusId)!, value }]

/** 这个状态的那一行；有 = 现在生效（不管谁带来的）。 */
export const statusRow = (rows: readonly ActiveRow[], statusId: string): ActiveRow | null => rows.find((r) => r.statusId === statusId) ?? null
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

// ───── 名字 ─────
/** 带着库里叫法的状态登记：name = 显示名（库条目的，没有才用内核的），other = 搜索时也认的别名。 */
export interface NamedStatus extends StatusMeta { other: string[]; entry: LibStatus | null }
/** 页头、效果页、添加窗口、提示条都从这里取名字。 */
export function namedStatuses(statuses: readonly StatusMeta[], catalog: readonly LibStatus[]): NamedStatus[] {
  const by = new Map<string, LibStatus>()
  for (const e of catalog) { const s = officialOf(e, statuses); if (s && !by.has(s.id)) by.set(s.id, e) }
  return statuses.map((s) => { const e = by.get(s.id) ?? null; return { ...s, name: e?.name ?? s.name, other: [s.name, s.id, ...(e ? [e.english] : [])], entry: e } })
}

// ───── 效果页去重 ─────
/** 已经在「当前状态」里的那几条效果（手动开的官方状态、专注、系统自动算的、力竭），下面的表格不再列一行。 */
export function upstairs(sheet: StatusSheet): Set<string> {
  const ids = (sheet.shellRows?.effects ?? []).filter((e) => e.dismiss === 'status' || e.kind === 'concentration' || e.auto).map((e) => e.id)
  const worn = (sheet.effects ?? []).filter((e) => !e.from && e.statuses?.length === 1 && e.statuses[0] === 'exhaustion').map((e) => e.id)
  return new Set([...ids, ...worn])
}

// ───── 添加窗口的底栏 ─────
/** 选中一条以后底栏是哪一种（设计稿 §5.8 第 3 条的表）；界面只照着画。 */
export type PickerBar =
  | { kind: 'add' }
  | { kind: 'swap'; replaces: string[] }
  | { kind: 'manual'; row: ActiveRow | null }
  | { kind: 'brought' | 'mixed'; row: ActiveRow; from: string[]; keeps: string[] }
  | { kind: 'derived'; from: string; via: string }
  | { kind: 'auto'; why: string }
  | { kind: 'level'; level: number; max: number }
  | { kind: 'disabled' }
/** 选中的那一条：内核登记的状态给 statusId，其余（库里的疾病、自制状态）给 entry。 */
export interface PickerTarget { statusId: string | null; entry: LibStatus | null }
export function pickerBar(sheet: StatusSheet, rows: readonly ActiveRow[], statuses: readonly StatusMeta[], target: PickerTarget): PickerBar {
  const id = target.statusId
  if (!id) {
    const had = target.entry ? entryEffect(sheet, target.entry) : null
    if (!had) return { kind: 'add' }
    if (had.disabled) return { kind: 'disabled' }
    return { kind: 'manual', row: rows.find((r) => r.sources.some((s) => s.effectId === had.id)) ?? null }
  }
  const meta = statuses.find((s) => s.id === id)
  if (levelPath(id)) return { kind: 'level', level: levelOf(sheet, id), max: meta?.levels ?? 6 }
  const row = statusRow(rows, id)
  if (!row) {
    const replaces = meta?.group ? statuses.filter((s) => s.id !== id && s.group === meta.group && statusRow(rows, s.id)).map((s) => s.name) : []
    return replaces.length ? { kind: 'swap', replaces } : { kind: 'add' }
  }
  const open = row.sources.filter((s) => !!s.dismiss)
  if (!open.length) {
    const d = row.sources.find((s) => s.via)
    return d ? { kind: 'derived', from: d.label, via: d.via! } : { kind: 'auto', why: row.sources[0]!.why ?? row.sources[0]!.label }
  }
  const others = open.filter((s) => s.label !== MANUAL)
  if (!others.length) return { kind: 'manual', row }
  const unique = (list: string[]): string[] => [...new Set(list)]
  return { kind: others.length === open.length ? 'brought' : 'mixed', row, from: unique(open.map((s) => s.label)), keeps: unique(others.filter((s) => s.itemId).map((s) => s.label)) }
}
/** 列表行尾的小字。 */
export function pickerTag(bar: PickerBar): string {
  if (bar.kind === 'manual') return '已加上'
  if (bar.kind === 'brought' || bar.kind === 'mixed') return bar.from.join('、')
  if (bar.kind === 'derived') return `来自${bar.from}`
  if (bar.kind === 'auto') return bar.why
  if (bar.kind === 'level') return bar.level ? `${bar.level} 级` : ''
  return bar.kind === 'disabled' ? '已停用' : ''
}
