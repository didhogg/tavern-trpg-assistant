// 加物品窗口的筛选、排序、选项和条数（第 2 批 §5.1～5.4）：纯函数，输入库里的行和条件，输出行和选项，不碰 Vue。
// 只读作者条目里的字段：_textTypes（细分类组合）、rarity、_category、reqAttune、value、weight。
import type { PickItem } from '../libview/usePickList'

export type TriState = 'any' | 'include' | 'exclude'
export type PickSortKey = 'name' | 'type' | 'rarity' | 'value' | 'weight'
export interface PickFilters {
  kind: string
  subtype: string
  rarity: string
  magic: TriState
  attune: TriState
  sort: PickSortKey
  desc: boolean
}
export interface PickOption { value: string; label: string; count?: number }
export type KindOf = (item: PickItem) => string | null

export const DEFAULT_PICK_FILTERS: PickFilters = { kind: '', subtype: '', rarity: '', magic: 'any', attune: 'any', sort: 'name', desc: false }
export const PICK_SORTS: Array<{ value: PickSortKey; label: string }> = [
  { value: 'name', label: '按名称排' },
  { value: 'type', label: '按种类排' },
  { value: 'rarity', label: '按稀有度排' },
  { value: 'value', label: '按价值排' },
  { value: 'weight', label: '按重量排' },
]

const dataOf = (r: PickItem): Record<string, unknown> => (r.row.item && typeof r.row.item === 'object' ? (r.row.item as Record<string, unknown>) : {})
export const textTypesOf = (r: PickItem): string[] => {
  const raw = dataOf(r)._textTypes
  return Array.isArray(raw) ? raw.map(String).filter(Boolean) : []
}
export const subtypeText = (r: PickItem): string => textTypesOf(r).join('、')
/** 选中一项 = 物品的词包含这一项的全部词（“奇物”也能看到“奇物、法器”）。 */
export function subtypeMatches(r: PickItem, selected: string): boolean {
  if (!selected) return true
  const want = selected.split('、').map((x) => x.trim()).filter(Boolean)
  const have = new Set(textTypesOf(r))
  return want.every((w) => have.has(w))
}
/** 作者 Renderer.item.isMundane 的同一判断（render.js:13915）。 */
export function isMundane(r: PickItem): boolean {
  const it = dataOf(r)
  const rarity = String(it.rarity ?? '')
  const category = String(it._category ?? '')
  return rarity === 'none' || rarity === 'unknown' || rarity === '未知' || category === 'Basic' || category === '基础'
}
export const isMagic = (r: PickItem): boolean => !isMundane(r)
/** 需同调：reqAttune 有值就算，optional 也算。 */
export function needsAttune(r: PickItem): boolean {
  const v = dataOf(r).reqAttune
  if (typeof v === 'string') return v.trim() !== ''
  return v !== null && v !== undefined && v !== false && v !== ''
}

export interface RarityInfo { key: string; label: string; rank: number }
const normalizeKey = (s: string): string => s.trim().toLowerCase().replace(/[\s_-]+/g, '')
/** 数据里的稀有度 → 官方键、中文名和排序位置（官方六档顺序 → 不定 → 未知（魔法）→ 未知 → 无稀有度）。 */
export function rarityInfo(raw: unknown, rarityNames: Record<string, string>): RarityInfo {
  const text = raw === null || raw === undefined ? '' : String(raw).trim()
  const lower = text.toLowerCase()
  const official = Object.keys(rarityNames)
  const byNorm = new Map(official.map((k) => [normalizeKey(k), k]))
  const specialBefore = official.length
  if (!text || lower === 'none') return { key: 'none', label: '无稀有度', rank: specialBefore + 3 }
  if (lower === 'varies') return { key: 'varies', label: '不定', rank: specialBefore }
  if (lower === 'unknown (magic)' || lower === 'unknown(magic)' || text === '未知（魔法）' || text === '未知(魔法)') return { key: 'unknownMagic', label: '未知（魔法）', rank: specialBefore + 1 }
  if (lower === 'unknown' || text === '未知') return { key: 'unknown', label: '未知', rank: specialBefore + 2 }
  const own = byNorm.get(normalizeKey(text)) ?? official.find((k) => rarityNames[k] === text)
  if (own) return { key: own, label: rarityNames[own] ?? own, rank: official.indexOf(own) }
  return { key: `raw:${text}`, label: text, rank: specialBefore + 4 }
}
const rarityKeyOf = (r: PickItem, rarityNames: Record<string, string>): string => rarityInfo(dataOf(r).rarity, rarityNames).key

