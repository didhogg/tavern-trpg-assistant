// 导出成 CSV（稿 §10.2）：整张表的全部行和列，带着修改，不管筛没筛；带字节标记的 UTF-8，再导进来一格不差。
import Papa from 'papaparse'
import { downloadBytes } from '../../download'
import type { TableModel } from './model'

const out = (v: unknown): string => (v === null || v === undefined ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v))

export async function exportTable(model: TableModel): Promise<void> {
  const meta = await model.meta(), all = await model.rows({ text: '', filter: [], sort: [], offset: 0, limit: Number.MAX_SAFE_INTEGER })
  const csv = Papa.unparse({ fields: meta.columns.map((c) => c.name), data: all.rows.map((r) => meta.columns.map((c) => out(r.values[c.key]))) })
  downloadBytes(new TextEncoder().encode(`\uFEFF${csv}`), `${meta.name.replace(/[\\/:*?"<>|]/g, '_')}.csv`)
}
