// 掷一张笔记里的随机表：点数走骰盘自己的掷法（不经过资料库），落在哪行、结果写成什么字、能不能接着掷别的表。
import { hitRow, rollTableOf, type RollTable } from '../../../../core/rolltable'
import { entriesText } from '../../../../core/map/journal'
import { pillText } from '../../../../core/map/note-pill'
import { readPill, rollOf } from '../../../../core/map/note-pill-edit'
import { pillTarget } from '../../../../core/map/note-doc'
import { parseTarget } from '../../../../core/map/note-tags'
import { splitInline } from '../../../../library/inline-text'
import { useAppStore } from '../../../../stores/app'
import { useDiceStore } from '../../../../stores/dice'
import { useLibViewStore } from '../../../../stores/libview'
import { useMapStore } from '../../../../stores/map'

type Row = Record<string, unknown>
export interface Rolled { total: number; /** 第几行（不算表头）；没写到的号 = null。 */ row: number | null; text: string; next: { name: string; table: Row } | null }
const object = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
/** 一篇正文里第一张能掷的表。 */
function firstTable(v: unknown): Row | null {
  if (Array.isArray(v)) { for (const x of v) { const t = firstTable(x); if (t) return t } return null }
  if (!object(v)) return null
  return v.type === 'table' && rollTableOf(v) ? v : firstTable(v.entries ?? v.items ?? v.entry)
}
async function nextOf(cells: readonly unknown[]): Promise<Rolled['next']> {
  for (const c of cells) for (const s of typeof c === 'string' ? splitInline(c) : []) {
    if (s.kind !== 'tag') continue
    const raw = `{@${s.tag} ${s.content}}`, to = pillTarget(raw), t = to ? parseTarget(to) : null
    if (t?.kind === 'note' || t?.kind === 'heading') { const n = useMapStore().visibleById.get(t.note), p = n?.pages.find((x) => x.id === t.page) ?? n?.pages[0], table = firstTable(p?.entries); if (table) return { name: String(table.caption || n!.name), table } }
    if (t?.kind === 'entry' && t.prop === 'table') { const lib = useLibViewStore().campaignLib, d = lib ? await useAppStore().svc().backend.library.scoped.detail(lib, { set: t.set, prop: t.prop, hash: t.hash }, { browse: true }) : null, item = d && 'item' in d ? d.item as Row | null : null; if (item && rollTableOf(item)) return { name: String(item.name ?? pillText(raw)), table: item } }
  }
  return null
}
async function totalOf(formula: string): Promise<number> { const r = await useDiceStore().rollFormula(formula); if (r.status !== 'complete') throw new Error(`${formula} 这次没掷出来${'reason' in r ? `：${r.reason}` : 'error' in r ? `：${r.error}` : ''}`); return r.total }
const LOOKS = /^(b|i|u|s|bold|italic|underline|strike|trpgSecret)$/
/** 一格的字；里面带的骰子一起掷，写成「2d6＝7」。 */
async function say(cell: unknown): Promise<string> {
  if (typeof cell !== 'string') return entriesText([object(cell) && 'entry' in cell ? cell.entry : cell]).trim()
  let out = ''
  for (const s of splitInline(cell)) {
    if (s.kind === 'text') { out += s.text; continue }
    if (LOOKS.test(s.tag)) { out += await say(s.content); continue }
    const raw = `{@${s.tag} ${s.content}}`, m = readPill(raw), r = m && m.kind !== 'link' && m.kind !== 'check' ? rollOf(m) : null
    out += r ? `${pillText(raw)}＝${await totalOf(r.formula)}` : pillText(raw)
  }
  return out.trim()
}
export async function rollTable(table: Row, roll: RollTable = rollTableOf(table)!): Promise<Rolled> {
  const total = await totalOf(roll.formula), row = hitRow(roll, total)
  if (row === null) return { total, row, text: '这个号没写', next: null }
  const cells = (table.rows as unknown[][])[row]!.slice(1), parts: string[] = []
  for (const c of cells) { const s = await say(c); if (s) parts.push(s) }
  return { total, row, text: parts.join('；') || '（空的）', next: await nextOf(cells) }
}
