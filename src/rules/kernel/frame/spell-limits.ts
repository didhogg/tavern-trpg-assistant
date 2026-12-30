/* eslint-disable @typescript-eslint/no-explicit-any -- 法术物品原样字段（同人物物品数据） */
// 法术位上限 / 剩余的纯换算与职业法术计数（第 3 批 §3 / §5）：不碰文档、不写存档，界面和后端共用。
export interface SlotChange { override: number | null; value: number }
export interface SpellLimit { count: number; max: number; default: number | null; manual: number | null; over: number }

const whole = (n: unknown): number | null => {
  const v = typeof n === 'number' ? n : Number.NaN
  return Number.isFinite(v) && Number.isInteger(v) && v >= 0 ? v : null
}
/** 存进手动值的数：只认 0 以上整数；空、负数、小数、字符串都不算手动值。 */
export const manualCount = (n: unknown): number | null => whole(n)
/** 原地输入框交来的字：只收 0 以上整数字；其他一律退回原值。 */
export function parseCountInput(raw: string, current: number): number {
  const t = raw.trim()
  if (!/^\d+$/.test(t)) return current
  const n = Number(t)
  return Number.isSafeInteger(n) ? n : current
}
/** 旧上限 / 旧剩余 → 新上限对应的剩余：已用 = 旧上限 − 旧剩余（剩余先夹到旧上限内），新剩余 = 新上限 − 已用，最少 0。 */
export function slotRemainingAfterMax(oldMax: number, oldValue: number, newMax: number): number {
  const from = Math.max(0, Math.trunc(Number.isFinite(oldMax) ? oldMax : 0))
  const to = Math.max(0, Math.trunc(Number.isFinite(newMax) ? newMax : 0))
  const value = Math.min(Math.max(0, Math.trunc(Number.isFinite(oldValue) ? oldValue : 0)), from)
  return Math.max(0, to - (from - value))
}
/** 改上限：和默认一样就写 null（用回默认）；上限和剩余一起算。 */
export function slotMaxChange(defaultMax: number, oldMax: number, oldValue: number, newMax: number): SlotChange {
  const def = Math.max(0, Math.trunc(defaultMax)), next = Math.max(0, Math.trunc(newMax))
  return {
    override: next === def ? null : next,
    value: slotRemainingAfterMax(oldMax, oldValue, next),
  }
}
/** 勾选框切换：勾上（默认 > 0 用回默认，默认 0 给 1 个）；去掉勾（默认 > 0 写 0，默认 0 写 null）。 */
export function slotCheckChange(defaultMax: number, oldMax: number, oldValue: number, on: boolean): SlotChange {
  const def = Math.max(0, Math.trunc(defaultMax))
  if (on) return def > 0
    ? { override: null, value: slotRemainingAfterMax(oldMax, oldValue, def) }
    : { override: 1, value: 1 }
  return def > 0 ? { override: 0, value: 0 } : { override: null, value: 0 }
}
/** 用回默认（单环 ↺）：override 写 null，剩余按默认上限和旧已用算。 */
export function slotResetChange(defaultMax: number, oldMax: number, oldValue: number): SlotChange {
  const def = Math.max(0, Math.trunc(defaultMax))
  return { override: null, value: slotRemainingAfterMax(oldMax, oldValue, def) }
}
/** 改剩余：只夹在 0～上限内，不算手动。 */
export const slotValueChange = (max: number, next: number): number => Math.min(Math.max(0, Math.trunc(Number.isFinite(next) ? next : 0)), Math.max(0, Math.trunc(max)))
export interface SpellCountItem { flags?: any; system?: any; type?: string }
/** 按来源职业算它现在有几个戏法 / 已会法术：物品附带、白送的编号不算；没写来源只在唯一施法职业时算。 */
export function countClassSpells(items: SpellCountItem[], sourceKeys: string[], includeUnattributed: boolean, grantedKeys: ReadonlySet<string>): { cantrips: number; known: number } {
  const keys = new Set(sourceKeys), free = new Set(grantedKeys)
  const from = (i: SpellCountItem): string => String(i?.system?.sourceItem ?? '')
  // 白送的每个只免一次：先认没写来源的（作者加白送法术时不写来源），自己又选了一个同样的照算
  const list = [...(items ?? [])].sort((a, b) => Number(!!from(a)) - Number(!!from(b)))
  let cantrips = 0, known = 0
  for (const item of list) {
    if (item?.type !== 'spell') continue
    const source = from(item)
    if (!source) { if (!includeUnattributed) continue }
    else if (!keys.has(source)) continue
    if (item.system?.linkedActivity) continue
    const f = item.flags?.plutonium
    if (f?.source && f?.hash && free.delete(`${String(f.source).toLowerCase()}|${String(f.hash).toLowerCase()}`)) continue
    const level = Number(item.system?.level ?? 0)
    if (level === 0) cantrips++; else if (level > 0) known++
  }
  return { cantrips, known }
}


