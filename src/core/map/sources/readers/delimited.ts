// 分隔表（CSV / TSV，P8-rendering 支线 2）：Papa Parse 5.7.1（MIT）。格子里写什么就交什么：不转数字、不拆数组、不去空格。
//   转义有两种写法（两个双引号、反斜杠），各读一遍，按解析错误数和列数不齐的行数选；一样好、读出来也一样就用标准写法。
//   编码：字节标记 → 严格 UTF-8 → GB18030 → Windows-1252，不是 UTF-8 的写明按什么读的。
import Papa from 'papaparse'

export interface Column { /** 这张表里唯一的键：重名、没名字的按位置区分。 */ key: string; /** 原来的表头。 */ name: string }
export interface BadRow { /** 文件里的第几行（从 1 数，格子里的换行也算）。 */ line: number; cells: number }
export interface Delimited { columns: Column[]; rows: Array<Record<string, string>>; lines: number[]; bad: BadRow[]; how: { encoding: string; delimiter: string; escape: '"' | '\\'; errors: number } }

const strict = (label: string, b: Uint8Array): string | null => { try { return new TextDecoder(label, { fatal: true }).decode(b) } catch { return null } }
export function decodeText(b: Uint8Array): { text: string; encoding: string } {
  if (b[0] === 0xff && b[1] === 0xfe) return { text: new TextDecoder('utf-16le').decode(b), encoding: 'UTF-16LE' }
  if (b[0] === 0xfe && b[1] === 0xff) return { text: new TextDecoder('utf-16be').decode(b), encoding: 'UTF-16BE' }
  for (const [label, encoding] of [['utf-8', 'UTF-8'], ['gb18030', 'GB18030']] as const) { const text = strict(label, b); if (text !== null) return { text, encoding } }
  return { text: new TextDecoder('windows-1252').decode(b), encoding: 'Windows-1252' }
}

interface Try { rows: string[][]; lines: number[]; errors: number; uneven: number; delimiter: string; escape: '"' | '\\' }
function attempt(text: string, delimiter: string, escape: '"' | '\\'): Try {
  const rows: string[][] = [], lines: number[] = []
  let errors = 0, from = 0, line = 1
  Papa.parse<string[]>(text, { delimiter, escapeChar: escape, skipEmptyLines: false, step: (r) => {
    errors += r.errors.filter((e) => e.type !== 'Delimiter').length
    const row = r.data as unknown as string[]
    // 整行是空的：不是一条记录
    if (!(row.length === 1 && row[0] === '')) { rows.push(row); lines.push(line) }
    const to = r.meta.cursor
    for (let i = text.indexOf('\n', from); i >= 0 && i < to; i = text.indexOf('\n', i + 1)) line++
    from = to
  } })
  const width = rows[0]?.length ?? 0
  return { rows, lines, errors, uneven: rows.filter((r) => r.length !== width).length, delimiter, escape }
}
const GUESS = [',', '\t', ';', '|']
/** 分隔符：每一种都把开头读一遍，选列数最齐、列数最多的；都分不开 = 只有一列。 */
function delimiterOf(text: string): string {
  const head = text.split('\n', 60).join('\n')
  const score = GUESS.map((d) => { const t = attempt(head, d, '"'), u = attempt(head, d, '\\'), w = (x: Try): number => x.rows[0]?.length ?? 0, best = [t, u].sort((a, b) => a.errors + a.uneven - b.errors - b.uneven || b.rows.length - a.rows.length)[0]!; return { d, width: w(best), bad: best.errors + best.uneven } }).filter((x) => x.width > 1)
  return score.sort((a, b) => a.bad - b.bad || b.width - a.width)[0]?.d ?? ','
}

export function columnsOf(head: readonly string[], width: number): Column[] {
  const used = new Set(head.filter((h) => h.trim())), seen = new Set<string>()
  const free = (base: string, from: number): string => { for (let n = from; ; n++) { const k = base.replace('%', String(n)); if (!used.has(k) && !seen.has(k)) return k } }
  return Array.from({ length: width }, (_, i) => {
    const name = head[i] ?? '', key = !name.trim() ? free('列 %', i + 1) : seen.has(name) ? free(`${name}（%）`, 2) : name
    seen.add(key)
    return { key, name }
  })
}

export function readDelimited(bytes: Uint8Array): Delimited {
  const { text, encoding } = decodeText(bytes), delimiter = delimiterOf(text)
  const [std, back] = (['"', '\\'] as const).map((e) => attempt(text, delimiter, e)) as [Try, Try]
  const cost = (t: Try): number => t.errors + t.uneven
  const best = cost(back) < cost(std) ? back : std
  const [head = [], ...body] = best.rows
  // 多出来的格子也有自己的列，不丢
  const columns = columnsOf(head, body.reduce((n, r) => Math.max(n, r.length), head.length))
  const rows = body.map((r) => Object.fromEntries(r.map((v, i) => [columns[i]!.key, v])))
  const lines = best.lines.slice(1), bad = body.flatMap((r, i) => (r.length === head.length ? [] : [{ line: lines[i]!, cells: r.length }]))
  return { columns, rows, lines, bad, how: { encoding, delimiter, escape: best.escape, errors: best.errors } }
}

/** 编号列：列名就是编号、每行都有、一个都不重。没有 = 按次序编。 */
const IDENT = /^(id|_id|fid|ogc_fid|objectid|gid|uuid|key|i)$/i
export function idColumn(columns: readonly Column[], rows: ReadonlyArray<Record<string, unknown>>): string | null {
  for (const c of columns) {
    if (!IDENT.test(c.name.trim())) continue
    const v = rows.map((r) => r[c.key])
    if (v.every((x) => (typeof x === 'string' && x !== '') || typeof x === 'number') && new Set(v.map(String)).size === v.length) return c.key
  }
  return null
}
const GEOMETRY = /^\s*"?(POINT|LINESTRING|POLYGON|MULTIPOINT|MULTILINESTRING|MULTIPOLYGON|GEOMETRYCOLLECTION)\s*(Z|M|ZM)?\s*(\(|EMPTY)/i
/** 带几何列（WKT）的归 GDAL：表头写着 WKT，或者格子里就是几何。看开头就够。 */
export function hasGeometryColumn(head: string): boolean {
  const lines = head.replace(/^\uFEFF/, '').split(/\r?\n/)
  if (/(^|[,;\t|])"?_?wkt"?([,;\t|]|$)/i.test(lines[0] ?? '')) return true
  return lines.slice(1, 6).some((l) => l.split(/[,;\t|](?=(?:[^"]*"[^"]*")*[^"]*$)/).some((c) => GEOMETRY.test(c)))
}
