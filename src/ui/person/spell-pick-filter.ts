// 加法术窗口的筛选、行小字和“只看可学”认领（第 4 批 §3）：纯函数，输入库里的法术行和条件，输出行与选项，不碰 Vue。
// 条目形状照【库】里的法术原件：level / school（5etools 字母）/ time[{number,unit,condition?}] / duration[{concentration?}] / meta.ritual / ENG_name。
import type { PickOption, TriState } from './item-pick-filter'

/** 只用到库行上的来源、编号和条目原件（真实 PickItem 满足这个形状；测试也直接用这个形状）。 */
export interface SpellPickItem {
  row: { source?: string | null; item?: unknown; ref?: { set?: string; prop?: string; hash?: string } }
  name: string
}

export interface SpellPickFilters {
  /** '' = 全部；'0' = 戏法；'1'…'9' = 对应环阶。 */
  level: string
  school: string
  /** 施法时间键：`<数量>:<单位>`，例如 `1:action`、`10:minute`；condition 不参与选项。 */
  time: string
  concentration: TriState
  ritual: TriState
  /** 默认勾上：只列选中的职业现在这个等级能学的。 */
  learnOnly: boolean
  /** 归属的职业物品编号（兼职从别处进来可选；单职业 / 从卡点进来固定）。 */
  ownerId: string
}

export const DEFAULT_SPELL_PICK_FILTERS: SpellPickFilters = { level: '', school: '', time: '', concentration: 'any', ritual: 'any', learnOnly: true, ownerId: '' }

export type SpellPickMode = 'all' | 'cantrips' | 'known'

export interface SpellNames {
  levelNames?: Record<string, string>
  schoolNames?: Record<string, string>
  timeNames?: Record<string, string>
}

/** 5etools 学派字母 → dnd5e 名字表里的键（作者转换法术用的同一组登记，只做键名转接，选项并不写死）。 */
const SCHOOL_KEY: Record<string, string> = { A: 'abj', C: 'con', D: 'div', E: 'enc', V: 'evo', I: 'ill', N: 'nec', T: 'trs' }
const dataOf = (r: SpellPickItem): Record<string, unknown> => (r.row.item && typeof r.row.item === 'object' ? (r.row.item as Record<string, unknown>) : {})
const asArray = (v: unknown): unknown[] => Array.isArray(v) ? v : v && typeof v === 'object' ? [v] : []
const num = (v: unknown): number => { const n = Number(v); return Number.isFinite(n) ? n : 0 }

export const spellLevelOf = (item: Record<string, unknown>): number => Math.max(0, Math.trunc(num(item.level)))

/** 环阶选项从库里现有法术算出来；已学那次不要戏法，戏法那一次固定只有戏法。 */
export function spellLevelOptions(items: ReadonlyArray<SpellPickItem>, names: SpellNames = {}, mode: SpellPickMode = 'all'): PickOption[] {
  const levels = [...new Set(items.map((r) => spellLevelOf(dataOf(r))))]
    .filter((n) => mode === 'cantrips' ? n === 0 : mode === 'known' ? n > 0 : true)
    .sort((a, b) => a - b)
  return levels.map((n) => ({ value: String(n), label: spellLevelLabel(n, names) }))
}

export function spellLevelLabel(level: number, names: SpellNames = {}): string {
  return names.levelNames?.[String(level)] ?? (level === 0 ? '戏法' : `${level} 环`)
}

export function spellSchoolKey(item: Record<string, unknown>): string {
  const raw = String(item.school ?? '').trim()
  return SCHOOL_KEY[raw.toUpperCase()] ?? raw.toLowerCase()
}

export function spellSchoolLabel(item: Record<string, unknown>, names: SpellNames = {}): string {
  const key = spellSchoolKey(item)
  return names.schoolNames?.[key] ?? (String(item.school ?? '').trim() || '未知')
}