/** 作者 additionalSpells 交给 getFlatData 的一条「自己挑」项（真实数据里是 type=choose；chooseFrom 一类目前资料里没出现，遇到当对不上不猜）。 */
export interface SpellChooseGrant {
  type?: string
  filterExpression?: string
  requiredLevel?: number
  requiredCasterLevel?: number
  isExpanded?: boolean
}
export interface SpellChooseCandidate {
  id: string
  /** flags.plutonium 的 source|hash（和 countClassSpells 免白送同一个键）。 */
  key: string
  level: number
  source?: string
  /** 法术的职业列表（资料里给得出才传；缺了 class= 条件就不硬猜）。 */
  classes?: ReadonlyArray<string>
}
export interface SpellGrantRow { cls?: string; sub?: string; items?: ReadonlyArray<unknown> }

interface ParsedFilter {
  levels?: Set<number>
  sources?: string[]
  notSources?: string[]
  classes?: string[]
  notClasses?: string[]
}
function tokenList(raw: string): string[] {
  return raw.split(/[;,]/).map((x) => x.trim()).filter(Boolean)
}
/** 作者筛选式（level=0;1;2;3、class=Wizard、source=EGW|!XGE 这类）：只认资料里真出现且能从人物法术判断的键；看不懂返回 null。 */
function parseChooseFilter(expr: string): ParsedFilter | null {
  const out: ParsedFilter = {}
  for (const clause of expr.split('|').map((x) => x.trim()).filter(Boolean)) {
    const eq = clause.indexOf('=')
    if (eq < 0) return null
    const key = clause.slice(0, eq).trim().toLowerCase()
    const vals = tokenList(clause.slice(eq + 1))
    if (key === 'level') {
      const levels = new Set<number>()
      for (const tok of vals) {
        if (tok.startsWith('!')) return null
        const n = Number(tok)
        if (!Number.isFinite(n) || !Number.isInteger(n) || n < 0 || n > 9) return null
        levels.add(n)
      }
      if (levels.size) out.levels = levels
    } else if (key === 'source') {
      const pos: string[] = [], neg: string[] = []
      for (const tok of vals) {
        const negated = tok.startsWith('!')
        const v = (negated ? tok.slice(1) : tok).trim().toLowerCase()
        if (!v) return null
        ;(negated ? neg : pos).push(v)
      }
      if (pos.length) out.sources = pos
      if (neg.length) out.notSources = neg
    } else if (key === 'class') {
      const pos: string[] = [], neg: string[] = []
      for (const tok of vals) {
        const negated = tok.startsWith('!')
        const v = (negated ? tok.slice(1) : tok).trim().toLowerCase()
        if (!v) return null
        ;(negated ? neg : pos).push(v)
      }
      if (pos.length) out.classes = pos
      if (neg.length) out.notClasses = neg
    } else return null
  }
  return out
}
function matchesChooseFilter(c: SpellChooseCandidate, f: ParsedFilter): boolean {
  if (f.levels && !f.levels.has(Number(c.level))) return false
  const src = String(c.source ?? '').toLowerCase()
  if (f.sources && !f.sources.includes(src)) return false
  if (f.notSources && f.notSources.includes(src)) return false
  if (f.classes || f.notClasses) {
    const classes = (c.classes ?? []).map((x) => String(x).toLowerCase())
    if (!classes.length) return false
    if (f.classes && !f.classes.some((x) => classes.includes(x))) return false
    if (f.notClasses && f.notClasses.some((x) => classes.includes(x))) return false
  }
  return true
}

/**
 * 第 5 批顺手修：additionalSpells 里「自己挑 N 个」的法术不算进已学 / 已会。
 * 只在这职业名下、已经到等级、符合作者条件的现有法术里，最多免 N 条；优先免 flags['tavern-trpg'].grants 带 sub 记录的那几条。
 * 条件看不懂 / 资料给不出（如 class= 而候选没有职业列表）就跳过，不猜；白送（type=spell）另有 grantedSpellKeys 管，这里不重复免。
 */
export function chooseGrantedSpellKeys(
  flats: ReadonlyArray<SpellChooseGrant>,
  candidates: ReadonlyArray<SpellChooseCandidate>,
  opts: { level: number; fixed?: ReadonlySet<string>; classIdentifier?: string; subclassIdentifier?: string; grants?: ReadonlyArray<SpellGrantRow> },
): Set<string> {
  const out = new Set<string>()
  const rows = opts.grants ?? []
  const isSubRow = (r: SpellGrantRow): boolean => {
    if (!r?.sub) return false
    if (opts.classIdentifier && r.cls && r.cls !== opts.classIdentifier) return false
    return true
  }
  const exact = new Set<string>()
  const anySub = new Set<string>()
  for (const r of rows) {
    if (!isSubRow(r)) continue
    for (const id of r.items ?? []) {
      const sid = String(id)
      anySub.add(sid)
      if (!opts.subclassIdentifier || !r.sub || r.sub === opts.subclassIdentifier) exact.add(sid)
    }
  }
  const used = new Set<string>()
  const fixed = opts.fixed ?? new Set<string>()
  const slots: ParsedFilter[] = []
  for (const f of flats ?? []) {
    if (!f || f.isExpanded) continue
    const need = f.requiredLevel ?? f.requiredCasterLevel
    if (need != null && Number(need) > opts.level) continue
    if (f.type !== 'choose') continue
    const parsed = parseChooseFilter(String(f.filterExpression ?? ''))
    if (!parsed) continue
    slots.push(parsed)
  }
  if (!slots.length) return out
  const pool = (candidates ?? [])
    .filter((c) => c && c.key && !fixed.has(c.key))
    .map((c, i) => ({ c, i, rank: exact.has(c.id) ? 0 : anySub.has(c.id) ? 1 : 2 }))
    .sort((a, b) => a.rank - b.rank || a.i - b.i)
  for (const slot of slots) {
    const hit = pool.find(({ c }) => !!c.key && !used.has(c.id) && !out.has(c.key) && matchesChooseFilter(c, slot))
    if (!hit) continue
    used.add(hit.c.id)
    out.add(hit.c.key)
  }
  return out
}

