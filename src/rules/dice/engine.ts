import { DiceRoll, Modifiers, NumberGenerator, Parser } from '@dice-roller/rpg-dice-roller'
import type { DiceGroup, SimpleBuilder } from './builder'

export interface FreeDieChip {
  sides: number
  value: number
  oldValue?: number
  display: string
  dim: boolean
  exploded: boolean
  rerolled: boolean
  success: boolean
  failure: boolean
  crit: boolean
  fumble: boolean
  special?: 'coin' | 'fate'
}

export interface FreeRollResult {
  expression: string
  normalized: string
  inlineNote: string
  total: number
  dice: FreeDieChip[]
  detail: string
  primaryRaw: number | null
  primarySides: number | null
  isSuccessPool: boolean
  successCount: number
  failureCount: number
  natural?: 20 | 1
}

export interface FreeRollOptions {
  explodeCap?: number
  rerollCap?: number
  points?: number[] | null
  pointQueue?: number[] | null
}

export interface NormalizedFormula {
  normalized: string
  inlineNote: string
  coinTerms: boolean
  explodeCapOverride?: number
}

const DIE_TERM_RE = /(\b\d*d(?:\d+|f(?:\.\d+)?|c))([^+\-*/(),\s{}[\]#]*)/gi

function rewriteModifierSuffix(
  dieHead: string,
  suffix: string,
  state: { coinTerms: boolean; explodeCapOverride?: number },
): string {
  let head = dieHead
  if (/d\d*f(\.\d+)?$/i.test(head) || /^\d*df/i.test(head)) {
    head = head.replace(/f/gi, 'F')
  } else if (/^\d*dc$/i.test(head)) {
    head = head.replace(/dc$/i, 'd2')
    state.coinTerms = true
  } else if (/^\d*d2$/i.test(head)) {
    state.coinTerms = true
  }

  let s = suffix
  if (!s) return head
  // 兼容 FVTT 炸骰写法：xo -> ! (cap 1), xN -> ! (cap N), x -> !
  s = s.replace(/xo([<>=!]+\d+)?/gi, (_m, cmp) => {
    state.explodeCapOverride = 1
    return `!${cmp ?? ''}`
  })
  s = s.replace(/x(\d+)([<>=!]+\d+)?/gi, (_m, cap, cmp) => {
    state.explodeCapOverride = Math.max(1, Math.min(100, Number(cap)))
    return `!${cmp ?? ''}`
  })
  s = s.replace(/x([<>=!]+\d+)?/gi, (_m, cmp) => `!${cmp ?? ''}`)
  s = s.replace(/!o([<>=!]+\d+)?/gi, (_m, cmp) => {
    state.explodeCapOverride = 1
    return `!${cmp ?? ''}`
  })

  // 兼容 FVTT 重骰：rr -> r (持续), ro -> ro (一次), 单独 r1 / r<3 -> ro=1 / ro<3
  s = s.replace(/rr([<>=!]+)?(\d+)/gi, (_m, op, n) => `r${op || '='}${n}`)
  s = s.replace(/ro([<>=!]+)?(\d+)/gi, (_m, op, n) => `ro${op || '='}${n}`)
  s = s.replace(/(?<![ro])r([<>=!]+)?(\d+)/gi, (_m, op, n) => `ro${op || '='}${n}`)

  // 兼容 FVTT 成功数/大失败：cs>=8 -> >=8, cs8 -> =8, df=1 / f1 -> f=1
  s = s.replace(/cs([<>=!]+)?(\d+)/gi, (_m, op, n) => `${op || '='}${n}`)
  s = s.replace(/(?:df|f)([<>=!]+)?(\d+)/gi, (_m, op, n) => `f${op || '='}${n}`)

  // 兼容 FVTT 简写 k3 -> kh3
  s = s.replace(/(?<![a-z])k(?![hl])(\d*)/gi, (_m, n) => `kh${n}`)
  return `${head}${s}`
}

export function normalizeFreeFormula(raw: string): NormalizedFormula {
  let clean = ''
  let inlineNote = ''
  let inBracket = false
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i]
    if (ch === '[') inBracket = true
    else if (ch === ']') inBracket = false
    else if (ch === '#' && !inBracket) {
      inlineNote = raw.slice(i + 1).trim()
      break
    }
    clean += ch
  }
  const segments = clean.split(/(\[[^\]]*\])/)
  const state: { coinTerms: boolean; explodeCapOverride?: number } = { coinTerms: false }
  const out = segments
    .map((seg) => (seg.startsWith('[') ? seg : seg.replace(DIE_TERM_RE, (_m, d: string, suf: string) => rewriteModifierSuffix(d, suf, state))))
    .join('')
    .trim()
  return { normalized: out, inlineNote, coinTerms: state.coinTerms, explodeCapOverride: state.explodeCapOverride }
}