/** 学派选项：只列当前这批行里实际有的；按译名排。 */
export function spellSchoolOptions(items: ReadonlyArray<SpellPickItem>, names: SpellNames = {}): PickOption[] {
  const seen = new Map<string, string>()
  for (const r of items) {
    const it = dataOf(r), key = spellSchoolKey(it)
    if (!key || seen.has(key)) continue
    seen.set(key, spellSchoolLabel(it, names))
  }
  return [...seen].map(([value, label]) => ({ value, label })).sort((a, b) => a.label.localeCompare(b.label, 'zh'))
}

export function spellTimeKeys(item: Record<string, unknown>): string[] {
  const out: string[] = []
  for (const part of asArray(item.time)) {
    if (!part || typeof part !== 'object') continue
    const p = part as Record<string, unknown>
    const unit = String(p.unit ?? '').trim()
    if (!unit) continue
    const key = `${p.number == null || p.number === '' ? 1 : num(p.number)}:${unit}`
    if (!out.includes(key)) out.push(key)
  }
  return out
}

/** 施法时间显示：`1 动作` / `10 分钟`；名字取官方名字表（动作 / 附赠动作 / 反应 / 时间单位）。 */
export function spellTimeLabel(key: string, names: SpellNames = {}): string {
  const [n, unit] = key.split(':')
  const unitName = names.timeNames?.[unit] ?? unit
  return `${n} ${unitName}`.trim()
}

/** 施法时间选项：从库里现有法术的 time[].number/unit 算，忽略条件文字；按出现次数从多到少，同数按标签。 */
export function spellTimeOptions(items: ReadonlyArray<SpellPickItem>, names: SpellNames = {}): PickOption[] {
  const counts = new Map<string, number>()
  for (const r of items) for (const key of spellTimeKeys(dataOf(r))) counts.set(key, (counts.get(key) ?? 0) + 1)
  return [...counts].sort((a, b) => b[1] - a[1] || spellTimeLabel(a[0], names).localeCompare(spellTimeLabel(b[0], names), 'zh')).map(([key]) => ({ value: key, label: spellTimeLabel(key, names) }))
}

export const spellIsConcentration = (item: Record<string, unknown>): boolean => asArray(item.duration).some((d) => !!(d as { concentration?: unknown } | null)?.concentration)
export const spellIsRitual = (item: Record<string, unknown>): boolean => !!((item.meta as Record<string, unknown> | undefined)?.ritual)

/** 行右边小字：“1 环 塑能系”。 */
export function spellRowMeta(item: Record<string, unknown>, names: SpellNames = {}): string {
  return [spellLevelLabel(spellLevelOf(item), names), spellSchoolLabel(item, names)].filter(Boolean).join(' ')
}

/** 作者的法术编号：name|source 里的 name 按作者 UrlUtil.encodeForHash（toUrlified = encodeURIComponent(lower).lower）和来源拼。 */
export function spellAuthorHash(name: string, source: string): string {
  return `${source.toLowerCase()}|${encodeURIComponent(name.toLowerCase()).toLowerCase()}_${source.toLowerCase()}`
}

/**
 * 一条库里的法术能对上作者编号的几种写法（全小写 `来源|hash`）：
 * 中文库的行 ref.hash 是中文名算的；作者小窗给的是英文原件名算的。ENG_name 按作者同一条公式补出英文编号；
 * 自制 / 无英文名时 row.ref.hash 直接对上。和 `spellKey` 一样都用来源＋hash。
 */
export function spellRowAuthorKeys(row: SpellPickItem): string[] {
  const it = dataOf(row)
  const source = String(row.row?.source ?? it.source ?? '').trim().toLowerCase()
  if (!source) return []
  const out = new Set<string>()
  const refHash = String((row.row?.ref as { hash?: unknown } | undefined)?.hash ?? '').trim().toLowerCase()
  if (refHash) out.add(`${source}|${refHash}`)
  for (const raw of [it.ENG_name, it.name]) {
    if (typeof raw !== 'string' || !raw.trim()) continue
    out.add(spellAuthorHash(raw, source))
  }
  return [...out]
}

