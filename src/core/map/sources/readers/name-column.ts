// 作者没写明哪一列是名称时的建议：照 QGIS QgsVectorLayerUtils::guessFriendlyIdentifierField 的做法
//   （src/core/vector/qgsvectorlayerutils.cpp，GPL-2.0-or-later，2026-12-22 取自 master；候选词、排除词和先后次序照搬，
//   改动：每个候选词先看整名相同、再看包含且不带排除词，猜不中就不给，不退回第一列）。用户在图层设置里选的优先。
const CANDIDATES = ['name', 'title', 'heibt', 'desc', 'nom', 'street', 'road', 'label', 'titel', 'beschreibung', 'strasse', 'beschriftung']
const NOT = ['type', 'class', 'cat', 'typ', 'klasse', 'kategorie']
export function guessNameColumn(fields: readonly string[]): string | null {
  for (const c of CANDIDATES) {
    const hit = fields.find((f) => f.toLowerCase() === c) ?? fields.find((f) => f.toLowerCase().includes(c) && !NOT.some((n) => f.toLowerCase().includes(n)))
    if (hit) return hit
  }
  return null
}
/** 目录项 detail 里的写法；猜不中 = 空。nested = 展平后的列名 → 原来的层层键名（只有嵌套字段才有）。 */
export function guessedNaming(fields: readonly string[], nested: ReadonlyMap<string, readonly string[]> = new Map()): { naming?: { field: string; by: 'reader'; path?: string[] } } {
  const field = guessNameColumn(fields)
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
