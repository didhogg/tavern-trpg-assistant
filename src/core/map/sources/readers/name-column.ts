// 作者没写明哪一列是名称时的建议：照 QGIS QgsVectorLayerUtils::guessFriendlyIdentifierField 的做法
//   （src/core/vector/qgsvectorlayerutils.cpp，GPL-2.0-or-later，2026-12-22 取自 master；候选词、排除词和先后次序照搬，
//   改动：每个候选词先看整名相同、再看包含且不带排除词，猜不中就不给，不退回第一列）。用户在图层设置里选的优先。
// 本插件补的中文候选词：名称、名字、姓名、标题
const CANDIDATES = ['name', 'title', '名称', '名字', '姓名', '标题', 'heibt', 'desc', 'nom', 'street', 'road', 'label', 'titel', 'beschreibung', 'strasse', 'beschriftung']
const NOT = ['type', 'class', 'cat', 'typ', 'klasse', 'kategorie', '类']
export function guessNameColumn(fields: readonly string[]): string | null {
  for (const c of CANDIDATES) {
    const hit = fields.find((f) => f.toLowerCase() === c) ?? fields.find((f) => f.toLowerCase().includes(c) && !NOT.some((n) => f.toLowerCase().includes(n)))
    if (hit) return hit
  }
  return null
}
export const URL_LIKE = /^(https?:)?\/\/\S/i
/** 乱码式的编号（UUID、长串十六进制）：不是给人看的名字。 */
export const CODE_LIKE = /^(\{?[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\}?|[0-9a-f]{16,}|\d+)$/i
/** 几个字母加数字（F01、NPC-12）：是代号，不是名字。 */
export const SERIAL = /^[A-Za-z]{1,6}[-_ #]?\d+$/
/** 名字不会长过这么多字；再长的是说明。 */
export const SHORT = 80
/** 有字母、但不是名字的：颜色、图片文件名、时间、几何。 */
export const NOT_WORDS = /^(#[0-9a-f]{3,8}|\S+\.(png|jpe?g|webp|gif|svg|avif|bmp)|\d{4}-\d\d-\d\d[T ].*|(multi)?(point|linestring|polygon)\s*z?\s*\(.*)$/i
/**
 * 目录项 detail 里的写法；猜不中 = 空。nested = 展平后的列名 → 原来的层层键名（只有嵌套字段才有）。
 * rows 给了 = 再看一眼内容（QGIS 的猜法只看列名，这几条是本插件加的）：一整列全是网址、或者九成以上写着同一个值的不当名字列；猜不出来时，全是文字、大多不重复的 id 列就是名字（真地名也会重名，不要求一个都不重）；还没有，就取第一列内容像名字的。
 */
export function guessedNaming(fields: readonly string[], nested: ReadonlyMap<string, readonly string[]> = new Map(), rows?: readonly unknown[]): { naming?: { field: string; by: 'reader'; path?: string[] } } {
  const valuesOf = (field: string): unknown[] => (rows ?? []).map((r) => withNestedName({ field, path: nested.get(field) }, (r && typeof r === 'object' ? r : {}) as Record<string, unknown>)[field]).filter((v) => v !== undefined && v !== null && v !== '')
  const links = (field: string): boolean => { const v = valuesOf(field); return v.length > 0 && v.every((x) => typeof x === 'string' && URL_LIKE.test(x.trim())) }
  /** 两行以上、九成以上写着同一个值：分不出谁是谁，不是名字。不要求一个不差：真文件里常有一行多了逗号、格子挤错一位。 */
  const flat = (field: string): boolean => {
    const v = valuesOf(field), seen = new Map<string, number>()
    for (const x of v) { const k = JSON.stringify(x); seen.set(k, (seen.get(k) ?? 0) + 1) }
    return v.length > 1 && Math.max(...seen.values()) * 10 >= v.length * 9
  }
  const readable = (field: string): boolean => { const v = valuesOf(field); return v.length === (rows?.length ?? -1) && v.length > 0 && v.every((x) => typeof x === 'string' && !CODE_LIKE.test(x.trim()) && !URL_LIKE.test(x.trim())) && new Set(v).size > v.length / 2 && v.filter((x) => SERIAL.test((x as string).trim())).length <= v.length / 2 }
  /** 看内容像不像名字：每行都有，都是短文字，不是编号、网址、颜色、文件名，过半不重复。 */
  const speaks = (field: string): boolean => readable(field) && valuesOf(field).every((x) => { const t = (x as string).trim(); return t.length <= SHORT && /\p{L}/u.test(t) && !NOT_WORDS.test(t) })
  const field = guessNameColumn(rows ? fields.filter((f) => !links(f) && !flat(f)) : fields) ?? (rows ? fields.find((f) => f.toLowerCase() === 'id' && readable(f)) ?? (rows.length > 1 ? fields.find(speaks) : undefined) : undefined)
  if (!field) return {}
  const path = nested.get(field)
  return { naming: { field, by: 'reader', ...(path ? { path: [...path] } : {}) } }
}
/** 嵌套字段展平：照 GDAL GeoJSON 驱动 FLATTEN_NESTED_ATTRIBUTES 的写法，层与层用下划线连（popup.title → popup_title）；数组不展。 */
export function flattenFields(rows: readonly unknown[]): { fields: string[]; nested: Map<string, string[]> } {
  const fields = new Set<string>(), nested = new Map<string, string[]>()
  const walk = (v: Record<string, unknown>, path: string[]): void => {
    for (const [k, x] of Object.entries(v)) {
      const at = [...path, k], name = at.join('_')
      if (x && typeof x === 'object' && !Array.isArray(x) && at.length < 5) { walk(x as Record<string, unknown>, at); continue }
      fields.add(name)
      if (at.length > 1 && !nested.has(name)) nested.set(name, at)
    }
  }
  for (const r of rows) if (r && typeof r === 'object') walk(r as Record<string, unknown>, [])
  return { fields: [...fields], nested }
}
/** 名称列来自嵌套字段时，给这一行补上展平后的那一列（只影响显示，原件不改）。 */
export function withNestedName(naming: unknown, row: Record<string, unknown>): Record<string, unknown> {
  const n = naming as { field?: unknown; path?: unknown } | undefined
  if (typeof n?.field !== 'string' || !Array.isArray(n.path) || n.field in row) return row
  let v: unknown = row
  for (const k of n.path) v = v && typeof v === 'object' ? (v as Record<string, unknown>)[String(k)] : undefined
  return v === undefined ? row : { ...row, [n.field]: v }
}
