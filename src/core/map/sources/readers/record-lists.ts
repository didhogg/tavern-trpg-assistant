// 一份文件里的记录列表 → 能和图上地点核对的行（P8-rendering 支线 2 返工）。只看文件自己的形状，不认网站、不认软件。
//   列表：jsonTables 认出来的每一组记录；分隔表整份算一组。名字：firstName＋lastName 这一对拼起来（通用英文写法），不然按列名和内容猜。
//   图幅：同一个对象里写着 width、height 两个正数，而且带坐标的行都落在里面。
import type { RecordTable, Row } from '../match-records'
import { jsonTables, numberOf as number, sizeFrame, type Size } from './places'
import { guessedNaming, withNestedName } from './name-column'
import { xyColumns } from './xy-columns'

type Doc = Record<string, unknown>
export type { Size }


/** 一张表的名字怎么写：几列拼起来的记在 nameFrom，单独一列的记在 naming。 */
export function namingOf(columns: readonly string[], rows: readonly unknown[]): { nameFrom?: string[]; naming?: { field: string; by: 'reader'; path?: string[] } } {
  if (columns.includes('firstName') && columns.includes('lastName')) return { nameFrom: ['firstName lastName'] }
  return guessedNaming(columns, undefined, rows)
}
/** 一行按这个写法叫什么（「a b」= 两列连起来）；没写 = 空。 */
export const joinedName = (row: Doc, nameFrom: readonly string[]): string[] => nameFrom.map((n) => n.split(' ').map((k) => (typeof row[k] === 'string' ? (row[k] as string).trim() : '')).filter(Boolean).join(' ')).filter(Boolean)
export function namesIn(row: Doc, naming: { nameFrom?: readonly string[]; naming?: unknown }): string[] {
  if (naming.nameFrom) return joinedName(row, naming.nameFrom)
  const n = naming.naming as { field?: string } | undefined, v = n?.field ? withNestedName(n, row)[n.field] : undefined
  return typeof v === 'string' && v.trim() ? [v] : []
}

export interface ListsRead { frame: Size | null; tables: RecordTable[] }
/** 一份 JSON 里的各个记录列表。作者软删掉的（removed: true）照样留着，不替他决定。 */
export function recordLists(raw: unknown): ListsRead {
  const points: Array<[number, number]> = []
  const tables = jsonTables(raw).map((t): RecordTable => {
    const columns = [...new Set(t.rows.flatMap((r) => Object.keys(r.value)))], naming = namingOf(columns, t.rows.map((r) => r.value))
    const isNumber = (k: string): boolean => { let any = false; for (const r of t.rows) { const v = r.value[k]; if (v === undefined || v === '') continue; if (number(v) === null) return false; any = true } return any }
    const xy = xyColumns(columns, isNumber)
    const rows = t.rows.map((r): Row => {
      const x = xy ? number(r.value[xy.x]) : null, y = xy ? number(r.value[xy.y]) : null
      if (x !== null && y !== null) points.push([x, y])
      return { id: r.id, names: namesIn(r.value, naming), ...(x !== null && y !== null ? { at: [x, y] as const } : {}), value: r.value }
    })
    return { list: { path: t.key, label: t.name }, rows }
  }).filter((t) => t.rows.length > 0)
  return { frame: sizeFrame(raw, points), tables }
}