export type ParsedFormulaInfo =
  | {
      ok: true
      normalized: string
      inlineNote: string
      simple: SimpleBuilder | null
      primarySides: number | null
      diceCount: number
      isCoin: boolean
      isFate: boolean
    }
  | { ok: false; error: string }

interface ParsedDieToken {
  type?: string
  name?: string
  qty?: number
  sides?: number
  modifiers?: Map<string, unknown>
}

const isDieObj = (tk: unknown): tk is ParsedDieToken =>
  !!tk && typeof tk === 'object' && typeof (tk as ParsedDieToken).qty === 'number' && 'sides' in tk

function collectAstInfo(tokens: unknown[]): {
  primarySides: number | null
  diceCount: number
  isFate: boolean
  isCoin: boolean
  simple: SimpleBuilder | null
} {
  let primarySides: number | null = null
  let diceCount = 0
  let isFate = false
  let isCoin = false
  let hasMods = false
  let canSimple = true
  const groups: DiceGroup[] = []
  let mod = 0
  let sign: 1 | -1 = 1

  for (const tk of tokens) {
    if (tk === '+') { sign = 1; continue }
    if (tk === '-') { sign = -1; continue }
    if (typeof tk === 'number') {
      mod += sign * tk
      sign = 1
      continue
    }
    if (isDieObj(tk)) {
      const qty = Number(tk.qty)
      diceCount += qty
      const modSize = tk.modifiers instanceof Map ? tk.modifiers.size : 0
      if (modSize > 0) hasMods = true
      if (tk.name === 'fudge') {
        isFate = true
        canSimple = false
        if (primarySides === null) primarySides = 6
      } else if (typeof tk.sides === 'number') {
        if (primarySides === null) primarySides = tk.sides
        if (tk.sides === 2) isCoin = true
        if (modSize === 0) groups.push({ count: qty, sides: tk.sides, sign })
      }
      sign = 1
      continue
    }
    if (tk && typeof tk === 'object' && Array.isArray((tk as { expressions?: unknown[][] }).expressions)) {
      canSimple = false
      for (const sub of (tk as { expressions: unknown[][] }).expressions) {
        const subInfo = collectAstInfo(sub)
        diceCount += subInfo.diceCount
        if (primarySides === null) primarySides = subInfo.primarySides
        if (subInfo.isFate) isFate = true
        if (subInfo.isCoin) isCoin = true
      }
      continue
    }
    canSimple = false
  }
  return {
    primarySides,
    diceCount,
    isFate,
    isCoin: isCoin && diceCount === 1 && primarySides === 2,
    simple: canSimple && !hasMods ? { dice: groups, mod } : null,
  }
}

export function parseFreeFormula(raw: string): ParsedFormulaInfo {
  if (!raw.trim()) {
    return { ok: true, normalized: '', inlineNote: '', simple: { dice: [], mod: 0 }, primarySides: null, diceCount: 0, isCoin: false, isFate: false }
  }
  const { normalized, inlineNote, coinTerms } = normalizeFreeFormula(raw)
  if (!normalized) {
    return { ok: true, normalized: '', inlineNote, simple: { dice: [], mod: 0 }, primarySides: null, diceCount: 0, isCoin: false, isFate: false }
  }
  try {
    const parsed = Parser.parse(normalized) as unknown[]
    const info = collectAstInfo(parsed)
    return {
      ok: true,
      normalized,
      inlineNote,
      simple: info.simple,
      primarySides: info.primarySides,
      diceCount: info.diceCount,
      isCoin: info.isCoin || (coinTerms && info.diceCount === 1),
      isFate: info.isFate,
    }
  } catch (err) {
    return { ok: false, error: `骰式看不懂：${err instanceof Error ? err.message : String(err)}` }
  }
}

interface RollNode {
  rolls?: Array<{
    initialValue: number
    value: number
    useInTotal: boolean
    modifierFlags: string
    modifiers: Set<string>
  }>
  results?: RollNode[]
  type?: string
}