/* ---- 第 5 次返修：法术位按官方表补齐 / 一键填入 / 戏法与契约勾选（纯函数，不写文档） ---- */
export interface SlotLike { key: string; level: number | null; pact?: boolean; defaultMax: number; max: number; value: number; override: number | null }
export interface SlotChangeEntry { key: string; change: SlotChange }

/** 全施法者表里第一次拿到 N 环的那一行（表来自 CONFIG.DND5E.spellcasting.spell.table，不写死）。 */
export function fullCasterUnlockRow(table: ReadonlyArray<ReadonlyArray<number>>, level: number): number[] | null {
  const col = Math.trunc(level) - 1
  if (col < 0 || !Array.isArray(table)) return null
  for (const row of table) {
    if (Array.isArray(row) && Number(row[col] ?? 0) > 0) return row.map((n) => Math.max(0, Math.trunc(Number(n) || 0)))
  }
  return null
}

/** 勾第 N 环：只补 1～N 里现在上限为 0 的环；自动值 >0 用回自动值，自动值 0 用解锁 N 环那一行表的数，剩余给满。已有的环一个字不动。 */
export function slotHighCheckChanges(slots: ReadonlyArray<SlotLike>, level: number, table: ReadonlyArray<ReadonlyArray<number>>): SlotChangeEntry[] {
  const n = Math.trunc(level)
  const row = fullCasterUnlockRow(table, n)
  const out: SlotChangeEntry[] = []
  for (const slot of slots) {
    if (slot.pact || slot.level == null || slot.level < 1 || slot.level > n) continue
    if (slot.max > 0) continue
    const def = Math.max(0, Math.trunc(slot.defaultMax))
    const next = def > 0 ? def : Math.max(0, Math.trunc(Number(row?.[slot.level - 1] ?? 0)))
    if (next <= 0) continue
    out.push({ key: slot.key, change: { override: next === def ? null : next, value: next } })
  }
  return out
}

/** 按全施法者等级填入：1～9 环一次算；和自动值一样写 null，表里没有写 0（自动本来就是 0 也写 null）；已用掉的个数保留。 */
export function slotFillCasterChanges(slots: ReadonlyArray<SlotLike>, casterLevel: number, table: ReadonlyArray<ReadonlyArray<number>>): SlotChangeEntry[] {
  const lv = Math.min(20, Math.max(1, Math.trunc(casterLevel)))
  const row = Array.isArray(table) ? (table[lv - 1] ?? []) : []
  const out: SlotChangeEntry[] = []
  for (const slot of slots) {
    if (slot.pact || slot.level == null || slot.level < 1 || slot.level > 9) continue
    const def = Math.max(0, Math.trunc(slot.defaultMax))
    const want = Math.max(0, Math.trunc(Number(row[slot.level - 1] ?? 0)))
    const override = want === def ? null : want
    const value = slotRemainingAfterMax(slot.max, slot.value, want)
    if (override === slot.override && value === slot.value) continue
    out.push({ key: slot.key, change: { override, value } })
  }
  return out
}

/** 戏法 / 契约勾选的手动值：有自动值（>0）勾上写 null、去掉写 0；没有自动值勾上写 fallback、去掉写 null。 */
export function checkLimitValue(defaultMax: number | null | undefined, on: boolean, fallback: number): number | null {
  const hasAuto = defaultMax != null && Number.isFinite(Number(defaultMax)) && Number(defaultMax) > 0
  if (on) return hasAuto ? null : fallback
  return hasAuto ? 0 : null
}

/** 有默认值也可能没有（戏法 / 已学）：照样交回一行（默认没有时 max=0），界面手动模式要能勾。 */
export function spellLimitRow(count: number, def: number | null, manual: number | null): SpellLimit {
  const max = manual ?? def ?? 0
  const n = Math.max(0, Math.trunc(Number.isFinite(count) ? count : 0)), m = Math.max(0, Math.trunc(max))
  return { count: n, max: m, default: def == null ? null : Math.max(0, Math.trunc(def)), manual, over: Math.max(0, n - m) }
}
