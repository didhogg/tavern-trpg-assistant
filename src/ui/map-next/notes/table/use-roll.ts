// 掷一张笔记里的随机表：点数走骰盘自己的掷法（不经过资料库），落在哪行、结果写成什么字、能不能接着掷别的表。
//   限知下照样按完整的表掷；中的那行里盖着的字，在结果里也标成盖着（稿 §5.4.7），由结果条决定露不露。
import { hitRow, rollTableOf, type RollTable } from '../../../../core/rolltable'
import { entriesText } from '../../../../core/map/journal'
import { hasSecret, type Unit } from '../../../../core/map/note-cover'
import { docToEntries, entriesToDoc, pillTarget, type DocNode } from '../../../../core/map/note-doc'
import { pillText } from '../../../../core/map/note-pill'
import { readPill, rollOf } from '../../../../core/map/note-pill-edit'
import { parseTarget } from '../../../../core/map/note-tags'
import { useAppStore } from '../../../../stores/app'
import { useDiceStore } from '../../../../stores/dice'
import { useLibViewStore } from '../../../../stores/libview'
import { useMapStore } from '../../../../stores/map'

type Row = Record<string, unknown>
export interface Part { text: string; /** 限知下盖着的字。 */ hidden: boolean }
export interface Rolled { total: number; /** 第几行（不算表头）；没写到的号 = null。 */ row: number | null; /** 除了号那一列，每格一串。 */ cells: Part[][]; next: { name: string; table: Row; /** 写在盖着的字里。 */ hidden: boolean } | null }
/** 掷哪张：table 是完整的（算点数、号）；shown 是正文里现在的样子（盖着的是占位），units 是占位原来是什么。没给 shown = 别处来的表。 */
export interface Source { table: Row; roll?: RollTable; shown?: DocNode; units?: readonly Unit[] }
interface Look { units: readonly Unit[]; /** 标了秘密的当盖着：限知下掷别的笔记里的表。 */ cover: boolean }

const object = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const limited = (): boolean => useMapStore().local?.sight === 'limited'
async function totalOf(formula: string): Promise<number> { const r = await useDiceStore().rollFormula(formula); if (r.status !== 'complete') throw new Error(`${formula} 这次没掷出来${'reason' in r ? `：${r.reason}` : 'error' in r ? `：${r.error}` : ''}`); return r.total }

/** 一篇正文里第一张能掷的表；整张都盖着的不算。 */
function firstTable(v: unknown, cover: boolean): Row | null {
  if (Array.isArray(v)) { for (const x of v) { const t = firstTable(x, cover); if (t) return t } return null }
  if (!object(v) || (cover && v.type === 'trpgSecret')) return null
  return v.type === 'table' && rollTableOf(v) ? v : firstTable(v.entries ?? v.items ?? v.entry, cover)
}
async function linked(raw: string): Promise<{ name: string; table: Row } | null> {
  const to = pillTarget(raw), t = to ? parseTarget(to) : null
  if (t?.kind === 'note' || t?.kind === 'heading') {
    const map = useMapStore(), n = map.visibleById.get(t.note), p = n?.pages.find((x) => x.id === t.page) ?? n?.pages[0] // 限知下看不到的那篇：当没有
    const table = p ? firstTable(map.noteById.get(t.note)?.pages.find((x) => x.id === p.id)?.entries, limited()) : null
    return table ? { name: String(table.caption || n!.name), table } : null
  }
  if (t?.kind === 'entry' && t.prop === 'table') { const lib = useLibViewStore().campaignLib, d = lib ? await useAppStore().svc().backend.library.scoped.detail(lib, { set: t.set, prop: t.prop, hash: t.hash }, { browse: true }) : null, item = d && 'item' in d ? d.item as Row | null : null; if (item && rollTableOf(item)) return { name: String(item.name ?? pillText(raw)), table: item } }
  return null
}
/** 一格写成一串字：里面的骰子一起掷，写成「2d6＝7」；盖着的照样算出来，标成盖着。 */
async function say(cell: DocNode, look: Look, pills: Array<{ raw: string; hidden: boolean }>): Promise<Part[]> {
  const out: Part[] = [], push = (text: string, hidden: boolean): void => { const l = out.at(-1); if (l && l.hidden === hidden) l.text += text; else if (text) out.push({ text, hidden }) }
  const walk = async (n: DocNode, under: boolean): Promise<void> => {
    const hidden = under || (look.cover && (hasSecret(n) || n.type === 'secretBlock' || n.type === 'secretInner'))
    if (n.type === 'hiddenText' || n.type === 'hiddenBlock') { for (const u of look.units[Number(n.attrs?.n)] ?? []) await walk(u, true); return }
    if (n.type === 'text') { push(n.text ?? '', hidden); return }
    if (n.type === 'hardBreak') { push('\n', hidden); return }
    if (n.type === 'pill') {
      const raw = String(n.attrs?.raw), m = readPill(raw), r = m && m.kind !== 'link' && m.kind !== 'check' ? rollOf(m) : null, text = pillText(raw, n.attrs?.text as string | null)
      pills.push({ raw, hidden }); push(r ? `${text}＝${await totalOf(r.formula)}` : text, hidden); return
    }
    if (!n.content) { push(entriesText(docToEntries({ type: 'doc', content: [n] })), hidden); return }
    let first = true
    for (const c of n.content) { if (!first && c.type !== 'text' && c.content) push('\n', hidden); first = false; await walk(c, hidden) }
  }
  await walk(cell, false)
  return out.filter((p) => p.text.trim())
}
export async function rollTable(src: Source): Promise<Rolled> {
  const roll = src.roll ?? rollTableOf(src.table)!, total = await totalOf(roll.formula), row = hitRow(roll, total)
  if (row === null) return { total, row, cells: [], next: null }
  const t = src.shown ?? entriesToDoc([src.table]).content.find((n) => n.type === 'table')!, top = t.content![0]!.content![0]!.type === 'tableHeader' ? 1 : 0
  const look: Look = { units: src.units ?? [], cover: !src.shown && limited() }, cells: Part[][] = [], pills: Array<{ raw: string; hidden: boolean }> = []
  for (const c of t.content![row + top]!.content!.slice(1)) { const p = await say(c, look, pills); if (p.length) cells.push(p) }
  let next: Rolled['next'] = null
  for (const p of pills) { const to = await linked(p.raw); if (to) { next = { ...to, hidden: p.hidden }; break } }
  return { total, row, cells, next }
}