/** 细分类选项：这批行里实际存在的 _textTypes 组合，选一项能包含的词越多条数越多，按条数从多到少排。 */
export function pickSubtypeOptions(items: PickItem[]): PickOption[] {
  const combos = new Map<string, string>()
  for (const r of items) {
    const words = textTypesOf(r)
    if (!words.length) continue
    const value = words.join('、')
    if (!combos.has(value)) combos.set(value, value)
  }
  return [...combos.values()].map((value) => ({ value, label: value, count: items.filter((r) => subtypeMatches(r, value)).length }))
    .sort((a, b) => (b.count ?? 0) - (a.count ?? 0) || a.label.localeCompare(b.label, 'zh'))
}
/** 稀有度选项：只列当前这批行里实际存在的；显示名一样的并成一项，按官方顺序（特殊档按固定顺序）。 */
export function pickRarityOptions(items: PickItem[], rarityNames: Record<string, string>): PickOption[] {
  const groups = new Map<string, { value: string; label: string; count: number; rank: number }>()
  for (const r of items) {
    const info = rarityInfo(dataOf(r).rarity, rarityNames)
    const key = info.label
    const hit = groups.get(key)
    if (hit) hit.count++
    else groups.set(key, { value: info.key, label: info.label, count: 1, rank: info.rank })
  }
  return [...groups.values()].sort((a, b) => a.rank - b.rank || a.label.localeCompare(b.label, 'zh')).map(({ value, label, count }) => ({ value, label, count }))
}

/** 换大类 / 来源后校正：原来选的细分类 / 稀有度不在新选项里就回到「全部」。 */
export function reconcilePickFilters(filters: PickFilters, items: PickItem[], kindOf: KindOf, rarityNames: Record<string, string>): PickFilters {
  const base = filters.kind ? items.filter((r) => kindOf(r) === filters.kind) : items
  const subs = pickSubtypeOptions(base)
  const rarities = pickRarityOptions(base, rarityNames)
  const next = { ...filters }
  if (next.subtype && !subs.some((o) => o.value === next.subtype)) next.subtype = ''
  if (next.rarity && !rarities.some((o) => o.value === next.rarity)) next.rarity = ''
  return next
}

export function activeFilterCount(f: PickFilters): number {
  return Number(f.kind !== '') + Number(f.subtype !== '') + Number(f.rarity !== '') + Number(f.magic !== 'any') + Number(f.attune !== 'any')
}

const missing = (v: unknown): boolean => v === null || v === undefined || v === '' || (typeof v === 'number' && !Number.isFinite(v))
const numberOf = (v: unknown): number | null => {
  if (missing(v)) return null
  const n = Number(v)
  return Number.isFinite(n) ? n : null
}
const byName = (a: PickItem, b: PickItem): number => a.name.localeCompare(b.name, 'zh')

