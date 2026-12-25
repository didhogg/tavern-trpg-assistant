// 随机表抽取里不碰骰子、不碰战役的几件事（稿 §5.4.15）：一张表认哪个键、每一行认什么、中的那行指着哪些表、行里的骰子写进字里。
import { splitInline } from '../library/inline-text'
import { hashValue } from './hash'
import { pillText } from './map/note-pill'
import { readPill, rollOf } from './map/note-pill-edit'

type Row = Record<string, unknown>
const object = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)

export const cellsOf = (row: unknown): unknown[] => (Array.isArray(row) ? row : object(row) && Array.isArray(row.row) ? row.row : [])
export const rowsOf = (table: Row): unknown[][] => (Array.isArray(table.rows) ? table.rows.map(cellsOf) : [])
/** 同一张表在书里和在条目里是同一份进度：只认列名和各行，不认表名、出处、页码。 */
export const tableContent = (table: Row): string => hashValue({ colLabels: table.colLabels ?? null, rows: table.rows ?? null }).slice(0, 24)
export const libraryKey = (table: Row): string => `lib:${tableContent(table)}`
/** 每一行认什么：除了号那一格以外的内容；内容一样的行后面加 #2、#3。换次序、重新编号、加行删行都不乱。 */
export function rowPrints(table: Row): string[] {
  const seen = new Map<string, number>()
  return rowsOf(table).map((cells) => { const p = hashValue(cells.slice(1)).slice(0, 12), n = (seen.get(p) ?? 0) + 1; seen.set(p, n); return n === 1 ? p : `${p}#${n}` })
}

export interface RawRef { raw: string; tag: string; content: string; /** 写在盖着的字里。 */ hidden: boolean }
/** 这些格子里写着的某几种标签（样式标签里套着的也算）。 */
export function refsIn(cells: unknown, tags: ReadonlySet<string>): RawRef[] {
  const out: RawRef[] = []
  const walk = (v: unknown, hidden: boolean): void => {
    if (typeof v === 'string') {
      for (const s of splitInline(v)) {
        if (s.kind !== 'tag') continue
        if (tags.has(s.tag)) out.push({ raw: `{@${s.tag}${s.content ? ` ${s.content}` : ''}}`, tag: s.tag, content: s.content, hidden })
        else if (s.content.includes('{@')) walk(s.content, hidden || s.tag === 'trpgSecret')
      }
    } else if (Array.isArray(v)) v.forEach((x) => walk(x, hidden))
    else if (object(v)) { const h = hidden || v.type === 'trpgSecret'; Object.values(v).forEach((x) => walk(x, h)) }
  }
  walk(cells, false)
  return out
}

/** 笔记表格中的那行：里面的骰子一起掷，写成「2d4＝5」；别的标签原样，名字才点得开。 */
export async function writeDice(v: unknown, roll: (formula: string) => Promise<number>): Promise<unknown> {
  if (typeof v === 'string') {
    let out = ''
    for (const s of splitInline(v)) {
      if (s.kind === 'text') { out += s.text; continue }
      const raw = `{@${s.tag}${s.content ? ` ${s.content}` : ''}}`, m = readPill(raw), r = m && m.kind !== 'link' && m.kind !== 'check' ? rollOf(m) : null
      if (r) out += `${pillText(raw)}＝${await roll(r.formula)}`
      else out += s.content.includes('{@') ? `{@${s.tag} ${await writeDice(s.content, roll) as string}}` : raw
    }
    return out
  }
  if (Array.isArray(v)) { const out: unknown[] = []; for (const x of v) out.push(await writeDice(x, roll)); return out }
  if (object(v)) { const out: Row = {}; for (const [k, x] of Object.entries(v)) out[k] = k === 'type' ? x : await writeDice(x, roll); return out }
  return v
}

/** 掷钮上写的骰式：「1d6」；几种骰法写「d4 / d6 / d8」；要填的数写「？」。 */
export function formulaLabel(header: unknown): string {
  const s = String(header ?? '').replace(/^\{@trpgSecret ([\s\S]*)\}$/, '$1').trim(), m = /^\{@dice (.*)\}$/s.exec(s)
  const parts = (m ? m[1]!.split('|')[0]! : s).replace(/#\$[^$]*\$#/g, '？').split(';').map((x) => x.trim()).filter(Boolean)
  return parts.length === 1 ? parts[0]!.replace(/^d/, '1d') : parts.join(' / ')
}