function collectChips(
  node: unknown,
  sideHint: { list: number[]; index: number; isFate: boolean; isCoin: boolean },
  out: FreeDieChip[],
  counters: { success: number; failure: number; primaryRaw: number | null },
): void {
  if (!node || typeof node !== 'object') return
  const n = node as RollNode
  if (Array.isArray(n.results)) {
    n.results.forEach((child) => collectChips(child, sideHint, out, counters))
    return
  }
  if (!Array.isArray(n.rolls)) return
  const sides = sideHint.list[sideHint.index++] ?? 6
  const special: FreeDieChip['special'] = sideHint.isFate ? 'fate' : sideHint.isCoin && sides === 2 ? 'coin' : undefined
  for (const r of n.rolls) {
    const mods = r.modifiers instanceof Set ? r.modifiers : new Set<string>()
    const dim = !r.useInTotal
    const exploded = mods.has('explode')
    const rerolled = mods.has('re-roll') || mods.has('re-roll-once')
    const success = mods.has('target-success')
    const failure = mods.has('target-failure')
    const crit = mods.has('critical-success') || (!dim && sides === 20 && r.value === 20)
    const fumble = mods.has('critical-failure') || (!dim && sides === 20 && r.value === 1)
    if (success) counters.success++
    if (failure) counters.failure++
    if (!dim && counters.primaryRaw === null) counters.primaryRaw = r.value
    const display = special === 'fate'
      ? (r.value > 0 ? '+' : r.value < 0 ? '−' : '□')
      : special === 'coin'
        ? (r.value >= 2 ? '正' : '反')
        : String(r.value)
    out.push({
      sides,
      value: r.value,
      ...(rerolled && r.initialValue !== r.value ? { oldValue: r.initialValue } : {}),
      display,
      dim,
      exploded,
      rerolled,
      success,
      failure,
      crit,
      fumble,
      ...(special ? { special } : {}),
    })
  }
}

export function evalFreeRoll(raw: string, opts: FreeRollOptions = {}): FreeRollResult {
  const norm = normalizeFreeFormula(raw)
  if (!norm.normalized) throw new Error('请先选择或输入骰式')

  const parsed = Parser.parse(norm.normalized) as unknown[]
  const sideList: number[] = []
  const scanTerms = (list: unknown[]): void => {
    for (const item of list) {
      if (isDieObj(item)) {
        sideList.push(item.name === 'fudge' ? 6 : Number(item.sides || 6))
      } else if (item && typeof item === 'object' && Array.isArray((item as { expressions?: unknown[][] }).expressions)) {
        (item as { expressions: unknown[][] }).expressions.forEach((sub) => scanTerms(sub))
      }
    }
  }
  scanTerms(parsed)
  const ast = collectAstInfo(parsed)
  if (ast.diceCount <= 0) throw new Error('骰式里需要至少包含一颗骰子')

  const expCap = Math.max(1, Math.min(100, norm.explodeCapOverride ?? opts.explodeCap ?? 20))
  const rrCap = Math.max(1, Math.min(50, opts.rerollCap ?? 10))
  const gen = NumberGenerator.generator
  const origInt = gen.integer.bind(gen)
  const queue = opts.pointQueue ?? (opts.points ? [...opts.points] : null)

  Object.defineProperty(Modifiers.ExplodeModifier.prototype, 'maxIterations', { get: () => expCap, configurable: true })
  Object.defineProperty(Modifiers.ReRollModifier.prototype, 'maxIterations', { get: () => rrCap, configurable: true })
  gen.integer = (min: number, max: number) => {
    if (queue && queue.length) {
      const next = queue.shift()!
      return Math.min(max, Math.max(min, next))
    }
    return origInt(min, max)
  }

  let rolled: DiceRoll
  try {
    rolled = new DiceRoll(norm.normalized)
  } finally {
    gen.integer = origInt
    delete (Modifiers.ExplodeModifier.prototype as { maxIterations?: number }).maxIterations
    delete (Modifiers.ReRollModifier.prototype as { maxIterations?: number }).maxIterations
  }

  const chips: FreeDieChip[] = []
  const counters = { success: 0, failure: 0, primaryRaw: null as number | null }
  const sideHint = { list: sideList, index: 0, isFate: ast.isFate, isCoin: norm.coinTerms || ast.isCoin }
  rolled.rolls.forEach((node) => collectChips(node, sideHint, chips, counters))

  const detail = rolled.output.includes(':') ? rolled.output.split(':').slice(1).join(':').split('=')[0].trim() : rolled.output
  const hasSuccessMod = parsed.some(
    (tk) => isDieObj(tk) && tk.modifiers instanceof Map && tk.modifiers.has('target'),
  )
  const natural = ast.primarySides === 20 && counters.primaryRaw === 20
    ? 20
    : ast.primarySides === 20 && counters.primaryRaw === 1
      ? 1
      : undefined

  return {
    expression: raw.replace(/\s*#.*$/, '').replace(/\s+/g, ''),
    normalized: norm.normalized,
    inlineNote: norm.inlineNote,
    total: rolled.total,
    dice: chips,
    detail,
    primaryRaw: counters.primaryRaw,
    primarySides: ast.primarySides,
    isSuccessPool: hasSuccessMod,
    successCount: counters.success,
    failureCount: counters.failure,
    ...(natural ? { natural } : {}),
  }
}
