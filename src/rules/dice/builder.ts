import { ADVANCED_MODS, type AdvancedModId, type KeepMode } from './presets'

/** 快捷多面骰面板的 9 颗常用骰（含 d2 硬币与 d3）。 */
export const DICE_FACES = [2, 3, 4, 6, 8, 10, 12, 20, 100] as const
export const MAX_DICE_COUNT = 100

export interface DiceGroup { count: number; sides: number; sign: 1 | -1 }
export interface SimpleBuilder { dice: DiceGroup[]; mod: number }

export const EMPTY_BUILDER: SimpleBuilder = { dice: [], mod: 0 }

export function mergeGroups(groups: DiceGroup[], mod: number): SimpleBuilder {
  const dice: DiceGroup[] = []
  for (const g of groups) {
    const same = dice.find((d) => d.sides === g.sides && d.sign === g.sign)
    if (same) same.count += g.count
    else dice.push({ ...g })
  }
  return { dice, mod }
}

const ordered = (b: SimpleBuilder): DiceGroup[] => [...b.dice].sort((x, y) => (y.sign - x.sign) || x.sides - y.sides)

export function builderText(b: SimpleBuilder): string {
  const parts = ordered(b).map((d, i) => `${i === 0 ? (d.sign === -1 ? '-' : '') : d.sign === -1 ? '- ' : '+ '}${d.count}d${d.sides}`)
  let text = parts.join(' ')
  if (b.mod) text += `${text ? ' ' : ''}${b.mod > 0 ? (text ? '+ ' : '+') : '- '}${Math.abs(b.mod)}`
  return text
}

export function addDie(b: SimpleBuilder, sides: number): SimpleBuilder {
  const dice = b.dice.map((d) => ({ ...d }))
  const same = dice.find((d) => d.sides === sides && d.sign === 1)
  if (same) same.count = Math.min(MAX_DICE_COUNT, same.count + 1)
  else dice.push({ count: 1, sides, sign: 1 })
  return { ...b, dice }
}

/** 最少、平均、最多。 */
export function builderRange(b: SimpleBuilder): { min: number; avg: number; max: number } {
  const sum = (f: (d: DiceGroup) => number): number => b.dice.reduce((n, d) => n + d.sign * d.count * f(d), b.mod)
  return { min: sum((d) => (d.sign > 0 ? 1 : d.sides)), avg: sum((d) => (d.sides + 1) / 2), max: sum((d) => (d.sign > 0 ? d.sides : 1)) }
}

export function removeDie(b: SimpleBuilder, sides: number): SimpleBuilder {
  return {
    ...b,
    dice: b.dice.map((d) => (d.sides === sides && d.sign === 1 ? { ...d, count: d.count - 1 } : { ...d })).filter((d) => d.count > 0),
  }
}

export function countOf(b: SimpleBuilder, sides: number): number {
  return b.dice.filter((d) => d.sides === sides && d.sign === 1).reduce((n, d) => n + d.count, 0)
}

export function diceTotal(b: SimpleBuilder): number {
  return b.dice.reduce((n, d) => n + d.count, 0)
}

export function addFateDieInFormula(raw: string): string {
  const t = raw.trim()
  if (!t) return '1dF'
  const match = /(\b\d*)d[fF]\b/.exec(t)
  if (match) {
    const n = Math.min(MAX_DICE_COUNT, (Number(match[1] || 1)) + 1)
    return `${t.slice(0, match.index)}${n}dF${t.slice(match.index + match[0].length)}`
  }
  return `${t} + 1dF`
}

interface LastTermMatch {
  start: number
  end: number
  count: number
  sides: string
  suffix: string
}

