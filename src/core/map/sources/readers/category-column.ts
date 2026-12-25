// 作者没写明哪一列是分类时的建议（和名称列同一个道理，name-column.ts）：看列名里有没有「类型」这类词，再看内容像不像分类——
//   每个对象都写了、是文字、来来回回就那么几种。猜不中就不分类，用户在图层设置里选的优先。不认软件、不认具体的值。
const WORDS = ['category', 'kategorie', 'class', 'klasse', 'type', 'typ', 'kind', 'cat', 'group']
/** 平均每一类至少几个对象、最多几类：几乎每个都不一样的是名字或编号，不是分类。 */
const EACH = 2, MOST = 40
/** 来来回回就那么几种（按同一个标准认）：是分类，不是名字。 */
export const fewKinds = (values: readonly string[]): boolean => { const n = new Set(values).size; return values.length >= EACH * 2 && n <= MOST && values.length / n >= EACH }
/** 列名拆成词：buildingType、building_type 都是 building + type。 */
const words = (field: string): string[] => field.replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase().split(/[^\p{L}\p{N}]+/u)
export function guessCategoryColumn(rows: ReadonlyArray<Record<string, unknown>>, name?: string): string | null {
  if (rows.length < EACH * 2) return null
  const fits = (field: string): boolean => {
    if (field === name || field.startsWith('_')) return false
    const seen = new Set<string>()
    for (const r of rows) { const v = r[field]; if (typeof v !== 'string' || !v.trim() || /^(https?:)?\/\//i.test(v)) return false; seen.add(v); if (seen.size > MOST) return false }
    return seen.size >= 2 && rows.length / seen.size >= EACH
  }
  const fields = Object.keys(rows[0]!)
  for (const w of WORDS) { const hit = fields.find((f) => f.toLowerCase() === w && fits(f)); if (hit) return hit }
  for (const w of WORDS) { const hit = fields.find((f) => words(f).includes(w) && fits(f)); if (hit) return hit }
  return null
}