/** 排序（不筛）：名称 / 种类 / 稀有度 / 价值 / 重量；没标价、没写重量的升序降序都排最后；同分按名称。 */
export function sortPickItems(items: PickItem[], filters: PickFilters, rarityNames: Record<string, string>): PickItem[] {
  const sign = filters.desc ? -1 : 1
  const nameCmp = (a: PickItem, b: PickItem): number => byName(a, b)
  const numericCmp = (pick: (r: PickItem) => number | null) => (a: PickItem, b: PickItem): number => {
    const x = pick(a), y = pick(b)
    if (x === null && y === null) return byName(a, b)
    if (x === null) return 1
    if (y === null) return -1
    return (x - y) * sign || byName(a, b)
  }
  const textCmp = (pick: (r: PickItem) => string) => (a: PickItem, b: PickItem): number => {
    const d = pick(a).localeCompare(pick(b), 'zh')
    if (d === 0) return byName(a, b)
    return d * sign || byName(a, b)
  }
  const intCmp = (pick: (r: PickItem) => number) => (a: PickItem, b: PickItem): number => {
    const d = pick(a) - pick(b)
    if (d === 0) return byName(a, b)
    return d * sign || byName(a, b)
  }
  const cmp = filters.sort === 'type' ? textCmp(subtypeText)
    : filters.sort === 'rarity' ? intCmp((r) => rarityInfo(dataOf(r).rarity, rarityNames).rank)
      : filters.sort === 'value' ? numericCmp((r) => numberOf(dataOf(r).value))
        : filters.sort === 'weight' ? numericCmp((r) => numberOf(dataOf(r).weight))
          : nameCmp
  const out = [...items].sort(cmp)
  if (filters.sort === 'name' && filters.desc) out.reverse()
  return out
}

/** 筛选 + 排序：大类、细分类、稀有度、魔法、需同调都要满足；其余搜索与来源由 usePickList 先做。 */
export function applyPickFilters(items: PickItem[], filters: PickFilters, kindOf: KindOf, rarityNames: Record<string, string>): PickItem[] {
  const kept = items.filter((r) => {
    if (filters.kind && kindOf(r) !== filters.kind) return false
    if (filters.subtype && !subtypeMatches(r, filters.subtype)) return false
    if (filters.rarity && rarityKeyOf(r, rarityNames) !== filters.rarity) return false
    if (filters.magic === 'include' && !isMagic(r)) return false
    if (filters.magic === 'exclude' && isMagic(r)) return false
    if (filters.attune === 'include' && !needsAttune(r)) return false
    if (filters.attune === 'exclude' && needsAttune(r)) return false
    return true
  })
  return sortPickItems(kept, filters, rarityNames)
}

export type CoinNames = Partial<Record<'gp' | 'sp' | 'cp', string>>
/** 价格写法：能整除 100 写金，否则能整除 10 写银，否则写铜；币名用官方表；没标价 = —。 */
export function priceText(value: unknown, coins: CoinNames): string {
  const n = numberOf(value)
  if (n === null) return '—'
  const whole = Math.max(0, Math.trunc(n))
  if (whole % 100 === 0) return `${whole / 100} ${coins.gp ?? 'gp'}`
  if (whole % 10 === 0) return `${whole / 10} ${coins.sp ?? 'sp'}`
  return `${whole} ${coins.cp ?? 'cp'}`
}
export function weightText(value: unknown, unit: string): string {
  const n = numberOf(value)
  if (n === null) return '—'
  return `${Math.round(n * 100) / 100} ${unit}`.trim()
}
/** 每行右边跟着排序变：按价值显示价格，按重量显示重量，其余显示来源缩写；没有就 —。 */
export function rowSideText(r: PickItem, filters: PickFilters, labels: { coins: CoinNames; weightUnit: string }): string {
  if (filters.sort === 'value') return priceText(dataOf(r).value, labels.coins)
  if (filters.sort === 'weight') return weightText(dataOf(r).weight, labels.weightUnit)
  return r.row.source || '—'
}
/** 第二行小字：细分类；按稀有度排时是「细分类 · 稀有度」。 */
export function rowSubText(r: PickItem, filters: PickFilters, rarityNames: Record<string, string>): string {
  const base = subtypeText(r)
  if (filters.sort !== 'rarity') return base
  const rarity = rarityInfo(dataOf(r).rarity, rarityNames).label
  return base ? `${base} · ${rarity}` : rarity
}