function findLastDieTerm(formula: string): LastTermMatch | null {
  const re = /(\b\d*)d(\d+|F(?:\.\d+)?)([^+\-*/(),\s{}[\]#]*)/gi
  let last: RegExpExecArray | null = null
  let cur: RegExpExecArray | null
  while ((cur = re.exec(formula)) !== null) last = cur
  if (!last) return null
  return {
    start: last.index,
    end: last.index + last[0].length,
    count: Math.max(1, Number(last[1] || 1)),
    sides: last[2],
    suffix: last[3] ?? '',
  }
}

/** 分析最后一组骰子目前是单颗、多颗池还是空。 */
export function inspectKeepTarget(formula: string): { count: number; sides: string; mode: KeepMode; keepCount: number } | null {
  const term = findLastDieTerm(formula)
  if (!term) return null
  const kh = /kh(\d*)/i.exec(term.suffix)
  const kl = /kl(\d*)/i.exec(term.suffix)
  const mode: KeepMode = kh ? 'kh' : kl ? 'kl' : 'normal'
  const keepCount = Number((kh?.[1] || kl?.[1]) ?? 1) || 1
  return { count: term.count, sides: term.sides, mode, keepCount }
}

/**
 * 快捷栏 [普通 | 取高 | 取低]：
 * - 单颗骰子（1dX）：切「取高/取低」自动变为 2dXkh1 / 2dXkl1；切回普通若 collapsePair=true 则恢复为 1dX；
 * - 多颗骰池（NdX）：附加或替换 khK / klK，切回普通移除 kh/kl。
 */
export function applyKeepToFormula(
  formula: string,
  mode: KeepMode,
  keepCount: number,
  opts: { collapsePair?: boolean } = {},
): { next: string; expandedFromSingle: boolean } {
  const term = findLastDieTerm(formula)
  if (!term) {
    if (mode === 'normal') return { next: formula, expandedFromSingle: false }
    return { next: `2d20${mode}1`, expandedFromSingle: true }
  }
  const cleanSuffix = term.suffix.replace(/k[hl]\d*/gi, '')
  if (mode === 'normal') {
    const restoredCount = opts.collapsePair && term.count === 2 ? 1 : term.count
    const rebuilt = `${restoredCount}d${term.sides}${cleanSuffix}`
    return { next: `${formula.slice(0, term.start)}${rebuilt}${formula.slice(term.end)}`, expandedFromSingle: false }
  }
  if (term.count === 1) {
    const rebuilt = `2d${term.sides}${cleanSuffix}${mode}1`
    return { next: `${formula.slice(0, term.start)}${rebuilt}${formula.slice(term.end)}`, expandedFromSingle: true }
  }
  const clampedKeep = Math.max(1, Math.min(term.count, keepCount))
  const rebuilt = `${term.count}d${term.sides}${cleanSuffix}${mode}${clampedKeep}`
  return { next: `${formula.slice(0, term.start)}${rebuilt}${formula.slice(term.end)}`, expandedFromSingle: opts.collapsePair ?? false }
}

export interface AdvancedModParams {
  dropCount?: number
  cmpOp?: '=' | '>' | '>=' | '<' | '<='
  cmpVal?: number
  botchVal?: number
}

/** 将高阶骰法写入或更新进最后一组骰子；框为空时填入该骰法的示例。 */
export function applyAdvancedModInFormula(
  formula: string,
  modId: AdvancedModId,
  params: AdvancedModParams = {},
  replaceOnly = false,
): string {
  if (modId === 'fate') return addFateDieInFormula(formula)
  const def = ADVANCED_MODS.find((m) => m.id === modId)
  if (!formula.trim()) return def?.defaultFormula ?? '1d20'
  const term = findLastDieTerm(formula)
  if (!term) return `${formula.trim()} + ${def?.defaultFormula ?? '1d6'}`

  const sidesNum = Number(term.sides) || 6
  let s = term.suffix
  const replaceOrToggle = (re: RegExp, token: string): string => {
    if (re.test(s)) return replaceOnly ? s.replace(re, token) : s.replace(re, '')
    return `${s}${token}`
  }

  if (modId === 'dl') {
    const n = Math.max(1, Math.min(term.count, params.dropCount ?? 1))
    s = replaceOrToggle(/dl\d*/gi, `dl${n}`)
  } else if (modId === 'dh') {
    const n = Math.max(1, Math.min(term.count, params.dropCount ?? 1))
    s = replaceOrToggle(/dh\d*/gi, `dh${n}`)
  } else if (modId === 'explode' || modId === 'explodeOnce') {
    const hasCustom = params.cmpVal !== undefined && params.cmpVal > 0 && params.cmpVal <= sidesNum
    const cmp = hasCustom ? `${params.cmpOp ?? '>='}${params.cmpVal}` : ''
    const token = modId === 'explodeOnce' ? `xo${cmp}` : `!${cmp}`
    const re = /(?:!o?|xo?\d*)(?:[<>=!]+\d+)?/gi
    if (replaceOnly) s = re.test(s) ? s.replace(re, token) : `${s}${token}`
    else {
      const same = modId === 'explodeOnce' ? /xo/i.test(s) : /(?:!|(?<!o)x)(?!o)/i.test(s)
      s = s.replace(re, '')
      if (!same) s = `${s}${token}`
    }
  } else if (modId === 'rerollOnce' || modId === 'rerollRec') {
    const op = params.cmpOp ?? '<'
    const val = params.cmpVal ?? Math.min(3, Math.max(1, sidesNum - 1))
    const token = `${modId === 'rerollOnce' ? 'ro' : 'rr'}${op}${val}`
    const re = /r[ro]?(?:[<>=!]+\d+)?/gi
    if (replaceOnly) s = re.test(s) ? s.replace(re, token) : `${s}${token}`
    else {
      const same = modId === 'rerollOnce' ? /ro/i.test(s) : /rr/i.test(s)
      s = s.replace(re, '')
      if (!same) s = `${s}${token}`
    }
  } else if (modId === 'success') {
    const op = params.cmpOp ?? '>='
    const val = params.cmpVal ?? Math.max(1, Math.min(sidesNum, sidesNum === 10 ? 8 : Math.ceil(sidesNum * 0.7)))
    const re = /(?:cs)?(?:>=|<=|>|<|=)\d+/i
    s = replaceOrToggle(re, `${op}${val}`)
  } else if (modId === 'botch') {
    const bv = params.botchVal ?? 1
    const hasSuccess = /(?:cs)?(?:>=|<=|>|<|=)\d+/i.test(s)
    const re = /(?:df|f)=?\d+/i
    if (re.test(s)) s = replaceOnly ? s.replace(re, `f=${bv}`) : s.replace(re, '')
    else {
      if (!hasSuccess) s = `${s}>=${Math.max(2, Math.min(sidesNum, 8))}`
      s = `${s}f=${bv}`
    }
  }

  return `${formula.slice(0, term.start)}${term.count}d${term.sides}${s}${formula.slice(term.end)}`
}
