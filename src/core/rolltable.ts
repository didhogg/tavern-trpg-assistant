/*
 * 一张表能不能掷、每一行是哪几号（稿 §5.4.7，开发指令 §2.5）。不靠资料库，没装资料也能用。
 * 判定搬自 5etools v2.41.0（MIT，Copyright (c) 2017 TheGiddyLimit and contributors）：js/utils.js 的 getColRollType，js/render.js 的 getAutoConvertedRollMode、isEveryRowRollable、isRollableCell、getRollableRow。
 * 2026-12-24 改动：改写成 TypeScript；认骰式换成 rules/dice；表头里要真有骰子（作者的 5 这种纯数字也算，这里不算）；「00」直接读成 100；带要填的数的那种（d100 + 等级）不收。
 * 平均分号、漏了哪几号是本插件自己的。
 */
import { builderRange, parseFreeFormula } from '../rules/dice'
import { rowIndexOf, type RollCell } from '../library/table-roll'
import { splitInline } from '../library/inline-text'

type Row = Record<string, unknown>
const object = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)

/** 表头第一格写的骰式；不是 = null。 */
/** 整格标成秘密的（本插件自己的记号），号和骰式照样认：限知下也按完整的表掷。 */
const bare = (cell: unknown): unknown => (typeof cell === 'string' ? cell.trim().replace(/^\{@trpgSecret ([\s\S]*)\}$/, '$1') : cell)
export function headFormula(own: unknown): string | null {
  const cell = bare(own)
  if (typeof cell !== 'string') return null
  const s = cell.trim(), m = /^\{@dice ([^}|]+)([^}]+)?\}$/.exec(s), f = (m ? m[1]! : s).split(';')[0]!.trim()
  if (!f || (!m && splitInline(s).some((x) => x.kind !== 'text'))) return null
  const r = parseFreeFormula(f)
  return r.ok && r.diceCount > 0 ? f : null
}
const DASHED = /^\d+([-\u2012-\u2014\u2212]\d+)?/
export function isRollableCell(own: unknown): boolean {
  const cell = bare(own)
  if (cell === null || cell === undefined) return false
  if (object(cell) && cell.roll) return true
  if (typeof cell === 'number') return Number.isInteger(cell)
  return typeof cell === 'string' && DASHED.test(cell)
}
const hundred = (s: string): number => (s === '00' ? 100 : Number(s))
/** 一行的第一格是哪几号；读不懂 = null（作者那边会抛错，这里当没有号）。 */
export function rollCellOf(own: unknown): RollCell | null {
  const cell = bare(own)
  if (object(cell)) { const r = cell.roll as RollCell | undefined; return cell.type === 'cell' && r && (r.exact != null || (r.min != null && r.max != null)) ? r : null }
  const s = String(cell ?? '').trim(), low = /^(\d+) or (lower|higher)$/i.exec(s)
  if (low) return low[2]!.toLowerCase() === 'lower' ? { min: -Infinity, max: Number(low[1]) } : { min: Number(low[1]), max: Infinity }
  const m = /^(\d+)(?:[-\u2012-\u2014\u2212](\d+))?$/.exec(s)
  if (m) return m[2] === undefined ? { exact: hundred(m[1]!) } : { min: Number(m[1]), max: hundred(m[2]) }
  const up = /^(\d+)\+$/.exec(s)
  return up ? { min: Number(up[1]), max: Infinity } : null
}

export interface RollTable { formula: string; rolls: Array<RollCell | null>; /** 掷得出、但没写在哪一行的号。 */ gaps: string }
export const formulaRange = (formula: string): { min: number; max: number } | null => { const r = parseFreeFormula(formula); return r.ok && r.simple?.dice.length ? builderRange(r.simple) : null }
/** 作者写法的一张表能不能掷；不能 = null。 */
export function rollTableOf(table: Row): RollTable | null {
  const labels = Array.isArray(table.colLabels) ? table.colLabels : [], rows = Array.isArray(table.rows) ? table.rows : []
  if (labels.length < 2 || !rows.length) return null
  const formula = headFormula(labels[0])
  if (!formula || !rows.every((r) => Array.isArray(r) && isRollableCell(r[0]))) return null
  const rolls = rows.map((r) => rollCellOf((r as unknown[])[0]))
  return { formula, rolls, gaps: gapsOf(formula, rolls) }
}
export const hitRow = (t: Pick<RollTable, 'rolls'>, total: number): number | null => rowIndexOf(t.rolls, total)
const spans = (l: readonly number[]): string => { const out: string[] = []; for (let i = 0; i < l.length; i++) { const a = l[i]!; while (l[i + 1] === l[i]! + 1) i++; out.push(l[i] === a ? String(a) : `${a}-${l[i]}`) } return out.join('、') }
function gapsOf(formula: string, rolls: Array<RollCell | null>): string {
  const r = formulaRange(formula)
  if (!r || r.max - r.min > 2000) return ''
  const miss: number[] = []
  for (let n = r.min; n <= r.max; n++) if (rowIndexOf(rolls, n) === null) miss.push(n)
  return spans(miss)
}
/** 号按行数平均分，除不尽的前面几行多一个；行比号多时后面的空着。 */
export function evenNumbers(formula: string, rows: number): string[] | null {
  const r = formulaRange(formula)
  if (!r || rows < 1) return null
  const all = r.max - r.min + 1, each = Math.floor(all / rows), more = all % rows
  let at = r.min
  return Array.from({ length: rows }, (_, i) => { const n = each + (i < more ? 1 : 0); if (!n) return ''; const a = at; at += n; return n === 1 ? String(a) : `${a}-${at - 1}` })
}
