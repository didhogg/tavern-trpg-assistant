// 作者没写明哪一列是名称时的建议：照 QGIS QgsVectorLayerUtils::guessFriendlyIdentifierField 的做法
//   （src/core/vector/qgsvectorlayerutils.cpp，GPL-2.0-or-later，2026-12-22 取自 master；候选词、排除词和先后次序照搬，
//   改动：只要「整名相同」和「包含且不带排除词」两档，猜不中就不给，不退回第一列）。用户在图层设置里选的优先。
const CANDIDATES = ['name', 'title', 'heibt', 'desc', 'nom', 'street', 'road', 'label', 'titel', 'beschreibung', 'strasse', 'beschriftung']
const NOT = ['type', 'class', 'cat', 'typ', 'klasse', 'kategorie']
export function guessNameColumn(fields: readonly string[]): string | null {
  let near: string | null = null
  for (const c of CANDIDATES) {
    const exact = fields.find((f) => f.toLowerCase() === c)
    if (exact) return exact
    near ??= fields.find((f) => f.toLowerCase().includes(c) && !NOT.some((n) => f.toLowerCase().includes(n))) ?? null
  }
  return near
}
/** 目录项 detail 里的写法；猜不中 = 空。 */
export const guessedNaming = (fields: readonly string[]): { naming?: { field: string; by: 'reader' } } => { const field = guessNameColumn(fields); return field ? { naming: { field, by: 'reader' } } : {} }