/** 只看可学实际筛不筛：只有作者清单交回了数组（不是 null = 不知道）且勾上才筛；不知道 / 正在算都返回 null（列全部，不出空表）。 */
export function spellLearnFilter(keys: readonly string[] | null | undefined, learnOnly: boolean): ReadonlySet<string> | null {
  return learnOnly && Array.isArray(keys) ? new Set(keys) : null
}

export interface SpellFilterContext {
  mode?: SpellPickMode
  /** 有值且 learnActive 时，只留这些作者编号上能对上的行。 */
  allowedKeys?: ReadonlySet<string> | null
  learnActive?: boolean
}

/** 筛选（不排序）：环阶、学派、施法时间、专注 / 仪式三态、“只看可学”；保持现有顺序。 */
export function applySpellFilters<T extends SpellPickItem>(items: ReadonlyArray<T>, filters: SpellPickFilters, ctx: SpellFilterContext = {}): T[] {
  const mode = ctx.mode ?? 'all'
  return items.filter((r) => {
    const it = dataOf(r), level = spellLevelOf(it)
    if (mode === 'cantrips' && level !== 0) return false
    if (mode === 'known' && level === 0) return false
    if (filters.level !== '' && level !== Number(filters.level)) return false
    if (filters.school && spellSchoolKey(it) !== filters.school) return false
    if (filters.time && !spellTimeKeys(it).includes(filters.time)) return false
    const conc = spellIsConcentration(it)
    if (filters.concentration === 'include' && !conc) return false
    if (filters.concentration === 'exclude' && conc) return false
    const ritual = spellIsRitual(it)
    if (filters.ritual === 'include' && !ritual) return false
    if (filters.ritual === 'exclude' && ritual) return false
    if (ctx.learnActive && ctx.allowedKeys) {
      const keys = spellRowAuthorKeys(r)
      if (!keys.some((k) => ctx.allowedKeys!.has(k))) return false
    }
    return true
  })
}

/** 窄屏 [筛选 N] 的数：环阶、学派、施法时间、专注、仪式；只看可学另算不在这里（它是独立的勾选）。 */
export function activeSpellFilterCount(f: SpellPickFilters, levelLocked = false): number {
  return Number(f.level !== '' && !levelLocked) + Number(f.school !== '') + Number(f.time !== '') + Number(f.concentration !== 'any') + Number(f.ritual !== 'any')
}

/** 空列表的“正在用的条件”。 */
export function spellFilterConditions(f: SpellPickFilters, names: SpellNames = {}): string[] {
  const out: string[] = []
  if (f.level !== '') out.push(`环阶「${spellLevelLabel(Number(f.level), names)}」`)
  if (f.school) out.push(`学派「${names.schoolNames?.[f.school] ?? f.school}」`)
  if (f.time) out.push(`施法时间「${spellTimeLabel(f.time, names)}」`)
  if (f.concentration !== 'any') out.push(f.concentration === 'include' ? '只看专注' : '排除专注')
  if (f.ritual !== 'any') out.push(f.ritual === 'include' ? '只看仪式' : '排除仪式')
  return out
}

/** 清空筛选：清掉环阶（戏法固定时保留 0）、学派、施法时间、专注、仪式；不动“只看可学”和归属，也不动卡点进来的模式。 */
export function clearSpellFilters(f: SpellPickFilters, mode: SpellPickMode = 'all'): SpellPickFilters {
  return { ...f, level: mode === 'cantrips' ? '0' : '', school: '', time: '', concentration: 'any', ritual: 'any' }
}

/** 标题里的“还能学 N 个”：超了写 0，不满不挡。 */
export const spellRemaining = (count: number, max: number): number => Math.max(0, Math.trunc(num(max)) - Math.trunc(num(count)))

/** 行右边小字：一直写环阶和学派。 */
export const spellRowSide = (r: SpellPickItem, names: SpellNames = {}): string => spellRowMeta(dataOf(r), names)
